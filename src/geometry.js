/** Euclidean primitives. Coordinates are finite arrays in any fixed dimension. */
export const EPSILON = 1e-10;
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export function distance(a, b) {
  return Math.hypot(...a.map((x, k) => x - b[k]));
}
export function lerp(a, b, t) {
  // Preserve supplied vertices exactly. With very different magnitudes,
  // a + (b - a) can round away b even when t is exactly one.
  if (t === 0) return [...a];
  if (t === 1) return [...b];
  // Evaluate from the nearer endpoint, avoiding cancellation near t = 1.
  return a.map((x, k) => t <= 0.5 ? x + (b[k] - x) * t : b[k] + (x - b[k]) * (1 - t));
}
export function projectPointSegment(p, a, b, parameterOffset = 0) {
  // Scale before the dot products to avoid squaring very large/small coordinates.
  const d = b.map((x, k) => x - a[k]);
  const scale = Math.max(...d.map(Math.abs));
  if (scale === 0) return {point: [...a], t: 0, distance: distance(p, a), degenerate: true};
  const direction = d.map(x => x / scale);
  // Form the dot product before dividing by the tiny segment scale. Dividing
  // individual offsets first can create +Infinity + -Infinity for a remote
  // perpendicular point. With the validated coordinate bound, this sum stays
  // finite; a final infinite ratio simply clamps to a segment endpoint.
  let numerator = 0, endNumerator = 0, denominator = 0;
  for (let k = 0; k < p.length; ++k) {
    numerator += (p[k] - a[k]) * direction[k];
    endNumerator += (p[k] - b[k]) * direction[k];
    denominator += direction[k] * direction[k];
  }
  if (numerator <= 0) return {point: [...a], t: 0, distance: distance(p, a), degenerate: false};
  if (endNumerator >= 0) return {point: [...b], t: 1, distance: distance(p, b), degenerate: false};
  // Near b, computing 1 - a large quotient loses the small remaining motion.
  // The dot product relative to b keeps that motion available for a check.
  const fromStart = numerator <= -endNumerator;
  const advance = (fromStart ? numerator : endNumerator) / denominator;
  const local = fromStart ? advance / scale : 1 + advance / scale;
  const projected = (fromStart ? a : b).map((x, k) => x + direction[k] * advance);
  // Portals use index parameters i+t. A tiny interior t can disappear on
  // addition to i, even though its geometric displacement is substantial.
  const t = clamp((parameterOffset + local) - parameterOffset);
  const point = lerp(a, b, t);
  const da = distance(p, a), db = distance(p, b), localScale = Math.min(da, db);
  // Allow rounding of nearly coincident coordinates. Scale this allowance by
  // the query, projection and NEAR endpoint, never the far endpoint: using
  // the whole segment length would hide loss of a small meaningful feature.
  const coordinateScale = Math.max(...p.map(Math.abs), ...projected.map(Math.abs), ...(da <= db ? a : b).map(Math.abs));
  const roundoff = 64 * Number.EPSILON * coordinateScale;
  if (distance(point, projected) > Math.max(32 * Number.MIN_VALUE, roundoff + 1e-8 * localScale)) {
    throw new RangeError('Numerical conditioning: an interior segment projection cannot be represented accurately by a binary64 index parameter. Simplify or resample the problematic segment, or reduce the relative coordinate range. Changing units alone may not help.');
  }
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
    if (!Array.isArray(p) || p.length !== dimension || Array.from(p).some(x => !Number.isFinite(x) || Math.abs(x) > 1e100)) {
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
      // Nearby crossings may bracket a genuine extremum; never merge them
      // merely by tolerance (which could also discard the final endpoint).
      if (t === previous) continue;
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
