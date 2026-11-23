# Final delivery review — 23 November 2026

Individual project by Tibo Stans, INFO-F420, Université libre de Bruxelles. Final course deadline: **25 November 2026**. This record supersedes the preliminary 9 November delivery notes; historical checks remain identified as historical in the validation record and AI journal.

## What to submit and how to run it

1. Public report and practical results: **https://frechet-geometry-explorer.stanstibo.workers.dev/**.
2. Complete package: **`dist/frechet-geometry-explorer-final-submission.zip`** in the development repository, also linked by the public page.
3. Extract that ZIP, open its `frechet-geometry-explorer` folder and double-click **`index.html`**. Nothing needs to be installed or built to use the webpage. GitHub access and an internet connection are unnecessary.

The ZIP includes the ready-built page, every development module, the report source, bibliography, documentation, AI journal, experiment inputs/results, and the small reproduction drivers. All runtime CSS, JavaScript, diagrams and assets are inline in `index.html`. Bibliography links are optional outbound navigation.

The separate `frechet-geometry-explorer-source.zip` is for source reproduction and is embedded in the page for offline download. It intentionally excludes the generated page. It is **not** the complete final submission. The final ZIP contains the page alongside the source; it does not contain either ZIP as a nested file.

The development repository remains private: https://github.com/stanzerelli/frechet-geometry-explorer . Publication exposes only the intended site and its own downloadable project contents.

## Final mathematical review

The review compared the implementation and report with the corrected 2025 full paper (arXiv v4), its erratum, the 2026 proceedings paper and its longer arXiv v2, and the pinned Python FrechetLib implementation. See `RESEARCH_NOTES.md` for the reading scope and exact references.

The main corrections were:

- **Endpoint cancellation:** interpolation from a very large coordinate to a small endpoint could return zero at parameter 1. Exact endpoints are now preserved, and interpolation uses the nearer endpoint. The regression `P=[[1e100],[1]], Q=[[1e100],[2]]` now reports distance 1 for all three algorithms.
- **Unrepresentable portal positions:** a locally meaningful projection fraction can disappear when added to a segment's integer index. The implementation now rejects materially ill-conditioned cases with a clear numerical-conditioning error rather than silently returning an invalid lower bound. A near-endpoint ULP allowance preserves ordinary deeply refined examples.
- **Width evaluation:** nearby but distinct cell-boundary crossings are no longer merged by a fixed tolerance; this preserves the pieces needed to evaluate the continuous correspondence's width.
- **Bound-agreement labels:** the displayed tolerance is genuinely relative to the two bounds, including tiny nonzero distances. The report explicitly rejects an exactness interpretation.
- **Input validation:** sparse coordinate arrays are rejected; errors leave the previous valid imported geometry intact and do not keep stale playback active.

The report now distinguishes numeric bottleneck optimality, symbolic tie-breaking, strong discrete interior-subpath correctness and the different continuous local-correctness notion. It gives the cut-search argument and states the real-arithmetic lower/upper-bound and refinement guarantees with their floating-point qualifications. The 2026 exact method uses a different graph and is cited as context, not attributed to this implementation. The corrected benchmark erratum is explicitly discussed; no Julia/C++ superiority claim is retained.

## Executed verification evidence

The final records are retained in `experiments/`; full methods and limitations appear in `VALIDATION.md`.

| Check | Executed evidence |
| --- | --- |
| Exhaustive discrete cases | 28,800 ordered input/move-convention cases; 57,600 classical/retractable comparisons against complete path enumeration |
| Retractable interior objective | 341,708 selected-subpath comparisons, excluding fixed endpoints; 600 exhaustive symbolic tie-rank selections |
| VE topology and distance | 500 independently constructed named-edge portal graphs, full directed-edge comparisons, and threshold-BFS answers |
| Projection mathematics | 1,000 independent projection comparisons, plus analytic numerical regressions |
| Continuous bracket diagnostic | 500 independent free-space reachability/bisection comparisons at moderate coordinates; numerical tolerance, not an exact oracle |
| Reference replay | 500 retained inputs per algorithm, explicitly separated from fresh Python execution |
| Fresh external reference | FrechetLib commit `15ff3f05ea650bbfa516ac6c042536324dd3ef61`; 500 fresh executions per algorithm; maximum absolute difference `1.7763568394002505e-15` |
| Closed discrete alignment | 400 independently scored small cases, both move conventions; maximum 3,200-candidate case and cancellation checked |
| Scale and rejection cases | Five analytic scales from `1e-100` to `1e98`, 24 invalid-call rejections, large/small endpoint regression and explicit conditioning failures |

The fresh FrechetLib run used Python 3.12.14, NumPy 1.26.4, Numba 0.59.1 and SciPy 1.12.0 in a separate environment. It compared distances under the same three-move discrete and bottleneck VE objectives; it did not require identical tie-selected paths. No reference-library source is distributed in the submission.

Independent review of the finite-DAG cut argument and the continuous diagnostic is recorded separately in `review-independent.json`. These finite checks strengthen evidence but do not replace the mathematical arguments or certify every binary64 input.

## Functional and offline browser checks

The generated page was actually opened through **`file://`** with the browser context's network access disabled in **Firefox 153.0** and **Chromium 141.0.7390.37**. Both engines passed twelve groups of checks, with no captured page errors or remote runtime requests. This supersedes the earlier automation environment's inability to open local files.

| Feature | Observed behaviour |
| --- | --- |
| Initial VE example | Distance and repaired upper width `8.478398948561246` |
| All algorithms and conventions | Identical curves give zero with diagonals; the two-move discrete objective gives `44.721359549995796` on that preset |
| Backtracking and refinement | Preset gives lower/upper `0/40`; midpoint subdivision gives `20/20`; repair and interpolation remain distinct from raw monotonicity |
| Editor | Pointer drag, keyboard movement, Undo, insertion, deletion, Restore and invalid-import preservation work |
| Reconstruction and playback | Event table, step, play/pause, reset and moving-point/morph overlays work |
| Graph inspection | Visible graph lookup works; large/hidden graph hover work is omitted while event-table inspection remains available |
| Closed alignment | The 50-candidate outline preset selects the expected width `5.099019513592785`; 3,200 candidates complete incrementally; explicit cancellation and geometry changes prevent stale writes |
| Degenerate/numerical inputs | Singleton distance 5; repeated points, tiny values, exact endpoint regression and explicit conditioning errors behave as documented |
| Resource boundaries | 160 vertices per editable curve accepted; 161 rejected; large graph overlay omitted with an explanation |
| Downloads | Curve JSON, embedded source ZIP, standalone HTML and measured browser results download; the downloaded HTML reopens offline |
| Report and layout | Eight bibliography entries and complete report; no document overflow at 1,440, 768, 390 or 320 CSS pixels |
| Browser measurements | Twelve built-in benchmark configurations complete and can be downloaded |

A final race review also moved alignment cancellation to the beginning of a pointer drag, before the animation-frame computation. This prevents an alignment task from overwriting a user's edit in the intervening event-loop turn. The focused regression is retained with the browser evidence.

Spatial buckets and animation-frame coalescing bound hover work for displayed graphs. Closed alignment uses precomputed distances, rolling-row candidate scoring and short asynchronous chunks; it shows progress and responds to cancellation. A worker, new dependency or runtime server was unnecessary.

This is an automated interaction and layout review, including keyboard editing. It is not a full assistive-technology audit, a touch-device certification or a Safari/WebKit compatibility claim.

## Experimental conclusions

`EXPERIMENTS.md` explains the retained measurements and their interpretations. The final driver preserves 693 raw Node timing samples, paired noise inputs, refinement rows and separate retained-heap measurements. Timing and memory observations describe this runtime and these inputs; they do not claim language-independent speed or browser peak memory.

The examples show more than favourable outcomes: fixed endpoint bottlenecks can hide interior matching quality; a backtracking path may have the same width after repair; off-grid refinement can retain the same lower bound while the state count grows; closed loops can have equally good seams; and a monotone midpoint morph can collapse a segment to a point. All inputs are explicitly synthetic.

## Clean-package and build procedure

The archive builder uses a source-file whitelist, deterministic ZIP metadata and no recursive archive inclusion. The final package contains no Git history, environment files, credentials, unrelated repositories, dependency environments or temporary verification tools. `dist/manifest.json` records the SHA-256 and byte size of the HTML and both archives. The page's `frechet-source-sha256` meta tag identifies its exact embedded source archive.

The release check extracted the final ZIP into a clean directory, verified all 39 entries and their CRCs, opened its root `index.html` offline in both engines, and rebuilt from the extracted source. The HTML, source ZIP, final ZIP and manifest were byte-identical to the release build. All 71 HTML IDs were unique, internal anchor/ARIA references resolved, and the inline script parsed successfully. The package needs no build step to run; these commands are for independent reproduction:

```sh
npm run verify
npm run experiments
npm run build
```

Node.js 20+ and Python 3 standard libraries are sufficient for these commands. There are no npm dependencies. The optional fresh reference recipe requires the separate pinned Python environment described in `VALIDATION.md`. Rerunning experiments intentionally changes measured records; compare deterministic build outputs before doing so.

## Repository and deployment handoff

The review began from verified remote `main` commit `ac29445de204b981b04179a7b2e8c63bcafd8db3`. No pre-existing local changes were discarded. The existing Cloudflare integration builds and serves `dist`; no Wrangler configuration, hosting migration or repository visibility change was introduced. The existing public site was independently opened before release and identified as the earlier 9 November edition.

The final handoff records the exact new Git SHA and observed live deployment status separately, because a Git commit cannot contain its own hash and a build fingerprint must not depend on a later deployment record. Release verification compares remote `main` with the completed commit and compares the live page's source fingerprint with `dist/manifest.json`. A successful repository update alone is not counted as a successful deployment.

Only the authorized project repository is updated. The update uses an ordinary fast-forward on `main`, with no force-push, history deletion, pull request or AI co-author trailer. The final working tree and remote head are checked at handoff.

## Scope and personal actions before 25 November

The required deliverable categories supplied for this review are covered: public webpage/report/results, complete runnable ZIP and code, bibliography/documentation, and an AI journal. The separate course submission itself, any unpublished rubric details, personal understanding and the individual-contribution assessment cannot be completed by this automated review.

The student should:

1. Open the delivered ZIP and public URL personally, and submit them through the actual course procedure before the deadline.
2. Read the report and derive the central cut, portal, bracket and refinement arguments; use `ORAL_DEFENCE.md` to rehearse the five-minute demonstration and difficult counterexamples.
3. Review the AI journal and add only work, source reading and independent checks genuinely performed by the student. The review does not assert that these personal checks have happened.
4. Record actual feedback or requested academic changes if received; no course-forum message, peer feedback or oral examination is fabricated or sent by this session.

The mathematical limits remain explicit: binary64 arithmetic, eager quadratic graph construction, no exact continuous solver, no topology/area guarantee for morphing, and only finite vertex-start closed alignment under a discrete objective. The editor caps each curve at 160 vertices; the library caps the pair product at 40,000; graph overlay/hover is omitted at 1,600 states; closed alignment caps each loop at 40 stored nonclosing vertices.
