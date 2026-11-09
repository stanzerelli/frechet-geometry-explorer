# Oral defence preparation

This is an AI-generated preparation aid, not evidence of the student's understanding. Re-derive the arguments, run the examples and add your own explanations to the AI journal.

## A five-minute demonstration

1. Start with identical curves. Explain the vertex-index parameters in the grid and show the zero-distance diagonal.
2. Open uneven sampling. State why a discrete number can be positive even for the same geometric curve; then show the actual projected VE portals.
3. Compare ordinary DP and retractable matching with the same move convention. Their global optimum agrees; their parent rules and local bottleneck behaviour differ.
4. Open the non-monotone example. Follow the reconstructed path in both views and identify the coordinate that decreases.
5. Enable monotonization. Explain lower bound L, upper bound U, and why U is a valid continuous traversal width.
6. Refine once. Explain why the curve is unchanged while the VE constraints change. State that midpoint refinement is not an exact algebraic continuous solver.

## One example to derive by hand

Use P = [(0,0),(4,0)], Q = [(0,0),(3,0),(1,0),(4,0)].

- VE distance is **0**, with parameters (0,0) → (0.75,1) → (0.25,2) → (1,3). Every leash has length 0, but P moves backwards.
- Continuous distance is **1**. Q visits 3 and then 1. At those times P has nondecreasing coordinates x ≤ y. A leash δ requires x ≥ 3−δ and y ≤ 1+δ. Therefore 3−δ ≤ 1+δ, giving δ ≥ 1. Moving together to 2, pausing P there through Q's excursion, and continuing together realizes this bound.
- Classical discrete distance is **3**. If P remains at 0 when Q reaches 3 the leash is 3; if P has already advanced to 4, Q subsequently reaches 1 and the leash is 3. A matching with width 3 exists.
- The paper's direct monotonization of listed VE path vertices gives (0,0) → (0.75,1) → (0.75,2) → (1,3), whose width is **2** at P = 3, Q = 1.
- One midpoint subdivision of both curves yields computed VE and repaired width **1**. Its selected raw VE path may still contain local backwards motion; equality of the bounds does not make that raw path monotone.

The numeric graph values were checked by the verification agent. The continuous optimum above is independent of that code.

## Questions to answer without reading the report

**Why does a nearest-point matching alone fail?** It does not respect traversal order. The zero-leash VE example above illustrates within-segment backtracking; arbitrary nearest-neighbour assignments can fail even more strongly.

**What is optimized in the recurrence?** The maximum vertex-pair distance along an allowed monotone grid path. The final move determines its predecessor, so minimize the prefix bottleneck and then take the maximum with the new height.

**Why keep predecessors?** A distance table alone does not specify a usable correspondence. Parent pointers provide an attaining witness; its cost can be evaluated separately.

**Why is a raw-height heap different from bottleneck Dijkstra?** Retraction depends on tightening around a forced high event. Prefix bottleneck labels collapse all later small local heights to that earlier maximum. The cut search orders local exposed events and remembers the actual chosen path.

**What about equal weights?** The paper's uniqueness statement assumes distinct weights. The implementation adds deterministic identity ordering while preserving the original numeric bottleneck. A tied input need not have a unique meaningful geometric matching.

**Why is VE not resampling?** Portals are analytic vertex-to-segment minima. Connectivity comes from the cell's incoming/outgoing sides; it is a different configuration graph with within-edge backwards motion.

**Why may a diagonal-looking cell link move backwards?** Bottom→top can have a decreasing horizontal parameter. Its progression is across the cell row, not monotonicity in both coordinates. Removing that link would redefine VE.

**Why can one evaluate only endpoints of a VE graph edge?** Within one cell the point difference is affine. Norm convexity bounds all interpolated values by the maximum endpoint norm. A general path crossing several cells must first be split at grid lines.

**Why is VE a lower bound?** Snap the crossings of a continuous monotone traversal to minimum-elevation portals, preserving cell sequence. Convexity controls the connecting links. The graph optimum is no larger.

**When is VE equal to continuous?** A monotone optimal VE path supplies the reverse inequality. Also, equal lower and repaired-upper bounds prove equality in exact arithmetic even if the unmodified path has local backwards motion. Numeric equality in floating point is not an exact certificate.

**Why does refinement help?** Extra vertices introduce checkpoints that cannot be crossed backwards. They do not change the geometric curve. Uniform refinement reduces how far a repaired coordinate can be displaced inside one segment.

**Why does the graph have quadratic storage here?** It is materialized so the UI can inspect all portals and edges. The paper's implicit output-sensitive search is a different engineering choice. Fewer popped states alone does not remove construction cost.

**What did the benchmark erratum correct?** Both dataset misconfiguration and incorrect C++ timing. The corrected account withdraws the original Julia speedup claim. Our small benchmarks do not compare against the production C++ continuous solver.

**What did the 2026 follow-up add?** Exact predicates, on-demand monotonicity events with polynomial convergence and tighter lossless simplification. Those extensions are not implemented here.

**Does a valid correspondence produce a simple morph?** No. Linear geometric interpolation may self-intersect, distort shape or collapse intervals even with a monotone correspondence. Closed curves additionally require a start/orientation convention.

## Decisions the student should record personally

- Which example most clearly exposes the distinction you initially misunderstood?
- Can you trace four portal transitions by hand and explain the endpoint overrides?
- What did you independently reproduce from the validation record?
- Which limitations will you present on the course forum on 11 November?
- What peer feedback should guide the final submission on 25 November?
