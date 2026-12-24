import { PNG } from 'pngjs';

const clamp = (n) => Math.min(1, Math.max(n, 0));
const unit = (x, y, z) => {
  const length = Math.hypot(x, y, z);
  return [x, y, z].map((v) => Math.round(127.5 * (1 + v / length)));
};
const types = ['dome', 'tube', 'facet'];
export const finishes = {
  skin: [0.15, 0.75, 0],
  hair: [0.35, 0.45, 0],
  cloth: [0.07, 0.9, 0],
  leather: [0.28, 0.57, 0],
  brass: [0.8, 0.25, 0],
  wood: [0.14, 0.72, 0],
  stone: [0.09, 0.84, 0],
  glass: [0.92, 0.14, 0],
  ember: [0.12, 0.6, 0.7],
};

function profile(shape) {
  const { type, center, radii, depth, angle = 0 } = shape;
  const finish = typeof shape.finish === 'string' ? finishes[shape.finish] : shape.finish;
  const tuple = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);
  if (
    !types.includes(type) ||
    !tuple(center, 2) ||
    !tuple(radii, 2) ||
    radii.some((r) => r <= 0) ||
    !Number.isFinite(depth) ||
    !Number.isFinite(angle) ||
    !tuple(finish, 3) ||
    finish.some((v) => v < 0 || v > 1)
  )
    throw Error('Invalid relief shape: ' + JSON.stringify(shape));
  const a = (angle * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  return (x, y) => {
    const u = ((x - center[0]) * c + (y - center[1]) * s) / radii[0];
    const v = ((y - center[1]) * c - (x - center[0]) * s) / radii[1];
    if (Math.abs(u) > 1 || Math.abs(v) > 1) return;
    const h =
      type === 'facet' ? 1 - Math.abs(u) - Math.abs(v) : 1 - v * v - (type === 'tube' ? 0 : u * u);
    if (h < 0) return;
    return [type === 'facet' ? depth * h : depth * Math.sqrt(h), finish];
  };
}

export function relief(sprite, shapes = [], painted) {
  if (!Array.isArray(shapes)) throw Error('Expected an array of relief shapes');
  const { width, height, data } = sprite;
  if (painted && (painted.width !== width || painted.height !== height))
    throw Error('Height map must match the native grid');
  const layers = shapes.map(profile);
  const [elevation, normal, material] = [0, 1, 2].map(() => new PNG({ width, height }));
  const z = new Float64Array(width * height);
  const owner = new Int32Array(width * height);
  for (let i = 0; i < z.length; i++) {
    const j = i * 4,
      alpha = data[j + 3];
    if (!alpha) continue;
    let finish = [0.08, 0.55, 0];
    for (let k = 0; k < layers.length; k++) {
      const hit = layers[k]((i % width) + 0.5, Math.floor(i / width) + 0.5);
      if (hit) {
        z[i] = hit[0];
        finish = hit[1];
        owner[i] = k + 1;
      }
    }
    if (painted) z[i] = painted.data[j] / 4;
    const h = Math.round(Math.max(0, Math.min(255, painted ? z[i] * 4 : 128 + z[i] * 4)));
    elevation.data.set([h, h, h, alpha], j);
    material.data.set([...finish.map((v) => Math.round(v * 255)), alpha], j);
  }
  for (let i = 0; i < z.length; i++) {
    const alpha = data[i * 4 + 3];
    if (!alpha) continue;
    // Stop gradients at occlusions so height jumps don't bevel unrelated surfaces.
    const at = (k) =>
      k < 0 || k >= z.length || !data[k * 4 + 3] || (!painted && owner[k] !== owner[i])
        ? z[i]
        : z[k];
    const left = i % width ? at(i - 1) : z[i],
      right = i % width === width - 1 ? z[i] : at(i + 1);
    normal.data.set(
      [...unit((left - right) / 2, (at(i + width) - at(i - width)) / 2, 1), alpha],
      i * 4,
    );
  }
  return { elevation, normal, material };
}
