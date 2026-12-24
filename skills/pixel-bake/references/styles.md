# Beacon style plates

![Four enlargements of one island beacon at the same scale](../assets/styles/comparison.png)

These original PixelBake studies share a 48 × 48 grid. The strip shows 5× nearest-neighbor copies. Use the linked native PNGs for sampling. Each was drawn from pixel runs, stamps and palette indices. The reproducible Aseprite source lives in the repository at `examples/beacon.lua`. All four PNGs and their [sample relief](../assets/styles/beacon.json) travel with the skill.

| Left to right | Visible RGB colors | What to compare | Try this correction |
| --- | ---: | --- | --- |
| [Ink](../assets/styles/ink.png) | 2 | Dark disc, pale tower, patterned sky and rock. The tower stripe becomes a solid bar. | Clear the pattern around the pennant. Keep the light openings under the roof readable. |
| [Noon](../assets/styles/noon.png) | 15 | Dark continuous roof edge, framed red band and broad water streaks. Strong separation works at icon scale. | Trace the left wall below the gallery. Keep each change in width aligned with its opposite edge. |
| [Dusk](../assets/styles/dusk.png) | 15 | The outline opens against the sky. Peach light and purple shadows join distant forms. Reflections borrow the sky ramp. | If the roof dissolves, lower the value of its shadow plane before restoring an outline. |
| [Night](../assets/styles/night.png) | 9 | Cool stepped sky, checker transitions and a cone of light. Warm roof and lamp punctuate the blue field. | Toggle the beam texture near the gallery. Clear busy pixels first if the lit window disappears. |

**Comparison exercise.** Fix the crop. Compare Noon and Dusk in grayscale. Both have fifteen colors. Observe how a continuous border changes the apparent thickness of the tower. Next compare Ink and Night at 1×. Judge where a checker reads as a third value and where individual dots remain distinct.

For a lighting exercise, replace SKILL with the directory containing SKILL.md. Run from a writable working directory after [setup](export.md).

```sh
node "SKILL/scripts/bake.mjs" --input "SKILL/assets/styles/night.png" --shapes "SKILL/assets/styles/beacon.json" --preset moonlight --out beacon-study
```

All four share the same landmarks, so the recipe works on each plate. The flat sky and sea keep their painted lighting, including the beam in Night. To study clean dynamic highlights, start with Noon and compare Studio to Torch.
