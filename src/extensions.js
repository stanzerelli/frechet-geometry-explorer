import { pointAt, distance, validateCurves } from './geometry.js';
import { closeCurve, rotateClosedCurve } from './curves.js';
import { discreteFrechet } from './frechet.js';

// An exact finite search for this stated discrete, vertex-restricted objective.
// It does NOT optimize continuous seam locations or rigid transformations.
export function alignClosedVertices(P,Q,options={}) {
  validateCurves(P,Q);
  const A=closeCurve(P), B=closeCurve(Q);
  if(A.length===1)A.push([...A[0]]);
  if(B.length===1)B.push([...B[0]]);
  if (A.length>41 || B.length>41) throw new RangeError('Closed alignment is limited to 40 distinct vertices per curve.');
  let best=null, evaluated=0;
  for(let pShift=0;pShift<A.length-1;pShift++) {
    const p=rotateClosedCurve(A,pShift,false);
    for(const reversed of [false,true]) for(let qShift=0;qShift<B.length-1;qShift++) {
      const q=rotateClosedCurve(B,qShift,reversed), result=discreteFrechet(p,q,options); evaluated++;
      if(!best || result.distance<best.distance) best={P:p,Q:q,distance:result.distance,pShift,qShift,reversed,evaluated};
    }
  }
  return {...best,evaluated};
}

export function configurationAt(path,t) {
  if(!path?.length) return {u:0,v:0,index:0};
  const s=Math.max(0,Math.min(1,t))*(path.length-1), i=Math.min(path.length-1,Math.floor(s));
  const a=path[i], b=path[Math.min(i+1,path.length-1)], f=s-i;
  return {u:a.u+(b.u-a.u)*f,v:a.v+(b.v-a.v)*f,index:i};
}
export function morphPolyline(P,Q,path,alpha,subdivisions=8) {
  const points=[];
  // Sample each piece of the valid monotone correspondence. The interpolated
  // polygon can self-intersect; no topology preservation is asserted.
  for(let i=0;i<path.length-1;i++) for(let k=0;k<subdivisions;k++) {
    const a=path[i],b=path[i+1],t=k/subdivisions;
    const p=pointAt(P,a.u+(b.u-a.u)*t),q=pointAt(Q,a.v+(b.v-a.v)*t);
    points.push(p.map((x,j)=>(1-alpha)*x+alpha*q[j]));
  }
  if(path.length) {const a=path.at(-1),p=pointAt(P,a.u),q=pointAt(Q,a.v);points.push(p.map((x,j)=>(1-alpha)*x+alpha*q[j]));}
  return points;
}
export function pathDistanceAt(P,Q,path,t) {const c=configurationAt(path,t);return distance(pointAt(P,c.u),pointAt(Q,c.v));}
