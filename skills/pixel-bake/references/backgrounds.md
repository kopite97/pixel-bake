# Backgrounds at a consistent pixel scale

## Fix the scale before composing

Start a new background at **480 × 270 native pixels** (16:9) unless the user or project specifies another grid. Treat dimensions as the extent of the view. Record the camera angle, horizon, ground contact, and the width or height of two recognizable features at a known depth. Reuse those measurements when the canvas changes. Keep an existing approved asset at its native scale when the request is only to relight or review it.

Use the approved character or scene at **1×** as a visual reference. For an illustration containing a person, compare the width of a face, trim or hand at the same depth. A 132 × 176 portrait crop can show just the upper body. Its canvas height gives no reliable full-body measurement. For a game environment, prefer the actual player sprite, collision grid or tile size. If none is available, establish a consistent scale in the first composition and state it.

When no earlier artwork is available, use the portrait treatment as a starting point. Keep thin lit contours one pixel wide, design connected shadow planes and concentrate single-pixel accents near the focus. Start around the portrait's 40 base colors, sharing ramps across related materials. Adjust for the scene and any supplied palette. Increasing the width alone should never multiply the palette or the amount of detail per object.

| Measure at native scale | Example for a street | Check on the next pass |
| --- | --- | --- |
| Object size | A 12 × 18 window and 36 px bay spacing on a front-facing wall | Same-depth bays retain those dimensions as the street extends. |
| Edge weight | One-pixel window dividers, two-pixel contact shadows | Avoid turning a divider into a thick bar when the canvas grows. |
| Cluster size | A gold reflection spans 2–4 connected pixels, with an occasional one-pixel glint | Group highlights by plane. Keep quiet walls free of scattered speckles. |
| Depth | Smaller windows with fewer divisions behind the street | Use perspective consistently. Reduce contrast, hue range and detail toward the distance. |

These measurements demonstrate the method. Adapt them to the subject. For a forest, use trunk width, branch thickness and the size of a leaf cluster. For an interior, use a stair riser and chair height. Match adjacent character art through deliberate steps, grouped shadows and a shared color ramp. A similar color count alone cannot establish scale.

## Change coverage without resampling

- **Larger frame.** Carry the approved native pixels into a larger canvas and draw the additional surroundings. To extend 480 × 270 to 640 × 360 symmetrically, place the original at (80,45) and paint the margins. Match vanishing lines, value groups and edge rhythms across the joins. Recheck the original area at 1×.
- **Smaller frame.** Select a native crop that protects focal details. If essential subjects would be lost, recompose them at their established scale. Changing only the width adds or removes side coverage.
- **Explicit camera or scale change.** A deliberate zoom changes object sizes. Establish new measurements and carry them into subsequent edits. For a larger preview alone, keep the native PNG and enlarge it by an integer.
- **Working from a large illustration.** Plan the native layout first, translate it to clean clusters on the chosen grid, then finish the [native correction sequence](art.md#native-correction-sequence). Treat a sampled model output as a draft. If a requested panorama exceeds the [export limits](export.md), draw adjoining native sections with shared guides and inspect seams at 1×.

## Export and verify

After [setup](export.md), run these examples on an already drawn 640 × 360 master. The middle command takes the standard frame from the master. The final command uses a custom aspect ratio.

```sh
node "SKILL/scripts/bake.mjs" --background --input street.png --size 640x360 --out wide
node "SKILL/scripts/bake.mjs" --background --input street.png --origin 80,45 --out standard
node "SKILL/scripts/bake.mjs" --background --input street.png --size 300x200 --origin 165,77 --out inset
```

A window at (295,158) in the master starts at (215,113) in the standard frame and at (130,81) in the inset. Its width, height and internal steps must remain identical. Use a shared fixed palette if reducing colors across related crops. Otherwise independent quantization can change adjacent clusters. Author relief, masks and torch coordinates on each final grid.

1. Verify the selected frame, source scale and [grid warning](quality.md) in `report.json`.
2. Compare the full native scene and an approved image at equal pixel magnification. `detail.png` enlarges a central 132 × 176 region (or the available area) at the portrait's 5× preview scale. Use `--focus X,Y` for an off-center feature. Compare [color changes](quality.md#pixel-density) on the unoccupied background and portrait before combining them. `zoom.png` fits the whole frame and can use a different scale.
3. Measure both chosen features again at the same depth. If a 12 × 18 window became 16 × 24 merely because the canvas grew, restore its native footprint and draw the missing street. Check foreground, middle distance and sky for unintended noise or blurred contours. A one-pixel grid can still contain incorrectly scaled objects.
4. Deliver the native PNG and preview with the canvas size and measurements checked. Report any uncertainty about scale when no reference exists.
