# Art direction and redraw

Use the image tool available in the current environment. The helper scripts never call a model.

## From a brief

- Establish intended display size and crop first. Pick a few features that must survive at native scale. For a portrait these can be the eye line, hairstyle, clasp and held object. For an environment they can be a doorway, negative space and a foreground silhouette.
- Make one clean illustration per subject. Keep a consistent viewing angle, pose, proportions, line weight, and material hierarchy across related assets. For a series, carry forward an approved reference and shared palette.
- For relighting, request soft neutral illumination, readable local colors and little directional shadow. For a cutout, request real transparent output and inspect the alpha in holes and around the outline. A painted checkerboard is opaque.
- Compare the concept with the brief. Preserve distinctive details. Do not introduce a new character design when the user asked for a lighting change.

## From the selected illustration

Use the approved image as the edit input. A starting prompt to adapt:

> Redraw this exact subject on a native [width × height] pixel grid. Preserve [identity, pose, landmarks, costume, crop]. Resolve each lock, fold or panel as connected hard-edged clusters. Use deliberate stair steps, selective dark contours and a small set of value planes per material. Preserve [priority accents]. Keep [background or alpha]. No grid overlay, lettering or soft painted edges.

Evaluate the AI result as a candidate. Compare eye and mouth positions, finger count, overlap, handedness, hinges and proportions. Select the version whose shape still reads in grayscale. If it only has a pixel filter, request larger contiguous clusters and less texture before sampling.

## Final pass

- Choose the smallest grid that preserves the required detail. Compare two sizes at equal display height if uncertain. Try an integer scale for presentation.
- For example, 120 × 160 can hold a face, hands and a prop. 96 × 128 gives larger steps. Neither is mandatory.
- Inspect both original and zoomed exports. Use a native pixel editor for broken contours or lost highlights when available. Reserve isolated pixels for intentional accents. Keep fabric broad, polished metal edge highlights narrow, and facial shadows legible.
- After any native edit, regenerate the maps against that grid. Preserve the source name, seed if available, accepted prompt, palette and shape recipe with the private deliverables when reproducibility matters.
