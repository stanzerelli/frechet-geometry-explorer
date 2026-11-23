# Research record

Initial research: **9 November 2026**. Independent source review: **23 November 2026**, Europe/Brussels. This record distinguishes the original AI reading record from the final review. It does not assert that the student has independently read or verified these sources.

## Final source review, 23 November 2026

The final review reopened the primary publication records, the corrected 2025 HTML, and the 2026 proceedings and longer version. The live arXiv records still list **2407.03101v4**, revised **31 December 2025**, and **2512.07728v2**, revised **9 December 2025**, as their latest revisions. A date produced inside an HTML rendering is not evidence of a new arXiv version.

The research agent studied the relevant 2025 definitions, directed-cut proof, VE construction, bounds and refinement arguments (§§3–5), and its erratum (§1.5). The 2026 follow-up was checked against both the proceedings and **[arXiv:2512.07728v2](https://arxiv.org/html/2512.07728v2)**: graph definitions and convergence in §3, simplification in §4, and the additional event-generation, weighted-bound and exact-arithmetic details in Appendices A–C. This is a record of the relevant sections studied, not a claim that every proof or implementation in either paper was independently verified.

Two additional original sources were checked directly. Eiter and Mannila's [1994 report](https://www.kr.tuwien.ac.at/staff/eiter/et-archive/files/cdtr9464.pdf), §§2–3, confirms the three-move coupling and recurrence; its title page gives **CD-TR 94/64**, dated 25 April 1994. Buchin et al.'s [2019 journal article](https://pure.tue.nl/ws/files/110948346/1_s2.0_S0925772118301561_main.pdf), Definition 1 and §5, distinguishes continuous local correctness from **strong** discrete local correctness, which excludes subpath endpoints. No claim is made to have read those complete papers in this pass.

The report and bibliography were checked against these sources. The original discrete reference and pinned longer follow-up were added. The report now states a quantitative refinement error bound and distinguishes the 2026 graph from the implemented 2025 graph. It does not infer an exact certificate from binary64 equality, or continuous local correctness from graph retractability followed by repair. The initial report already rejected the superseded speed claim; that correction remains in place. No new performance or correctness measurements are asserted by this research review.

Publication metadata for Alt–Godau was checked against the original article's title page, and Bringmann–Künnemann–Nusser against the [2019 proceedings record](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.SoCG.2019.17) and [2021 journal record](https://jocg.org/index.php/jocg/article/view/3154). Those metadata checks are not complete-paper reviews. The source-only tasks and numerical verification have separate records.

## Original reading record, 9 November 2026

1. **SoCG 2025 publication**, Har-Peled, Raichel and Robson, *The Fréchet Distance Unleashed: Approximating a Dog with a Frog*, LIPIcs 332, 54:1–54:13. DOI: <https://doi.org/10.4230/LIPIcs.SoCG.2025.54>. Downloaded the 13-page PDF and read its complete extracted text. The published version still contains the subsequently withdrawn performance claims.
2. **Corrected full version**, arXiv **2407.03101v4**, revision metadata **31 December 2025**, <https://arxiv.org/abs/2407.03101v4>, PDF <https://arxiv.org/pdf/2407.03101v4>. Downloaded the **41-page PDF** and read complete extracted text including appendices, definitions, algorithmic details, experiment discussion and erratum §1.5. The PDF title page displays 1 January 2026, while its arXiv identifier displays 31 December 2025. The HTML rendering displays a different title date (24 August 2026). The reproducible citation therefore uses the explicit revision ID and arXiv submission history, rather than treating the rendering date as a newer revision. At lookup, the unversioned abstract record identified v4 as latest.
3. **SoCG 2026 follow-up**, Conradi, van der Hoog and Rotenberg, *On Computing the (Exact) Fréchet Distance with a Frog*, LIPIcs 367, 35:1–35:20, <https://doi.org/10.4230/LIPIcs.SoCG.2026.35>. Downloaded the 20-page proceedings PDF and read its complete extracted text. The supplementary full version is <https://arxiv.org/abs/2512.07728>; the **initial** research pass studied the complete proceedings version, **not the longer arXiv follow-up**. The relevant longer-version sections were subsequently studied on 23 November, as recorded above.
4. **FrechetLib reference source**, <https://github.com/eliotwrobson/FrechetLib>, pinned revision **15ff3f05ea650bbfa516ac6c042536324dd3ef61**. The research agent inspected `discrete_frechet.py`, `retractable_frechet.py`, projection/event construction and monotonization parts of `frechet_utils.py`, and its MIT license. The algorithm and verification agents separately inspect/use reference components as recorded in the validation record. Inspection alone is not a claim of a successful numerical comparison.

The original research downloads, extracted texts and reference clone were temporary research materials, not project deliverables. PDFs were extracted with `pypdf`. Rendering attempts through the web PDF screenshot interface failed with cache misses; the initial research agent therefore relied on extracted mathematical text and the HTML rendering for source study, not an unperformed visual audit of paper figures. The final source review used the retrieved HTML and extracted mathematical text. No source figures were copied.

## Mathematical contracts extracted from the papers

### Discrete convention

The full paper's Definition 3.3 permits only horizontal and vertical grid steps. The immediately preceding text says simultaneous jumps could be allowed but are omitted for exposition. Classical discrete Fréchet and FrechetLib permit diagonal steps as well. Both are legitimate models; they can return different answers. This project's default discrete and retractable implementations use all three moves, while the library option `allowDiagonal:false` recovers the paper's two-move model. Comparisons must state which convention is used.

A simple diagnostic is two identical two-vertex segments, P = Q = [(0,0),(1,0)]. Three-move discrete distance is 0 through (0,0) → (1,1); two-move distance is 1 because one frog must jump first. Both continuous and VE distances are 0. This exposes a definition mismatch more clearly than large examples.

### Retractability

- Full version §3.1 defines the recursively bottleneck-optimal path under distinct edge weights.
- The cut-based search chooses the cheapest exposed local event. Its priority is **not** an additive sum or the prefix bottleneck.
- Definition 3.4 compares **interior** configurations, excluding the common endpoints of the compared subpaths.
- Buchin et al. (2019), §5, calls the every-subpath interior criterion **strong local correctness**. It is more specific than merely requiring each subpath's full width to be optimal. Their continuous Definition 1 instead quantifies over all pairs of matched subcurves, not just graph vertices.
- The uniqueness claim assumes distinct weights. Deterministic symbolic ordering by event identity handles implementation ties, but does not establish a unique geometric correspondence for tied inputs.
- A graph-retractable path, and a continuous globally optimal path obtained after repair, should not automatically be called a locally correct continuous matching. They optimize different admissible families.

### VE graph, full version Definitions 4.1–4.3

- Every parameter-grid edge has one vertex-to-segment closest-point portal.
- Boundary portals incident to start/target are moved to those corners.
- Each cell contributes **B→T, B→R, L→T, L→R**. The B→T and L→R transitions can be non-monotone in the other coordinate.
- Co-located portal events require careful identity/topology handling; indiscriminate geometric merging can invent transitions. The project retains event identities.
- Weights are portal elevations. Convexity within each cell proves the maximum along an edge is attained at an endpoint.
- The graph respects vertex checkpoints; it permits within-segment backwards motion. It is neither arbitrary weak Fréchet nor automatically a strong continuous matching.
- Degenerate segments violate uniqueness of the projection parameter. Choosing t = 0 is a deterministic representation convention; repeated points need explicit validation.

The 2026 follow-up deliberately gives a different presentation: it includes grid corners, all allowed monotone links among corners and edge minima within a cell, and opposite-edge minimum links. Its admissible paths must be connected within each row and column. The project's four-portal DAG follows the **2025** construction. The two descriptions must not be combined without preserving their corresponding path restrictions.

### Continuous relationship

The lower bound follows by snapping an optimal continuous traversal's crossings to grid-edge minima; convexity controls the straight connections. If the optimal VE path is monotone, the reverse inequality follows from its admissibility, giving equality to continuous Fréchet.

Direct monotonization uses coordinatewise prefix maxima. Its width is an upper bound, and every grid-boundary crossing must be included when evaluating a path that spans several cells. Thus L = VE ≤ continuous ≤ repaired width = U. A non-monotone VE path does **not** necessarily imply L < U; local repair might not affect the global bottleneck.

Refinement inserts ordered collinear vertices. It preserves the continuous curve, adds checkpoints and can raise the VE lower bound. For longest refined edge lengths ℓP and ℓQ, vertex-checkpoint monotonicity keeps each prefix-max displacement inside a single edge. The triangle inequality gives **U − L ≤ ℓP + ℓQ ≤ 2 max(ℓP,ℓQ)** in exact arithmetic; the last bound is Observation 5.4 of the corrected paper. Uniform bisection halves this a priori bound each round. The selected repaired width U need not itself decrease every round. Convergence does **not** establish finite exact termination for midpoint bisection, nor an exact algebraic certificate from floating-point equality. Reported binary64 bounds are numerical evaluations of mathematically valid constructions, not outward-rounded interval enclosures.

### Complexity accounting

The paper gives O(nm log(nm)) worst-case time for discrete retractable and VE, and O(n+m+N log N) for its implicit VE exploration in terms of reachable complexity N. The project's educational implementation materializes the graph, so construction and storage remain Θ(nm). An explored-state count below nm is not evidence that total implementation time is output-sensitive. A binary heap differs from the Fibonacci-heap accounting in the general directed-graph lemma, but the bounded-degree grid still gives O(nm log(nm)).

## Erratum: claim that must be rejected

Corrected full version §1.5 states that the earlier claim of Julia outperforming the Bringmann–Künnemann–Nusser C++ implementation was incorrect. It attributes the error to **both misconfigured data and incorrect C++ timing**. The corrected account says C++ was faster by several orders of magnitude. The report therefore does not repeat the SoCG 2025 abstract or Table 2.2 as valid performance evidence.

The theoretical construction remains of interest independent of that benchmark correction. In particular, the graph, retraction preference, local projections, upper/lower bracket and interpretation of refinement are substantial teaching material.

## What the 2026 follow-up changes

The follow-up separates arithmetic precision from convergence. Even with real-valued exact arithmetic, midpoint refinement need not introduce the required monotonicity event after finitely many rounds. It develops on-demand event generation with a polynomial bound, exact evaluation of square-root expressions and tighter lossless simplification. Its C++ implementation restricts coordinates to 32-bit integers for its efficient exact kernel; the underlying method is not conceptually limited to integral inputs.

Theorem 5's bound uses M introduced monotonicity vertices, M ∈ O(n³+m³); the data structure uses O(n+m+M) space and the refinement process has a polynomial bound on recursive calls under exact arithmetic. This project **does not implement this theorem's machinery**. There is no reason to import that bound as a guarantee for our uniform-refinement slider.

The follow-up evaluates both exact frog methods and the original Julia implementation. Exact arithmetic raises median costs, while event-generation guarantees can improve difficult-instance or tail performance relative to the original frog method. The highly optimized BKN implementation dominates overall in the published comparison. This project's small synthetic timings are a separate experiment and do not replicate those datasets or establish a new ranking.

## Attribution and reading limits

The report is an original exposition with an original schematic; it does not reproduce paper prose, software code or source figures. Proceedings PDFs are CC BY 4.0. FrechetLib is MIT licensed (copyright Eliot Robson, 2023). The repository's license/attribution files should preserve any required notices if adapted third-party code is later introduced. Current paper-derived algorithms are implemented independently with citations.

In the initial pass, Alt–Godau (1995), Buchin et al. (2019) and Bringmann et al. (2019/2021) were background references whose roles were verified through the main papers. The final pass checked the additional primary-source material described above. Neither pass claims independent full-article review of those background sources. The student should prioritize the locally correct matching paper before claiming deeper equivalence of local optimality notions.

## Independent student review still required

- Re-derive the recurrence, cut invariant, portal transitions and lower-bound proof without the AI explanation.
- Inspect the actual path and interval on a backtracking example; explain why a raw VE animation is not a monotone correspondence.
- Reproduce validation and record personal conclusions in the AI journal.
- Review all tie, degeneracy and floating-point policies; decide which guarantees can be defended at the oral examination.
- Read the benchmark correction before presenting any speed claims.
