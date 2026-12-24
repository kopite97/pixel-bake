# Material recipes for pixel normals

A normal controls **where** a highlight travels. The finish controls **how strongly and broadly** the surface responds. Start from the final grid. Mark the object boundary and each change of plane, then separate raised geometry from painted markings. A stripe painted across a cylinder follows the same continuous slope. A raised rim needs a second profile.

## Select a surface

Use a name from the first column as the shape's `finish` or copy its numeric triple and adjust it. The channels in `material.png` are specular strength, roughness and emission, in that order. These values are starting points for the offline renderer. Depth examples assume features roughly 8–16 pixels wide.

| Finish | RGB fractions | Build the normal field | Test and correct |
| --- | --- | --- | --- |
| `skin` | 0.15, 0.75, 0 | Shallow cheek dome, depth 1–2. Carry one slope across blush, freckles and eye paint. Separate the nose bridge with a narrow tilted tube. | Drag across the gaze. Reduce nose depth if its highlight splits the face. |
| `hair` | 0.35, 0.45, 0 | Group locks into tubes along their length. Turn the axis in short segments. Keep stray strands in the color layer. | Chase one ribbon of light along each lock. Paint a continuous height ramp if joints sparkle. |
| `cloth` | 0.07, 0.90, 0 | Leave broad panels level. Raise a few tapered fold crests by 0.5–1, with a shallow adjacent trough. | If a weave flickers, remove thread-scale height changes. Keep print flat. |
| `leather` | 0.28, 0.57, 0 | Use a shallow tube along a strap. Round the rolled edge and recess the seam by 0.5. | Widen a razor-thin highlight with more roughness. Keep dyed panels on one plane. |
| `brass` | 0.80, 0.25, 0 | A vessel needs a smooth dome or cylinder. Overlay rims and rivets last. Use a narrow 1–2 px bevel beside flat plates. | A moving glint should cross each rim once. If it vanishes between pixels, soften the slope or increase roughness. |
| `wood` | 0.14, 0.72, 0 | Keep boards planar. Use a tube for round handles. Reserve negative depth for carved grooves across the grain. | Flatten alternating grain lines if they read like corrugations. |
| `stone` | 0.09, 0.84, 0 | Use broad facets and shallow chips, with a recessed mortar line only where the silhouette warrants it. | Hold the light low. Reduce depth if every pebble acquires a bright rim. |
| `glass` | 0.92, 0.14, 0 | Give a pane a level center and two narrow bevels. Use a dome for cabochons. Carry the source alpha through all maps. | Check the rim against both backings. Refraction and transmission require a separate renderer. |
| `ember` | 0.12, 0.60, 0.70 | Keep the luminous core nearly flat, with a rounded casing on its own profile. | Lower Intensity to isolate emission. Preserve color variation in the core. Emission adds local color only. |

## Worked example

On the [48 px studies](styles.md), the tower has a vertical axis. A 90° tube therefore gives horizontal curvature across its stripe. A narrower tube defines the lantern glass and the last small dome brightens its core. Save these three shapes as a JSON array to isolate the effect, or run the [complete recipe](../assets/styles/beacon.json) with the command in the style guide.

```json
[
  {"type":"tube","center":[25.5,26],"radii":[7,5.5],"angle":90,"depth":3.5,"finish":"stone"},
  {"type":"tube","center":[25.5,15],"radii":[2.5,4.5],"angle":90,"depth":2,"finish":"glass"},
  {"type":"dome","center":[25.5,14.5],"radii":[1.5,2],"depth":0.8,"finish":"ember"}
]
```

Inspect Normals at integer zoom. Flat pixels are near (128,128,255). On a raised dome, red decreases to the left and green rises toward the top. If a surface looks dented, inspect the depth sign. If only the vertical response flips in an engine, verify its green-channel convention. Keep map sampling linear and nearest-neighbor where discrete steps matter.

For a custom height map, paint a cross-section such as 128, 132, 136, 136, 132, 128 for a two-pixel raised strip. Reverse the increments for a groove. PixelBake compares opposite neighbors to estimate each slope. At a hard boundary shared by two painted objects, soften a sudden height jump or flatten the last two samples on each side to the same value. Painted heights span shape boundaries. Analytic shapes isolate them. Move the light from left to right, then top to bottom, with Flicker and Travel at zero. Fix direction and continuity before tuning the finish.
