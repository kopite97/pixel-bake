# PixelBake

[한국어](README.ko.md) · [Skill](skills/pixel-bake/SKILL.md) · [Lighting guide](skills/pixel-bake/references/lighting.md)

PixelBake is a Codex skill for redrawing illustrations as pixel art and trying light on a still image. Invoke it explicitly with `$pixel-bake`. The [invocation policy](skills/pixel-bake/agents/openai.yaml) disables automatic selection, so other art requests can keep their usual workflow.

![A copper kettle in base colors, with its normal map, and under a warm point light](examples/stages.png)

*One 80 × 80 sprite, 19 base colors. Left to right, the original pixels, the normal map and one frame from the interactive light study.*

## Install and use

Ask Codex to install the skill from this repository.

```text
$skill-installer install https://github.com/kopite97/pixel-bake/tree/main/skills/pixel-bake
```

In the next turn, attach a reference or describe a new subject. Choose the stages you want.

```text
$pixel-bake Redraw the attached portrait at 120 × 160. Keep the eyes readable
in deep shadow. Compare the illustration, the pixel redraw and torch lighting.

$pixel-bake Keep this PNG at its native size and colors. Build normal and
material maps for the metal and leather. Show a moving light in an offline preview.
```

## Compare styles on one grid

![Ink, Noon, Dusk and Night versions of a lighthouse](skills/pixel-bake/assets/styles/comparison.png)

These four original 48 × 48 studies ship with the skill. **Ink** uses two colors and patterned midtones. **Noon** and **Dusk** both use 15 colors. Compare the heavy roof outline with the open sunlit edge. **Night** uses nine colors and a dithered beam. The [style guide](skills/pixel-bake/references/styles.md) links each native PNG and a matching surface recipe. The [Aseprite source](examples/beacon.lua) draws all four from pixel runs and stamps.

Follow the [art and correction guide](skills/pixel-bake/references/art.md) to check silhouette, stair rhythm, value grouping, ramps, selective outlines, anti-aliasing and texture. Review the native image after each change.

## Run the example

Use Node.js 20+ and npm. The example starts with a finished sprite and needs no image model or API key.

```sh
git clone https://github.com/kopite97/pixel-bake.git
cd pixel-bake
npm ci --prefix skills/pixel-bake --ignore-scripts
node skills/pixel-bake/scripts/bake.mjs --input examples/kettle.png --shapes examples/kettle.json --out out
```

Open `out/preview.html` locally. Compare **Base**, **Normals** and **Lit**. In **Preset**, switch between moving Torch, high-contrast Chiaroscuro, neutral Studio, cool Moonlight and low Sunset. Drag to aim. Set **Flicker** to zero for steady power and **Travel** to zero as well to freeze the light. **Reset** restores the selected preset. **Save PNG** exports the current view at native size.

![Five lighting presets on the copper kettle](examples/lighting.png)

Use `--preset chiaroscuro` to start in deep shadow. Torch is the default. Optional `--torch X,Y` anchors a visible flame to existing opaque artwork in Torch mode. The [lighting guide](skills/pixel-bake/references/lighting.md) covers the loop and painted heights. The [material guide](skills/pixel-bake/references/materials.md) pairs nine finishes with normal shapes. For example, use `"finish":"brass"` for a curved rim or specify the original numeric triple. Existing painted shadows stay fixed.

Try editing a copy of the [surface shapes](examples/kettle.json) or supplying a [fixed palette](examples/accents.json) with `--palette`. Each run requires a new output directory. Keep private inputs, output files and project instructions outside this repository.

## Quality checks and editable layers

Each run writes [measurements and warnings](skills/pixel-bake/references/quality.md) to `report.json`. Inspect partial alpha, isolated pixel positions, rare colors and value range. Lighting runs also check normal vectors, slopes and map alpha. Warnings preserve the artwork. Add `--strict` to return exit code 2 after export on warnings. Processing errors return 1.

For a single layer, add `--aseprite "path/to/aseprite"`. For separated parts, use a Lua-enabled Aseprite executable and [layer rules](examples/kettle.layers.json).

```sh
node skills/pixel-bake/scripts/bake.mjs --input examples/kettle.png --shapes examples/kettle.json --preset chiaroscuro --aseprite "path/to/aseprite" --layers examples/kettle.layers.json --strict --out kettle-study
```

The kettle opens with Base, Patina, Brass and Jewel visible and three data maps hidden. The exporter reopens the file and checks the layers and full RGBA composite against the native export. Use [alpha masks](skills/pixel-bake/references/export.md#editable-aseprite-parts) to separate objects that share a color. Omit size, palette, color and cutout options for a native copy. Fully transparent RGB is cleared.

Run `node --test tests/bake.test.mjs` from the repository root. Set the `ASEPRITE` environment variable to the executable path to include the real CLI round trip. That test is skipped when the variable is absent.
