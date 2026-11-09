// Original small teaching inputs, in a common Euclidean coordinate system.
export const EXAMPLES = {
  river: {name:'Two river traces', note:'Similar geometry, different sampling. Compare the vertex-only and vertex–edge correspondences.',
    P:[[8,24],[21,22],[31,42],[44,39],[56,66],[68,61],[79,76],[92,73]],
    Q:[[8,31],[25,30],[37,47],[51,48],[62,70],[77,68],[92,80]]},
  uneven: {name:'Uneven sampling', note:'The same straight segment with different vertices: continuous and VE distance are zero, classical discrete distance need not be.',
    P:[[10,50],[90,50]], Q:[[10,50],[20,50],[35,50],[55,50],[70,50],[90,50]]},
  identical:{name:'Identical curves', note:'With diagonal moves, identical vertex sequences admit a zero-width diagonal. The paper’s two-move convention can give a positive value.',
    P:[[10,25],[30,65],[55,35],[75,75],[90,55]],Q:[[10,25],[30,65],[55,35],[75,75],[90,55]]},
  parallel:{name:'Parallel segments',note:'Two parallel, equally directed segments, separated by exactly 15 units. The continuous distance is 15.',
    P:[[10,40],[90,40]],Q:[[10,55],[90,55]]},
  turn:{name:'Sharp turns',note:'Corner locations and timing matter. The cell graph connects closest-point events rather than resampled vertices.',
    P:[[10,20],[45,20],[45,80],[90,80]],Q:[[10,29],[32,29],[55,30],[55,68],[75,69],[90,69]]},
  noise:{name:'Noise & an outlier',note:'An outlier fixes the global bottleneck. Inspect how a retractable reconstruction behaves away from that bottleneck.',
    P:[[8,45],[22,47],[36,46],[50,49],[64,45],[78,47],[92,46]],
    Q:[[8,52],[18,50],[28,54],[38,51],[48,88],[58,52],[68,55],[80,51],[92,53]]},
  backtrack:{name:'Backtracking on an edge',note:'Scaled version of the report’s counterexample: VE = 0, continuous distance = 20, repaired width = 40. Subdivide once to close the bounds at 20.',
    P:[[10,50],[90,50]],Q:[[10,50],[70,50],[30,50],[90,50]]},
  closed:{name:'Closed outlines',note:'These loops have different starting vertices and traversal orientations. Try the vertex-restricted start and direction search.',
    P:[[24,24],[67,19],[85,54],[59,82],[20,65],[24,24]],
    Q:[[87,58],[68,22],[25,29],[22,66],[60,86],[87,58]]}
};
export function exampleCurves(key) { const e=EXAMPLES[key] || EXAMPLES.river; return {P:e.P.map(p=>p.slice()), Q:e.Q.map(p=>p.slice())}; }
