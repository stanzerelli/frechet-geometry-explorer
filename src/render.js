import {pointAt,distance} from './geometry.js';
import {configurationAt,morphPolyline} from './extensions.js';
const GREEN='#17604c', ORANGE='#c45c36', INK='#202b2a', MUTED='#748177';
export const GRAPH_NODE_LIMIT=1600;
export function fmt(v,digits=3) {
  if(!Number.isFinite(v))return '—';
  if(v===0)return '0';
  return Math.abs(v)<10**(-digits)||Math.abs(v)>=1e6
    ?v.toExponential(digits).replace(/\.?0+(?=e)/,'')
    :v.toFixed(digits).replace(/\.?0+$/,'');
}
export function viewBounds(P,Q) {
  const points=[...P,...Q],xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
  const cx=xmin+(xmax-xmin)/2,cy=ymin+(ymax-ymin)/2;
  const extent=Math.max(xmax-xmin,(ymax-ymin)*556/320);
  const span=Math.max(Number.MIN_VALUE*1024,extent||Math.max(20,Math.abs(cx)*1e-12,Math.abs(cy)*1e-12));
  const w=span*1.2,h=w*320/556;
  return {cx,cy,x:cx-w/2,y:cy-h/2,w,h};
}
// Centered transforms keep a singleton at a large coordinate in the viewport,
// and auto-fit tiny curves instead of collapsing them into a fixed 20-unit box.
export function toScreen(p,b) {return [310+(p[0]-b.cx)/b.w*556,187-(p[1]-b.cy)/b.h*320];}
export function fromScreen(p,b) {return [b.cx+(p[0]-310)/556*b.w,b.cy+(187-p[1])/320*b.h];}
function polyline(points,b) {return points.map(p=>toScreen(p,b).map(x=>x.toFixed(2)).join(',')).join(' ');}
export function renderCurves(svg,state) {
  const {P,Q,bounds:b,result,mono,t,showMorph,morphAlpha}=state;
  let html='';
  for(let i=0;i<=10;i++) {const x=32+i*55.6;html+=`<line x1="${x}" y1="27" x2="${x}" y2="347" stroke="#e8ebe2" stroke-width="1"/>`;}
  for(let i=0;i<=6;i++) {const y=27+i*320/6;html+=`<line x1="32" y1="${y}" x2="588" y2="${y}" stroke="#e8ebe2" stroke-width="1"/>`;}
  for(let i=0;i<=4;i++){const x=32+i*139;html+=`<text x="${x}" y="368" text-anchor="middle" fill="${MUTED}" font-size="8">${fmt(b.cx+b.w*(i/4-.5),1)}</text>`;}
  for(let i=0;i<=3;i++){const y=347-i*320/3;html+=`<text x="23" y="${y+3}" text-anchor="end" fill="${MUTED}" font-size="8">${fmt(b.cy+b.h*(i/3-.5),1)}</text>`;}
  if(result) for(const c of result.path) {
    const p=toScreen(pointAt(P,c.u),b),q=toScreen(pointAt(Q,c.v),b);
    html+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#bec7b7" stroke-width="1" opacity=".65"/>`;
  }
  html+=`<polyline points="${polyline(P,b)}" fill="none" stroke="${GREEN}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${polyline(Q,b)}" fill="none" stroke="${ORANGE}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(showMorph&&mono){const points=morphPolyline(P,Q,mono.path,morphAlpha);html+=`<polyline points="${polyline(points,b)}" fill="none" stroke="#6d5b88" stroke-width="3" stroke-dasharray="5 3" stroke-linejoin="round"/>`;}
  for(const [name,curve,color] of [['P',P,GREEN],['Q',Q,ORANGE]]) curve.forEach((p,i)=>{
    const [x,y]=toScreen(p,b);html+=`<circle class="control-point" data-curve="${name}" data-index="${i}" cx="${x}" cy="${y}" r="5" fill="#fbfbf6" stroke="${color}" stroke-width="2" tabindex="0" role="button" aria-label="Curve ${name}, vertex ${i}, x ${fmt(p[0])}, y ${fmt(p[1])}. Arrow keys move; Delete removes."><title>${name}${i}: (${fmt(p[0])}, ${fmt(p[1])})</title></circle>`;
    if(curve.length<23) html+=`<text x="${x+8}" y="${y+(name==='P'?-9:16)}" fill="${color}" pointer-events="none" font-size="9">${name}${i}</text>`;
  });
  if(result){const c=configurationAt(result.path,t),p=toScreen(pointAt(P,c.u),b),q=toScreen(pointAt(Q,c.v),b);
    html+=`<g pointer-events="none"><line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${INK}" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${GREEN}" stroke="white" stroke-width="2"/><circle cx="${q[0]}" cy="${q[1]}" r="7" fill="${ORANGE}" stroke="white" stroke-width="2"/></g>`;
  }
  svg.innerHTML=html;
}
export function buildHeatmap(state) {
  const canvas=document.createElement('canvas');canvas.width=560;canvas.height=380;
  const ctx=canvas.getContext('2d'),{P,Q,result}=state;
  ctx.fillStyle='#fbfbf6';ctx.fillRect(0,0,560,380);
  const rect={x:45,y:19,w:490,h:314},n=P.length-1,m=Q.length-1;
  let maximum=0;const resolution=90,values=[];
  const ps=Array.from({length:resolution},(_,i)=>pointAt(P,n*i/(resolution-1)));
  const qs=Array.from({length:resolution},(_,j)=>pointAt(Q,m*j/(resolution-1)));
  for(let i=0;i<resolution;i++)for(let j=0;j<resolution;j++){const d=distance(ps[i],qs[j]);values.push(d);maximum=Math.max(maximum,d);}
  for(let i=0;i<resolution;i++)for(let j=0;j<resolution;j++) {
    const d=values[i*resolution+j],f=maximum?Math.pow(d/maximum,.72):0;
    const start=[242,245,230],end=[49,104,89],rgb=start.map((x,k)=>Math.round(x+(end[k]-x)*f));
    ctx.fillStyle=`rgb(${rgb.join(',')})`;ctx.fillRect(rect.x+rect.w*i/resolution,rect.y+rect.h*(1-(j+1)/resolution),rect.w/resolution+1,rect.h/resolution+1);
  }
  const hoverBuckets=new Map(),hoverCellSize=16;
  const pos=(u,v)=>[rect.x+rect.w*(n?u/n:0),rect.y+rect.h*(1-(m?v/m:0))];
  ctx.strokeStyle='rgba(255,255,248,.40)';ctx.lineWidth=.8;
  if(n<60)for(let i=0;i<=n;i++){const [x]=pos(i,0);ctx.beginPath();ctx.moveTo(x,rect.y);ctx.lineTo(x,rect.y+rect.h);ctx.stroke();}
  if(m<60)for(let j=0;j<=m;j++){const [,y]=pos(0,j);ctx.beginPath();ctx.moveTo(rect.x,y);ctx.lineTo(rect.x+rect.w,y);ctx.stroke();}
  ctx.font='10px ui-monospace,monospace';ctx.fillStyle=MUTED;ctx.textAlign='center';
  for(let k=0;k<=4;k++)ctx.fillText(fmt(n*k/4,1),rect.x+rect.w*k/4,350);
  ctx.fillText('P · vertex-index parameter u →',rect.x+rect.w/2,371);
  ctx.textAlign='right';for(let k=0;k<=4;k++)ctx.fillText(fmt(m*k/4,1),36,rect.y+rect.h*(1-k/4)+3);
  ctx.save();ctx.translate(12,rect.y+rect.h/2);ctx.rotate(-Math.PI/2);ctx.textAlign='center';ctx.fillText('Q · parameter v →',0,0);ctx.restore();
  if(result&&state.showGraph&&result.nodes.length<GRAPH_NODE_LIMIT) {
    ctx.strokeStyle='rgba(21,53,41,.25)';ctx.lineWidth=.7;
    for(const [from,to] of result.edges){const a=result.nodes[from],b=result.nodes[to],[x,y]=pos(a.u,a.v),[xx,yy]=pos(b.u,b.v);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();if(result.nodes.length<120){const dx=xx-x,dy=yy-y,l=Math.hypot(dx,dy);if(l>9){const ux=dx/l,uy=dy/l,tx=x+dx*.64,ty=y+dy*.64;ctx.beginPath();ctx.moveTo(tx-ux*4-uy*2,ty-uy*4+ux*2);ctx.lineTo(tx,ty);ctx.lineTo(tx-ux*4+uy*2,ty-uy*4-ux*2);ctx.stroke();}}}
    for(const node of result.nodes){const [x,y]=pos(node.u,node.v),key=`${Math.floor(x/hoverCellSize)},${Math.floor(y/hoverCellSize)}`;if(!hoverBuckets.has(key))hoverBuckets.set(key,[]);hoverBuckets.get(key).push({node,x,y});ctx.beginPath();ctx.arc(x,y,result.nodes.length<150?2.6:1.5,0,Math.PI*2);ctx.fillStyle=node.visited?'#d5e9c1':'rgba(255,255,245,.7)';ctx.fill();ctx.strokeStyle='#386651';ctx.lineWidth=.8;ctx.stroke();}
  }
  if(result){
    if(state.algorithm==='ve'&&state.mono){ctx.beginPath();state.mono.path.forEach((p,i)=>{const[x,y]=pos(p.u,p.v);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#645982';ctx.setLineDash([4,4]);ctx.lineWidth=1.8;ctx.stroke();ctx.setLineDash([]);}
    ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();result.path.forEach((p,i)=>{const[x,y]=pos(p.u,p.v);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#fff9e7';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=ORANGE;ctx.lineWidth=2.5;ctx.stroke();
    for(const i of result.backtracking.segments){const a=result.path[i],b=result.path[i+1],[x,y]=pos(a.u,a.v),[xx,yy]=pos(b.u,b.v);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle='#9f382f';ctx.lineWidth=4;ctx.stroke();}
  }
  return {canvas,pos,rect,hoverBuckets,hoverCellSize};
}
/** Search only nearby, visible graph states; never scan a hidden large graph. */
export function graphNodeAt(heatmap,x,y) {
  const {hoverBuckets,hoverCellSize}=heatmap,cx=Math.floor(x/hoverCellSize),cy=Math.floor(y/hoverCellSize);
  let best=null,bestDistance=12**2;
  for(let i=cx-1;i<=cx+1;i++)for(let j=cy-1;j<=cy+1;j++)for(const p of hoverBuckets.get(`${i},${j}`)||[]) {
    const d=(p.x-x)**2+(p.y-y)**2;
    if(d<bestDistance||(d===bestDistance&&best&&p.node.id<best.id)){best=p.node;bestDistance=d;}
  }
  return best;
}
export function renderParameter(canvas,state,heatmap) {
  const ctx=canvas.getContext('2d');ctx.drawImage(heatmap.canvas,0,0);
  if(state.result){const c=configurationAt(state.result.path,state.t),[x,y]=heatmap.pos(c.u,c.v);ctx.beginPath();ctx.arc(x,y,5.5,0,Math.PI*2);ctx.fillStyle=INK;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='white';ctx.stroke();}
  if(state.hoverNode){const[x,y]=heatmap.pos(state.hoverNode.u,state.hoverNode.v);ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.strokeStyle='#1a2924';ctx.lineWidth=1.5;ctx.stroke();}
}
