# Native export

Node.js 20+ and npm are needed only for scripted output. Let `SKILL` stand for the directory containing this SKILL.md. Use the actual absolute path in commands below. Check whether `node_modules/pngjs` is already there. For a fresh installation, run once:

```sh
npm ci --prefix "SKILL" --ignore-scripts --no-audit --no-fund
```

If the skill folder is read-only, copy the skill into a disposable local tools directory, run the command there, and use that copy for export. No API keys are needed for the scripts.

Run from the artwork directory. The output folder must be new and its parent must exist.

```sh
node "SKILL/scripts/bake.mjs" --input redraw.png --size 120x160 --colors 36 --cutout --out pass-01
```

- Input is a PNG up to 32 megapixels. Omit `--size` to keep an existing native grid. Each side must be at most 1024 px and the total at most 262144 pixels. Mismatched aspect ratios require cropping or padding first. Sampling is nearest-neighbor at pixel centers.
- `--colors` is an upper bound on visible RGB colors, 2–256. Omit both `--colors` and `--palette` to preserve all sampled colors. For lighting alone, also omit `--size` and `--cutout`. RGB under zero alpha is cleared. Automatic median cut can lose small accents. For an exact selection, pass `--palette palette.json` with a JSON array such as `["#241523","#a85239","#ffd891"]`. With a fixed palette, the budget defaults to 256 and must cover the array. The report counts distinct RGB values across nonzero alpha.
- Alpha is sampled unchanged by default. `--cutout` thresholds at 128 for binary transparency. Keep partial alpha when needed for smoke or glass. Inspect a bright and a dark backing.
- For an editable, single-layer native copy, add `--aseprite "path/to/aseprite"` with the executable path. Keep the PNGs as well. Reopen and check dimensions. Do not describe this export as a part-separated file.
- For lighting add `--shapes relief.json` or `--height painted.png`. See [Lighting](lighting.md). Keep color and data maps separate.
- Outputs include `sprite.png`, `zoom.png`, `palette.json` with the colors actually used and `report.json`. A single-use color is a review cue. Inspect it before removal.

When an export changes, use a new output directory. Compare all variants at the same display size. Do not assume a new palette, grid, or design is approved for the host project.
