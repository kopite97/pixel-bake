# Surface maps and light studies

## Choose the light

For a single still, an image edit can bake a fixed key, rim and grade. Keep that file separate. For dynamic lighting, start from neutral local colors when possible. A prelit input retains painted shadows when the light moves. Disclose that limitation.

Choose a starting rig with `--preset` alongside `--shapes` or `--height`. The standalone viewer embeds every preset and uses a point light. Mist and bloom are screen-space effects. Painted shadows stay fixed.

| Preset | Light and motion | Use |
| --- | --- | --- |
| `torch` (default) | Warm, drifting point and irregular flicker in an eight-second loop | Watch a highlight move across a rounded surface. Add `--torch X,Y` for a rooted flame. |
| `chiaroscuro` | Low ambient fill, concentrated upper-left key, strong falloff and vignette | Let shadow cover most of a face while protecting the gaze and a few hair shapes. |
| `studio` | Broad neutral frontal fill with no bloom | Inspect normals and palette separation. |
| `moonlight` | Cool upper-right light, strong rim and mist | Check the outer silhouette against a dark field. |
| `sunset` | Low orange side light from beyond the right edge | Trace warm grazing highlights on ridges. |

Changing **Preset** starts that rig at time zero in Lit. **Reset** restores the selected rig's defaults. Each starts still except Torch. Increase Travel or Flicker to animate any rig. Tint blends toward the preset's color. The optional flame and its anchor appear only under Torch and yield to manual aiming.

## Author relief at the chosen size

Inspect the final grid, mark silhouettes and estimate surface centers and extents. Coordinates start at the upper left. Pixel (0,0) has its center at (0.5,0.5). Write a local JSON array, adapting all numbers to this image. For example, a metal button centered on a 32 × 32 icon:

```json
[
  {"type":"dome","center":[16,16],"radii":[13,12],"depth":7,"finish":[0.75,0.3,0]},
  {"type":"facet","center":[16,16],"radii":[4,5],"depth":2,"finish":[0.9,0.2,0.15]}
]
```

- A `dome` models cheeks, vessels or curved armor. A `tube` is a horizontal cylinder useful for locks, piping or fingers. Rotate it clockwise with `angle` in degrees. A `facet` is a diamond with four planes. Use several short segments along a curved lock. Last overlapping shape wins. Depth is in pixel units. Negative values give recesses.
- `finish` accepts a [material name](materials.md) such as `"brass"` or a triple of specular strength, roughness and emission, each 0–1. The name controls the response. Select geometry and depth separately.
- For complex surfaces, supply a hand-authored native-size grayscale PNG via `--height`. It overrides shape depths but keeps their finishes. Four red-channel levels represent one pixel of depth. Avoid using color luminance as a height map. Flatten the background and remove false bevels on painted markings.
- `elevation.png` stores the height view, encoded as 128 + 4 × depth for analytic relief, clipped to 0–255. `normal.png` encodes unit normals as RGB, X right, Y up, Z toward the viewer. Normals use full precision analytic heights and stop at shape boundaries. `material.png` packs finish values in RGB. Treat maps as linear data and confirm Y orientation if importing into an engine.

## Check the standalone viewer

Open `preview.html` offline. Compare Base, Normals and Lit. Pause and drag the light around the face or object. Set Flicker to zero with Travel enabled to isolate highlight movement. Set both to zero for a stationary light. With a torch, use subtle changes in position and brightness driven by the same flame motion. For a visible flame add `--torch 6,55`, replacing the numbers with its center in native pixels. Use an opaque background with a bare torch holder. This adds a procedural flame on visible pixels, preserves alpha and anchors the point light there. Omit the flag for an unmarked light source. The subject stays still.

Check that the specular lobe follows the light, transparent holes stay clear and highlights do not erase small detail. Verify that the loop returns to the same frame after eight seconds. If a browser check is unavailable, say which render logic and files were checked instead.
