# Native export

Node.js 20+ and npm are needed only for scripted output. Let `SKILL` stand for the directory containing this SKILL.md. Use the actual absolute path in commands below. Check whether `node_modules/pngjs` is already there. For a fresh installation, run once:

```sh
npm ci --prefix "SKILL" --ignore-scripts --no-audit --no-fund
```

If the skill folder is read-only, copy the skill into a disposable local tools directory, run the command there, and use that copy for export. No API keys are needed for the scripts.

Run from the artwork directory. The output folder must be new and its parent must exist. Prepare the working image at the requested aspect ratio. For the default 3:4 portrait, run the following command.

```sh
node "SKILL/scripts/bake.mjs" --input redraw.png --portrait --out pass-01
```

For a requested 160 × 200 native portrait, prepare a 4:5 working image and carry the size override through the final export. Check the dimensions of `sprite.png` against the request.

```sh
node "SKILL/scripts/bake.mjs" --input portrait-4x5.png --portrait --size 160x200 --out custom-01
```

- `--portrait` sets the default grid to 132 × 176, the automatic palette budget to 40 colors and the preview to 5× (660 × 880). Explicit `--size` and `--colors` override their respective defaults. A supplied `--palette` takes precedence over the automatic palette budget. The preview still fits within 1536 px per side. After [native corrections](art.md#native-correction-sequence), run the same options on the edited native PNG in a new folder and inspect the result.
- Input is a PNG up to 32 megapixels. Omit `--portrait`, `--background` and `--size` to keep an existing native grid. Each output side must be at most 1024 px and the total at most 262144 pixels. Standard and portrait exports use nearest-neighbor sampling at pixel centers and require matching aspect ratios.
- `--colors` is an upper bound on visible RGB colors, 2–256. Omit `--portrait`, `--colors` and `--palette` to preserve all sampled colors. For lighting alone, also omit `--size` and `--cutout`. RGB under zero alpha is cleared. Automatic median cut can lose small accents. For an exact selection, pass `--palette palette.json` with a JSON array such as `["#241523","#a85239","#ffd891"]`. With a fixed palette, the budget defaults to 256 and must cover the array. The report counts distinct RGB values across nonzero alpha.
- Alpha is sampled unchanged by default. `--cutout` thresholds at 128 for binary transparency. Keep partial alpha when needed for smoke or glass. Inspect a bright and a dark backing.
- For an editable single-layer native copy, add `--aseprite "path/to/aseprite"`. For separated parts add `--layers parts.json` as described below.
- For lighting add `--shapes relief.json` or `--height painted.png`. See [Lighting](lighting.md). Keep color and data maps separate.
- Outputs include `sprite.png`, `zoom.png`, `palette.json` with the colors actually used and `report.json`. Read the [measurements and warnings](quality.md). Optional `--strict` returns 2 on warnings and leaves the exports available.

## Background export

Use `--background` for a [density-preserving background](backgrounds.md). It defaults to 480 × 270 and keeps the source palette unless you specify `--colors` or `--palette`. Choose either `--background` or `--portrait` for one export.

```sh
node "SKILL/scripts/bake.mjs" --input street.png --background --out street-01
node "SKILL/scripts/bake.mjs" --input composite.png --background --focus 249,182 --out scene-01
```

By default the 5× detail preview uses a centered 132 × 176 sample or the available area. `--focus X,Y` moves the sample to a point in the final native frame after cropping. Coordinates start at (0,0) in the upper left. The sample stays inside the frame near an edge. The native image and full preview remain unchanged. Check [density](quality.md#pixel-density) for the full frame and sample.

Use `--size WxH` for a custom frame. Supply art at that exact size or an exact integer enlargement with uniform pixel blocks. A larger master can supply a 1:1 crop with `--origin X,Y` measured from the upper left in source pixels. An explicit origin always selects a native crop. Out-of-bounds crops, implicit resizing and incompatible input sizes fail before writing. For an extension, draw the new area on the master first. The export includes `detail.png` for comparing pixel scale.

## Editable Aseprite parts

Use an Aseprite CLI build with Lua support for separated layers. Start with the accepted native grid. Read its palette and mark which pixels belong to each part. On [Noon](../assets/styles/noon.png), the [bundled rules](../assets/styles/noon.layers.json) separate warm painted surfaces and the lamp color.

```json
[
  {"name":"Red paint","colors":["#9c3146","#f15b39"]},
  {"name":"Lamplight","colors":["#ffcd56"]}
]
```

```sh
node "SKILL/scripts/bake.mjs" --input "SKILL/assets/styles/noon.png" --shapes "SKILL/assets/styles/beacon.json" --layers "SKILL/assets/styles/noon.layers.json" --aseprite "path/to/aseprite" --out editable
```

- Give each of 1–32 rules a unique name up to 64 characters and exactly one selector. The four names `Base`, `Elevation`, `Normal` and `Material` are reserved.
- A `colors` array selects every occurrence of those RGB triples on the **exported** grid. For repeated colors on separate objects, use a rule such as `{"name":"Door","mask":"door.png"}` instead. Mask paths resolve relative to the JSON file. Use a same-size PNG with alpha ≥128 inside the selection and transparent pixels outside. A fully opaque grayscale mask selects the entire sprite. The mask never replaces the source alpha.
- Rules run bottom to top. Unselected pixels remain on Base when present. Empty or overlapping selections and partitions with fewer than two visible parts fail before writing. Each visible pixel belongs to exactly one layer, including partially transparent pixels. A flattened source supplies no hidden artwork behind a moved part.
- Lighting runs with `--layers` add hidden Elevation, Normal and Material layers. Keep them hidden for color export. Editing them in Aseprite does not update a previously generated HTML file.
- The CLI reopens `sprite.aseprite` in a second process. For split exports it checks layer order, names, visibility and each cel against the expected pixels. Both export modes compare the rendered dimensions and every RGBA byte against `sprite.png`. Omit resizing, color reduction and cutout for a native copy. As for any export, hidden RGB under zero alpha is cleared.

When an export changes, use a new output directory. Compare all variants at the same display size. Do not assume a new palette, grid, or design is approved for the host project.
