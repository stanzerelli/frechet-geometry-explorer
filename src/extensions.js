import { pointAt, distance, validateCurves } from './geometry.js';
import { closeCurve, rotateClosedCurve } from './curves.js';

// An exact finite search for this stated discrete, vertex-restricted objective.
// It does NOT optimize continuous seam locations or rigid transformations.
// Pair distances and one DP row are reused: discarded candidates need no graph.
function closedAlignmentSearch(P,Q,{allowDiagonal=true}={}) {
  validateCurves(P,Q);
  const A=closeCurve(P), B=closeCurve(Q);
  if(A.length===1)A.push([...A[0]]);
  if(B.length===1)B.push([...B[0]]);
  const n=A.length-1,m=B.length-1;
  if(n>40||m>40)throw new RangeError('Closed alignment is limited to 40 vertices per curve, excluding one repeated closing endpoint.');
  const weights=new Float64Array(n*m),row=new Float64Array(m+1);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)weights[i*m+j]=distance(A[i],B[j]);
  let best=null,evaluated=0;
  const total=2*n*m;
  return {
    get progress(){return {evaluated,total,bestDistance:best?.distance};},
    next(){
      if(evaluated===total)return false;
      const pShift=Math.floor(evaluated/(2*m)),qShift=evaluated%m,reversed=Math.floor(evaluated/m)%2===1;
      row.fill(Infinity);
      for(let i=0;i<=n;i++) {
        let diagonal=Infinity;
        for(let j=0;j<=m;j++) {
          const above=row[j],qIndex=((qShift+(reversed?-j:j))%m+m)%m;
          const weight=weights[((pShift+i)%n)*m+qIndex];
          row[j]=i===0&&j===0?weight:Math.max(weight,Math.min(above,j?row[j-1]:Infinity,allowDiagonal?diagonal:Infinity));
          diagonal=above;
        }
      }
      const width=row[m];evaluated++;
      // Preserve the original enumeration and strict first-best tie rule.
      if(!best||width<best.distance)best={distance:width,pShift,qShift,reversed};
      return true;
    },
    result(){return {...best,P:rotateClosedCurve(A,best.pShift,false),Q:rotateClosedCurve(B,best.qShift,best.reversed),evaluated};},
  };
}
export function alignClosedVertices(P,Q,options={}) {
  const search=closedAlignmentSearch(P,Q,options);
  while(search.next()){}
  return search.result();
}
/** Same finite objective, yielding to the browser between bounded work slices. */
export function alignClosedVerticesAsync(P,Q,options={}) {
  const {signal,onProgress}=options;
  // Snapshot input and validate before the first asynchronous slice.
  const search=closedAlignmentSearch(P,Q,options);
  return new Promise((resolve,reject)=>{
    const abort=()=>{const error=new Error('Closed alignment cancelled.');error.name='AbortError';reject(error);};
    function chunk(){
      if(signal?.aborted)return abort();
      try {
        const start=performance.now();let count=0;
        // Each candidate has at most 41² DP cells; a slice also has a hard cap.
        do {if(!search.next()){resolve(search.result());return;}count++;}
        while(count<32&&performance.now()-start<8);
        onProgress?.(search.progress);
        setTimeout(chunk,0);
      }catch(error){reject(error);}
    }
    onProgress?.(search.progress);
    setTimeout(chunk,0);
  });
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
