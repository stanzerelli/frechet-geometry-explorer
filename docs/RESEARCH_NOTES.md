# Research record

Research date: **9 November 2026**, Europe/Brussels. This record describes reading performed by the AI research agent during the initial implementation. It does not assert that the student has independently read or verified these sources.

## Primary sources actually studied

1. **SoCG 2025 publication**, Har-Peled, Raichel and Robson, *The Fréchet Distance Unleashed: Approximating a Dog with a Frog*, LIPIcs 332, 54:1–54:13. DOI: <https://doi.org/10.4230/LIPIcs.SoCG.2025.54>. Downloaded the 13-page PDF and read its complete extracted text. The published version still contains the subsequently withdrawn performance claims.
2. **Corrected full version**, arXiv **2407.03101v4**, revision metadata **31 December 2025**, <https://arxiv.org/abs/2407.03101v4>, PDF <https://arxiv.org/pdf/2407.03101v4>. Downloaded the **41-page PDF** and read complete extracted text including appendices, definitions, algorithmic details, experiment discussion and erratum §1.5. The PDF title page displays 1 January 2026, while its arXiv identifier displays 31 December 2025. The HTML rendering displays a different title date (24 August 2026). The reproducible citation therefore uses the explicit revision ID and arXiv submission history, rather than treating the rendering date as a newer revision. At lookup, the unversioned abstract record identified v4 as latest.
3. **SoCG 2026 follow-up**, Conradi, van der Hoog and Rotenberg, *On Computing the (Exact) Fréchet Distance with a Frog*, LIPIcs 367, 35:1–35:20, <https://doi.org/10.4230/LIPIcs.SoCG.2026.35>. Downloaded the 20-page proceedings PDF and read its complete extracted text. The supplementary full version is <https://arxiv.org/abs/2512.07728>; this research pass studied the complete proceedings version, **not the complete longer arXiv follow-up**.
4. **FrechetLib reference source**, <https://github.com/eliotwrobson/FrechetLib>, pinned revision **15ff3f05ea650bbfa516ac6c042536324dd3ef61**. The research agent inspected `discrete_frechet.py`, `retractable_frechet.py`, projection/event construction and monotonization parts of `frechet_utils.py`, and its MIT license. The algorithm and verification agents separately inspect/use reference components as recorded in the validation record. Inspection alone is not a claim of a successful numerical comparison.

Research downloads and extracted texts were kept under `/tmp/frechet-research/` and the reference clone under `/tmp/frechet-reference/`; these temporary files are not project deliverables. PDFs were extracted with `pypdf` from the bundled Codex Python runtime. Rendering attempts through the web PDF screenshot interface failed with cache misses; the research agent therefore relied on extracted mathematical text and the HTML rendering for source study, not an unperformed visual audit of paper figures. No source figures were copied.

## Mathematical contracts extracted from the papers

### Discrete convention

The full paper's Definition 3.3 permits only horizontal and vertical grid steps. The immediately preceding text says simultaneous jumps could be allowed but are omitted for exposition. Classical discrete Fréchet and FrechetLib permit diagonal steps as well. Both are legitimate models; they can return different answers. This project's default discrete and retractable implementations use all three moves, while the library option `allowDiagonal:false` recovers the paper's two-move model. Comparisons must state which convention is used.

A simple diagnostic is two identical two-vertex segments, P = Q = [(0,0),(1,0)]. Three-move discrete distance is 0 through (0,0) → (1,1); two-move distance is 1 because one frog must jump first. Both continuous and VE distances are 0. This exposes a definition mismatch more clearly than large examples.

### Retractability

- Full version §3.1 defines the recursively bottleneck-optimal path under distinct edge weights.
- The cut-based search chooses the cheapest exposed local event. Its priority is **not** an additive sum or the prefix bottleneck.
- Definition 3.4 compares **interior** configurations, excluding the common endpoints of the compared subpaths.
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

### Continuous relationship

The lower bound follows by snapping an optimal continuous traversal's crossings to grid-edge minima; convexity controls the straight connections. If the optimal VE path is monotone, the reverse inequality follows from its admissibility, giving equality to continuous Fréchet.

Direct monotonization uses coordinatewise prefix maxima. Its width is an upper bound, and every grid-boundary crossing must be included when evaluating a path that spans several cells. Thus L = VE ≤ continuous ≤ repaired width = U. A non-monotone VE path does **not** necessarily imply L < U; local repair might not affect the global bottleneck.

Refinement inserts ordered collinear vertices. It preserves the continuous curve, adds checkpoints and can raise the VE lower bound. Uniform refinement converges as maximum segment length decreases. This does **not** establish finite exact termination for midpoint bisection, nor an exact algebraic certificate from floating-point equality.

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

Alt–Godau (1995), Buchin et al. (2019) and Bringmann et al. (2019/2021) are background references whose roles were verified through the studied primary papers. This pass does **not** claim to have independently read their complete articles. The student should prioritize the locally correct matching paper before claiming deeper equivalence of local optimality notions.

## Independent student review still required

- Re-derive the recurrence, cut invariant, portal transitions and lower-bound proof without the AI explanation.
- Inspect the actual path and interval on a backtracking example; explain why a raw VE animation is not a monotone correspondence.
- Reproduce validation and record personal conclusions in the AI journal.
- Review all tie, degeneracy and floating-point policies; decide which guarantees can be defended at the oral examination.
- Read the benchmark correction before presenting any speed claims.
