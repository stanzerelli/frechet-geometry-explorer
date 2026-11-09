/** Euclidean primitives. Coordinates are finite arrays in any fixed dimension. */
export const EPSILON = 1e-10;
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export function distance(a, b) {
  return Math.hypot(...a.map((x, k) => x - b[k]));
}
export function lerp(a, b, t) {
  return a.map((x, k) => x + (b[k] - x) * t);
}
export function projectPointSegment(p, a, b) {
  // Scale before the dot products to avoid squaring very large/small coordinates.
  const d = b.map((x, k) => x - a[k]);
  const scale = Math.max(...d.map(Math.abs));
  if (scale === 0) return {point: [...a], t: 0, distance: distance(p, a), degenerate: true};
  const direction = d.map(x => x / scale);
  // Form the dot product before dividing by the tiny segment scale. Dividing
  // individual offsets first can create +Infinity + -Infinity for a remote
  // perpendicular point. With the validated coordinate bound, this sum stays
  // finite; a final infinite ratio simply clamps to a segment endpoint.
  let numerator = 0, denominator = 0;
  for (let k = 0; k < p.length; ++k) {
    numerator += (p[k] - a[k]) * direction[k];
    denominator += direction[k] * direction[k];
  }
  const t = clamp((numerator / scale) / denominator);
  const point = lerp(a, b, t);
  return {point, t, distance: distance(p, point), degenerate: false};
}
/** Index parameter, NOT arclength: integer u denotes vertex u. */
export function pointAt(curve, u) {
  if (!curve.length) throw new RangeError('A curve must contain at least one point.');
  const x = clamp(u, 0, curve.length - 1);
  const i = Math.min(Math.floor(x), curve.length - 2);
  return i < 0 ? [...curve[0]] : lerp(curve[i], curve[i + 1], x - i);
}
export function validateCurves(P, Q, maxPairs = 40000) {
  if (!Array.isArray(P) || !Array.isArray(Q) || !P.length || !Q.length) {
    throw new RangeError('Each curve needs at least one point.');
  }
  const dimension = P[0]?.length;
  if (!Number.isInteger(dimension) || dimension < 1 || dimension > 16) {
    throw new RangeError('Points must have between 1 and 16 coordinates.');
  }
  for (const curve of [P, Q]) for (const p of curve) {
    if (!Array.isArray(p) || p.length !== dimension || p.some(x => !Number.isFinite(x) || Math.abs(x) > 1e100)) {
      throw new TypeError('All points must have the same dimension and finite coordinates of magnitude ≤ 1e100.');
    }
  }
  if (P.length * Q.length > maxPairs) {
    throw new RangeError(`Resource limit: ${P.length} × ${Q.length} vertex pairs exceeds ${maxPairs}. Reduce vertices or refinement.`);
  }
  return dimension;
}
/** Insert grid crossings so every path segment lies in a single parameter cell. */
export function splitPathAtGrid(path) {
  if (!path.length) return [];
  const out = [{u: path[0].u, v: path[0].v}];
  for (let k = 1; k < path.length; ++k) {
    const a = path[k - 1], b = path[k], times = [1];
    for (const axis of ['u', 'v']) {
      const delta = b[axis] - a[axis];
      if (delta === 0) continue;
      const lower = Math.min(a[axis], b[axis]), upper = Math.max(a[axis], b[axis]);
      for (let c = Math.floor(lower) + 1; c < upper; ++c) times.push((c - a[axis]) / delta);
    }
    times.sort((a, b) => a - b);
    let previous = -1;
    for (const t of times) {
      if (Math.abs(t - previous) <= 1e-14) continue;
      previous = t;
      out.push(t === 1 ? {u: b.u, v: b.v} : {u: a.u + t * (b.u - a.u), v: a.v + t * (b.v - a.v)});
    }
  }
  return out;
}
/** Exact in real arithmetic: the norm of an affine function is convex per cell. */
export function matchingWidth(P, Q, path) {
  let width = 0;
  for (const p of splitPathAtGrid(path)) width = Math.max(width, distance(pointAt(P, p.u), pointAt(Q, p.v)));
  return width;
}
export function pathBacktracking(path) {
  let u = 0, v = 0;
  const segments = [];
  for (let k = 1; k < path.length; ++k) {
    const du = path[k].u - path[k - 1].u, dv = path[k].v - path[k - 1].v;
    u += Math.max(0, -du); v += Math.max(0, -dv);
    if (du < 0 || dv < 0) segments.push(k - 1);
  }
  return {u, v, total: u + v, segments};
}
