# AI assistance journal

> Dated record: the original 9 November entry below is preserved as history. The final review on 23 November is appended after it; later observations supersede earlier limitations only where explicitly recorded. Neither entry establishes independent student work.

## Scope and provenance

Date: 9 November 2026. Project: INFO-F420, Tibo Stans, ULB. This journal documents the initial implementation request and substantial AI work. It is a faithful session record, not a claim that the student independently wrote or checked the resulting implementation.

The user supplied the full initial brief as a pasted text attachment titled **“Task: Build the complete INFO-F420 Computational Geometry research project”** in this Codex chat. The preserved original request and tool transcript are in this chat. No durable public transcript URL was available; none is invented. The brief requested autonomous research, actual discrete/retractable/VE algorithms, offline HTML, an integrated report, numerical verification, private GitHub delivery, a bibliography and an AI journal. It explicitly permitted parallel agents and forbade public deployment and permanent test suites by default.

Tool: **OpenAI Codex desktop**, described in the session as a GPT-6-based agent. The exact model revision identifier was not exposed. Three Codex subagents inherited the parent model; no model overrides were used. AI-produced work included research synthesis, original JavaScript, interface design, report text, original schematic, validation harnesses, experiment generation and documentation. No image-generation model was used. Python/Node, shell tools, GitHub CLI, web browsing and computer-use tools executed the associated actions.

## Substantial prompts and responses

The following are faithful condensed records. Full wording is preserved in the chat where available.

| Prompt/task | AI response and produced work | Verification |
| --- | --- | --- |
| Initial user brief: build the complete research project with scientific correctness prioritized over appearance; create/push a new private repository | Researched the papers and corrections, divided implementation into non-conflicting bounded tasks, built the modular application and standalone deliverable | Detailed numerical and browser records below and in the validation/delivery documents |
| Core agent: study the main paper/latest corrections and reference; implement dependency-free geometry, classical DP, retractable search and actual VE portal graph; handle singletons, repeats and dimensions | Produced `geometry.js`, `curves.js`, `graph.js`, `frechet.js`, reconstruction, refinement, direct monotonization and explicit resource guards | Own temporary independent checks, then separate validation agent and pinned reference comparisons |
| Research agent: read complete SoCG paper, corrected full version and 2026 follow-up; explain definitions, proof sketches, complexity, erratum and limitations | Produced the integrated scientific report, bibliography, research notes and oral-defence guide | Read all 13+41+20 pages as extracted text; cross-checked numbered definitions/lemmas; source/version details retained |
| Validation agent: independently enumerate small matchings, reconstruct expected VE graph, use threshold reachability, compare continuous numerical bounds and execute FrechetLib | Produced temporary independent oracles, 500-per-variant reference comparisons, retained input/result evidence and a reproducible benchmark driver | Counts, environments, tolerances and limits recorded in `VALIDATION.md` and machine-readable summary |
| Integration owner: create a readable curve editor with animated matching, parameter-space graph inspection, numerical bounds and source download | Produced HTML/CSS, SVG/canvas views, interaction, custom offline build, closed alignment and monotone morph preview | Browser interaction checks, pure extension checks, build syntax/asset checks and source-archive reproduction |

No student-authored mathematical derivation or manual approval occurred during this autonomous implementation. The user chose the paper, project scope, course context, offline requirement and privacy constraints through the initial brief. Routine architecture, colors, examples and algorithms were selected by AI under that authorization. These are not represented as independently made student decisions.

## Significant decisions, corrections and rejected approaches

1. **VE is a graph of projections, not resampling.** The core computes the closest-point portal on each grid edge and the four directed incoming-to-outgoing cell transitions. The implementation preserves grid-edge identities at coincident portals and applies the source/target overrides.
2. **Paper convention differs from classical discrete.** The paper's exposition forbids diagonal jumps; current FrechetLib permits them. Both discrete algorithms use a common selectable move set. This was discovered during source study and made explicit in the UI/report, avoiding an invalid comparison.
3. **Raw VE is not automatically a continuous solution.** The report and interface distinguish raw lower bound from a monotonized upper bound. The morph preview uses a valid monotone correspondence. A collinear counterexample proves that raw VE can be zero while continuous distance is positive.
4. **Retractable search uses local heights.** A heap keyed solely by the prefix bottleneck could mask preferences after a large bottleneck. The implementation uses raw configuration height and deterministic identity ties; it reconstructs parents fixed on first discovery, consistent with the vertex-weight cut search. Independent interior-subpath enumeration checked that rule.
5. **Benchmark erratum matters.** The original paper and stale v3 HTML contain a false advantage over C++. Corrected arXiv v4 §1.5 withdraws it due to misconfigured data and incorrect C++ timing. The project rejects the old performance claim.
6. **Exactness is bounded.** The 2026 follow-up is discussed; its exact event generator and simplification machinery are not claimed to be implemented. Numeric agreement of lower/upper bounds is reported with tolerance, not as algebraic certification. Uniform midpoint refinement has no general claim of finite exact convergence.
7. **Construction cost is honest.** The UI needs all graph states, so the library materializes the quadratic graph. Explored-state counts do not imply output-sensitive total construction time.
8. **Numerical corrections during verification.** Exact original endpoints were preserved when splitting at grid crossings to avoid one-ulp artificial backwards motion. Monotonicity now rejects any negative coordinate difference rather than waiving small backwards motion. A discrete value is never advertised as a continuous lower bound. Closed alignment was corrected to handle singleton loops.
9. **No heavy runtime or copied assets.** Original SVG/Canvas and system fonts were sufficient; a small build script combines named ESM modules and embeds the source ZIP. No external runtime packages or paper figures are bundled.
10. **Direct-file browser check was blocked.** The automation browser refuses `file://` URLs by policy. The same generated HTML was verified via a loopback-only server, without attempting to circumvent the restriction. Direct-file execution remains for a manual browser check. Offline asset/network independence was checked structurally.
11. **Initial GitHub diagnosis corrected.** A sandboxed CLI status misleadingly reported an invalid token because network access was blocked. Repeating the status with approved network access verified the existing `stanzerelli` authentication. No credentials were changed or copied.

## Executed checks and experiments

The independent numerical record includes 28,800 exhaustive input/convention combinations; 1,000 projection cases; 500 independent VE graph/reachability checks; 6,654 retractable subpaths and 600 lexicographic selections; 500 continuous numerical bounds checks; and 500 actual FrechetLib executions per variant, maximum absolute discrepancy 1.776e-15. See `docs/VALIDATION.md` for the diagnostic oracle's assumptions and tolerances. The core author's separate checks are supplementary, not counted twice in that table.

The retained benchmark driver produces 63 rows with seed 4,202,026 and seven measured repetitions after warm-up, excluding rendering. Raw reference curves/results are preserved in `experiments/reference-comparison.json`. Temporary test harnesses were used and not committed, per the brief. Browser and extension checks are documented in `docs/DELIVERY.md`; they should not be conflated with numerical core validation.

## Required independent student work

Before submitting or defending the project, Tibo should:

- Read the cited definitions and proofs, derive the DP recurrence, the cut argument, portal transitions and both continuous bounds without relying on this report.
- Run the deliverable by double-clicking the HTML in at least two desktop browsers, reproduce the benchmarks, and inspect several retained reference comparisons.
- Manually trace the backtracking counterexample and demonstrate why bound equality does not prove raw-path monotonicity.
- Review every claim, choose which AI-selected design decisions to adopt, and record any subsequent personal modifications and validations here with dates.
- Check course expectations and the format of the November 11 peer-feedback post; only the student can attest to their own understanding and contribution.
- Incorporate actual peer feedback before November 25 and prepare for the oral examination using `ORAL_DEFENCE.md`.
- Review the license and the embedded source before deliberate public publication. No public release or course-forum posting is part of this implementation session.

No peer feedback, independent student review, oral defence, public deployment or later work is claimed in this journal.

## Integration and delivery completion record

The integration owner executed pointer dragging, keyboard changes, undo, vertex insertion/deletion, move-convention switching, playback/stepping, midpoint refinement, closed alignment, morph display, JSON import rejection, source/JSON downloads and browser experiments. Responsive testing identified and corrected a 390px report overflow. A clean source extraction reproduced the generated HTML byte-for-byte. The screenshot is an actual application capture. Detailed observed values and verification limits are in `docs/DELIVERY.md`.

The GitHub CLI authenticated as `stanzerelli` with approved network access, created the explicitly authorized new **private** repository, verified `isPrivate:true`, and pushed the project to its own `main` branch. No public deployment was performed. Final delivery checks verify the last pushed commit and working-tree state; the final chat response records that outcome.

---

## Final production and academic review — 23 November 2026

### Request, provenance, and actual model

The user supplied a second execution brief, **“Final Production & Academic Review — INFO-F420 Fréchet Geometry Explorer”**, in the attachment `Pasted text(2).txt`. It requested an autonomous audit of the existing project, prioritized mathematical correctness and independent evidence, asked for fixes and stronger experiments without an unnecessary rewrite, required an honest report and AI journal, and explicitly authorized editing, verification, commits, and a normal push to the existing private repository. The existing public Cloudflare site was identified for inspection. The complete prompt remains in the conversation; this entry summarizes it rather than reproducing it or inventing a public transcript URL.

The prompt requested **GPT-6 Pro**. The actual model label supplied to this session was **GPT-6 Astra Pro**. Three initial subagents inherited the parent model without model overrides: core algorithms/verification, research review, and interface/extension robustness. This is the observed session label and delegation record, not a claim about an unexposed underlying model revision.

The repository was inspected before changes. Its actual starting HEAD matched the supplied previously reviewed commit, **`ac29445de204b981b04179a7b2e8c63bcafd8db3`**. The initial public site opened successfully and displayed the older November 9 edition. That observation did not verify the revised build or a new deployment. The original November 9 source and its stored numerical claims were treated as review inputs, not as sufficient proof of current correctness.

Tools actually used during this review included the **GitHub connector**, shell and Git, Node.js and Python, primary-source web retrieval, local Playwright browser automation, and computer use (CUA) for the deployed website. No image-generation model was used. No student-authored derivation, independent student code review, peer feedback, or oral-defence preparation is inferred from these automated actions.

### Substantial review tasks and resulting work

| Request or delegated task | AI work and decision | Evidence produced |
| --- | --- | --- |
| Inspect the existing repository and preserve working architecture | Established the actual source revision; reviewed the modular code and existing report; divided work by file ownership | Source revision, edited modules, and dated review records |
| Re-read primary definitions, the corrected 2025 full version, and the 2026 follow-up | Checked portal directions and identities, both discrete conventions, cut search and ties, repair/refinement guarantees, local correctness, and complexity; corrected qualifications and bibliography | Updated report, `bibliography.bib`, and `RESEARCH_NOTES.md` |
| Challenge core mathematics independently | Enumerated discrete paths and all selected subpaths; independently built named-edge VE graphs and threshold reachability; scrutinized first-discovery parents and strict priority ties | Retained `verify.mjs`, `review-verification.json`, and supplementary `review-independent.json` |
| Do not trust the continuous diagnostic merely because it is independent | Reviewed the new free-space interval oracle, found its tiny-tent false-positive, and checked the fix against analytic one-dimensional cases | Retained corrected `continuous-oracle.mjs`; supplementary seeds, ranges, hashes, and observed errors |
| Execute the original reference again | Ran the pinned FrechetLib source in an isolated Python environment on all retained inputs and compared current JavaScript results | `reference-check.py` and fresh `review-reference.json` |
| Review UI responsiveness and finite closed alignment | Added bounded asynchronous candidate processing, cancellation/stale-result handling, shared distances and rolling DP rows, and graph-hover indexing; preserved the advertised finite objective | Updated UI/extension/render code and `review-extensions.json` |
| Strengthen experiments and keep measured evidence | Preserved the baseline design, retained raw durations and inputs, added paired-noise, refinement, memory, interior-matching, seam, and degenerate fixtures | Updated experiment driver, result JSON/CSV, `review-experiments.json`, and `EXPERIMENTS.md` |
| Validate offline delivery and the actual site | Inspected the original deployed edition; built and exercised the revised local offline HTML in two browser engines | Browser evidence and integration-owner delivery record; final deployment and Git outcomes pending at this entry's handoff |

All research, code fixes, experimental analysis, prose, and automated checks in this entry were produced or executed by AI agents under the user's instructions. The student supplied the project context, review priorities, existing assets, and authorization. This journal does not relabel AI decisions as independent student contributions.

### Scientific conclusions and corrections

The source review used the corrected **arXiv 2407.03101v4** for the 2025 paper and checked the latest available version as of November 23. It also checked the SoCG 2026 publication and full version **arXiv 2512.07728v2**. Version details and primary URLs are retained in `RESEARCH_NOTES.md` and the bibliography. The obsolete reported advantage over C++ in earlier versions was not repeated: the corrected paper's erratum withdraws that benchmark claim. No new timing superiority over another implementation was measured or asserted.

The report now distinguishes three kinds of statement: mathematical guarantees in the cited sources, properties of this implementation, and observations on finite tests. In particular, the 2026 graph and proof machinery are not attributed to this implementation's 2025 four-transition portal DAG. Its direct repair and midpoint refinement do not constitute an exact continuous solver. The report records the real-arithmetic additive refinement bound, without promising monotone improvement of the chosen repaired width or universal finite exact termination. Floating-point agreement of bounds is not an outward-rounded or algebraic certificate.

The first-discovery parent rule received a separate proof review. With strict vertex priorities `(height, node ID)`, an alternative subpath whose interior priorities all precede the returned subpath's largest interior priority would discover the target before that largest vertex was expanded; the fixed parent chain could not then contain it. This gives the relevant all-subpath inner-width argument. It does not establish uniqueness of a geometric matching when numerical heights tie. A separate temporary abstract-DAG enumeration tested the same claim without relying on geometric graph construction.

Actual numerical defects were corrected rather than hidden behind permissive tolerances. Endpoint interpolation could lose a small endpoint after a coordinate of magnitude 1e100 and make all three algorithms return zero instead of one. Tiny projection fractions could disappear on addition to a global segment index, producing an incorrect portal. The latter now causes an explicit conditioning error when reconstruction is unreliable. The first conditioning guard was too strict for an ordinary deeply refined example; a local roundoff allowance corrected that regression while retaining the ill-conditioned rejections. Close grid-crossing times previously could lose an endpoint through tolerance deduplication; only exact duplicates are now removed. A unit floor made tiny unequal lower/upper bounds appear equal; the check is now genuinely relative. Sparse coordinate arrays are now rejected. Fixtures and remaining limitations are in `VALIDATION.md` and the retained driver.

The independent continuous oracle itself initially had a faulty absolute unit floor in its squared-distance allowance. It incorrectly accepted zero for a tent of height 5e-8. The research reviewer supplied the analytic counterexample, the integration owner corrected the allowance and interval clamping, and the reviewer reran both supplementary oracle diagnostics. The corrected estimate was approximately 5.000000058e-8. This episode is recorded because an independently written numerical checker can still be wrong.

Five-scale checks also disproved an attractive but unjustified presentation claim: the particular repaired width need not be invariant under a change of floating-point units. Rounded tie priorities selected a different optimal VE path at scale 1e98. The retained results expose this variation; it was not normalized away or described as a failure of the mathematical lower-bound theorem.

### Executed verification and experimental evidence

The retained current driver ran **28,800** exhaustive input/convention combinations and **57,600** algorithm comparisons, **341,708** interior-subpath problems, **600** exhaustive tie-rank problems, **1,000** projection cases, **500** independent VE graphs with threshold-BFS checks, and **500** numerical continuous brackets. It also replayed the 500 retained reference values per algorithm, checked five scales, and exercised numerical and input-validation regressions. Source hashes and generated geometric inputs are included in `review-verification.json`. The historical 9 November counts, including its 6,654 subpaths and temporary oracle, are explicitly separated in `VALIDATION.md`.

A separate fresh Python run executed **500 cases × three reference variants**, not merely the stored values. The environment was **CPython 3.12.14, NumPy 1.26.4, SciPy 1.12.0, Numba 0.59.1**, with **Node v24.22.3 on Linux**. Reference source was pinned to **`15ff3f05ea650bbfa516ac6c042536324dd3ef61`**. Each variant's maximum absolute discrepancy was **1.7763568394002505e-15**. Moderate-coordinate, bottleneck, three-move, and distance-only comparison conditions are stated in the validation document along with an isolated-environment reproduction recipe.

Supplementary temporary research diagnostics covered **295,731** abstract DAG cases and **547,722** returned subpaths, with zero failures across **1,095,444** numeric/symbolic inner-width comparisons. They also checked the corrected continuous oracle on two independently generated collections of **5,000** one-dimensional cases. Their source hashes, seeds, ranges, and results are retained in `review-independent.json`; the temporary scripts are not presented as a shipped test suite. The permanent reproduction path is the small retained driver, without a new test framework.

Extension checks compared **400** finite closed-alignment results against complete enumeration, verified synchronous/asynchronous agreement for **3,200** candidates, observed event-loop progress, and verified cancellation after 32 candidates. The finite search keeps repeated interior vertices, has a cap of 40 loop vertices per curve, and remains a vertex-restricted discrete objective. Shared pair distances and rolling rows reduce working memory; they do not turn it into a continuous closed Fréchet algorithm.

The final scientific experiment run retained **21 baseline configurations / 63 algorithm rows** and **441 raw timing samples**, added **120 paired-noise rows**, **36 timed refinement rows / 252 raw timing samples**, and **12 retained-heap rows with three GC readings each**. Thus all **693 duration samples** are retained, together with inputs and source hashes. The final run used Node v24.22.3, V8 13.6, Linux x64, and an AMD EPYC 9V74 host with nine exposed logical CPUs. This was a shared execution environment, not an isolated hardware benchmark. The difficult 65-by-321 refined fixture initially exposed the over-strict guard; the failure was investigated, fixed, and the experiment rerun. CSV/JSON consistency and the known continuous value 4.25 inside every reported refinement bracket were checked. No external-library timing comparison was performed.

### Rejected approaches and review limits

A wholesale rewrite was rejected because the architecture and most algorithmic choices survived independent scrutiny; bounded corrections were easier to justify. Adding an exact continuous solver was rejected as unnecessary scope and would have required substantially different algorithms and numerical guarantees. Web Workers were not adopted for this offline delivery; bounded main-thread chunks with observable progress and cancellation addressed the measured closed-search interaction problem. The team rejected a claim of scale-invariant repaired paths after contrary evidence, and rejected reliance on stored historical numbers as if they were newly executed checks. Neither benchmark averages nor independent oracle output was treated as a substitute for a mathematical argument.

Browser and UI evidence is separately owned by the integration reviewer. By this entry's handoff, the revised standalone HTML had passed all **12 recorded interaction groups offline in Firefox 153 and Chromium 141**. A 320px overflow found during inspection had been addressed by the integration owner. A targeted regression subsequently passed in both engines: starting a 3,200-candidate alignment and pressing a curve vertex cancelled the search synchronously; holding the pointer for 700ms produced no stale write; dragging changed only that selected vertex; Undo restored the input; no browser errors or remote requests were observed. Earlier statements about direct-file automation being blocked describe the original November 9 environment and do not negate these later local browser observations. No final deployed-version verification is inferred from opening the original public site.

### Handoff and student responsibility

At this entry's handoff, **final packaging, the final Git commit/push, and verification of the revised public deployment remained integration tasks**. The user has authorized a push to `main`; authorization is not recorded here as an accomplished push. The completed local artifact checks are appended below. The terminal delivery response records the exact resulting Git revision, remote state, and observed deployment outcome after those actions; these post-commit observations are not embedded in the same source fingerprint they identify.

The student's remaining independent responsibilities from the original entry still apply: read and understand the cited proofs, decide which AI-produced changes to adopt, reproduce selected results, inspect the actual deliverable, prepare the oral explanation, and record any real personal work or received peer feedback with dates. This review does not invent a November 11 peer-feedback post, professor approval, a student verification session, or completed oral preparation. Automated course-requirement coverage and an updated journal cannot attest to those personal activities.


### Completed local release gates — 23 November 2026

After the independent review handoff, the integration owner reran the retained numerical driver successfully and repeated all twelve browser groups in both offline engines against the final JavaScript/CSS. The targeted pointerdown cancellation check passed in both engines. The new report table was also inspected at 320px; a heading that wrapped unnecessarily was kept on one line without clipping the table. The full and focused browser records retain their own tested code hashes and scopes in `review-browser.json`.

The complete submission package was extracted to a new empty directory. All 39 entries passed ZIP integrity and safe-path checks, with no duplicate entries or nested ZIP files. The ready-built root page was byte-identical to the repository's generated page. Source entries agreed between both archives and the working sources. The embedded source download matched the source ZIP exactly. The generated HTML had 71 unique IDs, all internal anchor/ARIA references resolved, the inline script parsed, and no remote runtime assets were present.

The extracted root `index.html` ran directly with networking disabled in Firefox 153.0 and Chromium 141.0.7390.37: the initial example, all three algorithm switches, the analytic backtracking/refinement example, integrated report and source download passed. The new table had no clipped cells at 320px. Rebuilding from the extracted source reproduced the HTML, source ZIP, final ZIP and manifest byte-for-byte. These package checks were repeated after this entry was incorporated. Temporary browser drivers and extracted working copies are not distributed; their methods and results are described in `DELIVERY.md` and the retained evidence.

The final documentation replaces the obsolete preliminary delivery instructions, separates source-only and complete-submission downloads, and provides the no-build opening instructions and optional reproduction recipes. A source-archive SHA-256 embedded in the page permits a direct comparison between the released artifact and the public deployment. The actual remote/deployment comparison belongs to the terminal delivery record; the existing site's successful initial opening was never treated as proof of the revised deployment. No course submission or communication to another person was performed.
