# Art direction and redraw

Use the image tool available in the current environment. The helper scripts never call a model.

## From a brief

- Establish intended display size and crop first. Pick a few features that must survive at native scale. For a portrait these can be the eye line, hairstyle, clasp and held object. For an environment they can be a doorway, negative space and a foreground silhouette.
- If the user wants a concept, make one clean illustration per subject. For a finished pixel portrait alone, start directly with the pixel treatment. Keep a consistent viewing angle, pose, proportions, line weight, and material hierarchy across related assets. For a series, carry forward an approved reference and shared palette.
- For relighting, request soft neutral illumination, readable local colors and little directional shadow. For a cutout, request real transparent output and inspect the alpha in holes and around the outline. A painted checkerboard is opaque.
- Compare the concept with the brief. Preserve distinctive details. Do not introduce a new character design when the user asked for a lighting change.

## From the selected illustration

Use the approved image as the edit input. A starting prompt to adapt:

> Redraw this exact subject on a native [width × height] pixel grid. Preserve [identity, pose, landmarks, costume, crop]. Resolve each lock, fold or panel as connected hard-edged clusters. Use deliberate stair steps, selective dark contours and a small set of value planes per material. Preserve [priority accents]. Keep [background or alpha]. No grid overlay, lettering or soft painted edges.

Evaluate the AI result as a candidate. Compare eye and mouth positions, finger count, overlap, handedness, hinges and proportions. Select the version whose shape still reads in grayscale. If it only has a pixel filter, request larger contiguous clusters and less texture before sampling.

## Shared pixel density

For a detailed three-quarter portrait and a wide setting, use the following starting points. Honor the user's subject, camera and palette. Change framing independently of the scale of details.

| Native feature | Character | Environment |
| --- | --- | --- |
| Scale | In a 132 × 176 portrait try a 28–32 px face across the eye line, a 9–12 px nearer upper lash and a one-pixel catchlight. | In a 480 × 270 scene keep the same face size for that camera distance. Try 12–16 px lit openings with one-pixel mullions at middle distance. |
| Edges | Connect the silhouette, taper one-pixel strands into solid locks and break rim light where planes turn away. | Outline roof breaks selectively, stagger masonry joints and taper narrow glints on metal. Keep silhouettes readable through the gaps in the hair. |
| Color groups | Start with two or three broad values per material. Reserve small 2–4 px highlights for eyes, jewelry or seams. | Share shadow and accent ramps. Place clusters on lit foliage, cut stone, glass and broken water reflections. Simplify the horizon. |

Bake the portrait and the background separately at native size. In this treatment both complete frames measured **33.8%** [neighboring color changes](quality.md#pixel-density). Use about 34% as a guide for comparably detailed compositions. A transparent cutout, an open sky and a close-up of ornament can give very different values. Use the same kind of frame for comparisons.

When the scene feels sparse, add structure where the material calls for it. Articulate a roof with staggered tile edges, subdivide lit windows, separate overlapping leaves or split water highlights into short horizontal strokes. When it feels busy, merge similar shades into larger planes, simplify distant windows and remove competing glints behind the face. Preserve calm shapes even if the percentage differs. Inspect both sizes again after palette changes.

## Portrait size and final pass

- Default new character portraits to **132 × 176** and a budget of **40 colors**. For a free composition, plan the silhouette inside 3:4 before drawing. Protect the crown, gaze and any key prop. If a reference has a different shape, recompose or pad a working copy. Preserve a required crop or aspect ratio with a matching grid.
- Use the same native size for polish passes. At 1×, the direction of the gaze, the mouth and the hand pose should read. At 5×, individual steps should form deliberate curves. Group hair into locks and satin into connected bands. If the face looks airbrushed, merge similar shades into planes and rebuild the eye and mouth clusters by hand. A clean numerical report alone cannot assess this.
- For [backgrounds](backgrounds.md) preserve the scale of landmarks and the spacing of detail as the view changes. Default to 480 × 270. For other assets select a grid appropriate to their display size. Honor explicit dimensions and established project grids.
- Inspect both original and zoomed exports. Use a native pixel editor for broken contours or lost highlights when available. Reserve isolated pixels for intentional accents. Keep fabric broad, polished metal edge highlights narrow, and facial shadows legible.
- After any native edit, regenerate the maps against that grid. Preserve the source name, seed if available, accepted prompt, palette and shape recipe with the private deliverables when reproducibility matters.

## Native correction sequence

Work on a duplicate. Record the target background, apparent size and two or three features to protect. For the [beacon plates](styles.md), those are the pennant, lit window and tapered tower. A portrait might need the gap between fringe and eyebrow, the gaze direction and a single earring. Judge readability at 1× before counting pixels at 6–10×.

### 1. Silhouette, weight and negative space

Fill the subject with one dark value on a light backing. For opaque art, temporarily merge its internal colors. Check the line of action and the contact patch under the feet or object. A tangent where two contours touch for one pixel can fuse a hand to a hip. Open a one-pixel channel or overlap the hand decisively by two pixels. Repeat on a dark backing to catch pale fringes. Check the bounding box, center of mass and registration point after each change.

### 2. Edge rhythm and corners

Read a contour as lengths of horizontal runs between vertical steps. A straight shallow line can repeat 2,2,2,2 or 2,3,2,3 for a fractional slope. An accelerating arc might use 5,3,2,1,1 then turn the corner and exchange axes. A sequence like 4,2,3,1 that puts a bump in the curve deserves a second look. Move the offending endpoint one pixel and trade length with its neighbor. Preserve the endpoints. Compare the outline against the mirrored view.

A double-thick elbow happens when both adjoining runs include the corner of a diagonal. Erase the extra inside pixel and inspect at 1×. Keep heavier contact edges under load. Thin the light-facing side first. Trace both edges of narrow bars to catch alternating apparent widths. Preserve symmetry only where the object requires it.

### 3. Clusters and value hierarchy

A cluster is a connected patch of one color. Large patches define planes, medium ones describe turns and overlaps, small ones mark accents. Squint or temporarily remap the image to three values. Keep the focal boundary readable in this reduction. If the brightest and darkest pixels meet everywhere, merge background extremes toward the middle and reserve one high-contrast pair for the focal point.

Remove a noisy patch, restore the dominant plane, then add back only accents that explain a seam, glint or change of direction. A single white eye glint can matter more than a dozen texture marks. Toggle the edit at native size. If a colored seam disappears in grayscale, change the value on just one side before widening the seam.

### 4. Light, ramps and hue

Draw the key direction in the margin. Group planes according to how much they face that light. Keep cast shadows attached to the blocking object and narrower at contact. Concentric bands around every outline create pillow shading. Replace them with one shadow mass on the turned side, leave the opposite edge open, then place a small reflected-light strip inside the shadow. Keep that strip dimmer than the main lit plane.

Build a ramp from a local midtone. Choose a shadow with a hue influenced by the environment and a lighter step influenced by the key. In warm sun with blue sky fill, try a violet shadow and a cream light. Compare neighboring materials in grayscale. Reuse a shared dark where forms should join. Separate similar midtones where they must part. Merge almost-identical swatches only after testing the affected regions together. For relighting, reserve the strongest directional accents for the viewer.

### 5. Selective outline, anti-aliasing and texture

Darken overlaps and the unlit contour. On the lit edge, trade black for a local shadow hue or let the fill meet a contrasting sky. Parallel one-pixel stripes following every stair create banding. Break the shorter stripe into tapered wedges, offset its ends and compare the perceived curve. When the design allows anti-aliasing, place one intermediate opaque color on the inside of the longest abrupt step. Avoid ringing the whole edge. Check cutouts on two backgrounds before retaining any outer transition pixels.

Dithering mixes neighboring values optically at display size. Start with a 2×2 tile using one foreground pixel for 25% coverage, opposite corners for 50%, three for 75%. Keep phase consistent within a plane and taper the patch. A checker competes with eyes, thin poles and lettering. Clear a one-pixel buffer around those details. If the display shimmers while scrolling, replace alternating dots with short broken clusters or one intermediate swatch. For grain, align clusters with the surface. Rotate them at a fold and leave quiet areas beside the focal point.

### 6. Recheck in context

Compare the saved sprite with the duplicate at equal scale on the intended backdrop. Read [quality metrics](quality.md), sample any reported positions, and classify each exception. Correct a single issue per pass so a lost accent can be traced to its edit. Recheck silhouettes after palette changes and regenerate maps after moving geometry. Confirm that relief follows the form when the light crosses the center.
