import { colors } from './pixels.mjs';

// Count each horizontal/vertical pair once. Exclude the silhouette against
// transparency so a cutout's padding cannot change the measurement.
export function edgePercent({ width, height, data }) {
  let pairs = 0, changes = 0;
  function compare(i, j) {
    if (!data[j + 3]) return;
    pairs++;
    if (data.readUIntBE(i, 3) !== data.readUIntBE(j, 3)) changes++;
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (!data[i + 3]) continue;
      if (x) compare(i, i - 4);
      if (y) compare(i, i - width * 4);
    }
  }
  return pairs ? Math.round((1000 * changes) / pairs) / 10 : null;
}

// Review the final native grid. Ignore hidden RGB and never repair artwork here.
export function inspect(sprite, maps = {}) {
  const { width, height, data } = sprite;
  const histogram = colors(sprite);
  const warnings = [];
  const warn = (code, message) => warnings.push({ code, message });
  let visible = 0,
    partialAlpha = 0,
    isolated = 0,
    lo = 255,
    hi = 0;
  const examples = [];
  for (let i = 0; i < width * height; i++) {
    const j = i * 4;
    if (!data[j + 3]) continue;
    visible++;
    if (data[j + 3] < 255) partialAlpha++;
    const y = Math.floor(i / width),
      x = i % width;
    const value = Math.round((54 * data[j] + 183 * data[j + 1] + 19 * data[j + 2]) / 256);
    lo = Math.min(lo, value);
    hi = Math.max(hi, value);
    let connected = false;
    for (let dy = -1; dy <= 1 && !connected; dy++) {
      if (y + dy < 0 || y + dy >= height) continue;
      for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dy) || x + dx < 0 || x + dx >= width) continue;
        if (data[(i + dy * width + dx) * 4 + 3]) {
          connected = true;
          break;
        }
      }
    }
    if (!connected) {
      isolated++;
      if (examples.length < 8) examples.push([x, y]);
    }
  }
  const singleUseColors = [...histogram.values()].filter((count) => count === 1).length;
  const lumaRange = visible ? hi - lo : 0;
  if (!visible) warn('empty', 'No visible pixels.');
  if (partialAlpha) warn('partial-alpha', 'Check edge pixels on light and dark backgrounds.');
  if (isolated) warn('isolated', 'Check detached pixels against intended sparks or accents.');
  if (singleUseColors >= 4 && singleUseColors / histogram.size >= 0.25)
    warn('rare-colors', 'Review one-off shades before merging palette entries.');
  if (visible && lumaRange < 24) warn('low-contrast', 'Check silhouette and focal values at 1×.');

  const quality = { visible, partialAlpha, isolated, isolatedExamples: examples, lumaRange };
  if (maps.normal) {
    let invalidNormals = 0,
      tilted = 0,
      alphaMismatches = 0;
    const layers = [maps.normal, maps.elevation, maps.material];
    if (layers.some((m) => !m || m.width !== width || m.height !== height))
      throw Error('Expected three maps on the native grid');
    const n = maps.normal.data;
    for (let j = 0; j < data.length; j += 4) {
      if (layers.some((m) => m.data[j + 3] !== data[j + 3])) alphaMismatches++;
      if (!data[j + 3]) continue;
      const x = n[j] / 127.5 - 1,
        y = n[j + 1] / 127.5 - 1,
        z = n[j + 2] / 127.5 - 1;
      if (z < 0 || Math.abs(Math.hypot(x, y, z) - 1) > 0.01) invalidNormals++;
      if (Math.hypot(x, y) > 0.02) tilted++;
    }
    Object.assign(quality, { tilted, invalidNormals, alphaMismatches });
    if (invalidNormals) warn('normal-vector', 'Check normal length and Z direction.');
    if (alphaMismatches) warn('map-alpha', 'Align all three map masks with the sprite.');
    if (!tilted) warn('flat-relief', 'No visible slopes. Check shape positions or height range.');
  }
  return { singleUseColors, quality, warnings };
}
