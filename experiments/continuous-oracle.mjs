/** Independent numerical continuous Fréchet diagnostic (not shipped in the UI).
 * Free boundary intervals + convex-cell reachability; no production imports.
 * Intended for the moderate-coordinate verification fixtures, not exact predicates.
 * A parameter tolerance of 2e-12 and a roundoff allowance on squared distances
 * make this a numerical cross-check, never an algebraic correctness certificate.
 */
const TOL = 2e-12;
const norm = (a,b) => Math.hypot(...a.map((x,k)=>x-b[k]));

function freeInterval(a,b,p,radius) {
  const d=b.map((x,k)=>x-a[k]), v=p.map((x,k)=>x-a[k]);
  const dd=d.reduce((s,x)=>s+x*x,0);
  if(dd===0) return norm(a,p)<=radius ? [0,1] : null;
  const center=d.reduce((s,x,k)=>s+x*v[k],0)/dd;
  const perpendicular=v.reduce((s,x,k)=>s+(x-center*d[k])**2,0);
  let remainder=radius*radius-perpendicular;
  const roundoff=32*Number.EPSILON*Math.max(Number.MIN_VALUE,radius*radius,perpendicular);
  if(remainder < -roundoff) return null;
  remainder=Math.max(0,remainder);
  const half=Math.sqrt(remainder/dd), lo=Math.max(0,center-half), hi=Math.min(1,center+half);
  return lo<=hi+TOL ? [Math.max(0,Math.min(1,lo,hi)),Math.max(0,Math.min(1,hi))] : null;
}

export function continuousDecision(P,Q,radius) {
  if(radius<0 || norm(P[0],Q[0])>radius || norm(P.at(-1),Q.at(-1))>radius) return false;
  const n=P.length,m=Q.length;
  if(n===1) return Q.every(q=>norm(P[0],q)<=radius);
  if(m===1) return P.every(p=>norm(p,Q[0])<=radius);
  // H[i][j]: reachable interval on P edge i with Q fixed at vertex j.
  // V[i][j]: reachable interval on Q edge j with P fixed at vertex i.
  const H=Array.from({length:n-1},()=>Array(m).fill(null));
  const V=Array.from({length:n},()=>Array(m-1).fill(null));
  let reaches=true;
  for(let i=0;i<n-1;i++) {
    const f=freeInterval(P[i],P[i+1],Q[0],radius);
    if(reaches && f && f[0]<=TOL) H[i][0]=[0,f[1]];
    reaches=!!H[i][0] && H[i][0][1]>=1-TOL;
  }
  reaches=true;
  for(let j=0;j<m-1;j++) {
    const f=freeInterval(Q[j],Q[j+1],P[0],radius);
    if(reaches && f && f[0]<=TOL) V[0][j]=[0,f[1]];
    reaches=!!V[0][j] && V[0][j][1]>=1-TOL;
  }
  for(let i=0;i<n-1;i++) for(let j=0;j<m-1;j++) {
    const bottom=H[i][j],left=V[i][j];
    if(!bottom&&!left) continue;
    const top=freeInterval(P[i],P[i+1],Q[j+1],radius);
    const right=freeInterval(Q[j],Q[j+1],P[i+1],radius);
    if(top) {
      const low=left ? top[0] : Math.max(top[0],bottom[0]);
      if(low<=top[1]+TOL) H[i][j+1]=[Math.min(low,top[1]),top[1]];
    }
    if(right) {
      const low=bottom ? right[0] : Math.max(right[0],left[0]);
      if(low<=right[1]+TOL) V[i+1][j]=[Math.min(low,right[1]),right[1]];
    }
  }
  return (H[n-2][m-1]?.[1]??-1)>=1-TOL || (V[n-1][m-2]?.[1]??-1)>=1-TOL;
}

/** Return a 50-step numerical bisection estimate from a known feasible upper. */
export function numericalContinuous(P,Q,upper) {
  let low=Math.max(norm(P[0],Q[0]),norm(P.at(-1),Q.at(-1)));
  let high=upper ?? Math.max(...P.flatMap(p=>Q.map(q=>norm(p,q))));
  // Use a tiny outward rounding allowance if the supplied feasible width rounds down.
  if(!continuousDecision(P,Q,high)) high+=1e-10*Math.max(1,high);
  if(!continuousDecision(P,Q,high)) throw new Error('Continuous oracle upper bound was not feasible.');
  for(let k=0;k<50;k++) {
    const middle=(low+high)/2;
    if(continuousDecision(P,Q,middle)) high=middle; else low=middle;
  }
  return high;
}
