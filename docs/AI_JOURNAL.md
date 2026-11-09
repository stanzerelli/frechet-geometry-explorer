# AI assistance journal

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
