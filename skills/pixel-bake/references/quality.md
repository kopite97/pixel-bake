# Reading an export report

Every successful bake writes `report.json` and prints the same JSON to stdout. Inspect the native result after sampling, palette application and alpha handling. The renderer never changes these measurements. Compare variants on the same grid.

- Exit **0** means export succeeded. By default warnings are advisory.
- Add `--strict` to return **2** after writing all requested outputs if any warning is present. A clean strict run returns **0**.
- Exit **1** indicates a processing error such as an invalid recipe, an empty sprite or a failed Aseprite comparison. A late failure can leave PNGs in the new folder. Inspect stderr before using them.

Top-level `width`, `height`, `alpha`, `lighting`, `colors` and `singleUseColors` retain their original meanings. Colors count visible RGB triples across all nonzero alpha levels. The `quality` object adds the following measures. Each entry in `warnings` has a stable `code` and a human-readable `message`.

| Measure | Warning condition | What to do |
| --- | --- | --- |
| `visible` | Zero visible pixels stop export before the report | Recheck crop and the 128 cutout threshold. |
| `partialAlpha` | `partial-alpha` for any alpha from 1 through 254 | Inspect smoke, glass and antialiased contours on contrasting backgrounds. Use cutout only when binary edges are intended. |
| `isolated`, `isolatedExamples` | `isolated` if any visible pixel has no visible neighbor, including diagonals | Inspect the first eight [x,y] positions, zero-based from the upper left. Protect deliberate detached sparks. |
| `lumaRange` | `low-contrast` below 24 | Difference between maximum and minimum rounded (54R + 183G + 19B) / 256 across visible pixels. Inspect focal contrast separately. A dark silhouette can work against a bright backdrop. |
| `singleUseColors` (top level) | `rare-colors` at four or more colors used once when they account for at least 25% of the palette | Check each accent before merging. Preserve a deliberate eye glint. |
| `tilted` | `flat-relief` if no visible normal has XY magnitude above 0.02 | Check profile placement and scale, or confirm a flat plane was intended. |
| `invalidNormals` | `normal-vector` for any visible vector with negative Z or length error above 0.01 after decoding RGB as channel / 127.5 − 1 | Verify map encoding, depth and channel order. |
| `alphaMismatches` | `map-alpha` if any grid position differs in alpha between sprite and one or more maps | Regenerate all maps from the same final frame. Each position counts once. |

The last three metrics appear on lighting runs. A clean report can coexist with a broken contour, a misplaced highlight or a lost facial feature. Finish the [visual checks](art.md#native-correction-sequence) at native size.

For a deliberate failure case, pass an empty JSON array as `--shapes` on a visible sprite with `--strict`. The resulting normals are flat. Expect `quality.tilted` equal to zero, a `flat-relief` warning and exit 2. Substitute the supplied [beacon recipe](../assets/styles/beacon.json) on [Night](../assets/styles/night.png) for a clean comparison.

## Pixel density

Every export measures `density.edgePercent` on the final native image. Count each horizontal and vertical pair with two nontransparent pixels once. Divide the number with different RGB values by the number of eligible pairs, multiply by 100 and round to one decimal place. Alpha differences alone do not count. With no eligible pairs the result is `null`. Backgrounds also record `density.detailEdgePercent` on the native area shown in `detail.png`, before enlargement.

Compare like frames and check the [art guidance](art.md#shared-pixel-density). The detailed portrait and scenery baseline is about 34%. Measure the environment before adding a character. Compare areas with similar coverage, scale and palette across revisions. A checkerboard yields 100% and a solid fill yields 0%. Neither result alone determines style or quality, so the percentage does not trigger a strict warning.

## Background density

With `--background`, the report includes a `background` object. `origin` is the crop's upper-left source coordinate. `sourceScale` is 1 for a native frame or crop and the integer scale removed when recovering an exact enlargement. `detail` describes the selected sample and its preview scale.

`gridStep` measures the largest square block size that divides both dimensions and aligns with every visible horizontal and vertical RGBA change. Flat images give `null`. A value above 1 triggers `coarse-grid` and can indicate an enlarged sprite. An intentional block pattern can also trigger it, and even a single off-grid change can yield 1. Always compare [same-depth landmarks](backgrounds.md) at equal magnification to confirm the intended scale.
