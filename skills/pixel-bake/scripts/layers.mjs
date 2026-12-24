import { PNG } from 'pngjs';
import { spawnSync } from 'node:child_process';
import { constants, copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPNG } from './pixels.mjs';

export function splitLayers(sprite, rules, path) {
  if (!Array.isArray(rules) || !rules.length || rules.length > 32)
    throw Error('Expected 1–32 layer rules');
  const { width, height, data } = sprite;
  const names = new Set(['Base', 'Elevation', 'Normal', 'Material']);
  const base = new PNG({ width, height });
  data.copy(base.data);
  const parts = [{ name: 'Base', image: base }];
  for (const { name, colors, mask } of rules) {
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.length > 64 ||
      /[\x00-\x1f]/.test(name) ||
      names.has(name)
    )
      throw Error('Expected unique, non-reserved layer names');
    names.add(name);
    if ((colors === undefined) === (mask === undefined))
      throw Error('Each layer needs either colors or a mask');
    let match;
    if (mask !== undefined) {
      const m = readPNG(resolve(dirname(path), mask));
      if (m.width !== width || m.height !== height)
        throw Error('Layer mask must match the native grid');
      match = (j) => m.data[j + 3] >= 128;
    } else {
      if (
        !Array.isArray(colors) ||
        !colors.length ||
        !colors.every((v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v))
      )
        throw Error('Expected layer colors as #RRGGBB strings');
      const rgb = new Set(colors.map((v) => parseInt(v.slice(1), 16)));
      match = (j) => rgb.has(data.readUIntBE(j, 3));
    }
    const image = new PNG({ width, height });
    let count = 0;
    for (let j = 0; j < data.length; j += 4) {
      if (!data[j + 3] || !match(j)) continue;
      if (!base.data[j + 3]) throw Error('Overlapping layer selection in ' + name);
      image.data.set(data.subarray(j, j + 4), j);
      base.data.fill(0, j, j + 4);
      count++;
    }
    if (!count) throw Error('Empty layer selection in ' + name);
    parts.push({ name, image });
  }
  if (!base.data.some((v, j) => j % 4 === 3 && v)) parts.shift();
  if (parts.length < 2) throw Error('Layer rules must separate at least two visible parts');
  return parts;
}

// Use files and script parameters, never interpolate user strings into Lua.
export function exportAseprite(exe, dir, sprite, parts, maps) {
  const work = mkdtempSync(join(dir, '.layers-'));
  const target = join(work, 'sprite.aseprite');
  const check = join(work, 'check.png');
  function run(...args) {
    const r = spawnSync(exe, ['-b', ...args], { encoding: 'utf8', windowsHide: true });
    if (r.error || r.status !== 0)
      throw Error(
        'Aseprite export failed. PNG outputs are still available. ' +
          (r.error?.message || r.stderr || r.stdout),
      );
  }
  try {
    if (parts) {
      const layers = parts.concat(
        Object.entries(maps).map(([key, image]) => ({
          name: key[0].toUpperCase() + key.slice(1),
          image,
        })),
      );
      const args = ['--script-param', 'dir=' + work, '--script-param', 'visible=' + parts.length];
      layers.forEach(({ name, image }, i) => {
        writeFileSync(join(work, i + 1 + '.png'), PNG.sync.write(image));
        args.push('--script-param', 'layer' + (i + 1) + '=' + name);
      });
      const lua = fileURLToPath(new URL('layers.lua', import.meta.url));
      run(...args, '--script-param', 'target=' + target, '--script', lua);
      run(target, ...args, '--script', lua, '--save-as', check);
    } else {
      run(join(dir, 'sprite.png'), '--save-as', target);
      run(target, '--save-as', check);
    }
    const flat = readPNG(check);
    if (
      flat.width !== sprite.width ||
      flat.height !== sprite.height ||
      !flat.data.equals(sprite.data)
    )
      throw Error('Reopened Aseprite composite differs from sprite.png');
    copyFileSync(target, join(dir, 'sprite.aseprite'), constants.COPYFILE_EXCL);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
