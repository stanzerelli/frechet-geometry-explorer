# Fréchet Curve Matching and Morphing

An interactive scientific explorer for **INFO-F420 — Computational Geometry**, Université libre de Bruxelles. Individual project by **Tibo Stans**, Professor Stefan Langerman. Final review edition: **23 November 2026**. Submission deadline: **25 November 2026**.

**Public webpage:** https://frechet-geometry-explorer.stanstibo.workers.dev/

The project studies Har-Peled, Raichel and Robson, *The Fréchet Distance Unleashed: Approximating a Dog with a Frog* (SoCG 2025), using the [corrected full version, arXiv v4](https://arxiv.org/abs/2407.03101v4) and its benchmark erratum. The [2026 follow-up](https://doi.org/10.4230/LIPIcs.SoCG.2026.35) and its [longer version](https://arxiv.org/abs/2512.07728v2) provide context; their exact continuous algorithm is not implemented.

## Open the final submission

Extract **`frechet-geometry-explorer-final-submission.zip`**, open the extracted `frechet-geometry-explorer` folder, and **double-click `index.html`**. The report and practical results are in the same page. No server, internet access, installation, GitHub access or build step is required.

In the development repository, the same ready-to-open page is **`dist/index.html`**. The source-only ZIP is a separate download for development; the **final-submission ZIP** includes both the ready-built page and all source/documentation/evidence.

Actual direct-file operation was checked with networking disabled in **Firefox 153** and **Chromium 141**. Both ran the algorithms, editing, playback, refinement, morphing, closed alignment, integrated report and downloads. A saved offline HTML copy was also reopened successfully. External bibliography links require internet only when followed. See `docs/DELIVERY.md` and the retained browser record for scope and remaining checks.

## Use the explorer

- Load one of eight examples and switch between classical discrete DP, retractable discrete search and the actual directed vertex–edge portal graph.
- Drag control points, or focus a point and use arrow keys. Shift moves farther; Delete removes a point. The editor can append points to P or Q; Undo and Restore are available.
- Play, pause, reset or step through the reconstructed correspondence. Inspect visible graph nodes and the accessible event table.
- The diagonal checkbox chooses the three-move discrete convention or the paper's two-move convention. Compare discrete algorithms under the same convention.
- Raw VE can backtrack. Its value is a continuous lower bound in the mathematical model; the dashed violet monotone repair supplies an upper bound. Floating-point agreement is not an exact certificate.
- Subdivide existing edges, show monotone interpolation, or align closed curves over their vertex starts and both Q orientations. Closed alignment shows progress, supports cancellation, and cancels when editing begins.
- Export/import curve JSON, save a standalone HTML copy, download embedded development source, and run fresh browser measurements. The public page also links the complete submission ZIP.

### A five-minute demonstration

1. **Identical curves → Classical discrete:** distance zero with diagonals; disabling diagonals changes the objective and the answer.
2. **Uneven sampling:** the same segment gives a positive discrete value but numerical zero for VE. Inspect a vertex-to-edge portal.
3. **Backtracking on an edge:** VE is 0, repaired upper bound 40, and the analytic continuous answer is 20. Follow the backwards parameter segment.
4. **Subdivide both curves:** lower/upper become 20 on this example. The raw path can still backtrack; enable interpolation to use its repair.
5. **Closed outlines → Align closed loops:** 50 candidates improve the selected discrete width from about 71.589 to 5.099. Explain the vertex-only seam restriction and nonunique ties.

For additional hand derivations and questions, read `docs/ORAL_DEFENCE.md`. The report's difficult refinement and morph-collapse examples explain why the favourable demonstration is not a universal guarantee.

## Build and reproduce

Building requires **Node.js 20+** and **Python 3**, with standard libraries only. There are no npm dependencies.

```sh
npm run verify
npm run experiments
npm run build
```

`verify` reproduces exhaustive discrete comparisons, retractable interior checks, independently constructed VE graphs, numerical continuous brackets, stored reference replay and numerical regressions. It writes `experiments/review-verification.json`. This small driver exists to make the principal scientific claims auditable; there is no testing framework.

`experiments` runs Node with `--expose-gc` for separately measured retained-heap deltas, and rewrites the baseline JSON/CSV and supplementary JSON. It retains every timing sample, actual environment, original synthetic input generators and source hashes. Timings naturally vary by machine. Garbage collection is outside the timed calls.

`build` creates:

- `dist/index.html`: all CSS, JavaScript, report, baseline measurements and the source archive inline.
- `dist/frechet-geometry-explorer-source.zip`: source, report, bibliography, journal and evidence; no generated page.
- `dist/frechet-geometry-explorer-final-submission.zip`: the ready-to-open root `index.html` **plus** the same source/documentation/evidence.
- `dist/manifest.json`: source-archive fingerprint and SHA-256/size of each deliverable.

No ZIP files are included as archive entries, and Git metadata is excluded. The HTML embeds the source ZIP for offline download. ZIP entries use deterministic timestamps. Rebuilding a clean extraction reproduces the deliverables byte-for-byte when the retained measurements and source are unchanged. Rerunning experiments intentionally changes the measured records and therefore the generated files.

Fresh execution of the external Python reference is optional and uses a separate environment. See the pinned-checkout recipe in `docs/VALIDATION.md`; no FrechetLib code is bundled. An optional local server is simply:

```sh
python3 -m http.server 8000 --directory dist
```

## Implementation and evidence

| Location | Purpose |
| --- | --- |
| `src/geometry.js`, `src/curves.js` | Geometry, stable interpolation/projection, index parameters, refinement and cyclic representations |
| `src/graph.js`, `src/frechet.js` | Heap/cut search, DP, directed VE graph, reconstruction and monotone repair |
| `src/extensions.js` | Bounded closed alignment, correspondence playback and morph interpolation |
| `src/render.js`, `src/ui.js` | SVG/canvas views, editor, graph inspection and interaction |
| `src/report.html`, `bibliography.bib` | Integrated scientific argument and primary-source references |
| `scripts/build.mjs`, `scripts/package.py` | Dependency-free standalone build and deterministic archives |
| `experiments/` | Reproduction drivers, raw inputs/measurements and final-review evidence |
| `docs/VALIDATION.md`, `docs/EXPERIMENTS.md` | Methods, results, corrections and scientific limits |
| `docs/RESEARCH_NOTES.md`, `docs/ORAL_DEFENCE.md` | Source reading, theorem qualifications and oral preparation |
| `docs/AI_JOURNAL.md`, `docs/DELIVERY.md` | Actual AI contribution, student obligations and delivery checks |

The final independent checks include **28,800** exhaustive input/convention cases, **341,708** selected retractable interior-subpath comparisons, **500** independent VE graph/BFS comparisons, and **500** numerical continuous brackets. A **fresh Python execution** compared 500 retained curve pairs per algorithm against FrechetLib commit `15ff3f05ea650bbfa516ac6c042536324dd3ef61`; maximum distance discrepancy remained approximately **1.78e-15**. Stored-value replay and fresh external execution are recorded separately.

The supplementary evaluation covers paired noise replicates, difficult refinement, a fixed-endpoint example that distinguishes matching quality, retained heap growth, ambiguous closed seams and a collapsed midpoint morph. These are designed synthetic experiments, not real-trajectory generalization or a speed comparison against another language/library.

## Limits that matter

This is a binary64 educational implementation, not an exact continuous solver. It eagerly materializes its graph, with quadratic construction/storage. Refinement approximates a bracket; general finite exact termination is not claimed. A monotone morph can collapse or self-intersect. Closed alignment minimizes only the stated finite discrete objective, without continuous seams or rigid transformations.

The mathematical modules accept matching dimensions from 1 to 16 and coordinates of magnitude at most `1e100`. Valid magnitude alone does not ensure good conditioning: materially unrepresentable portal/index fractions produce an explicit error instead of a false lower bound. Rescaling may perturb tied path selection and the width of its repair.

The library caps the vertex-pair product at 40,000. The planar editor allows 160 vertices per curve. Overlay/hover inspection is omitted at 1,600 graph nodes; event-table inspection remains available. Closed alignment accepts at most 40 stored vertices per loop after excluding one repeated closing endpoint, including repeated interior vertices.

## Deployment and academic integrity

The existing **private** repository is https://github.com/stanzerelli/frechet-geometry-explorer . Its configured Cloudflare Workers integration builds static assets into `dist`. No repository visibility change, pull request, additional hosting service or new deployment workflow is required. The public page intentionally exposes its own source download. A source fingerprint in the page and manifest lets a reviewer distinguish a completed build from an older deployment; a Git push alone does not prove deployment success.

All project code and the original diagram were produced with documented AI assistance. The journal distinguishes original work, this review, actual executions and the student's remaining independent verification. It does not invent student-authored proofs, peer feedback or course submission. The student must review the material, attest to their own contribution, submit the required URL/ZIP through the course channel and be prepared to explain it.
