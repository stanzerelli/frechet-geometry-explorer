/**
 * Original dependency-free implementation after Har-Peled, Raichel & Robson
 * (SoCG 2025; corrected arXiv:2407.03101v4), §§3–5.
 * Algorithms operate on vertex-index parameters; this changes neither the
 * portal geometry nor the bottleneck, and keeps repeated vertices well defined.
 */
import {distance, pointAt, projectPointSegment, validateCurves, matchingWidth, pathBacktracking, splitPathAtGrid} from './geometry.js';
import {retractableSearch} from './graph.js';
export {refineCurve} from './curves.js';

function finish(algorithm, P, Q, nodes, adjacency, pathIds, details = {}) {
  const path = pathIds.map(id => ({u: nodes[id].u, v: nodes[id].v, id, weight: nodes[id].weight}));
  const backtracking = pathBacktracking(path);
  return {
    algorithm, distance: matchingWidth(P, Q, path), path, nodes,
    edges: adjacency.flatMap((targets, source) => targets.map(target => [source, target])),
    adjacency, monotone: backtracking.segments.length === 0, backtracking,
    maxPairs: 40000, ...details,
  };
}
function discreteGraph(P, Q, allowDiagonal) {
  const n = P.length, m = Q.length, nodes = [], adjacency = [];
  for (let i = 0; i < n; ++i) for (let j = 0; j < m; ++j) {
    const id = i * m + j, targets = [];
    nodes.push({id, u: i, v: j, weight: distance(P[i], Q[j]), kind: 'vertex'});
    if (i + 1 < n) targets.push((i + 1) * m + j);
    if (j + 1 < m) targets.push(i * m + j + 1);
    if (allowDiagonal && i + 1 < n && j + 1 < m) targets.push((i + 1) * m + j + 1);
    adjacency.push(targets);
  }
  return {nodes, adjacency, start: 0, target: n * m - 1};
}
/** Classical DP, with diagonal moves unless explicitly disabled. Θ(nm) space. */
export function discreteFrechet(P, Q, {allowDiagonal = true} = {}) {
  validateCurves(P, Q);
  const n = P.length, m = Q.length, {nodes, adjacency} = discreteGraph(P, Q, allowDiagonal);
  const values = new Float64Array(n * m), parent = new Int32Array(n * m).fill(-1);
  for (let i = 0; i < n; ++i) for (let j = 0; j < m; ++j) {
    const id = i * m + j;
    if (id === 0) { values[id] = nodes[id].weight; continue; }
    // Prefer the diagonal on exact DP ties, then P, then Q. This conventional
    // rule is deterministic but does not recursively optimize submatchings.
    const predecessors = [];
    if (allowDiagonal && i && j) predecessors.push((i - 1) * m + j - 1);
    if (i) predecessors.push((i - 1) * m + j);
    if (j) predecessors.push(i * m + j - 1);
    let best = predecessors[0];
    for (const p of predecessors) if (values[p] < values[best]) best = p;
    parent[id] = best;
    values[id] = Math.max(nodes[id].weight, values[best]);
  }
  const ids = [];
  for (let id = nodes.length - 1; id !== -1; id = parent[id]) ids.push(id);
  ids.reverse();
  nodes.forEach((v, i) => {v.value = values[i]; v.visited = true; v.discovered = true; v.parent = parent[i];});
  return finish('discrete', P, Q, nodes, adjacency, ids, {
    explored: nodes.length, discovered: nodes.length, order: nodes.map(v => v.id),
    convention: allowDiagonal ? 'three-move' : 'two-move',
    dpDistance: values[values.length - 1],
  });
}
/** Same discrete objective as DP, selecting the retractable graph path. */
export function retractableDiscrete(P, Q, {allowDiagonal = true} = {}) {
  validateCurves(P, Q);
  const graph = discreteGraph(P, Q, allowDiagonal);
  const search = retractableSearch(graph.nodes, graph.adjacency, graph.start, graph.target);
  return finish('retractable', P, Q, graph.nodes, graph.adjacency, search.ids, {
    explored: search.explored, discovered: search.discovered, order: search.order,
    convention: allowDiagonal ? 'three-move' : 'two-move',
    tieRule: 'raw height, then unique node ID; first discovery fixes parent',
  });
}
/**
 * Def. 4.2 VE graph. H(i,j) is the portal on [i,i+1]×{j};
 * V(i,j) is the portal on {i}×[j,j+1]. Preserve grid-edge identity even
 * when projections coincide geometrically; arbitrary coordinate merging can
 * create transitions absent from the paper. Only start/end portals are merged.
 * Every cell has precisely bottom/left → top/right transitions.
 */
export function buildVEGraph(P, Q) {
  validateCurves(P, Q);
  const n = P.length, m = Q.length, nodes = [], adjacency = [];
  const add = node => {const id = nodes.length; nodes.push({id, ...node}); adjacency.push([]); return id;};
  // A point-versus-curve matching has a unique traversal up to pauses. Its
  // maximum occurs at a vertex by convexity; no 2D portal cells exist.
  if (n === 1 || m === 1) {
    const count = Math.max(n, m);
    for (let k = 0; k < count; ++k) add({u: n === 1 ? 0 : k, v: m === 1 ? 0 : k,
      weight: distance(P[n === 1 ? 0 : k], Q[m === 1 ? 0 : k]), kind: 'singleton'});
    for (let k = 0; k < count - 1; ++k) adjacency[k].push(k + 1);
    return {nodes, adjacency, start: 0, target: count - 1, singleton: true};
  }
  const start = add({u: 0, v: 0, weight: distance(P[0], Q[0]), kind: 'start'});
  const target = add({u: n - 1, v: m - 1, weight: distance(P[n - 1], Q[m - 1]), kind: 'target'});
  const horizontal = Array.from({length: n - 1}, () => Array(m));
  const vertical = Array.from({length: n}, () => Array(m - 1));
  for (let i = 0; i < n - 1; ++i) for (let j = 0; j < m; ++j) {
    if (i === 0 && j === 0) {horizontal[i][j] = start; continue;}
    if (i === n - 2 && j === m - 1) {horizontal[i][j] = target; continue;}
    const p = projectPointSegment(Q[j], P[i], P[i + 1], i);
    horizontal[i][j] = add({u: i + p.t, v: j, weight: p.distance, kind: 'horizontal', i, j, t: p.t, degenerate: p.degenerate});
  }
  for (let i = 0; i < n; ++i) for (let j = 0; j < m - 1; ++j) {
    if (i === 0 && j === 0) {vertical[i][j] = start; continue;}
    if (i === n - 1 && j === m - 2) {vertical[i][j] = target; continue;}
    const p = projectPointSegment(P[i], Q[j], Q[j + 1], j);
    vertical[i][j] = add({u: i, v: j + p.t, weight: p.distance, kind: 'vertical', i, j, t: p.t, degenerate: p.degenerate});
  }
  for (let i = 0; i < n - 1; ++i) for (let j = 0; j < m - 1; ++j) {
    const bottom = horizontal[i][j], left = vertical[i][j];
    const top = horizontal[i][j + 1], right = vertical[i + 1][j];
    for (const from of [bottom, left]) for (const to of [top, right]) {
      if (from !== to && !adjacency[from].includes(to)) adjacency[from].push(to);
    }
  }
  return {nodes, adjacency, start, target, horizontal, vertical, singleton: false};
}
/** Actual VE portal graph, not resampling. Can backtrack within an edge. */
export function veFrechet(P, Q) {
  const graph = buildVEGraph(P, Q);
  const search = retractableSearch(graph.nodes, graph.adjacency, graph.start, graph.target);
  return finish('ve', P, Q, graph.nodes, graph.adjacency, search.ids, {
    explored: search.explored, discovered: search.discovered, order: search.order,
    start: graph.start, target: graph.target, singleton: graph.singleton,
    tieRule: 'raw portal height, then unique node ID; first discovery fixes parent',
  });
}
/**
 * Def. 5.2 direct monotonization: prefix maxima of parameter coordinates.
 * Returns a valid continuous correspondence and an upper bound, NOT a new VE
 * optimum. Grid-crossing insertion makes the width calculation independently
 * correct even if a supplied path was not already cellwise linear.
 */
export function monotonizeMatching(P, Q, result) {
  validateCurves(P, Q);
  let u = 0, v = 0;
  const path = result.path.map(p => ({u: u = Math.max(u, p.u), v: v = Math.max(v, p.v)}));
  const split = splitPathAtGrid(path), width = matchingWidth(P, Q, split);
  const lowerBound = result.algorithm === 've' ? result.distance : result.lowerBound;
  return {
    ...result, algorithm: 'monotonized', path: split, distance: width,
    lowerBound, upperBound: width,
    monotone: true, backtracking: pathBacktracking(split),
    originalPath: result.path, widthGap: lowerBound === undefined ? undefined : Math.max(0, width - lowerBound),
    // Equality is evidence in floating point; no exact arithmetic certificate.
    boundsAgree: lowerBound !== undefined && Math.abs(width - lowerBound) <= 1e-9 * Math.max(width, lowerBound),
  };
}
