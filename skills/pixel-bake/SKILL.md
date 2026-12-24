---
name: pixel-bake
description: Explicit-only illustration-to-pixel-art workflow for portraits, props and scenes. Includes native PNG export, palette cleanup, optional Aseprite export, surface maps and a portable interactive lighting study.
---

# PixelBake

Use this workflow only when the user explicitly requests PixelBake, such as `$pixel-bake`.
Do not adopt it as a default for future art requests or write its rules into another project.
Work in the user's language. Follow the host project's approved art direction, paths and asset rules.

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
