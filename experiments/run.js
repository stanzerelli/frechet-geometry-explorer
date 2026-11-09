/** Seeded mathematical benchmarks; Node only, no rendering or network.
 * This is an experiment driver, not a test suite. Run: node experiments/run.js
 */
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {cpus, platform, arch} from 'node:os';
import {performance} from 'node:perf_hooks';
import {discreteFrechet, retractableDiscrete, veFrechet, monotonizeMatching, refineCurve} from '../src/frechet.js';

const SEED = 4202026;
let state = SEED;
const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
const REPEATS = 7;
const smooth = (n, offset = 0, noise = 0) => Array.from({length:n}, (_, i) => {
  const t = i / (n - 1);
  return [12 * t, 1.4 * Math.sin(2 * Math.PI * t) + 0.4 * Math.sin(6 * Math.PI * t) + offset + (2 * random() - 1) * noise];
});
const scenarios = [];
for (const n of [8,16,32,64,128]) {
  scenarios.push({name:'smooth-close', parameter:0.12, P:smooth(n), Q:smooth(n,0.12)});
  scenarios.push({name:'uneven-sampling', parameter:2.6,
    P:Array.from({length:n},(_,i)=>[12*i/(n-1),0]),
    Q:Array.from({length:n},(_,i)=>[12*(i/(n-1))**2.6,0])});
}
for (const amplitude of [0,0.03,0.12,0.48,1.2]) {
  scenarios.push({name:'noise', parameter:amplitude, P:smooth(64), Q:smooth(64,0,amplitude)});
}
for (let level=0;level<=5;level++) {
  scenarios.push({name:'backtracking-refinement', parameter:level,
    P:refineCurve([[0,0],[4,0]],level), Q:refineCurve([[0,0],[3,0],[1,0],[4,0]],level)});
}
const implementations = {discrete:discreteFrechet, retractable:retractableDiscrete, ve:veFrechet};
const rows = [];
for (const scenario of scenarios) {
  const {P,Q,name,parameter} = scenario;
  for (const [algorithm,fn] of Object.entries(implementations)) {
    fn(P,Q); // one warm-up per input, excluded
    const durations = [];
    let result;
    for (let repeat=0;repeat<REPEATS;repeat++) {
      const start = performance.now();
      result = fn(P,Q);
      durations.push(performance.now()-start);
    }
    durations.sort((a,b)=>a-b);
    const repair = algorithm==='ve' ? monotonizeMatching(P,Q,result) : result;
    rows.push({scenario:name,parameter,algorithm,n:P.length,m:Q.length,
      distance:result.distance,monotoneUpper:repair.distance,monotone:result.monotone,
      backtrackingSegments:result.backtracking.segments.length,
      nodes:result.nodes.length,edges:result.edges.length,explored:result.explored,
      discovered:result.discovered,pathStates:result.path.length,
      medianMs:durations[Math.floor(REPEATS/2)],minMs:durations[0],maxMs:durations.at(-1)});
  }
}
const output = {seed:SEED,repeats:REPEATS,warmupsPerInput:1,
  environment:{node:process.version,platform:platform(),architecture:arch(),cpu:cpus()[0]?.model},
  scope:'Complete mathematical call: graph construction, search/DP, reconstruction, width; excludes rendering, input generation, monotone repair, JSON/CSV I/O. Three-move discrete convention.',
  warning:'Small synthetic examples; timings are descriptive, not a comparison with the authors or evidence of asymptotic superiority.',rows};
const directory=dirname(fileURLToPath(import.meta.url));
writeFileSync(join(directory,'results.json'),JSON.stringify(output,null,2)+'\n');
const keys=Object.keys(rows[0]);
writeFileSync(join(directory,'results.csv'),keys.join(',')+'\n'+rows.map(row=>keys.map(key=>row[key]).join(',')).join('\n')+'\n');
console.log(`Recorded ${rows.length} rows, ${REPEATS} repetitions each, seed ${SEED}.`);
console.log(output.environment);
console.table(rows.filter(row=>row.n===128||row.scenario==='backtracking-refinement').map(({scenario,parameter,algorithm,n,m,distance,monotoneUpper,nodes,explored,medianMs})=>({scenario,parameter,algorithm,n,m,distance,monotoneUpper,nodes,explored,medianMs:+medianMs.toFixed(3)})));
