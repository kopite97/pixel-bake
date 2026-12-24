# PixelBake

![A black-haired woman in an emerald gown on a balcony above a moonlit canal, with a clock tower and a domed observatory](examples/moonlit-balcony.png)

*Moonlit Balcony · 480 × 270 native pixels · 40 colors · 3× preview*

[한국어](README.ko.md) · [Skill](skills/pixel-bake/SKILL.md) · [Lighting guide](skills/pixel-bake/references/lighting.md)

PixelBake is a Codex skill for redrawing illustrations as pixel art and trying light on a still image. Invoke it explicitly with `$pixel-bake`. The [invocation policy](skills/pixel-bake/agents/openai.yaml) disables automatic selection, so other art requests can keep their usual workflow.

## Install and use

Ask Codex to install the skill from this repository.

```text
$skill-installer install https://github.com/kopite97/pixel-bake/tree/main/skills/pixel-bake
```

In the next turn, attach a reference or describe a new subject. Choose the stages you want.

```text
$pixel-bake Redraw the attached portrait at 132 × 176. Keep the eyes readable
in deep shadow. Compare the illustration, the pixel redraw and torch lighting.

$pixel-bake Keep this PNG at its native size and colors. Build normal and
material maps for the metal and leather. Show a moving light in an offline preview.
```

### Portrait defaults

For a new character portrait or redraw, PixelBake defaults to **132 × 176 px** and **up to 40 colors**. It keeps this grid during polish passes and presents a crisp 5× preview (660 × 880) with the native PNG. You can specify another size or palette. Existing sprites keep their native grid and colors for lighting alone.

Ask for “a 160 × 200 native portrait” to use that size across revisions. Asking for a slightly higher native resolution keeps the current proportions. Asking for a larger preview keeps the native PNG unchanged.

After [setup](#run-the-example), use `node skills/pixel-bake/scripts/bake.mjs --input redraw.png --portrait --out portrait-01` on a 3:4 redraw. To choose another grid, use a matching input ratio and pass a size such as `--portrait --size 160x200`. See the [export guide](skills/pixel-bake/references/export.md) for overrides and the [correction sequence](skills/pixel-bake/references/art.md#native-correction-sequence) for finishing the pixels.

### Matching characters and scenery

Use one native grid for both layers. Keep the character at 1:1 when placing it in a wider view. The [detailed treatment](skills/pixel-bake/references/art.md#shared-pixel-density) uses one-pixel trim, connected highlights and broad shadows. Its portrait and background each measured about **34%** neighboring color changes. Check `density.edgePercent` in each native export before compositing. Match the approved artwork by eye first. Open sky can stay quiet.

Use `--background --focus 249,182` to center the 5× detail preview near a character in the final frame. Compare `density.detailEdgePercent` across similar crops. This option leaves the native PNG intact.

### Background pixel density

Backgrounds default to **480 × 270 px**. Request any supported native size. Establish two measurements at the same depth, such as window size and frame thickness. When extending the street to 640 × 360, keep a 12 × 18 window and its one-pixel dividers intact and draw more surroundings. Simplify smaller features in the distance.

```text
$pixel-bake Draw a moonlit street. Match the portrait's line weight and shadow clusters.
$pixel-bake Extend the street to 640 × 360. Keep the camera and window sizes fixed.
```

Use `--background` for a finished 480 × 270 scene. For a larger master, `--origin X,Y` selects the upper-left source pixel of a native crop. These commands export a complete 640 × 360 master and its central 480 × 270 frame.

```sh
node skills/pixel-bake/scripts/bake.mjs --input street.png --background --size 640x360 --out wide
node skills/pixel-bake/scripts/bake.mjs --input street.png --background --origin 80,45 --out standard
```

Background mode guards against unintended resizing. Compare the central 5× `detail.png` with the portrait at equal magnification. A `coarse-grid` warning in `report.json` flags repeated pixel blocks across the entire frame. Use the [background guide](skills/pixel-bake/references/backgrounds.md) to verify object scale and detail by eye.

## Compare styles on one grid

![Ink, Noon, Dusk and Night versions of a lighthouse](skills/pixel-bake/assets/styles/comparison.png)

These four original 48 × 48 studies ship with the skill. **Ink** uses two colors and patterned midtones. **Noon** and **Dusk** both use 15 colors. Compare the heavy roof outline with the open sunlit edge. **Night** uses nine colors and a dithered beam. The [style guide](skills/pixel-bake/references/styles.md) links each native PNG and a matching surface recipe. The [Aseprite source](examples/beacon.lua) draws all four from pixel runs and stamps.

Follow the [art and correction guide](skills/pixel-bake/references/art.md) to check silhouette, stair rhythm, value grouping, ramps, selective outlines, anti-aliasing and texture. Review the native image after each change.

## Run the example

![A copper kettle in base colors, with its normal map, and under a warm point light](examples/stages.png)

*One 80 × 80 sprite, 19 base colors. Left to right, the original pixels, the normal map and one frame from the interactive light study.*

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
