import { createRequire } from 'node:module';
import test from 'node:test';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { readPNG, resize, quantize } from '../skills/pixel-bake/scripts/pixels.mjs';
import { finishes, relief } from '../skills/pixel-bake/scripts/maps.mjs';
import { inspect } from '../skills/pixel-bake/scripts/quality.mjs';
import { splitLayers } from '../skills/pixel-bake/scripts/layers.mjs';

function same(a, b) {
  assert.ok(a.equals(b), 'Pixel mismatch at byte ' + a.findIndex((v, i) => v !== b[i]));
}
function different(a, b) {
  assert.ok(!a.equals(b), 'Expected distinct frames');
}
const skill = resolve('skills/pixel-bake');
const { PNG } = createRequire(join(skill, 'package.json'))('pngjs');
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
  writeFileSync(path, PNG.sync.write(image));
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
    children: [],
    append(child) {
      this.children.push(child);
    },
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

test('all installed style plates share the recipe grid and exact nearest-neighbor enlargement', () => {
  const dir = join(skill, 'assets/styles');
  const strip = readPNG(join(dir, 'comparison.png'));
  const shapes = JSON.parse(readFileSync(join(dir, 'beacon.json')));
  const counts = { ink: 2, noon: 15, dusk: 15, night: 9 };
  for (const [k, name] of Object.keys(counts).entries()) {
    const img = readPNG(join(dir, name + '.png'));
    assert.deepEqual([img.width, img.height], [48, 48]);
    assert.equal(quantize(img).length, counts[name]);
    if (name === 'noon') {
      const rules = join(dir, 'noon.layers.json');
      const parts = splitLayers(img, JSON.parse(readFileSync(rules)), rules);
      assert.deepEqual(
        parts.map((p) => p.name),
        ['Base', 'Red paint', 'Lamplight'],
      );
    }
    const maps = relief(img, shapes);
    const report = inspect(img, maps);
    assert.ok(report.quality.tilted > 200);
    assert.deepEqual(report.warnings, []);
    const zoom = resize(img, 240, 240);
    for (let y = 0; y < 240; y++) {
      const j = 4 * (y * strip.width + 250 * k);
      same(strip.data.subarray(j, j + 960), zoom.data.subarray(y * 960, (y + 1) * 960));
    }
  }
});

test('named materials use the same packing as explicit finish triples', () => {
  const img = readPNG(src);
  const shape = { type: 'dome', center: [43, 54], radii: [28, 23], depth: 18 };
  for (const [name, triple] of Object.entries(finishes)) {
    const named = relief(img, [{ ...shape, finish: name }]);
    const explicit = relief(img, [{ ...shape, finish: triple }]);
    same(named.material.data, explicit.material.data);
    assert.equal(named.material.data[4 * (54 * 80 + 43)], Math.round(255 * triple[0]));
  }
  assert.throws(() => relief(img, [{ ...shape, finish: 'unknown' }]), /Invalid relief/);
});

test('preset selection, dark falloff, fixed lighting, reset and torch isolation', (ctx) => {
  const { out, run } = bake(ctx, '--shapes', recipe, '--preset', 'studio', '--torch', '43,55');
  const r = run();
  assert.equal(r.status, 0, r.stderr);
  const { frame, nodes, knobs, choose } = viewer(readFileSync(join(out, 'preview.html'), 'utf8'));
  const picker = nodes.preset;
  assert.equal(picker.value, 'studio');
  const original = readPNG(src);
  const frames = new Map();
  const studio = frame(0);
  for (const { value } of picker.children) {
    picker.value = value;
    picker.onchange();
    const a = frame(0);
    for (const other of frames.values()) different(other, a);
    frames.set(value, a);
    for (let j = 3; j < a.length; j += 4) assert.equal(a[j], original.data[j]);
    if (value === 'torch') different(a, frame(0.5));
    else same(a, frame(0.5));
    same(a, frame(8));
    knobs[0].value = 0;
    different(a, frame(0));
    nodes.reset.onclick();
    same(a, frame(0));
    choose('base');
    same(original.data, frame(0));
  }
  assert.deepEqual([...frames.keys()], ['torch', 'chiaroscuro', 'studio', 'moonlight', 'sunset']);
  same(studio, frames.get('studio'));
  const brightness = (a) => a.reduce((sum, value, i) => sum + (i % 4 === 3 ? 0 : value), 0);
  assert.ok(brightness(frames.get('chiaroscuro')) < brightness(studio) * 0.65);
  const plain = bake(ctx, '--shapes', recipe, '--preset', 'studio');
  assert.equal(plain.run().status, 0);
  same(studio, viewer(readFileSync(join(plain.out, 'preview.html'), 'utf8')).frame(0));
});

test('strict pass, warning report and opt-in nonzero exit', (ctx) => {
  const ok = bake(ctx, '--strict', '--shapes', recipe);
  const pass = ok.run();
  assert.equal(pass.status, 0, pass.stderr);
  const report = JSON.parse(pass.stdout);
  assert.deepEqual(report.warnings, []);
  assert.equal(report.quality.invalidNormals, 0);
  for (const strict of [false, true]) {
    const { out, run } = bake(ctx, ...(strict ? ['--strict'] : []));
    const path = resolve(out, '../defects.png');
    const img = new PNG({ width: 4, height: 4 });
    for (const [i, n] of [0, 1, 5, 15].entries()) img.data.set([10, 10, i, i ? 255 : 80], n * 4);
    writeFileSync(path, PNG.sync.write(img));
    const r = run(path);
    assert.equal(r.status, strict ? 2 : 0, r.stderr);
    const saved = JSON.parse(readFileSync(join(out, 'report.json')));
    assert.deepEqual(saved, JSON.parse(r.stdout));
    assert.deepEqual(saved.quality.isolatedExamples, [[3, 3]]);
    assert.equal(saved.quality.partialAlpha, 1);
    assert.deepEqual(
      saved.warnings.map((w) => w.code),
      ['partial-alpha', 'isolated', 'rare-colors', 'low-contrast'],
    );
    same(img.data, readPNG(join(out, 'sprite.png')).data);
  }
});

test('map QA catches flat, flipped, non-unit and misaligned surfaces', () => {
  const img = readPNG(src);
  const maps = relief(img);
  assert.deepEqual(
    inspect(img, maps).warnings.map((w) => w.code),
    ['flat-relief'],
  );
  const j = img.data.findIndex((v, i) => i % 4 === 3 && v) - 3;
  maps.normal.data.set([128, 128, 0], j);
  maps.material.data[j + 3] = 0;
  assert.equal(inspect(img, maps).quality.invalidNormals, 1);
  maps.normal.data.set([255, 255, 255], j);
  const check = inspect(img, maps);
  assert.equal(check.quality.alphaMismatches, 1);
  assert.deepEqual(
    check.warnings.map((w) => w.code),
    ['normal-vector', 'map-alpha'],
  );
});

test('layer partitions preserve alpha, reject overlap, empty and ambiguous selections', (ctx) => {
  const { out } = bake(ctx);
  const path = resolve(out, '../layers.json');
  const img = readPNG(src);
  const mask = new PNG({ width: 80, height: 80 });
  const j = img.data.findIndex((v, i) => i % 4 === 3 && v) - 3;
  img.data[j + 3] = 80;
  mask.data[j + 3] = 128;
  writeFileSync(resolve(out, '../mask.png'), PNG.sync.write(mask));
  const rule = { name: 'Pin', mask: 'mask.png' };
  const [base, pin] = splitLayers(img, [rule], path);
  assert.equal(pin.image.data[j + 3], 80);
  assert.equal(base.image.data[j + 3], 0);
  same(img.data, Buffer.from(base.image.data.map((v, i) => v | pin.image.data[i])));
  for (const rules of [
    [],
    [rule, { ...rule, name: 'Duplicate' }],
    [{ name: 'Base', colors: ['#140e1b'] }],
    [{ name: 'Unused', colors: ['#ffffff'] }],
    [{ ...rule, colors: ['#140e1b'] }],
    [{ name: 'All', colors: quantize(img) }],
  ])
    assert.throws(() => splitLayers(img, rules, path));
});

test('bad preset and layer options fail before creating output', (ctx) => {
  for (const flags of [
    ['--preset', 'torch'],
    ['--shapes', recipe, '--preset', 'constructor'],
    ['--layers', 'examples/kettle.layers.json'],
  ]) {
    const { out, run } = bake(ctx, ...flags);
    assert.equal(run().status, 1);
    assert.ok(!existsSync(out));
  }
});

test(
  'Aseprite CLI reopens single and layered documents with matching RGBA',
  {
    skip: !process.env.ASEPRITE && 'Set ASEPRITE to the executable to run the real CLI test',
  },
  (ctx) => {
    const exe = process.env.ASEPRITE;
    for (const separate of [false, true]) {
      const flags = separate ? ['--layers', 'examples/kettle.layers.json', '--shapes', recipe] : [];
      const { out, run } = bake(ctx, '--aseprite', exe, ...flags);
      const path = resolve(out, '../partial.png');
      const img = readPNG(src);
      for (let j = 3; j < img.data.length; j += 4) if (img.data[j]) img.data[j] = 1 + (j % 255);
      writeFileSync(path, PNG.sync.write(img));
      const r = run(path);
      assert.equal(r.status, 0, r.stderr);
      const copy = join(out, 'reopened.png');
      const cli = spawnSync(
        exe,
        ['-b', '--list-layers', join(out, 'sprite.aseprite'), '--save-as', copy],
        { encoding: 'utf8' },
      );
      assert.equal(cli.status, 0, cli.stderr);
      if (separate)
        assert.deepEqual(cli.stdout.trim().split(/\r?\n/), ['Base', 'Patina', 'Brass', 'Jewel']);
      same(img.data, readPNG(copy).data);
    }
  },
);

test('the skill stays explicit-only and its guides resolve inside the install tree', () => {
  const policy = readFileSync(join(skill, 'agents/openai.yaml'), 'utf8');
  assert.match(policy, /^  allow_implicit_invocation: false$/m);
  const guides = ['art', 'export', 'lighting', 'materials', 'quality', 'styles'];
  for (const file of ['SKILL.md', ...guides.map((name) => 'references/' + name + '.md')]) {
    const path = join(skill, file);
    const guide = readFileSync(path, 'utf8');
    for (const [, url] of guide.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
      if (/^https?:/.test(url)) continue;
      const dest = resolve(path, '..', url);
      assert.ok(dest.startsWith(skill + sep) && existsSync(dest), file + ' links to ' + url);
    }
  }
});

test('missing Aseprite CLI retains PNGs without leaving a project or temporary layers', (ctx) => {
  const { out, run } = bake(
    ctx,
    '--aseprite',
    resolve('tests/no-such-executable'),
    '--layers',
    'examples/kettle.layers.json',
  );
  const r = run();
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Aseprite export failed/);
  assert.ok(
    !readdirSync(out).some((file) => file.startsWith('.layers-') || file.endsWith('.aseprite')),
  );
  same(readPNG(join(out, 'sprite.png')).data, readPNG(src).data);
});
