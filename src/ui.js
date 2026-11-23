import {discreteFrechet,retractableDiscrete,veFrechet,monotonizeMatching,refineCurve} from './frechet.js';
import {pointAt,distance,validateCurves} from './geometry.js';
import {EXAMPLES,exampleCurves} from './examples.js';
import {alignClosedVerticesAsync,configurationAt} from './extensions.js';
import {fmt,viewBounds,toScreen,fromScreen,renderCurves,buildHeatmap,renderParameter,graphNodeAt,GRAPH_NODE_LIMIT} from './render.js';
const $=id=>document.getElementById(id);
// Capture the pristine generated document before UI mutation, so downloaded
// HTML starts from a consistent state without needing a network fetch.
const initialDocument='<!doctype html>\n'+document.documentElement.outerHTML;
const state={...exampleCurves('river'),algorithm:'ve',mode:'move',t:0,playing:false,speed:1,showGraph:true,showMorph:false,morphAlpha:.5,history:[],hoverNode:null,result:null,mono:null,heatmap:null,bounds:null};
let drag=null,computeFrame=null,animationFrame=null,lastTime=0,benchRows=[],hoverFrame=null,hoverPosition=null,alignmentTask=null;
const cloneCurves=()=>({P:state.P.map(p=>p.slice()),Q:state.Q.map(p=>p.slice())});
function checkpoint(){state.history.push(cloneCurves());if(state.history.length>40)state.history.shift();$('undo').disabled=false;}
function showError(error){$('error').hidden=!error;$('error').textContent=error?String(error.message||error):'';}
function pause(){state.playing=false;if(animationFrame!==null){cancelAnimationFrame(animationFrame);animationFrame=null;}$('play').textContent='▶ Play matching';}
function draw(){if(!state.result)return;renderCurves($('curve-view'),state);renderParameter($('heatmap'),state,state.heatmap);const c=configurationAt(state.result.path,state.t);$('current').textContent=fmt(distance(pointAt(state.P,c.u),pointAt(state.Q,c.v)));$('progress').value=Math.round(state.t*1000);$('event-label').textContent=`Event ${c.index+1}/${state.result.path.length}`;document.querySelectorAll('#events tr.active').forEach(r=>r.classList.remove('active'));document.querySelector(`#events tr[data-event="${c.index}"]`)?.classList.add('active');}
function inspect(node){if(!node)return;state.hoverNode=node;$('node-title').textContent=`Graph state #${node.id} · ${node.kind||'configuration'}`;$('node-info').textContent=`u = ${fmt(node.u,5)}, v = ${fmt(node.v,5)}; local leash = ${fmt(node.weight,5)}. ${node.visited?'Visited by the algorithm.':node.discovered?'Discovered on the frontier; not popped.':'Constructed, not visited.'}${Number.isFinite(node.value)?` DP bottleneck = ${fmt(node.value)}.`:''} Parent: ${node.parent>=0?node.parent:'none'}.`;renderParameter($('heatmap'),state,state.heatmap);}
function cancelHover(){if(hoverFrame!==null)cancelAnimationFrame(hoverFrame);hoverFrame=null;hoverPosition=null;state.hoverNode=null;}
function finishAlignmentUI(){ $('align').textContent='Align closed loops';$('alignment-progress').hidden=true; }
function cancelAlignment(message='Alignment cancelled because the curves or settings changed.') {
  if(!alignmentTask)return;
  alignmentTask.abort();alignmentTask=null;finishAlignmentUI();$('extension-status').textContent=message;
}
function compute({reset=true,reframe=false}={}){
  cancelAlignment();cancelHover();pause();showError(null);if(reset)state.t=0;state.hoverNode=null;if(reframe||!state.bounds)state.bounds=viewBounds(state.P,state.Q);
  try {
    if(state.P.length>160||state.Q.length>160)throw new RangeError('Interactive limit: at most 160 vertices per curve. Undo or load a smaller example.');
    validateCurves(state.P,state.Q);if(state.P[0].length!==2)throw new RangeError('The editor accepts 2D data. The reusable mathematical modules also support 3D.');
    const start=performance.now(),options={allowDiagonal:$('diagonal').checked};
    state.result=({ve:veFrechet,retractable:retractableDiscrete,discrete:discreteFrechet}[state.algorithm])(state.P,state.Q,options);
    const coreMs=performance.now()-start;state.mono=monotonizeMatching(state.P,state.Q,state.result);
    state.heatmap=buildHeatmap(state);
    $('distance-label').textContent=state.algorithm==='ve'?'VE distance · continuous lower bound':`${state.algorithm==='discrete'?'Classical':'Retractable'} discrete distance`;
    $('distance').textContent=fmt(state.result.distance);$('upper').textContent=fmt(state.mono.distance);
    $('bound-caption').textContent=state.algorithm==='ve'?'Width after direct monotonization':'Continuous upper bound from this matching';
    $('monotone').textContent=state.result.monotone?'Monotone':'Backtracking';$('path-caption').textContent=state.result.monotone?'Both parameters move forward':`${state.result.backtracking.segments.length} segment(s) move backwards`;
    $('runtime').textContent=`${coreMs.toFixed(2)} ms`;$('explored').textContent=`${state.result.explored.toLocaleString()} visited / ${state.result.nodes.length.toLocaleString()} constructed`;
    const same=state.mono.boundsAgree;
    $('interpretation').classList.toggle('warn',!state.result.monotone);
    $('interpretation').innerHTML=state.algorithm==='ve'?`<b>${state.result.monotone?'This VE path is monotone.': 'This VE path backtracks within edges.'}</b> The continuous Fréchet distance lies between <b>${fmt(state.result.distance)}</b> and <b>${fmt(state.mono.distance)}</b>. ${same?'The bounds agree to numerical tolerance (relative 10⁻⁹); this is floating-point evidence, not an exact arithmetic certificate.':'The raw VE value is a lower bound; the dashed violet path is its valid monotone repair and supplies the upper bound.'}`:`<b>${state.result.convention==='three-move'?'Three-move':'Two-move'} discrete convention.</b> ${state.result.convention==='three-move'?'Horizontal, vertical and diagonal jumps are allowed.':'Only horizontal and vertical jumps are allowed, following the paper’s §3.2 convention.'} ${state.algorithm==='discrete'?'Dynamic programming optimizes the global bottleneck; a deterministic tie rule reconstructs one optimal path.':'The heap expands the smallest local height on the frontier; first discovery fixes each parent. The bottleneck equals the DP optimum under the same convention, but the correspondence can differ.'} Straight interpolation between events gives a valid continuous matching with this width, hence an upper bound.`;
    $('events').innerHTML=state.result.path.map((p,i)=>`<tr data-event="${i}" class="${state.result.backtracking.segments.includes(i-1)?'backtrack':''}"><td><button data-event="${i}" aria-label="Inspect matching event ${i+1}" style="border:0;padding:0;font:inherit">${String(i+1).padStart(2,'0')}</button></td><td>${fmt(p.u,4)}</td><td>${fmt(p.v,4)}</td><td>${fmt(distance(pointAt(state.P,p.u),pointAt(state.Q,p.v)),4)}</td><td>${i===0?'start':state.result.backtracking.segments.includes(i-1)?'backwards':'forward / wait'}</td></tr>`).join('');
    $('state-summary').textContent=`${state.result.path.length} events · ${state.result.edges.length} graph edges${state.result.nodes.length>=GRAPH_NODE_LIMIT?' · large graph overlay and hover omitted':''}`;
    $('play').disabled=false;$('step').disabled=false;$('step-back').disabled=false;draw();inspect(state.result.nodes[state.result.path[0].id]);
  }catch(error){showError(error);state.result=null;state.mono=null;state.heatmap=null;state.playing=false;$('play').disabled=true;$('step').disabled=true;$('step-back').disabled=true;$('state-summary').textContent='';$('node-title').textContent='No matching';$('node-info').textContent='Correct the input to inspect graph states.';for(const id of ['distance','upper','monotone','runtime','current'])$(id).textContent='—';$('events').innerHTML='';$('explored').textContent='Computation unavailable';$('path-caption').textContent='Check the input or resource limits';$('interpretation').textContent='No matching is shown for this input. Correct the input, undo the edit, or load an example.';renderCurves($('curve-view'),state);const ctx=$('heatmap').getContext('2d');ctx.clearRect(0,0,560,380);}
}
function loadExample(key){const c=exampleCurves(key);state.P=c.P;state.Q=c.Q;$('example-note').textContent=EXAMPLES[key].note;$('extension-status').textContent='Alignment is a finite vertex-restricted search, not the exact continuous closed Fréchet distance.';compute({reframe:true});}
$('example').innerHTML=Object.entries(EXAMPLES).map(([id,e])=>`<option value="${id}">${e.name}</option>`).join('');
$('example').addEventListener('change',()=>{checkpoint();loadExample($('example').value);});
$('restore').addEventListener('click',()=>{checkpoint();loadExample($('example').value);});
$('undo').disabled=true;$('undo').addEventListener('click',()=>{const h=state.history.pop();if(h){state.P=h.P;state.Q=h.Q;compute({reframe:true});}$('undo').disabled=!state.history.length;});
document.querySelectorAll('[data-algorithm]').forEach(b=>b.addEventListener('click',()=>{state.algorithm=b.dataset.algorithm;document.querySelectorAll('[data-algorithm]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b));});compute();}));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{state.mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b));});$('curve-view').style.cursor=state.mode==='move'?'default':'crosshair';}));
$('diagonal').addEventListener('change',()=>compute());
$('show-graph').addEventListener('change',()=>{cancelHover();state.showGraph=$('show-graph').checked;if(state.result){state.heatmap=buildHeatmap(state);draw();}});
const svg=$('curve-view');
function svgPosition(event){const pt=svg.createSVGPoint();pt.x=event.clientX;pt.y=event.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());return[p.x,p.y];}
svg.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const target=e.target.closest('[data-curve]'),name=target?.dataset.curve,index=Number(target?.dataset.index);
  if(target&&state.mode==='delete'){if(state[name].length<=1)return showError('Keep at least one point on each curve.');checkpoint();state[name].splice(index,1);compute();return;}
  if(target&&state.mode==='move'){cancelAlignment('Alignment cancelled while editing a curve.');checkpoint();pause();drag={name,index,bounds:{...state.bounds}};svg.setPointerCapture(e.pointerId);return;}
  if(state.mode==='p'||state.mode==='q'){const name=state.mode.toUpperCase();if(state[name].length>=160)return showError('Interactive limit: 160 vertices per curve.');checkpoint();state[name].push(fromScreen(svgPosition(e),state.bounds));compute();}
});
svg.addEventListener('pointermove',e=>{if(!drag)return;state[drag.name][drag.index]=fromScreen(svgPosition(e),drag.bounds);if(!computeFrame)computeFrame=requestAnimationFrame(()=>{computeFrame=null;compute({reset:false});});});
function endDrag(){if(drag){drag=null;if(computeFrame){cancelAnimationFrame(computeFrame);computeFrame=null;}compute({reset:false});}}
svg.addEventListener('pointerup',endDrag);svg.addEventListener('pointercancel',endDrag);
svg.addEventListener('keydown',e=>{const target=e.target.closest('[data-curve]');if(!target)return;const name=target.dataset.curve,i=+target.dataset.index;let changed=false;
  if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Delete','Backspace'].includes(e.key)){e.preventDefault();checkpoint();const delta=state.bounds.w*(e.shiftKey?.02:.003);
    if(e.key==='Delete'||e.key==='Backspace'){if(state[name].length>1){state[name].splice(i,1);changed=true;}}
    else {const axis=e.key==='ArrowLeft'||e.key==='ArrowRight'?0:1;state[name][i][axis]+=delta*(e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:1);changed=true;}
  }
  if(changed){compute({reset:false});svg.querySelector(`[data-curve="${name}"][data-index="${Math.min(i,state[name].length-1)}"]`)?.focus();}
});
$('heatmap').addEventListener('pointermove',e=>{
  if(!state.result||!state.showGraph||state.result.nodes.length>=GRAPH_NODE_LIMIT)return;
  const r=e.currentTarget.getBoundingClientRect();hoverPosition=[(e.clientX-r.left)/r.width*560,(e.clientY-r.top)/r.height*380];
  if(hoverFrame!==null)return;
  hoverFrame=requestAnimationFrame(()=>{
    hoverFrame=null;if(!hoverPosition||!state.heatmap)return;
    const best=graphNodeAt(state.heatmap,...hoverPosition);
    if(best?.id===state.hoverNode?.id)return;
    if(best)inspect(best);else{state.hoverNode=null;renderParameter($('heatmap'),state,state.heatmap);}
  });
});
$('heatmap').addEventListener('pointerleave',()=>{cancelHover();if(state.result)renderParameter($('heatmap'),state,state.heatmap);});
$('heatmap').addEventListener('click',e=>{
  if(!state.result||!state.showGraph||state.result.nodes.length>=GRAPH_NODE_LIMIT)return;
  const r=e.currentTarget.getBoundingClientRect(),node=graphNodeAt(state.heatmap,(e.clientX-r.left)/r.width*560,(e.clientY-r.top)/r.height*380);
  if(!node)return;inspect(node);const i=state.result.path.findIndex(p=>p.id===node.id);
  if(i>=0){pause();state.t=i/Math.max(1,state.result.path.length-1);draw();}
});
$('events').addEventListener('click',e=>{const tr=e.target.closest('[data-event]');if(!tr||!state.result)return;pause();const i=+tr.dataset.event;state.t=i/Math.max(1,state.result.path.length-1);draw();inspect(state.result.nodes[state.result.path[i].id]);});
$('progress').addEventListener('input',()=>{pause();state.t=+$('progress').value/1000;draw();});
$('play').addEventListener('click',()=>{if(state.playing)return pause();if(!state.result)return;if(state.t>=1)state.t=0;state.playing=true;$('play').textContent='Ⅱ Pause matching';lastTime=performance.now();animationFrame=requestAnimationFrame(animate);});
function animate(now){if(!state.playing)return;const duration=Math.max(5,state.result.path.length*.65);state.t=Math.min(1,state.t+(now-lastTime)/1000/duration*state.speed);lastTime=now;draw();if(state.t>=1)pause();else animationFrame=requestAnimationFrame(animate);}
$('speed').addEventListener('change',()=>{state.speed=+$('speed').value;});
$('reset').addEventListener('click',()=>{pause();state.t=0;draw();});
function step(delta){if(!state.result)return;pause();const max=state.result.path.length-1;if(max===0)return;state.t=Math.max(0,Math.min(max,Math.round(state.t*max)+delta))/max;draw();inspect(state.result.nodes[state.result.path[Math.round(state.t*max)].id]);}
$('step').addEventListener('click',()=>step(1));$('step-back').addEventListener('click',()=>step(-1));
$('show-morph').addEventListener('change',()=>{state.showMorph=$('show-morph').checked;draw();});$('morph').addEventListener('input',()=>{state.morphAlpha=+$('morph').value/100;state.showMorph=true;$('show-morph').checked=true;draw();});
$('refine').addEventListener('click',()=>{if(Math.max(state.P.length,state.Q.length)*2-1>160)return showError('Subdivision would exceed the interactive limit of 160 vertices per curve.');checkpoint();const before=state.result?.distance;state.P=refineCurve(state.P);state.Q=refineCurve(state.Q);compute();$('extension-status').textContent=`Midpoint subdivision: ${state.P.length} × ${state.Q.length} vertices. ${state.algorithm==='ve'?`VE lower bound ${fmt(before)} → ${fmt(state.result?.distance)}; upper bound ${fmt(state.mono?.distance)}.`:'The geometric curves are unchanged, but the discrete objective can change.'} Finite numerical agreement does not certify exact arithmetic convergence.`;});
$('reverse-q').addEventListener('click',()=>{checkpoint();state.Q.reverse();compute();$('extension-status').textContent='Reversed Q. Open-curve endpoints and traversal orientation are part of the distance definition.';});
$('align').addEventListener('click',async()=>{
  if(alignmentTask){cancelAlignment('Alignment cancelled. The curves were not changed.');return;}
  pause();showError(null);
  const task=new AbortController(),allowDiagonal=$('diagonal').checked;
  alignmentTask=task;$('align').textContent='Cancel alignment';$('alignment-progress').hidden=false;
  let lastAnnouncement=-Infinity;
  try {
    const result=await alignClosedVerticesAsync(state.P,state.Q,{allowDiagonal,signal:task.signal,onProgress:({evaluated,total})=>{
      if(alignmentTask!==task)return;
      $('alignment-meter').max=total;$('alignment-meter').value=evaluated;
      $('alignment-count').textContent=`${evaluated.toLocaleString()} / ${total.toLocaleString()} alignments`;
      const now=performance.now();if(now-lastAnnouncement>250){$('extension-status').textContent=`Searching vertex starting positions and both directions of Q (${evaluated.toLocaleString()} / ${total.toLocaleString()}). You can cancel or continue editing.`;lastAnnouncement=now;}
    }});
    if(alignmentTask!==task||task.signal.aborted)return;
    alignmentTask=null;finishAlignmentUI();checkpoint();state.P=result.P;state.Q=result.Q;compute({reframe:true});
    $('extension-status').textContent=`Compared ${result.evaluated} discrete alignments. Start vertices P${result.pShift}, Q${result.qShift}; Q ${result.reversed?'reversed':'forward'}. Best ${allowDiagonal?'three-move':'two-move'} discrete width: ${fmt(result.distance)}. No continuous seam or rigid-motion optimization.`;
  }catch(error){if(error.name!=='AbortError'&&alignmentTask===task){showError(error);$('extension-status').textContent='Alignment could not run. The curves were not changed.';}}
  finally{if(alignmentTask===task){alignmentTask=null;finishAlignmentUI();}}
});
function download(name,content,type='application/json'){const blob=content instanceof Blob?content:new Blob([content],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
$('export-json').addEventListener('click',()=>download('frechet-curves.json',JSON.stringify({format:'frechet-geometry-explorer/v1',...cloneCurves(),algorithm:state.algorithm,allowDiagonal:$('diagonal').checked,result:state.result?{distance:state.result.distance,monotoneUpper:state.mono.distance,path:state.result.path.map(p=>({u:p.u,v:p.v})),monotone:state.result.monotone}:null},null,2)));
$('import-json').addEventListener('change',async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>250000)throw new RangeError('JSON import limit: 250 KB.');const data=JSON.parse(await file.text());if(!data||typeof data!=='object')throw new TypeError('Import a JSON object containing P and Q point arrays.');validateCurves(data.P,data.Q);if(data.P.length>160||data.Q.length>160||data.P[0].length!==2)throw new RangeError('Import requires two nonempty 2D curves, at most 160 vertices each.');checkpoint();state.P=data.P;state.Q=data.Q;$('example-note').textContent='Imported curve geometry. Results are recomputed locally; saved result fields are not trusted.';compute({reframe:true});}catch(error){showError(error);}finally{e.target.value='';}});
$('download-html').addEventListener('click',()=>download('frechet-geometry-explorer.html',initialDocument,'text/html'));
function benchmarkInput(n,seed=1){let x=seed>>>0;const rand=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296-.5);const P=[],Q=[];for(let i=0;i<n;i++){const u=i/(n-1);P.push([u*100,Math.sin(u*7)*15+Math.cos(u*13)*5]);Q.push([u*100,Math.sin(u*7)*15+Math.cos(u*13)*5+2+rand()*2]);}return {P,Q};}
$('run-experiments').addEventListener('click',async()=>{
  $('run-experiments').disabled=true;benchRows=[];const body=$('benchmark-table').querySelector('tbody');body.innerHTML='';
  try{for(const n of [8,16,32,64])for(const [algorithm,fn]of [['classical DP',discreteFrechet],['retractable discrete',retractableDiscrete],['vertex–edge',veFrechet]]){
    $('benchmark-status').textContent=`Computing ${n} × ${n} · ${algorithm}…`;await new Promise(r=>setTimeout(r,15));
    const {P,Q}=benchmarkInput(n,420);fn(P,Q);const times=[];let result;
    for(let i=0;i<7;i++){const a=performance.now();result=fn(P,Q);times.push(performance.now()-a);}times.sort((a,b)=>a-b);
    const row={n,m:n,algorithm,distance:result.distance,explored:result.explored,constructed:result.nodes.length,medianMs:times[3],runs:7,seed:420,convention:algorithm==='vertex–edge'?'VE':'three-move'};benchRows.push(row);
    body.insertAdjacentHTML('beforeend',`<tr><td>Smooth + noise</td><td>${n} × ${n}</td><td>${algorithm}</td><td>${fmt(row.distance,4)}</td><td>${row.explored} / ${row.constructed}</td><td>${row.medianMs.toFixed(3)}</td></tr>`);
  }$('benchmark-status').textContent=`12 measured configurations · seven runs each · ${navigator.userAgent}. Timings include graph construction and exclude all drawing.`;$('download-benchmark').hidden=false;
  }catch(error){$('benchmark-status').textContent=`Experiment stopped: ${error.message}`;}finally{$('run-experiments').disabled=false;}
});
$('download-benchmark').addEventListener('click',()=>download('frechet-browser-experiments.json',JSON.stringify({recordedAt:new Date().toISOString(),environment:navigator.userAgent,rows:benchRows},null,2)));
const archived=window.FRECHET_EXPERIMENTS;
if(archived&&$('report-experiment-results')){const rows=archived.rows.filter(r=>(r.scenario==='backtracking-refinement'&&r.parameter<=1)||(r.scenario==='smooth-close'&&r.n===32));$('report-experiment-results').innerHTML=`<p>Recorded run: ${archived.environment?.node||'Node.js'}, ${archived.environment?.platform||''}; seed ${archived.seed}. Full raw records and the experiment driver are included in the source download.</p><div class="table-scroll"><table><thead><tr><th>Input</th><th>n × m</th><th>Algorithm</th><th>Distance</th><th>Monotone upper</th><th>ms</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.scenario} (${r.parameter})</td><td>${r.n} × ${r.m}</td><td>${r.algorithm}</td><td>${fmt(r.distance,5)}</td><td>${fmt(r.monotoneUpper,5)}</td><td>${r.medianMs.toFixed(3)}</td></tr>`).join('')}</tbody></table></div>`;}
if(/^https?:$/.test(location.protocol)){const link=document.createElement('a');link.href='frechet-geometry-explorer-final-submission.zip';link.download='frechet-geometry-explorer-final-submission.zip';link.className='submission-download';link.textContent='Download submission ZIP ↗';document.querySelector('.data-tools').prepend(link);}
if(window.FRECHET_SOURCE_ZIP){const button=document.createElement('button');button.textContent='Download all source ↗';button.addEventListener('click',()=>{const bytes=Uint8Array.from(atob(window.FRECHET_SOURCE_ZIP),c=>c.charCodeAt(0));download('frechet-geometry-explorer-source.zip',new Blob([bytes],{type:'application/zip'}));});document.querySelector('.data-tools').prepend(button);}
// A read-only hook permits reproducible browser checks and educational inspection.
window.FrechetExplorer={getState:()=>({P:state.P,Q:state.Q,result:state.result,mono:state.mono,t:state.t}),algorithms:{discreteFrechet,retractableDiscrete,veFrechet,monotonizeMatching},version:'1.0.0'};
loadExample('river');
