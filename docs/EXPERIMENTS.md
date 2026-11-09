# Reproducible computational experiments

Run `node experiments/run.js` from the project directory. No packages or network access are required. The command rewrites `experiments/results.json` and `experiments/results.csv`; it does not launch a renderer. The seed is 4,202,026, using the explicitly coded 32-bit LCG, so the geometric inputs are reproducible across Node versions. This driver records observations, not pass/fail tests.

The recorded initial run used Node v26.12.0 on macOS arm64, Apple M5 Pro. Each input/algorithm call had one excluded warm-up followed by seven measured repetitions. The median, minimum and maximum are retained. Routine time includes the complete mathematical call: graph allocation/construction, DP or heap search, path reconstruction, and width evaluation. It excludes generating inputs, visualization, the subsequent monotone repair, and writing output files. Timings therefore measure the current demonstrator rather than an optimized search kernel. Garbage collection, JIT behavior and operating-system scheduling still affect these short measurements.

There are 63 rows: 21 scenarios, each evaluated by classical discrete DP, retractable discrete search and VE portal search. The discrete algorithms both allow the three standard moves. A portal-search value is a different mathematical quantity and is not expected to equal a discrete value.

## Growth with curve size

The `smooth-close` family samples the same smooth graph at equal parameters and offsets Q vertically by 0.12. Every distance in this family is 0.12, up to roundoff: the endpoints force that lower bound and synchronized traversal realizes it. This is a transparent baseline for measuring state counts.

| Vertices per curve | DP median ms | Retractable median ms | VE median ms | VE explored / allocated |
| ---: | ---: | ---: | ---: | ---: |
| 8 | 0.043 | 0.029 | 0.138 | 25 / 110 |
| 16 | 0.072 | 0.061 | 0.263 | 55 / 478 |
| 32 | 0.243 | 0.182 | 0.801 | 89 / 1,982 |
| 64 | 0.695 | 0.712 | 5.427 | 237 / 8,062 |
| 128 | 4.454 | 3.219 | 14.474 | 572 / 32,510 |

The graph has `2nm−n−m−2` nodes for `n,m≥2`, after identifying the two start portals and the two target portals. At 128×128, discrete DP evaluates all 16,384 states; retractable search pops 174 states, while VE search pops 572 of 32,510 portals. Nevertheless this implementation eagerly constructs all nodes and edges before searching. These results demonstrate restricted search exploration, not near-linear total running time. In this run VE takes more time than either discrete routine, partly because it constructs more states and more geometry. These small synthetic cases support no claim of superiority over established implementations.

## Uneven sampling

The `uneven-sampling` family describes precisely the same straight segment `[0,12]` twice, once sampled uniformly and once at parameters `t^2.6`. The true continuous distance and ideal VE bottleneck are zero, while the discrete value measures a sampling mismatch. At 128 vertices per curve, DP and retractable both return 0.10767956151221547; VE and its repaired upper bound return 1.7763568394002505e-15, numerical zero at this scale. The two discrete algorithms solve the same objective but can choose different matchings. This experiment isolates sampling because the underlying polygonal images and their traversal orders are identical.

## Noise

The `noise` family keeps 64 samples on P and perturbs each Q sample vertically by a seeded uniform value in `[-a,a]`. Each amplitude uses one realization; these are illustrations rather than statistical estimates of expected performance.

| Amplitude a | VE lower bound | Repaired upper bound | Raw path monotone? | Explored portals |
| ---: | ---: | ---: | :---: | ---: |
| 0 | 0 | 0 | yes | 247 |
| 0.03 | 0.028763 | 0.028763 | yes | 239 |
| 0.12 | 0.113965 | 0.113965 | yes | 235 |
| 0.48 | 0.474692 | 0.474692 | no | 494 |
| 1.2 | 1.149753 | 1.149753 | no | 1,028 |

In the last two realizations backtracking exists even though monotonization does not increase the maximum width. A dominant bottleneck can conceal changes in the rest of a correspondence. Equality of lower and upper widths is consistent with an attained continuous optimum to floating-point accuracy; it does not mean the raw path itself is monotone, nor does it certify exact equality of real algebraic values.

## Refinement

The analytic backtracking example in [VALIDATION.md](VALIDATION.md) is subdivided uniformly at levels zero through five. Refining every edge by midpoint subdivisions preserves the continuous polygonal curves. The original VE lower/upper interval is `[0,2]`; after one level it becomes `[1,1]` and remains so in all recorded levels. The selected raw path can still backtrack, so the morphing uses the explicitly repaired correspondence.

| Refinement level | Vertex counts | VE lower / upper | VE explored / allocated | Median ms |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 2 × 4 | 0 / 2 | 4 / 8 | 0.003 |
| 1 | 3 × 7 | 1 / 1 | 15 / 30 | 0.011 |
| 2 | 5 × 13 | 1 / 1 | 38 / 110 | 0.036 |
| 3 | 9 × 25 | 1 / 1 | 123 / 414 | 0.121 |
| 4 | 17 × 49 | 1 / 1 | 430 / 1,598 | 0.477 |
| 5 | 33 × 97 | 1 / 1 | 1,591 / 6,270 | 2.172 |

One successful example does not establish finite exact convergence on every input. The follow-up paper's adversarial cases matter: uniform refinement can expand the graph substantially. The UI therefore imposes finite resource limits and reports bounds rather than silently claiming a continuous exact result.

## Reference implementation and future work

The separate correctness comparison executed 500 inputs against pinned FrechetLib; details, versions and conditions are in [VALIDATION.md](VALIDATION.md). No runtime comparison with Python, Julia or C++ is reported. Such a comparison would need matched mathematical variants, careful JIT accounting, comparable preprocessing and larger representative datasets. The 2025 paper's superseded benchmark claims are not evidence for this JavaScript implementation.

Before final submission, useful additions are several independently seeded noise realizations, real trajectories with documented coordinate units, adversarial zigzags from the follow-up, and memory measurements. Repeat measurements on the professor's browser/device if making usability claims. Keep these empirical claims separate from the worst-case bounds of the algorithms.
