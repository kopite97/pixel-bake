import { PNG } from 'pngjs';
import { readFileSync } from 'node:fs';

export function readPNG(path) {
  const file = readFileSync(path);
  if (file.length < 33 || file.readUInt32BE(16) * file.readUInt32BE(20) > 32_000_000)
    throw Error('Expected a PNG up to 32 megapixels');
  return PNG.sync.read(file);
}

export function resize(src, width, height) {
  const dst = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    const sy = Math.floor(((y + 0.5) * src.height) / height);
    for (let x = 0; x < width; x++) {
      const sx = Math.floor(((x + 0.5) * src.width) / width);
      const i = (sy * src.width + sx) * 4;
      dst.data.set(src.data.subarray(i, i + 4), (y * width + x) * 4);
    }
  }
  return dst;
}

export function colors({ data }) {
  const bins = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const key = data.readUIntBE(i, 3);
    bins.set(key, (bins.get(key) || 0) + 1);
  }
  return bins;
}

// Median cut with square-root weights to give small accents a chance to survive.
function box(items) {
  const lo = [255, 255, 255],
    hi = [0, 0, 0];
  let weight = 0;
  for (const p of items) {
    weight += p[3];
    for (let c = 0; c < 3; c++) {
      lo[c] = Math.min(lo[c], p[c]);
      hi[c] = Math.max(hi[c], p[c]);
    }
  }
  const range = hi.map((v, c) => v - lo[c]);
  const span = Math.max(...range);
  return { items, weight, axis: range.indexOf(span), score: weight * span ** 2 };
}

function choose(hist, budget) {
  const list = Array.from(hist, ([key, n]) => [
    key >> 16,
    (key >> 8) & 255,
    key & 255,
    Math.sqrt(n),
  ]);
  if (list.length <= budget) return list.map((p) => p.slice(0, 3));
  const groups = [box(list)];
  while (groups.length < budget) {
    groups.sort((a, b) => b.score - a.score);
    const { items, axis, weight } = groups.shift();
    items.sort((a, b) => a[axis] - b[axis]);
    let mid = 0,
      sum = 0;
    while (mid < items.length - 1 && sum < weight / 2) sum += items[mid++][3];
    groups.push(box(items.slice(0, mid)), box(items.slice(mid)));
  }
  return groups.map(({ items, weight }) =>
    [0, 1, 2].map((c) => Math.round(items.reduce((s, p) => s + p[c] * p[3], 0) / weight)),
  );
}

export function quantize(img, budget, fixed, cutout) {
  const { data } = img;
  for (let i = 0; i < data.length; i += 4) {
    if (cutout) data[i + 3] = data[i + 3] >= 128 ? 255 : 0;
    if (!data[i + 3]) data.fill(0, i, i + 3);
  }
  const hist = colors(img);
  if (!hist.size) throw Error('No visible pixels at this size');
  const hex = (k) => '#' + k.toString(16).padStart(6, '0');
  if (budget === undefined && fixed === undefined) return [...hist.keys()].map(hex);
  budget ??= 256;
  if (
    fixed !== undefined &&
    (!Array.isArray(fixed) ||
      !fixed.length ||
      fixed.length > budget ||
      !fixed.every((s) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s)))
  )
    throw Error('Palette must contain 1 to budget #RRGGBB strings');
  const pal = fixed ? fixed.map((v) => [...Buffer.from(v.slice(1), 'hex')]) : choose(hist, budget);
  const cache = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const key = data.readUIntBE(i, 3);
    if (!cache.has(key)) {
      let best = Infinity;
      for (const p of pal) {
        const d =
          (p[0] - data[i]) ** 2 + 1.25 * (p[1] - data[i + 1]) ** 2 + (p[2] - data[i + 2]) ** 2;
        if (d < best) {
          best = d;
          cache.set(key, p);
        }
      }
    }
    data.set(cache.get(key), i);
  }
  return [...colors(img).keys()].map(hex);
}
