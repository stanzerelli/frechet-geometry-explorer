/** Reproduce the final mathematical review without a test framework.
 * Run: node experiments/verify.mjs. Outputs review-verification.json.
 * Oracles below deliberately do not construct their expectations using the
 * production graph, projection, heap, DP, or width routines.
 */
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {createHash} from 'node:crypto';
import {platform, arch, cpus} from 'node:os';
import {discreteFrechet, retractableDiscrete, buildVEGraph, veFrechet, monotonizeMatching, refineCurve} from '../src/frechet.js';
import {lerp, pointAt, projectPointSegment, splitPathAtGrid, matchingWidth} from '../src/geometry.js';
import {numericalContinuous} from './continuous-oracle.mjs';

const directory = dirname(fileURLToPath(import.meta.url));
const SEED = 20261123;
let rng = SEED;
const random = () => (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 4294967296;
const norm = (p, q) => Math.sqrt(p.reduce((s, x, k) => s + (x - q[k]) ** 2, 0));
const near = (a, b, tolerance = 1e-8) => assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b} (tolerance ${tolerance})`);
const counts = {discreteCases: 0, discreteAlgorithmComparisons: 0, innerSubpathProblems: 0, tieRankProblems: 0, veGraphs: 0, veThresholdBFS: 0, continuousBrackets: 0, referenceReplayPerAlgorithm: 0, projections: 0, scaleCases: 0, rejectedInvalidCalls: 0};

// Complete path enumeration, cached only by rectangle dimensions and convention.
const pathCache = new Map();
function allPaths(n, m, diagonal) {
  const key = `${n},${m},${diagonal}`;
  if (pathCache.has(key)) return pathCache.get(key);
  const out = [];
  function visit(i, j, path) {
    const next = [...path, [i, j]];
    if (i === n - 1 && j === m - 1) {out.push(next); return;}
    if (i + 1 < n) visit(i + 1, j, next);
    if (j + 1 < m) visit(i, j + 1, next);
    if (diagonal && i + 1 < n && j + 1 < m) visit(i + 1, j + 1, next);
  }
  visit(0, 0, []); pathCache.set(key, out); return out;
}
function checkDiscretePath(P, Q, result, diagonal) {
  const path = result.path;
  assert.deepEqual([path[0].u, path[0].v], [0, 0]);
  assert.deepEqual([path.at(-1).u, path.at(-1).v], [P.length - 1, Q.length - 1]);
  for (let k = 1; k < path.length; ++k) {
    const du = path[k].u - path[k - 1].u, dv = path[k].v - path[k - 1].v;
    assert.ok((du === 1 && dv === 0) || (du === 0 && dv === 1) || (diagonal && du === 1 && dv === 1));
  }
  near(result.distance, Math.max(...path.map(p => norm(P[p.u], Q[p.v]))), 1e-12);
}
const alphabet = [[0, 0], [1, 0], [0, 1]], curves = [];
function sequences(prefix, remaining) {
  if (!remaining) {curves.push(prefix); return;}
  for (const p of alphabet) sequences([...prefix, p], remaining - 1);
}
for (let length = 1; length <= 4; ++length) sequences([], length);
for (const P of curves) for (const Q of curves) for (const diagonal of [false, true]) {
  const candidates = allPaths(P.length, Q.length, diagonal);
  const optimum = Math.min(...candidates.map(path => Math.max(...path.map(([i, j]) => norm(P[i], Q[j])))));
  const classic = discreteFrechet(P, Q, {allowDiagonal: diagonal});
  const retractable = retractableDiscrete(P, Q, {allowDiagonal: diagonal});
  for (const result of [classic, retractable]) {near(result.distance, optimum, 1e-12); checkDiscretePath(P, Q, result, diagonal); counts.discreteAlgorithmComparisons++;}
  counts.discreteCases++;
  // Every selected subpath: exclude both fixed endpoints from its objective.
  for (let a = 0; a < retractable.path.length; ++a) for (let b = a + 1; b < retractable.path.length; ++b) {
    const start = retractable.path[a], end = retractable.path[b];
    const actual = Math.max(0, ...retractable.path.slice(a + 1, b).map(p => norm(P[p.u], Q[p.v])));
    const optimal = Math.min(...allPaths(end.u - start.u + 1, end.v - start.v + 1, diagonal).map(path =>
      Math.max(0, ...path.slice(1, -1).map(([i, j]) => norm(P[start.u + i], Q[start.v + j])))));
    near(actual, optimal, 1e-12); counts.innerSubpathProblems++;
  }
}

// The deterministic tie rule is additionally compared with every full path's
// descending interior ranks (height, ID). This is a perturbed ordering, not a
// claim that tied geometric matchings are unique.
const rankCompare = (a, b) => a[0] - b[0] || a[1] - b[1];
function listCompare(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); ++i) {const c = rankCompare(a[i], b[i]); if (c) return c;}
  return a.length - b.length;
}
for (let c = 0; c < 600; ++c) {
  const P = curves[12 + Math.floor(random() * 108)], Q = curves[12 + Math.floor(random() * 108)], diagonal = c % 2 === 0;
  const rank = path => path.slice(1, -1).map(([i, j]) => [norm(P[i], Q[j]), i * Q.length + j]).sort((a, b) => rankCompare(b, a));
  const candidates = allPaths(P.length, Q.length, diagonal).map(rank).sort(listCompare);
  const result = retractableDiscrete(P, Q, {allowDiagonal: diagonal});
  assert.equal(listCompare(rank(result.path.map(p => [p.u, p.v])), candidates[0]), 0); counts.tieRankProblems++;
}

function projection(p, a, b) {
  const d = b.map((x, k) => x - a[k]);
  const square = d.reduce((s, x) => s + x * x, 0);
  const t = square === 0 ? 0 : Math.max(0, Math.min(1, d.reduce((s, x, k) => s + x * (p[k] - a[k]), 0) / square));
  const point = a.map((x, k) => x + t * d[k]);
  return {t, point, weight: norm(p, point)};
}
for (let c = 0; c < 1000; ++c) {
  const p = Array.from({length: 3}, () => 10 * random() - 5), a = p.map(() => 10 * random() - 5), b = c % 10 ? p.map(() => 10 * random() - 5) : [...a];
  const expected = projection(p, a, b), actual = projectPointSegment(p, a, b);
  near(actual.t, expected.t); near(actual.distance, expected.weight);
  actual.point.forEach((x, k) => near(x, expected.point[k])); counts.projections++;
}
function independentGraph(P, Q) {
  const n = P.length, m = Q.length, nodes = new Map(), edges = new Set();
  nodes.set('S', {u: 0, v: 0, weight: norm(P[0], Q[0])});
  nodes.set('T', {u: n - 1, v: m - 1, weight: norm(P.at(-1), Q.at(-1))});
  const H = (i, j) => i === 0 && j === 0 ? 'S' : i === n - 2 && j === m - 1 ? 'T' : `H:${i}:${j}`;
  const V = (i, j) => i === 0 && j === 0 ? 'S' : i === n - 1 && j === m - 2 ? 'T' : `V:${i}:${j}`;
  for (let i = 0; i < n - 1; ++i) for (let j = 0; j < m; ++j) {
    const key = H(i, j); if (key === 'S' || key === 'T') continue;
    const p = projection(Q[j], P[i], P[i + 1]); nodes.set(key, {u: i + p.t, v: j, weight: p.weight});
  }
  for (let i = 0; i < n; ++i) for (let j = 0; j < m - 1; ++j) {
    const key = V(i, j); if (key === 'S' || key === 'T') continue;
    const p = projection(P[i], Q[j], Q[j + 1]); nodes.set(key, {u: i, v: j + p.t, weight: p.weight});
  }
  for (let i = 0; i < n - 1; ++i) for (let j = 0; j < m - 1; ++j)
    for (const from of [H(i, j), V(i, j)]) for (const to of [H(i, j + 1), V(i + 1, j)]) if (from !== to) edges.add(`${from}>${to}`);
  const adjacency = new Map([...nodes.keys()].map(k => [k, []]));
  for (const edge of edges) {const [a, b] = edge.split('>'); adjacency.get(a).push(b);}
  function reachable(threshold) {
    if (nodes.get('S').weight > threshold) return false;
    const reached = new Set(['S']), queue = ['S'];
    for (let k = 0; k < queue.length; ++k) for (const next of adjacency.get(queue[k]))
      if (!reached.has(next) && nodes.get(next).weight <= threshold) {reached.add(next); queue.push(next);}
    return reached.has('T');
  }
  const thresholds = [...new Set([...nodes.values()].map(p => p.weight))].sort((a, b) => a - b);
  return {nodes, edges, optimum: thresholds.find(reachable)};
}
const keyOf = p => p.kind === 'start' ? 'S' : p.kind === 'target' ? 'T' : `${p.kind === 'horizontal' ? 'H' : 'V'}:${p.i}:${p.j}`;
const generated = [];
for (let c = 0; c < 500; ++c) {
  const dim = c % 3 ? 2 : 3;
  const make = () => Array.from({length: 2 + Math.floor(random() * 5)}, () => Array.from({length: dim}, () => c < 50 ? Math.floor(3 * random()) : 10 * random() - 5));
  const P = make(), Q = make();
  if (c % 7 === 0) P.splice(1, 0, [...P[0]]);
  if (c % 11 === 0) Q.splice(1, 0, [...Q[0]]);
  const expected = independentGraph(P, Q), actual = buildVEGraph(P, Q);
  assert.equal(actual.nodes.length, expected.nodes.size);
  for (const node of actual.nodes) for (const field of ['u', 'v', 'weight']) near(node[field], expected.nodes.get(keyOf(node))[field]);
  const actualEdges = actual.adjacency.flatMap((out, from) => out.map(to => `${keyOf(actual.nodes[from])}>${keyOf(actual.nodes[to])}`));
  assert.deepEqual(actualEdges.sort(), [...expected.edges].sort()); counts.veGraphs++;
  const result = veFrechet(P, Q), repaired = monotonizeMatching(P, Q, result);
  near(result.distance, expected.optimum); counts.veThresholdBFS++;
  assert.equal(result.path[0].id, actual.start); assert.equal(result.path.at(-1).id, actual.target);
  for (let k = 1; k < result.path.length; ++k) assert.ok(actual.adjacency[result.path[k - 1].id].includes(result.path[k].id));
  for (let k = 1; k < repaired.path.length; ++k) assert.ok(repaired.path[k].u >= repaired.path[k - 1].u && repaired.path[k].v >= repaired.path[k - 1].v);
  const upper = discreteFrechet(P, Q).distance, continuous = numericalContinuous(P, Q, upper);
  assert.ok(result.distance <= continuous + 1e-6 && continuous <= repaired.distance + 1e-6, JSON.stringify({P, Q, lower: result.distance, continuous, upper: repaired.distance}));
  generated.push({P, Q, ve: result.distance, continuous, repaired: repaired.distance}); counts.continuousBrackets++;
}

const reference = JSON.parse(readFileSync(join(directory, 'reference-comparison.json'), 'utf8'));
const maxReferenceDifference = {discrete: 0, retractable: 0, ve: 0};
for (const {P, Q, reference: values} of reference.cases) {
  for (const [name, fn] of Object.entries({discrete: discreteFrechet, retractable: retractableDiscrete, ve: veFrechet})) {
    const difference = Math.abs(fn(P, Q).distance - values[name]);
    assert.ok(difference <= reference.absoluteTolerance); maxReferenceDifference[name] = Math.max(maxReferenceDifference[name], difference);
  }
  counts.referenceReplayPerAlgorithm++;
}

// Analytic/representation regressions: compare at the scale of each fixture.
const scaleResults = [];
for (const scale of [1e-100, 1e-50, 1, 1e50, 1e98]) {
  const P = [[0], [4 * scale]], Q = [[0], [3 * scale], [scale], [4 * scale]];
  near(discreteFrechet(P, Q).distance / scale, 3, 1e-12);
  const ve = veFrechet(P, Q), mono = monotonizeMatching(P, Q, ve);
  near(ve.distance / scale, 0, 1e-12); near(mono.distance / scale, 2, 1e-12);
  const A = refineCurve(P), B = refineCurve(Q), refined = veFrechet(A, B);
  const refinedUpper = monotonizeMatching(A, B, refined).distance / scale;
  near(refined.distance / scale, 1, 1e-12);
  // Rounding can perturb tied priorities and choose a different optimal VE
  // path. Its direct repair need not have the same width as another optimum.
  assert.ok(refinedUpper >= 1 - 1e-12 && refinedUpper <= 2 + 1e-12);
  scaleResults.push({scale, normalizedVE: ve.distance / scale, normalizedRepaired: mono.distance / scale, normalizedRefinedVE: refined.distance / scale, normalizedRefinedRepaired: refinedUpper});
  counts.scaleCases++;
}
assert.deepEqual(lerp([1e100], [1], 1), [1]);
assert.deepEqual(pointAt([[1e100], [1]], 1), [1]);
for (const fn of [discreteFrechet, retractableDiscrete, veFrechet]) assert.equal(fn([[1e100], [1]], [[1e100], [2]]).distance, 1);
const closeCrossings = [{u: 0, v: 0}, {u: 1 + 1e-15, v: 1}];
assert.deepEqual(splitPathAtGrid(closeCrossings).at(-1), closeCrossings.at(-1));
assert.equal(matchingWidth([[0], [10], [0]], [[0], [0]], [{u: 0, v: 0}, {u: 2, v: 1}]), 10);
const tinyRepair = monotonizeMatching([[0], [4e-100]], [[0], [3e-100], [1e-100], [4e-100]], veFrechet([[0], [4e-100]], [[0], [3e-100], [1e-100], [4e-100]]));
assert.equal(tinyRepair.boundsAgree, false);
const bad = [[], [[NaN]], [[Infinity]], [[1e101]], [[0], [1, 2]], [new Array(2)], [[0], ['1']]];
for (const fn of [discreteFrechet, retractableDiscrete, veFrechet]) for (const P of bad) {assert.throws(() => fn(P, [[0]])); counts.rejectedInvalidCalls++;}
for (const fn of [discreteFrechet, retractableDiscrete, veFrechet]) {assert.throws(() => fn(Array.from({length: 201}, () => [0]), Array.from({length: 201}, () => [0])), /Resource limit/); counts.rejectedInvalidCalls++;}
assert.throws(() => veFrechet([[0], [0], [1e20]], [[0], [1], [1e20]]), /Numerical conditioning/);
assert.throws(() => projectPointSegment([0], [-1e20], [1]), /Numerical conditioning/);
assert.throws(() => refineCurve([[0], [1]], 0.5), /Refinement level/);
// Deep subdivision can put distinct vertices only one ULP apart. This is
// ordinary rounding, not the lost macroscopic projection in the two cases above.
const closeP = refineCurve([[0, 0], [10, 0]], 6);
const closeQ = refineCurve([[0, 0], [8.7, 0], [2.4, 0], [7.9, 0], [0.2, 0], [10, 0]], 6);
const closeVE = veFrechet(closeP, closeQ), closeUpper = monotonizeMatching(closeP, closeQ, closeVE).distance;
assert.ok(closeVE.distance <= 4.25 + 1e-10 && closeUpper >= 4.25 - 1e-10);

const hashes = {};
for (const path of ['src/geometry.js', 'src/graph.js', 'src/frechet.js', 'src/curves.js', 'experiments/verify.mjs', 'experiments/continuous-oracle.mjs', 'experiments/reference-comparison.json'])
  hashes[path] = createHash('sha256').update(readFileSync(join(directory, '..', path))).digest('hex');
const output = {
  purpose: 'Reproducible independent finite diagnostics for the final review; not a proof or exact-arithmetic certificate.',
  seed: SEED, environment: {node: process.version, platform: platform(), architecture: arch(), cpu: cpus()[0]?.model},
  counts, maxReferenceDifference, hashes, scaleResults,
  methodology: {
    exhaustive: 'All 120 sequences of lengths 1–4 over {(0,0),(1,0),(0,1)}, every ordered pair and both conventions. Enumerate every allowed path and every competing path for every selected retractable subpath; inner objectives exclude fixed endpoints.',
    ties: '600 seeded tied cases; exhaustive descending lexicographic interior (height,node ID) ranks.',
    ve: '500 fresh seeded 2D/3D inputs, including integral ties and repeated vertices. Independently project onto named grid edges, compare complete identities and directed edges, solve by threshold-by-threshold BFS.',
    continuous: 'Independent cell free-space reachability oracle with 50 bisections. Moderate coordinates only. Bracket inequality allowance 1e-6; not an exact continuous solver.',
    reference: `Replay retained values from FrechetLib commit ${reference.commit}; this script does not execute Python or claim a fresh reference run. Compare distances under three-move discrete and bottleneck VE conventions.`,
    numerics: 'Analytic backtracking example at five scales from 1e-100 to 1e98; exact endpoint preservation; close grid crossings; intermediate-cell width; genuinely relative bound agreement; explicit rejection of two ill-conditioned projection fixtures; acceptance of one-ULP-near vertices in a 65×321 refined example with independently known continuous distance4.25.',
  },
  generatedContinuousCases: generated,
};
writeFileSync(join(directory, 'review-verification.json'), JSON.stringify(output, null, 2) + '\n');
console.log(JSON.stringify({counts, maxReferenceDifference, output: 'experiments/review-verification.json'}, null, 2));
