import { PNG } from 'pngjs';
import { resize } from './pixels.mjs';

// The largest square block size consistent with every visible RGBA boundary.
// Ignore RGB under zero alpha, just as quantize() does on export.
export function gridStep({ width, height, data }) {
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }
  const value = (j) => (data[j + 3] ? data.readUInt32BE(j) : 0);
  let step = gcd(width, height);
  let varied = false;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const j = (y * width + x) * 4;
      const color = value(j);
      if (x && color !== value(j - 4)) {
        varied = true;
        step = gcd(step, x);
      }
      if (y && color !== value(j - 4 * width)) {
        varied = true;
        step = gcd(step, y);
      }
      if (varied && step === 1) return 1;
    }
  }
  return varied ? step : null;
}

function crop(src, x, y, width, height) {
  if (x + width > src.width || y + height > src.height)
    throw Error('Background crop exceeds the source. Draw the missing area at native scale.');
  const dst = new PNG({ width, height });
  for (let row = 0; row < height; row++) {
    const start = ((y + row) * src.width + x) * 4;
    src.data.copy(dst.data, row * width * 4, start, start + width * 4);
  }
  return dst;
}

export function frameBackground(src, width, height, origin) {
  if (origin !== undefined) {
    if (!/^\d+,\d+$/.test(origin)) throw Error('Use --origin X,Y in source pixels');
    const [x, y] = origin.split(',').map(Number);
    return { sprite: crop(src, x, y, width, height), origin: [x, y], sourceScale: 1 };
  }
  const scale = src.width / width;
  if (scale === 1 && src.height === height)
    return { sprite: src, origin: [0, 0], sourceScale: 1 };
  // Recover a true integer preview only if every block is uniform.
  if (Number.isInteger(scale) && scale > 1 && src.height === height * scale) {
    const step = gridStep(src);
    if (step === null || step % scale === 0)
      return { sprite: resize(src, width, height), origin: [0, 0], sourceScale: scale };
  }
  throw Error(
    `Background requires a native ${width}x${height} frame or its exact integer enlargement. ` +
      'Use --origin X,Y for a 1:1 crop, or redraw the scene at the requested grid.',
  );
}

export function detailPreview(sprite, portrait, focus) {
  const width = Math.min(sprite.width, portrait.width);
  const height = Math.min(sprite.height, portrait.height);
  const [cx, cy] = focus === undefined
    ? [sprite.width / 2, sprite.height / 2]
    : focus.split(',').map(Number);
  if (focus !== undefined && (!/^\d+,\d+$/.test(focus) || cx >= sprite.width || cy >= sprite.height))
    throw Error('Use --focus X,Y inside the final background frame');
  const x = Math.max(0, Math.min(sprite.width - width, Math.floor(cx - width / 2)));
  const y = Math.max(0, Math.min(sprite.height - height, Math.floor(cy - height / 2)));
  const region = crop(sprite, x, y, width, height);
  return {
    region,
    image: resize(region, width * portrait.zoom, height * portrait.zoom),
    bounds: { x, y, width, height, zoom: portrait.zoom },
  };
}
