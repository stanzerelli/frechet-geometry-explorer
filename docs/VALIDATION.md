# Numerical validation record

Recorded during the initial implementation on 9 November 2026. These are executed checks, not claims inferred from the animation. The validation agent built temporary independent harnesses under `/tmp`; no permanent test suite is included, as requested. The retained JSON files contain the numerical evidence and reference inputs. Browser and offline integration checks are recorded separately by the application owner.

## What was checked

| Check | Executed coverage | Result |
| --- | ---: | --- |
| Classical discrete DP and retractable distance against complete monotone-path enumeration | 28,800 input-pair/convention combinations, two implementations each | All agree |
| Euclidean projection against a separate unscaled dot-product implementation | 1,000 random 3D examples, including 100 zero-length segments | All agree within relative tolerance 1e-8 |
| Actual VE portal geometry and directed edges against a separately constructed named-edge graph | 500 random curve pairs, 2D/3D, repeated vertices included | Coordinates, weights, node counts and complete directed edge sets agree |
| VE bottleneck against threshold-by-threshold BFS reachability on that independent graph | 500 pairs | All agree within tolerance 1e-8 |
| Retractable discrete inner-width optimality over every enumerated competing subpath | 6,654 subpath problems | All agree exactly on these inputs |
| Retractable deterministic tie rule, compared with exhaustive descending lexicographic interior-node ranks `(height,id)` | 600 full-path problems | All agree |
| VE lower bound and monotonized upper bound against an independent numerical continuous free-space decision procedure | 500 pairs | All bounds hold within absolute tolerance 1e-6 |
| Singleton curves and repeated/constant vertices | 27 algorithm executions across nine pairs | Finite distances and valid reconstructed endpoints |
| Invalid input, dimension mismatch, NaN/Infinity, oversized coordinates, and 40,401-pair input | 21 rejected calls, plus invalid refinement level | All rejected explicitly |
| Differential execution of original FrechetLib, all three variants | 500 pairs × 3 variants | Maximum absolute discrepancy 1.7763568394002505e-15 |

The exhaustive discrete collection contains every sequence of lengths one through four over the alphabet `{(0,0),(1,0),(0,1)}`: 120 sequences, 14,400 ordered pairs, each checked under both move conventions. All monotone paths were enumerated independently; the expected answer was the smallest maximum visited vertex-pair distance. The reconstructed path was checked for its start/end, allowed moves, and maximum distance. This covers many ties, repetitions and zero distances.

The subpath check removes the two subpath endpoints from the objective, as in the paper's inner-width definition. Including them would hide suboptimal choices behind a large fixed endpoint. The lexicographic check orders the interior nodes from largest to smallest `(height,id)` and compares all candidate paths. It tests the deterministic perturbation convention rather than asserting the unperturbed geometric path is unique when distances tie.

## Independent VE construction

The validation harness did not call the production graph builder or production projection routine to construct its expected graph. For every horizontal grid edge `H(i,j)`, it separately projected `Q[j]` onto segment `P[i]P[i+1]`; for every vertical edge `V(i,j)`, it projected `P[i]` onto `Q[j]Q[j+1]`. It replaced the two start-adjacent portals by the start and the two target-adjacent portals by the target. It kept all other grid-edge identities distinct, even when the coordinates coincided.

For each cell it inserted precisely `bottom → top`, `bottom → right`, `left → top`, and `left → right`, removing duplicate/self transitions induced by endpoint identification. It then compared the full named directed edge set, not just the optimum distance. To check the search, it sorted the expected portal weights and ran ordinary BFS using only vertices at or below each candidate threshold. The first threshold reaching the target was the independent bottleneck answer.

## Independent continuous comparison

A temporary, separately written interval-reachability oracle solved the continuous decision problem numerically. It intersected each segment with the ball around the fixed vertex to obtain each free boundary interval, then propagated reachable intervals from left/bottom to top/right using the convexity of a free-space cell. It checked endpoints and the outer boundary separately. Forty-eight bisection steps, bounded above by the discrete result, produced a numerical continuous distance.

The oracle used a 1e-9 endpoint tolerance and small discriminant/interval tolerances; it is a floating-point diagnostic, not an exact arithmetic solver or a shipped continuous-distance implementation. For 500 generated pairs, the following inequalities held within 1e-6:

`VE lower bound ≤ numerical continuous estimate ≤ monotonized path width`

and

`numerical continuous estimate ≤ classical three-move discrete distance`.

These inequalities can detect portal-direction and width errors but are not a general proof. A mathematically checkable example below supplements the numerical oracle.

## Reference comparison

Repository: [FrechetLib](https://github.com/eliotwrobson/FrechetLib), pinned commit [`15ff3f05ea650bbfa516ac6c042536324dd3ef61`](https://github.com/eliotwrobson/FrechetLib/tree/15ff3f05ea650bbfa516ac6c042536324dd3ef61), source package version 0.1.1, MIT license. The checkout was read and executed in a temporary directory; no reference code is shipped or copied into the implementation.

Environment: CPython 3.12.14, NumPy 1.26.4, Numba 0.59.1, SciPy 1.12.0. Reference calls:

- `discrete_frechet(P,Q)[0]`;
- `discrete_retractable_frechet(P,Q)[0]`;
- `retractable_ve_frechet(P,Q,None,None,False).dist`.

All use the bottleneck objective. No offsets, simplification, alignment, summed-distance mode, or continuous refinement wrapper was enabled. Both discrete calls allow diagonal moves, so the project used its three-move convention. We compared distances, not matching identity: tie handling and the reference's representation of endpoint-adjacent events can differ. The reference was not used as the sole graph-construction oracle.

Inputs: 333 planar and 167 spatial curve pairs, lengths two to seven (some expanded by repeated vertices), coordinates sampled from `[-5,5]`, fixed LCG seed 4,202,026 after the projection checks. `experiments/reference-comparison.json` retains every input and its three reference values, with commit and dependency versions. The largest absolute difference was 1.7763568394002505e-15 for each variant. These moderate-coordinate cases do not establish agreement under all floating-point degeneracies or extreme scales. FrechetLib treats sufficiently short segments as degenerate using NumPy's `isclose`, whereas this project collapses only exactly zero-length segments.

## An analytic backtracking counterexample

Let `P=((0,0),(4,0))` and `Q=((0,0),(3,0),(1,0),(4,0))`. The shipped implementation computes:

| Version | Discrete | VE lower bound | Monotonized upper bound |
| --- | ---: | ---: | ---: |
| Original curves | 3 | 0 | 2 |
| One midpoint subdivision of each edge | 1 | 1 | 1 |

The raw VE path on the original curves is `(u,v)=(0,0),(.75,1),(.25,2),(1,3)`. Its two geometric points coincide throughout, but `u` decreases from .75 to .25. Therefore a zero VE value is not a zero continuous Fréchet distance.

The continuous distance is exactly one. While Q visits 3 then 1 on the x-axis, a monotone P traversal has matched positions `a≤b`. A leash of length δ requires `a≥3−δ` and `b≤1+δ`, hence `3−δ≤1+δ` and δ≥1. Move P to 2 while Q moves to 3, pause P at 2 while Q returns to 1, then move both to 4; linear motion and convexity keep the leash at most one. Subdivision changes the VE constraints but does not change either polygonal curve or its continuous distance. The repaired width matching the lower bound after one refinement demonstrates the result on this example, not universal finite termination.

## Limits of the evidence

The mathematical proof sketches and source reading are essential: finite tests cannot prove correctness for every curve. The code uses JavaScript binary64 arithmetic and deterministic tie rules; it has no exact predicates. The shipped app does not implement an exact continuous solver, the authors' sophisticated simplification hierarchy, or their full exactness/convergence machinery. The eager graph allocation means low explored-state counts do not imply output-sensitive total construction time. Closed-curve alignment and UI behavior require their own integration review; none of the numerical counts above include those features.

Machine-readable summary: `experiments/verification-summary.json`. Pure-routine performance results and reproduction instructions: [EXPERIMENTS.md](EXPERIMENTS.md).
