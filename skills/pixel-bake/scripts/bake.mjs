import { PNG } from 'pngjs';
import { parseArgs } from 'node:util';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { quantize, readPNG, resize } from './pixels.mjs';
import { relief } from './maps.mjs';
import { edgePercent, inspect } from './quality.mjs';
import { exportAseprite, splitLayers } from './layers.mjs';
import { detailPreview, frameBackground, gridStep } from './background.mjs';

const json = (p) => JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const presets = json(new URL('../assets/presets.json', import.meta.url));
const portrait = { width: 132, height: 176, colors: 40, zoom: 5 };
const background = { width: 480, height: 270 };

const options = Object.fromEntries(
  [
    'input',
    'out',
    'size',
    'colors',
    'palette',
    'shapes',
    'height',
    'aseprite',
    'torch',
    'preset',
    'layers',
    'origin',
    'focus',
  ].map((key) => [key, { type: 'string' }]),
);
options.cutout = { type: 'boolean' };
options.portrait = { type: 'boolean' };
options.background = { type: 'boolean' };
options.strict = { type: 'boolean' };
options.help = { type: 'boolean' };

function main() {
  const { values: v } = parseArgs({ options });
  if (v.help || !v.input || !v.out) {
    console.log(
      'node bake.mjs --input art.png --out NEW_DIR [--portrait | --background [--origin X,Y] [--focus X,Y]] ' +
        '[--size WxH] [--colors N] ' +
        '[--palette colors.json] [--cutout] [--strict] [--shapes relief.json] ' +
        '[--height height.png] [--torch X,Y] [--preset ' +
        Object.keys(presets).join('|') +
        '] [--aseprite EXE [--layers parts.json]]\n' +
        `--background defaults to ${background.width}x${background.height} at native density. Use --origin for a 1:1 crop.\n` +
        '--focus centers the detail preview on a final-frame pixel. Compare density.edgePercent at native scale.\n' +
        `--portrait defaults to ${portrait.width}x${portrait.height}, up to ${portrait.colors} colors and ${portrait.zoom}x zoom. ` +
        'Explicit size, color budget or palette takes priority.',
    );
    if (!v.help) process.exitCode = 1;
    return;
  }
  if (v.background && v.portrait) throw Error('Choose either --background or --portrait');
  if (v.origin !== undefined && !v.background) throw Error('--origin requires --background');
  if (v.focus !== undefined && !v.background) throw Error('--focus requires --background');
  const src = readPNG(v.input);
  const grid = v.background ? background : v.portrait ? portrait : src;
  const size = v.size ?? [grid.width, grid.height].join('x');
  const [w, h] = size.split('x').map(Number);
  const defaultBudget = v.portrait && v.palette === undefined ? portrait.colors : undefined;
  const budget = v.colors === undefined ? defaultBudget : Number(v.colors);
  if (!/^\d+x\d+$/.test(size) || !w || !h || Math.max(w, h) > 1024 || w * h > 262144)
    throw Error('Use WxH, at most 1024 per side and 262144 pixels');
  if (
    !v.background &&
    Math.abs((src.width * h) / src.height - w) > 0.51 &&
    Math.abs((src.height * w) / src.width - h) > 0.51
  )
    throw Error('Aspect ratio mismatch. Crop or pad the source first.');
  if (budget !== undefined && (!Number.isInteger(budget) || budget < 2 || budget > 256))
    throw Error('Expected 2–256 colors');
  const frame = v.background ? frameBackground(src, w, h, v.origin) : null;
  const sprite = frame?.sprite ?? resize(src, w, h);
  const palette = quantize(sprite, budget, v.palette ? json(v.palette) : undefined, v.cutout);
  if (v.layers !== undefined && !v.aseprite) throw Error('--layers requires --aseprite EXE');
  const parts = v.layers === undefined ? null : splitLayers(sprite, json(v.layers), v.layers);
  const maps =
    v.height || v.shapes
      ? relief(sprite, v.shapes ? json(v.shapes) : [], v.height ? readPNG(v.height) : null)
      : {};
  const preset = v.preset ?? 'torch';
  if (!Object.hasOwn(presets, preset) || (v.preset !== undefined && !maps.normal))
    throw Error('Use a known --preset with --height or --shapes');
  let torch;
  if (v.torch !== undefined) {
    torch = v.torch.split(',').map(Number);
    if (!maps.normal || !/^\d+,\d+$/.test(v.torch) || torch[0] >= w || torch[1] >= h)
      throw Error('Use --torch X,Y inside the native grid with --height or --shapes');
  }
  const report = {
    width: w,
    height: h,
    colors: palette.length,
    density: { edgePercent: edgePercent(sprite) },
    ...inspect(sprite, maps),
    alpha: v.cutout ? 'binary' : 'sampled',
    lighting: !!maps.normal,
  };
  const detail = frame && detailPreview(sprite, portrait, v.focus);
  if (frame) {
    report.density.detailEdgePercent = edgePercent(detail.region);
    const step = gridStep(sprite);
    report.background = {
      origin: frame.origin,
      sourceScale: frame.sourceScale,
      gridStep: step,
      detail: detail.bounds,
    };
    if (step > 1)
      report.warnings.push({
        code: 'coarse-grid',
        message: `All edges align to ${step}x${step} blocks. Check the native pixel scale.`,
      });
  }
  const dir = resolve(v.out);
  mkdirSync(dir); // Existing directories must never be replaced.
  const put = (name, data) => writeFileSync(join(dir, name), data, { flag: 'wx' });
  for (const [key, img] of Object.entries({ sprite, ...maps }))
    put(key + '.png', PNG.sync.write(img));
  const scale = Math.min(v.portrait ? portrait.zoom : 8, Math.floor(1536 / Math.max(w, h)));
  put('zoom.png', PNG.sync.write(resize(sprite, w * scale, h * scale)));
  if (detail) put('detail.png', PNG.sync.write(detail.image));
  put('palette.json', JSON.stringify(palette, null, 2) + '\n');
  put('report.json', JSON.stringify(report, null, 2) + '\n');
  if (maps.normal) {
    const fields = { w, h, torch, preset, presets };
    for (const [key, img] of Object.entries({
      sprite,
      normal: maps.normal,
      material: maps.material,
    }))
      fields[key] = img.data.toString('base64');
    const template = readFileSync(new URL('../assets/preview.html', import.meta.url), 'utf8');
    put('preview.html', template.replace('/*PIXELBAKE*/', JSON.stringify(fields)));
  }
  if (v.aseprite) exportAseprite(v.aseprite, dir, sprite, parts, maps);
  console.log(JSON.stringify(report));
  if (v.strict && report.warnings.length) process.exitCode = 2;
}
try {
  main();
} catch (e) {
  console.error('PixelBake:', e.message);
  process.exitCode = 1;
}
