# Numerical validation and reproducibility record

Updated **23 November 2026**. The current review re-executed the implementation and challenged its numerical assumptions. The 9 November checks remain a separate historical record below. Passing finite checks is evidence about the stated inputs, not a proof for every curve or an exact-arithmetic certificate. All checks described here were performed by AI agents; no independent student execution is implied.

## Current retained verification

Run from the repository root with Node.js:

```sh
node experiments/verify.mjs
```

This dependency-free driver writes [review-verification.json](../experiments/review-verification.json), including its seed, source SHA-256 hashes, 500 generated geometric inputs and results, scale cases, and counts. The executed environment was **Node v24.22.3, Linux x64, AMD EPYC 9V74**; the generator seed was **20,261,123**. The driver and its independent continuous diagnostic are retained in the repository, rather than relying on the temporary harnesses from the original implementation.

| Current check | Executed coverage | Result and comparison rule |
| --- | ---: | --- |
| Classical discrete and retractable distances against complete monotone-path enumeration | 28,800 input-pair/convention combinations; 57,600 algorithm comparisons | All distances and reconstructed paths pass; distance allowance 1e-12 |
| Every selected retractable discrete subpath against every competing subpath | 341,708 subpath problems | All inner widths pass within 1e-12; fixed endpoints excluded |
| Deterministic tie selection against exhaustive descending interior ranks `(height, node ID)` | 600 cases | Exact rank-list agreement |
| Projection against a separate dot-product implementation | 1,000 random 3D examples, including 100 zero-length segments | Parameters, points, and distances agree within absolute 1e-8 |
| VE portal geometry and complete directed edge sets against an independently constructed named-edge graph | 500 fresh 2D/3D pairs, including ties and repeated vertices | Identities and edge sets agree exactly; coordinates and weights within 1e-8 |
| VE bottleneck against threshold-by-threshold BFS | The same 500 independently constructed graphs | All distances agree within 1e-8 |
| VE lower and repaired upper bounds against independent numerical continuous reachability | 500 pairs | All bracket checks pass with distance allowance 1e-6 |
| Current JavaScript against retained original reference values | 500 pairs per algorithm | Replay maximum absolute difference 1.7763568394002505e-15 for each variant |
| Analytic backtracking fixture at five coordinate scales | 1e-100, 1e-50, 1, 1e50, 1e98 | Expected lower bounds pass; differing repaired paths are recorded |
| Invalid inputs and resource guards | 24 rejected algorithm calls | Explicit rejection; additional conditioning and refinement assertions also pass |

The exhaustive collection comprises all 120 sequences of lengths one through four over `{(0,0),(1,0),(0,1)}`: 14,400 ordered pairs, each under both move conventions. An independent enumeration supplies every legal path and its maximum vertex-pair distance. Reconstruction checks cover endpoints, allowed moves, and achieved width. For every selected retractable subpath, competing paths are enumerated after excluding both fixed endpoints from the objective. This prevents a large endpoint from concealing an inferior interior choice. The separate rank check tests the strict deterministic perturbation `(height, node ID)`; geometric ties need not have a unique unperturbed matching.

### Independent VE construction

The expected graph uses neither the production graph builder nor its projection routine. Each named horizontal grid edge `H(i,j)` separately projects `Q[j]` onto `P[i]P[i+1]`; each vertical edge `V(i,j)` projects `P[i]` onto `Q[j]Q[j+1]`. The two source-adjacent portals are identified with the source and the two target-adjacent portals with the target. Other grid-edge identities remain distinct even when portal coordinates coincide.

Each cell contributes exactly `bottom → top`, `bottom → right`, `left → top`, and `left → right`, removing self-transitions and duplicate transitions created by the endpoint identifications. The driver compares the full named directed edge set. Independently sorting the portal heights and running ordinary BFS at successive thresholds supplies the expected bottleneck. Returned paths must follow actual directed edges, and repaired paths must be coordinatewise nondecreasing.

### Independent continuous diagnostic and its correction

[continuous-oracle.mjs](../experiments/continuous-oracle.mjs) has no production imports. It computes free boundary intervals by intersecting segments with balls, then propagates reachable intervals through convex free-space cells. Endpoints, outer boundaries, point curves, and zero-length segments are handled explicitly. Fifty bisection steps, starting from a discrete feasible upper bound, produce a numerical estimate. The parameter allowance is 2e-12; squared distances also have a relative roundoff allowance. Neither allowance is an error certificate in physical distance. The retained core comparison uses a much larger **1e-6 distance allowance** on moderate-coordinate inputs.

An independent review found a real defect in the initial diagnostic: its squared-distance allowance contained `max(1, radius², perpendicular²)`. For `P=((0,0),(1,0))` and `Q=((0,0),(.5,5e-8),(1,0))`, the exact continuous distance is 5e-8, because the peak supplies that lower bound and equal-x matching attains it. The faulty oracle accepted radius zero and estimated approximately 8.88e-16. Removing the absolute unit floor and clamping accepted interval endpoints into `[0,1]` corrected the zero-radius decision; the rerun estimate was **5.000000058430487e-8**. This was an oracle defect found during review, not evidence that the production implementation computes an exact continuous distance.

Additional temporary diagnostic scripts checked the corrected oracle against 5,000 straight-segment/one-dimensional analytic cases and 5,000 arbitrary integer one-dimensional pairs, including repeats and singletons. The latter used a separate half-unit refined-grid DP. Maximum absolute estimate differences were respectively **2.149525002437258e-11** and **1.2000178628568392e-11**; every decision at the stated 1e-7 distance margins agreed. Seeds, coordinate ranges, formulas, source hashes, and the before/after counterexample are retained in [review-independent.json](../experiments/review-independent.json). These supplementary scripts were temporary; that JSON is a record of their execution, whereas `verify.mjs` is the retained reproduction entry point.

## Numerical defects found and corrected

The retained driver includes focused regressions for the following defects and their fixes.

1. **Endpoint cancellation.** Evaluating `a + t(b-a)` at `t=1` could erase a small endpoint after a large starting coordinate. On `P=((1e100),(1))`, `Q=((1e100),(2))`, all three algorithms previously reported zero instead of one. Exact endpoint branches and interpolation from the nearer endpoint preserve the intended endpoint; the corrected regression returns **1** for every algorithm.
2. **Lost portal index fractions.** In `P=((0),(0),(1e20))`, `Q=((0),(1),(1e20))`, a geometrically meaningful tiny local projection fraction disappears when added to the segment index. The two curves traverse the same monotone segment, so the mathematical VE value is zero; the former representation could produce one. The implementation now raises an explicit **numerical-conditioning `RangeError`** when its stored parameter cannot reconstruct the projection accurately enough. Projecting `(0)` onto `(-1e20) → (1)` is another retained rejection fixture. This is an honest representation limit, not a computed distance.
3. **Conditioning guard calibration.** The first guard also rejected harmless near-coincident vertices after ordinary deep refinement. The corrected guard combines an allowance for floating-point roundoff near the query, projection, and nearer endpoint with a local relative-distance allowance. Specifically, it uses the maximum of `32*Number.MIN_VALUE` and `64*Number.EPSILON*localMagnitude + 1e-8*nearEndpointDistance`; the far endpoint does not inflate the scale. The retained 65-by-321 refined case derived from `[0,10]` and `[0,8.7,2.4,7.9,0.2,10]` is accepted and brackets its independently known continuous distance **4.25**. Finite coordinates alone do not guarantee adequate parameter conditioning.
4. **Tolerance deduplication of crossings.** Merging grid-crossing times within 1e-14 could discard a close crossing or the final endpoint. Only exactly equal times are now deduplicated. The original final parameter pair is retained exactly. A separate interior-peak fixture has width **10** despite zero-width endpoints, checking that cell crossings participate in width evaluation.
5. **False agreement at tiny scales.** A unit floor in the previous bound comparison could label `L=0`, `U=2e-100` as agreement. The comparison is now relative to the bounds themselves; the regression correctly reports disagreement. Even reported agreement is numerical, not algebraic equality or an exact continuous certificate.
6. **Sparse coordinate arrays.** Array iteration that skipped missing entries could let sparse points evade validation. Missing coordinates are now inspected and rejected alongside non-finite coordinates, dimension mismatches, nonnumeric entries, and resource-limit violations.

The five-scale experiment also exposed a limitation that should not be hidden: binary64 rounding can perturb tied portal heights and select a different optimal VE path. At scale 1e98, the normalized repaired width after one refinement is approximately **2**, while it is **1** at the four other tested scales. The VE lower bound remains approximately one in every refined case. The code therefore does not promise that the selected matching or its direct repaired width is invariant under a change of numerical units. All mathematical bound statements remain qualified by the arithmetic used to evaluate them.

## Fresh execution of the pinned reference

The current review **executed Python reference code again**; this is distinct from the replay performed by `verify.mjs`. [review-reference.json](../experiments/review-reference.json) retains all 500 current reference rows, JavaScript values, differences, input hash, dependency versions, and any failures. There were **1,500 fresh reference algorithm executions**, with no failure at absolute tolerance 1e-8. The maximum absolute discrepancy was **1.7763568394002505e-15 for each of the three variants**.

Reference: [FrechetLib](https://github.com/eliotwrobson/FrechetLib), pinned to [`15ff3f05ea650bbfa516ac6c042536324dd3ef61`](https://github.com/eliotwrobson/FrechetLib/tree/15ff3f05ea650bbfa516ac6c042536324dd3ef61), source package version 0.1.1, MIT license. Executed environment: **CPython 3.12.14, NumPy 1.26.4, SciPy 1.12.0, Numba 0.59.1, Linux x86_64**, with Node v24.22.3 for the current JavaScript. No reference implementation code is copied into this project.

To reproduce in separate sibling directories, with Python 3.12 and Git available:

```sh
python3.12 -m venv ../frechet-reference-env
../frechet-reference-env/bin/python -m pip install numpy==1.26.4 scipy==1.12.0 numba==0.59.1
git clone https://github.com/eliotwrobson/FrechetLib.git ../FrechetLib-reference
git -C ../FrechetLib-reference checkout --detach 15ff3f05ea650bbfa516ac6c042536324dd3ef61
../frechet-reference-env/bin/python experiments/reference-check.py ../FrechetLib-reference
```

The script checks the reference checkout's HEAD before importing its source. It executes `discrete_frechet(P,Q)[0]`, `discrete_retractable_frechet(P,Q)[0]`, and `retractable_ve_frechet(P,Q,None,None,False).dist`, and writes `review-reference.json`. It also reports whether fresh reference values differ from the original retained values; the largest observed change was 1.7763568394002505e-15, rather than silently treating the historical outputs as fresh executions.

The 500 retained inputs comprise 333 planar and 167 spatial pairs, lengths two to seven before some repeated-vertex insertions, with moderate coordinates sampled from `[-5,5]`. Their original seed was 4,202,026 after the projection checks; every input is in [reference-comparison.json](../experiments/reference-comparison.json). Comparisons use **three-move discrete** and **bottleneck VE** conventions, with no offsets, simplification, summed-distance mode, alignment, or continuous refinement wrapper. Distances are compared, not matching identity. Tie handling and endpoint-event representation may differ. FrechetLib also treats sufficiently short segments as degenerate using NumPy's `isclose`, while this project collapses exactly zero-length segments; this experiment does not establish agreement at extreme scales.

## Additional independent graph review

Temporary research-review scripts tested first-discovery cut search on every reachable five-vertex DAG with node weights in `{0,1,2}`, and every reachable four-vertex DAG under all 24 permutations of node IDs and all such weight assignments. Across **295,731 graph cases**, all **547,722 selected subpaths** agreed with an independent topological DP for both numeric inner bottlenecks and strict `(height, node ID)` inner bottlenecks: **1,095,444 comparisons, zero failures**. Empty interiors were assigned minus infinity. The two DAG families, enumeration ranges, script hashes, and source hash are recorded in [review-independent.json](../experiments/review-independent.json); these counts are separate from the retained discrete-driver counts above.

The general justification is the first-discovery argument in the report, not extrapolation from those tests: if a returned subpath had largest interior priority `w` and an alternative used only smaller interior priorities, that alternative would cause its endpoint to be discovered before `w` was expanded. Its permanently fixed parent chain could not then contain `w`. Applying this argument to every subpath gives inner-width optimality under the strict ordering; numeric ties still permit multiple geometric matchings. See the corrected source discussion in [RESEARCH_NOTES.md](RESEARCH_NOTES.md).

## Analytic backtracking example

For `P=((0,0),(4,0))`, `Q=((0,0),(3,0),(1,0),(4,0))`, the unscaled retained fixture gives:

| Version | Classical three-move discrete | VE lower bound | Repaired upper bound |
| --- | ---: | ---: | ---: |
| Original curves | 3 | 0 | 2 |
| One midpoint subdivision of every edge | 1 | 1 | 1 |

The original raw VE parameter path is `(0,0),(.75,1),(.25,2),(1,3)`. Its geometric points coincide, but the first parameter decreases from .75 to .25. Therefore zero VE does not imply zero continuous Fréchet distance. The continuous distance is exactly one: while Q visits 3 then 1, monotone matched P positions `a≤b` require `a≥3−δ` and `b≤1+δ`, hence `δ≥1`. Moving P to 2, pausing while Q backtracks, then finishing both curves attains one. Subdivision changes the VE constraints without changing either geometric curve. Equality after one refinement is a property of this fixture, not a universal finite-termination claim or a scale-invariance guarantee.

## Historical checks from 9 November

The initial implementation used temporary independent harnesses. Their summary is retained in [verification-summary.json](../experiments/verification-summary.json), with original reference inputs in `reference-comparison.json`. These original claims are not counted as new executions solely because their files remain present.

| Original recorded check | Historical coverage |
| --- | ---: |
| Exhaustive discrete input/convention combinations | 28,800; two implementations each |
| Projection cases | 1,000 |
| Independent VE graph and BFS comparisons | 500 each |
| Retractable interior subpaths | 6,654 |
| Lexicographic tie selections | 600 |
| Numerical continuous comparisons using the original temporary 48-step oracle | 500 |
| Singleton/repeated/constant curve checks | 27 algorithm executions across nine pairs |
| Invalid-input checks | 21 rejected calls, plus invalid refinement level |
| Original Python reference comparison | 500 executions per variant; recorded maximum discrepancy 1.7763568394002505e-15 |

The current 341,708-subpath check, retained 50-step oracle, fresh Python reference execution, and numerical regressions are separate Nov 23 evidence. Historical temporary-oracle tolerances must not be attributed to the current diagnostic.

## UI, performance, and remaining limits

Closed-alignment checks are recorded separately in [review-extensions.json](../experiments/review-extensions.json): 400 comparisons against complete finite enumeration, agreement of synchronous/asynchronous results on 3,200 candidates, and cancellation after 32 candidates. Those checks do not validate an exact continuous closed-curve solver. At this documentation handoff, local offline Firefox 153 and Chromium 141 had passed all 12 recorded browser-interaction groups. The integration owner also passed a targeted regression in both engines: pointer-down cancels an active 3,200-candidate alignment, holding the pointer produces no stale write, dragging changes only the selected vertex, and Undo restores the input. The final packaging, deployed-site, and Git outcomes belong to [DELIVERY.md](DELIVERY.md), rather than being inferred from numerical checks.

Performance data, environment, raw samples, and limitations are in [EXPERIMENTS.md](EXPERIMENTS.md). Numerical counts above exclude rendering and are not performance claims. The implementation uses binary64 arithmetic without exact predicates or outward-rounded bounds; some ill-conditioned projections are explicitly rejected. The UI eagerly materializes its graph, so a small number of explored states does not imply output-sensitive total construction time. Source proofs, finite independent checks, reference agreement, and browser integration answer different questions and should remain distinguishable.
