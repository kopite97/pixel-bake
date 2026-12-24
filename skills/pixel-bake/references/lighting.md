# Surface maps and light studies

## Choose the light

For a single still, an image edit can bake a fixed key, rim and grade. Keep that file separate. For dynamic lighting, start from neutral local colors when possible. A prelit input retains painted shadows when the light moves. Disclose that limitation.

For chiaroscuro, let shadow cover much of the face but protect the gaze and a few hair shapes. Prefer localized warm falloff for a torch, directional light for sunset. Preserve the palette in highlights. Add rim, bloom, edge darkening, haze or grading only where they help. The browser study uses a moving point light. Its mist control is a screen-space approximation.

## Author relief at the chosen size

Inspect the final grid, mark silhouettes and estimate surface centers and extents. Coordinates start at the upper left. Pixel (0,0) has its center at (0.5,0.5). Write a local JSON array, adapting all numbers to this image. For example, a metal button centered on a 32 × 32 icon:

```json
[
  {"type":"dome","center":[16,16],"radii":[13,12],"depth":7,"finish":[0.75,0.3,0]},
  {"type":"facet","center":[16,16],"radii":[4,5],"depth":2,"finish":[0.9,0.2,0.15]}
]
```

- A `dome` models cheeks, vessels or curved armor. A `tube` is a horizontal cylinder useful for locks, piping or fingers. Rotate it clockwise with `angle` in degrees. A `facet` is a diamond with four planes. Use several short segments along a curved lock. Last overlapping shape wins. Depth is in pixel units. Negative values give recesses.
- `finish` contains specular strength, roughness and emission, each 0–1. Start around [0.15,0.75,0] for skin, [0.35,0.45,0] for hair and [0.8,0.25,0] for brass. Preserve broad cloth planes. Do not assign eye glow unless intended.
- For complex surfaces, supply a hand-authored native-size grayscale PNG via `--height`. It overrides shape depths but keeps their finishes. Four red-channel levels represent one pixel of depth. Avoid using color luminance as a height map. Flatten the background and remove false bevels on painted markings.
- `elevation.png` stores the height view, encoded as 128 + 4 × depth for analytic relief, clipped to 0–255. `normal.png` encodes unit normals as RGB, X right, Y up, Z toward the viewer. Normals use full precision analytic heights and stop at shape boundaries. `material.png` packs finish values in RGB. Treat maps as linear data and confirm Y orientation if importing into an engine.

## Check the standalone viewer

Open `preview.html` offline. Compare Base, Normals and Lit. Pause and drag the light around the face or object. Set Flicker to zero with Travel enabled to isolate highlight movement. Set both to zero for a stationary light. With a torch, use subtle changes in position and brightness driven by the same flame motion. For a visible flame add `--torch 6,55`, replacing the numbers with its center in native pixels. Use an opaque background with a bare torch holder. This adds a procedural flame on visible pixels, preserves alpha and anchors the point light there. Omit the flag for an unmarked light source. The subject stays still.

Check that the specular lobe follows the light, transparent holes stay clear and highlights do not erase small detail. Verify that the loop returns to the same frame after eight seconds. If a browser check is unavailable, say which render logic and files were checked instead.
