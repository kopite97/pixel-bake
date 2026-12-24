import { createRequire } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { readPNG, resize, quantize } from '../skills/pixel-bake/scripts/pixels.mjs';
import { relief } from '../skills/pixel-bake/scripts/maps.mjs';

function same(a, b) {
  assert.ok(a.equals(b), 'Pixel mismatch at byte ' + a.findIndex((v, i) => v !== b[i]));
}
function different(a, b) {
  assert.ok(!a.equals(b), 'Expected distinct frames');
}
const skill = resolve('skills/pixel-bake');
const src = 'examples/kettle.png',
  recipe = 'examples/kettle.json';
function bake(ctx, ...flags) {
  const dir = mkdtempSync(join(tmpdir(), 'pixel-bake-'));
  ctx.after(() => rmSync(dir, { recursive: true, force: true }));
  const out = join(dir, 'study');
  const run = (input = src) =>
    spawnSync(
      process.execPath,
      [join(skill, 'scripts/bake.mjs'), '--input', input, '--out', out, ...flags],
      { encoding: 'utf8' },
    );
  return { out, run };
}
test('small accents, alpha modes and palette limits', () => {
  const img = resize(readPNG(src), 40, 40);
  img.data[3] = 90;
  assert.ok(quantize(img, 8).length <= 8);
  assert.equal(img.data[3], 90);
  const pal = ['#ff0000', '#000000'];
  assert.ok(quantize(img, 2, pal, true).every((c) => pal.includes(c)));
  assert.equal(img.data[3], 0);
  assert.throws(() => quantize(img, 8, ['red']));
});
test('painted height, normal orientation, transparent holes and finish order', () => {
  const flat = { width: 5, height: 5, data: Buffer.alloc(100, 255) };
  const height = Buffer.alloc(100);
  for (let i = 0; i < 25; i++) height[i * 4] = 8 * ((i % 5) + Math.floor(i / 5));
  const { normal } = relief(flat, [], { ...flat, data: height });
  assert.ok(normal.data[48] < 127 && normal.data[49] > 127 && normal.data[50] > 127);
  const shape = { type: 'dome', center: [2.5, 2.5], depth: 2, radii: [2, 2], finish: [0.4, 0, 0] };
  const { material } = relief(flat, [shape, { ...shape, finish: [1, 0.5, 0.1] }]);
  assert.equal(material.data[48], 255);
  const png = readPNG(src);
  const maps = relief(png, JSON.parse(readFileSync(recipe)));
  for (const img of Object.values(maps)) {
    for (let j = 3; j < png.data.length; j += 4) assert.equal(img.data[j], png.data[j]);
  }
  assert.throws(() => relief(png, [], flat));
  assert.throws(() => relief(flat, [{ ...shape, radii: [1, 0] }]));
});
test('refuse mismatches and refuse to replace existing work', (ctx) => {
  for (const flags of [
    ['--size', '80x140'],
    ['--colors', '0'],
    ['--torch', '6,55'],
  ]) {
    const { out, run } = bake(ctx, ...flags);
    assert.notEqual(run().status, 0);
    assert.ok(!existsSync(out));
  }
  const { out, run } = bake(ctx, '--size', '64x64', '--colors', '12');
  const first = run();
  assert.equal(first.status, 0, first.stderr);
  assert.ok(JSON.parse(first.stdout).colors <= 12);
  assert.equal(readPNG(join(out, 'sprite.png')).width, 64);
  assert.ok(!existsSync(join(out, 'preview.html')));
  const file = join(out, 'sprite.png');
  writeFileSync(file, 'keep');
  assert.notEqual(run().status, 0);
  assert.equal(readFileSync(file, 'utf8'), 'keep');
});

test('lighting alone preserves all visible colors above the reduction limit', (ctx) => {
  const { out, run } = bake(ctx, '--shapes', recipe);
  const path = resolve(out, '../many.png');
  const image = readPNG(src);
  for (let i = 0; i < 340; i++) image.data.writeUInt32BE(i * 256 + 255, i * 4);
  writeFileSync(path, createRequire(join(skill, 'package.json'))('pngjs').PNG.sync.write(image));
  const r = run(path);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(JSON.parse(r.stdout).colors >= 340);
  same(readPNG(join(out, 'sprite.png')).data, image.data);
});

// Run the actual standalone renderer with an in-memory canvas and DOM controls.
function viewer(html) {
  const nodes = {};
  let result;
  const element = () => ({
    style: {},
    append() {},
    setAttribute() {},
    setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 80, height: 80 }),
    getContext: () => ({
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: (im) => {
        result = Buffer.from(im.data);
      },
    }),
    set innerHTML(text) {
      this.children = [{}, { value: text.match(/value="(\d+)"/)[1] }, {}];
    },
  });
  const document = { getElementById: (id) => (nodes[id] ??= element()), createElement: element };
  const code = html.split('<script>')[1].split('</script>')[0];
  const app = Function(
    'document',
    'requestAnimationFrame',
    code + ';return {knobs,choose,paint(t){time=t;draw()}}',
  )(document, () => {});
  return {
    ...app,
    nodes,
    frame(t) {
      app.paint(t);
      return result;
    },
  };
}
for (const flame of [false, true])
  test('offline light rig, flame=' + flame, (ctx) => {
    const { out, run } = bake(ctx, '--shapes', recipe, ...(flame ? ['--torch', '43,55'] : []));
    const r = run();
    assert.equal(r.status, 0, r.stderr);
    const html = readFileSync(join(out, 'preview.html'), 'utf8');
    assert.doesNotMatch(html, /https?:\/\/|fetch\(/);
    const { knobs, frame, choose, nodes } = viewer(html);
    const original = readPNG(src);
    choose('base');
    same(frame(0), original.data);
    choose('map');
    same(frame(0), readPNG(join(out, 'normal.png')).data);
    choose('light');
    same(frame(0), frame(8));
    const a = frame(0),
      b = frame(0.42);
    different(a, b);
    for (let j = 3; j < b.length; j += 4) assert.equal(b[j], original.data[j]);
    knobs[1].value = 0;
    different(frame(0.1), frame(0.6));
    knobs[2].value = 0;
    same(frame(0.1), frame(0.6));
    nodes.view.onpointerdown({ clientX: 0, clientY: 40 });
    const left = frame(0);
    nodes.view.onpointermove({ clientX: 80, clientY: 40 });
    different(left, frame(0));
    nodes.view.onpointerup();
    nodes.reset.onclick();
    same(a, frame(0));
  });
