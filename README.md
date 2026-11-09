# Fréchet Curve Matching and Morphing

An interactive scientific explorer for **INFO-F420 — Computational Geometry**, Université libre de Bruxelles. Individual project by **Tibo Stans**, Professor Stefan Langerman. Preliminary edition: 9 November 2026; peer-feedback deadline 11 November, final deadline 25 November 2026.

The main subject is Har-Peled, Raichel and Robson, *The Fréchet Distance Unleashed: Approximating a Dog with a Frog* (SoCG 2025), read with [corrected arXiv v4](https://arxiv.org/abs/2407.03101v4), including its benchmarking erratum. The [2026 exact-distance follow-up](https://doi.org/10.4230/LIPIcs.SoCG.2026.35) supplies context; its exact algorithm is not implemented here.

## Open the project

**Double-click `dist/index.html`**, or drag it into a standard desktop browser. It is a self-contained file: no server, internet, package installation or runtime build is required. CSS, JavaScript, measured experiment records and a downloadable source ZIP are embedded. External bibliography links require internet only when followed.

Alternatively, serve the same file locally:

```sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. The local preview was verified in the browser. The automation browser blocks `file://` navigation by policy; direct-disk execution therefore still needs a manual check. Structural checks confirm there are no external scripts, styles, fonts, imports or network-dependent runtime operations.

## Use the explorer

- Select one of eight examples; switch between classical discrete, retractable discrete and actual vertex–edge (VE) matching.
- Drag control points, or focus a vertex and use arrow keys. Shift moves farther; Delete removes a vertex. Add points to either curve with the editor modes. Undo and Restore are available.
- Play/pause/reset or step through the actual reconstructed correspondence. Inspect portals, directed graph edges, visited states and leash lengths in parameter space.
- The diagonal checkbox selects three-move discrete Fréchet or the paper's two-move convention. Compare only the same convention.
- Raw VE can backtrack. The UI separately reports a continuous lower bound and the width of a valid monotone repair. A violet dashed path shows that repair. Numerical agreement is not an exact-arithmetic certificate.
- Subdivide both curves, inspect monotone morphing, or run vertex-restricted starting-point/orientation alignment of closed loops.
- Export/import curve JSON, download the source archive, and run fresh mathematical benchmarks in your browser.

### A two-minute demonstration

1. **Uneven sampling**: VE is zero on an identical straight segment; discrete distance is positive.
2. **Backtracking on an edge**: VE is 0, repaired upper bound 40. The true continuous distance is 20 by the scaled analytic example in the report. Subdivision gives lower/upper 20 while the raw path can still backtrack.
3. **Identical curves**: classical distance is zero with diagonal moves; disabling diagonals changes the objective.
4. **Closed outlines → Align closed loops**: 50 discrete candidates; width improves from 71.589 to 5.099. The search considers vertex cuts and Q orientation, not arbitrary continuous seam locations.

## Rebuild and reproduce experiments

Requires **Node.js 20+** and **Python 3** (standard libraries only). There are no npm dependencies.

```sh
npm run build
npm run experiments
npm run build
```

The build writes `dist/index.html` and `dist/frechet-geometry-explorer-source.zip`. The ZIP contains the modular source, documents and retained experimental records; rebuilding regenerates the HTML. Its contents are also embedded for download from the standalone page. The archive intentionally excludes Git metadata and generated deliverables to avoid recursive packaging. The last build embeds the latest experiment results.

## Source map

| Path | Purpose |
| --- | --- |
| `src/geometry.js`, `curves.js` | Euclidean primitives, index parametrization, refinement and cyclic representations |
| `src/graph.js` | Binary heap and retractable cut search |
| `src/frechet.js` | DP, retractable discrete, actual directed VE graph, path reconstruction, monotone repair |
| `src/extensions.js` | Closed vertex-alignment search, correspondence animation and morph interpolation |
| `src/render.js`, `ui.js` | Linked SVG/canvas rendering, editor, interaction and measurements |
| `src/report.html` | Integrated scientific report, original cell diagram and bibliography |
| `scripts/build.mjs` | Dependency-free build and source packaging |
| `experiments/` | Seeded benchmark driver, 63 recorded measurements, reference inputs/results and verification summary |
| `docs/RESEARCH_NOTES.md` | Versions, reading scope, mathematical contracts and erratum |
| `docs/VALIDATION.md`, `EXPERIMENTS.md` | Executed verification and experiment methodology |
| `docs/AI_JOURNAL.md` | Faithful AI assistance record and student review obligations |
| `docs/ORAL_DEFENCE.md` | Derivations and oral preparation |
| `docs/DELIVERY.md` | Delivery checks, publication steps and remaining work |

The reusable mathematical modules accept equal-dimension coordinate arrays, including 3D. The editor is planar. The library caps input at 40,000 vertex pairs; the UI caps each curve at 160 vertices. Closed alignment caps each loop at 40 distinct vertices.

## Evidence and limitations

Numerical verification included 28,800 exhaustive small input/convention cases, an independently built VE graph/threshold oracle on 500 pairs, retractable subpath checks, numerical continuous free-space bounds, and **500 executed FrechetLib comparisons per variant**. All three variants agree with pinned FrechetLib commit `15ff3f05ea650bbfa516ac6c042536324dd3ef61` within maximum absolute discrepancy `1.776e-15`. See the validation record for environments, conditions and limits. Temporary verification scripts are not checked in, as requested; reference data and a reproducible experiment driver are retained.

This is an educational implementation using binary64 arithmetic and deterministic tie ordering. The complete graph is materialized for inspection, requiring quadratic construction/storage. It is not an exact continuous solver, does not implement the authors' simplification hierarchy, and makes no performance-superiority claim. Midpoint refinement approximates the continuous bracket; universal finite exact termination is not claimed. Morphs may self-intersect. Student review and understanding remain essential before submission.

## Repository and later public publication

Intended repository: `https://github.com/stanzerelli/frechet-geometry-explorer`, **private**. No website has been published. See `docs/DELIVERY.md` for the verified remote state.

When ready to satisfy the course's public-webpage requirement, upload **only `dist/index.html`** to a static host or a ULB web directory. It needs no special server setup. Keep this repository private; using a separate public web host does not require changing repository visibility. Review the report, journal and source archive first because the standalone page embeds the complete project source. Enable public access only as a separate deliberate step, then verify the public URL and provide it on the course forum. No automatic deployment workflow is installed.

## Attribution and academic integrity

All project code and the cell diagram were created for this project with documented AI assistance. No third-party implementation or paper figure is copied. Algorithms are attributed to their publications; reference software is MIT-licensed and was executed from a temporary pinned checkout. Bibliography: `bibliography.bib`. License for original project files: MIT. AI assistance is documented, and no unperformed student contributions or unexecuted tests are claimed.
