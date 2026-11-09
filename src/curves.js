import {distance, lerp, validateCurves} from './geometry.js';
export function curveLength(P) {
  let length = 0;
  for (let i = 1; i < P.length; ++i) length += distance(P[i - 1], P[i]);
  return length;
}
export function refineCurve(P, levels = 1) {
  validateCurves(P, [P[0]]);
  if (!Number.isInteger(levels) || levels < 0 || levels > 8) throw new RangeError('Refinement level must be an integer from 0 to 8.');
  const factor = 2 ** levels;
  if ((P.length - 1) * factor + 1 > 10000) throw new RangeError('Refinement would exceed 10,000 vertices.');
  const out = [];
  for (let i = 0; i < P.length - 1; ++i) for (let j = 0; j < factor; ++j) out.push(lerp(P[i], P[i + 1], j / factor));
  out.push([...P[P.length - 1]]);
  return out;
}
/** Close a polygon without adding a second duplicate endpoint. */
export function closeCurve(P) {
  return distance(P[0], P[P.length - 1]) === 0 ? P.map(p => [...p]) : [...P.map(p => [...p]), [...P[0]]];
}
/** Vertex-restricted cyclic rotation; not continuous closed-curve optimization. */
export function rotateClosedCurve(P, shift = 0, reverse = false) {
  const vertices = distance(P[0], P[P.length - 1]) === 0 && P.length > 1 ? P.slice(0, -1) : P;
  const n = vertices.length;
  const out = Array.from({length: n}, (_, k) => [...vertices[((shift + (reverse ? -k : k)) % n + n) % n]]);
  return [...out, [...out[0]]];
}
