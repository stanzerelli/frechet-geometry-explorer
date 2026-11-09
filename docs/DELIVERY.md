# Preliminary delivery — 9 November 2026

## Deliverables

- `dist/index.html`: the complete self-contained interactive laboratory and scientific report. Open directly in a desktop browser; no network, server, installation or build step is required by the application.
- `dist/frechet-geometry-explorer-source.zip`: original development source, report, bibliography, documentation and experimental evidence. The same ZIP is embedded in the HTML and downloadable from the page. Generated HTML, Git metadata and the preview image are excluded from the ZIP; the included build regenerates the HTML.
- `dist/preview.png`: actual browser screenshot of the running explorer.
- `README.md`: local use, architecture, reconstruction and publication instructions.
- `docs/AI_JOURNAL.md`: substantial AI assistance, source checks, corrections and student review obligations.
- `docs/ORAL_DEFENCE.md`: derivations and a demonstration/examination guide.

The repository was created as **private** under authenticated account `stanzerelli`:
[stanzerelli/frechet-geometry-explorer](https://github.com/stanzerelli/frechet-geometry-explorer).
GitHub metadata explicitly returned `isPrivate:true`; the initial core and complete explorer commits were successfully pushed to `main`. The final integration-record/build commit is pushed and checked again during delivery. No existing repository was modified, no force-push or pull request was used, and no website was deployed.

## Executed numerical evidence

See [VALIDATION.md](VALIDATION.md) for the full conditions. The independent record includes:

- 28,800 exhaustive small input/convention combinations, checking classical and retractable discrete against complete path enumeration.
- 500 separately constructed VE graphs and threshold-reachability answers, including complete directed transition sets.
- 6,654 interior-subpath comparisons and 600 full lexicographic selections for retractability/ties.
- 500 numerical continuous free-space bracket checks.
- 500 executed pinned FrechetLib inputs per algorithm, including 2D/3D and repeated vertices; largest distance discrepancy 1.776e-15.
- Singleton, constant/repeated vertices, invalid inputs and resource rejection checks.
- Supplementary stress check of 10,000 projections across 1–16 dimensions and scales from subnormal magnitudes to 1e100: all returned finite witnesses, distances and t∈[0,1]. This tests numerical behavior, not exact predicates.

The experiment driver retained 63 measured rows covering size, uneven sampling, noise and refinement. It uses seed 4,202,026, seven timed repetitions after warm-up, and includes graph construction/reconstruction while excluding rendering. No superiority claim is based on these synthetic measurements.

## Executed integration checks

The generated HTML was served, unchanged, from a **loopback-only** Python server and inspected in the actual in-app Chromium browser (Chrome 157 user-agent). The following actions produced their expected visible result:

| Action | Observed result |
| --- | --- |
| Initial VE example | Distance/upper 8.478398948561246, monotone; 17 states visited of 95 constructed |
| Backtracking preset | VE 0, repair width 40; raw path marked backtracking |
| Midpoint subdivision of that preset | Lower/upper 20, while raw path may remain backtracking |
| Identical example, classical three-move | Distance 0 |
| Disable diagonal moves on that example | Distance 44.721359549995796, correctly a different two-move objective |
| Retractable three-move on identical example | Distance 0 |
| Closed-outline alignment | 50 discrete candidates; start P0/Q2, Q reversed, best width 5.099019513592785 instead of 71.58910531638176 |
| Pointer drag of P2 | Vertex moved from (31,42) to approximately (34.894,46.915); computation redrawn |
| Keyboard arrow and Undo | Vertex moved by the stated grid-scaled step; Undo restored geometry |
| Add and delete a P vertex | P count 8→9→8 |
| Step/play | Step showed event 2/13 and leash 8.221; Play reached event 13/13 and returned to stopped state |
| Morph control | Third interpolation polyline appeared, using the monotone path |
| Singleton import | P=(0,0), Q=(3,4), distance 5; closed alignment also handled it |
| Invalid mixed-dimension import | Explicit rejection; prior valid geometry/result retained |
| Source ZIP and curve JSON download | Both browser downloads completed |
| Live experiment button | 12 configurations completed, seven runs each, mathematical timing only |
| Narrow layout at 390px | Discovered a report-table overflow, fixed grid shrinking; final document width equals viewport width 390px |
| Runtime console | No captured errors/warnings in the verified build |

The Euclidean planar view uses the same scale for horizontal and vertical coordinates. Moving-point overlays do not intercept control-point editing. The preview screenshot records the actual computed matching and graph, rather than a mockup.

A browser-control session timed out during a final download-check batch; reattaching to the same tab showed the application still working with a clean console. No result from the timed-out batch is counted as a completed download test. A full manual accessibility audit and cross-browser matrix have not been performed.

## Standalone and reconstruction checks

**Direct `file://` navigation was blocked by the browser automation policy**, which allows HTTP/HTTPS only. No alternate browser or security workaround was used. Consequently, actual double-click execution remains a manual check. The application architecture is designed for it: classic inline script, inline CSS/SVG, canvas, system fonts, no module loading, fetch, remote dependencies, local storage requirement or runtime requests. Citation links are optional outbound navigation; downloads use local Blob URLs.

The inline generated script was parsed independently. A clean extraction of the source ZIP to a temporary directory rebuilt successfully using only Node and Python standard libraries. The resulting `dist/index.html` was **byte-identical** to the corresponding original build. ZIP entries use deterministic timestamps, so the embedded archive does not make builds depend on extraction time. The final packaging check repeats this after all documentation is present.

To repeat:

```sh
unzip dist/frechet-geometry-explorer-source.zip -d /tmp/frechet-rebuild
cd /tmp/frechet-rebuild/frechet-geometry-explorer
npm run build
```

Node 20+ and Python 3 are needed only to rebuild; there are no npm dependencies. To reproduce the 63-row experiment collection, run `npm run experiments`, then rebuild to embed the new observations. CPU and runtime differences naturally change timing values.

## Explicit scope and limits

- The mandatory cores are implemented: classical DP, retractable discrete and the actual directed VE portal graph. There is no substitution of dense resampling for VE.
- This is binary64 arithmetic, not exact algebraic computation. A numerical bracket agreement is not an exactness certificate.
- The application computes a VE lower bound and monotone upper bound, not an independent exact continuous solver. The 2026 exact event generator and advanced simplification hierarchy are not implemented.
- The materialized graph uses quadratic space/construction. Interactive inputs are capped at 160 vertices per curve; the library caps the vertex-pair product at 40,000. The graph overlay is omitted above 1,600 nodes, with a visible inspector notice; the actual computation/path is retained.
- Closed alignment searches both vertex starts and both Q orientations, under a stated discrete objective. It does not optimize arbitrary continuous seams, translation, rotation, scale or shape topology. It is capped at 40 nonclosing vertices per loop.
- Geometric routines support 3D; no 3D editor or viewer is delivered.
- Monotone interpolation may distort or self-intersect. It does not preserve topology or area.
- No public webpage, course-forum post, student independent review, peer feedback or oral defence has yet occurred.

## November 11 feedback preparation

1. Double-click the standalone HTML in a normal browser; repeat in another engine if available.
2. Follow the README's two-minute demonstration, especially the backtracking/subdivision example and the move-convention toggle.
3. Read and independently derive the core facts in `ORAL_DEFENCE.md`; review the bibliography/AI journal and record actual personal work.
4. If publishing for the preliminary forum deadline, use the publication steps below, verify the public URL and prepare the course post. The project does not send that post automatically.

## Later public publication

The course requires a public webpage, but the implementation brief explicitly prohibited deploying one during this session. A static copy can be published without making this repository public:

1. Independently review the report and embedded source ZIP, including the journal. The HTML exposes that source to its eventual audience.
2. Upload **`dist/index.html` as `index.html`** to a ULB web directory or another static host, retaining the private development repository. No build hook, backend, environment variables or dependencies are needed.
3. Explicitly enable the intended public access on that host. No automation in this repository will do so.
4. Open the public HTTPS URL in a signed-out browser and verify curve editing, examples, downloads and report links.
5. Provide that URL and the downloadable HTML/source on the course forum according to the course instructions.

## Recommended improvements before November 25

Prioritize actual student review and peer feedback, a manual direct-file/cross-browser and keyboard review, and a focused real-data experiment with fair measurement conditions. A useful scientific extension would compare targeted bisection with uniform refinement on hard backtracking cases, recording the bracket and state growth. An independently implemented continuous decider could provide an additional oracle if time permits. Exact 2026 machinery and a 3D viewer are optional substantial extensions, not prerequisites for the demonstrated VE core.
