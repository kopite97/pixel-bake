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

- [Art direction](skills/pixel-bake/references/art.md) covers the concept and redraw. These steps use the image tools available to Codex.
- [Export](skills/pixel-bake/references/export.md) covers grid fitting, palette control, alpha and optional single-layer Aseprite export. Color reduction is opt-in.
- [Lighting](skills/pixel-bake/references/lighting.md) covers painted height maps and hand-placed surface shapes. The light moves across the static sprite. Existing painted shadows stay in place.

## Run the example

Use Node.js 20+ and npm. The example starts with a finished sprite and needs no image model or API key.

```sh
git clone https://github.com/kopite97/pixel-bake.git
cd pixel-bake
npm ci --prefix skills/pixel-bake --ignore-scripts
node skills/pixel-bake/scripts/bake.mjs --input examples/kettle.png --shapes examples/kettle.json --out out
```

Open `out/preview.html` locally. Switch between **Base**, **Normals** and **Lit**. Drag to aim the light. Turn **Flicker** down to zero to see the reflections move at steady power. Turn **Travel** down as well to freeze the light. **Save PNG** exports the current view at native size.

Try editing a copy of the [surface shapes](examples/kettle.json) or supplying a [fixed palette](examples/accents.json) with `--palette`. Each run requires a new output directory. Keep private inputs, output files and project instructions outside this repository.

Run `node --test tests/bake.test.mjs` from the repository root to check export and rendering.
