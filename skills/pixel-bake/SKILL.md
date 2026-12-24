---
name: pixel-bake
description: Explicit-only illustration-to-pixel-art workflow for portraits, props and scenes. Includes native PNG export, palette cleanup, optional Aseprite export, surface maps and a portable interactive lighting study.
---

# PixelBake

Use this workflow only when the user explicitly requests PixelBake, such as `$pixel-bake`.
Do not adopt it as a default for future art requests or write its rules into another project.
Work in the user's language. Follow the host project's approved art direction, paths and asset rules.

## Match character and background density

For new pixel characters and scenery, start with [one shared native grid](references/art.md#shared-pixel-density). Draw one-pixel contours, small connected highlights and broad shadow shapes. Aim for **about 34%** neighboring RGB changes in each finished frame for this treatment. An approved reference, camera distance or explicit style overrides this starting point. Keep requested dimensions independent of this measure.

1. Measure the complete portrait and the environment with the character hidden separately. Compare `density.edgePercent` in both [reports](references/quality.md#pixel-density). The composite has its own value. Review equivalent subjects at 1× and 5× before adjusting.
2. Keep character pixels on a separate layer at 1:1. Move by whole pixels. Avoid fitting the portrait to the scene height. For a different pose, redraw at the same face and trim scale. Keep landmarks clear of the silhouette.
3. Export the composite with `--background --focus X,Y` near the character. Check the face, hair tips and nearby architecture in `detail.png`. Preserve quiet areas. Never scatter pixels or apply a uniform filter to hit a percentage.

## Backgrounds and environment art

For a new background or scene redraw, read [Backgrounds](references/backgrounds.md) and [Art direction](references/art.md). **Keep pixel density consistent before choosing the canvas size.** Start at **480 × 270 native pixels** unless the user or project sets another size. Use `--background` for export and carry an explicit `--size WxH` through revisions. Use the background grid for scenes containing characters.

1. Compare the approved artwork at 1×. Record two same-depth feature measurements, edge thickness and the size of typical highlight clusters. Match these throughout the scene. Use perspective and simpler distant shapes for depth.
2. Change coverage by extending, cropping or recomposing the scene. Keep the original objects at their native scale unless the user requests a camera or scale change. Draw missing areas and preserve shared landmarks. Keep preview enlargement separate.
3. Compare `detail.png` and the reference at the same magnification. Verify the measurements and check `report.json` for a coarse grid before delivery. Include the actual dimensions and the scale checks in the handoff.

## Default for pixel character portraits

For a new character portrait or redraw without a specified size, start at **132 × 176 native pixels** (3:4), **up to 40 visible RGB colors** and a **5× nearest-neighbor preview** (660 × 880). Use `--portrait` in the [export step](references/export.md).

- **Requested dimensions take priority.** Pass the user's width and height as `--portrait --size WxH` on every pass. For one specified side, derive the other from the chosen aspect ratio. Compose or pad a working copy to match the target without stretching.
- **Revisions inherit the latest agreed grid.** For a relative resolution change, adjust that grid proportionally and state the new dimensions. For example, a small increase from 132 × 176 could use 144 × 192. Rework details on the new grid. A request for higher craftsmanship alone keeps the grid unchanged.
- **Preview only.** When asked to enlarge the displayed image, scale the finished PNG by an integer with nearest-neighbor sampling and keep the native file unchanged.

1. Respect the chosen aspect ratio, palette and project requirements. Keep existing pixel assets unchanged for native export, review or lighting alone. Choose prop grids separately.
2. Treat any large illustration as working material. For a pixel-art-only request, go directly to a pixel redraw candidate. Finish the [native correction sequence](references/art.md#native-correction-sequence), especially eyes, hair, fingers and thin trim. Correct any soft gradients, broken stair steps or scattered color noise at native size before delivery.
3. Check `report.json` against the target and inspect both PNGs. Lead with the crisp integer enlargement of the **finished pixels** and link `sprite.png` at native size. Show the concept or high-resolution intermediate in the final answer only when requested. Label the preview scale separately from the native grid.

## Pick the requested work

- **Concept or redraw** — Read [Art direction](references/art.md). Compare [style plates](references/styles.md) when choosing a treatment. Establish identity and composition, then use an available image generation tool for the requested visual stages. Keep each accepted image as a separate input for the next edit.
- **Native pixel asset** — Read [Export](references/export.md) and the [correction sequence](references/art.md#native-correction-sequence). Inspect the redraw, fit the native grid and review the [quality report](references/quality.md). For editable parts, choose palette groups or author masks and verify the reopened Aseprite file.
- **Interactive lighting** — Read [Lighting](references/lighting.md), [Material recipes](references/materials.md) and [Export](references/export.md). Use the selected native frame. Author relief and material regions for this subject, inspect the maps and choose the requested preset. Keep the character still unless movement was requested.
- **Review only** — Inspect the supplied stages and any existing [quality report](references/quality.md). Report visible issues at native and display size. Do not regenerate the art.

For a complete study, follow these stages in order. Stop at the requested deliverable. A concept does not need maps. A lighting-only request should preserve the source frame. Do not impose one example's palette, genre, grid, light color or aspect ratio.

## Operating rules

1. Read the actual source images and identify the defining silhouette, face or focal detail, materials, and any required asymmetry. Reuse the user’s stated constraints. Ask only when an essential source or decision is missing.
2. Keep private artwork, prompts containing project details and generated artifacts in a user-approved local location. Never put them in the installed skill or its public repository. Use new output folders for iterations. Leave production assets unchanged unless the request includes integration.
3. Use local scripts only for the requested export, map or preview stages. Resolve paths relative to this SKILL.md. If AI image tools are unavailable, explain which visual stages could not be made and continue with any supplied artwork. A sampled thumbnail alone does not complete an artistic redraw.
4. Hold composition constant for lighting comparisons. Inspect at 1× and integer zoom. Check anatomy or object contours, tiny highlights, stray pixels, transparent edges and palette count. Review each export warning against the brief. Keep intentional accents and transparency. If something fails, fix the smallest affected region, then check the original acceptance criteria again.
5. Deliver the selected assets, a viewable comparison when appropriate, and the standalone HTML for interactive requests. Include the native dimensions, visible color count, material assumptions and any missing checks. Distinguish baked shadows, painted or analytic relief and actual runtime shading. An offline preview does not establish engine integration.
