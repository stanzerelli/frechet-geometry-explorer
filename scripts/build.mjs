/** Small named-export bundler; no build dependencies and no runtime imports. */
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const modules=new Map();
async function bundle(path){
  path=resolve(path);if(modules.has(path))return modules.get(path).id;
  const id=`m${modules.size}`,entry={id,code:''};modules.set(path,entry);
  let code=await readFile(path,'utf8'),prefix='',exports=[];
  const imports=[...code.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"];?/g)];
  for(const match of imports){const target=await bundle(resolve(dirname(path),match[2]));prefix+=`const {${match[1].replace(/\s+as\s+/g,':')}}=__modules.${target};\n`;code=code.replace(match[0],'');}
  const rexports=[...code.matchAll(/export\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"];?/g)];
  for(const match of rexports){const target=await bundle(resolve(dirname(path),match[2]));prefix+=`const {${match[1]}}=__modules.${target};\n`;exports.push(...match[1].split(',').map(s=>s.trim()));code=code.replace(match[0],'');}
  code=code.replace(/export\s+(function|class|const|let)\s+(\w+)/g,(_,kind,name)=>{exports.push(name);return `${kind} ${name}`;});
  if(/\b(?:import|export)\s+(?:\{|\*|default)/.test(code))throw new Error(`Unsupported module syntax in ${path}`);
  entry.code=`__modules.${id}=(()=>{\n${prefix}${code}\nreturn {${[...new Set(exports)].join(',')}};})();\n`;
  return id;
}
await bundle(join(root,'src/ui.js'));
// Postorder emitted recursively: every dependency exists before its consumer.
const emitted=new Set();let script='"use strict";\nconst __modules={};\n';
function emit(entry){if(emitted.has(entry.id))return;for(const m of entry.code.matchAll(/=__modules\.(m\d+)/g)){const dep=[...modules.values()].find(x=>x.id===m[1]);emit(dep);}emitted.add(entry.id);script+=entry.code;}
for(const e of modules.values())emit(e);
const results=JSON.parse(await readFile(join(root,'experiments/results.json'),'utf8'));
await mkdir(join(root,'dist'),{recursive:true});
// The source archive is embedded for offline download. It excludes all dist files.
execFileSync('python3',[join(root,'scripts/package.py'),'source'],{stdio:'inherit'});
const sourceZip=(await readFile(join(root,'dist/frechet-geometry-explorer-source.zip'))).toString('base64');
const sha256=data=>createHash('sha256').update(data).digest('hex');
const sourceSha256=sha256(Buffer.from(sourceZip,'base64'));
script=`window.FRECHET_SOURCE_SHA256=${JSON.stringify(sourceSha256)};\nwindow.FRECHET_EXPERIMENTS=${JSON.stringify(results)};\nwindow.FRECHET_SOURCE_ZIP=${JSON.stringify(sourceZip)};\n`+script;
const template=await readFile(join(root,'src/index.template.html'),'utf8');
const html=template.replace('/*__STYLES__*/',await readFile(join(root,'src/styles.css'),'utf8')).replace('/*__REPORT__*/',await readFile(join(root,'src/report.html'),'utf8')).replace('/*__SCRIPT__*/',script.replace(/<\/script/gi,'<\\/script')).replace('</head>',`<meta name="frechet-source-sha256" content="${sourceSha256}">\n</head>`);
if(/(?:src|href)=["'](?:https?:)?\/\//i.test(html.replace(/<a\b[^>]*>/g,'')))throw new Error('Remote runtime asset detected.');
await writeFile(join(root,'dist/index.html'),html);
// The submission archive adds the ready-to-open page, without nesting archives.
execFileSync('python3',[join(root,'scripts/package.py'),'submission'],{stdio:'inherit'});
const files=[];
for(const path of ['index.html','frechet-geometry-explorer-source.zip','frechet-geometry-explorer-final-submission.zip']) {
  const bytes=await readFile(join(root,'dist',path));
  files.push({path,bytes:bytes.length,sha256:sha256(bytes)});
}
await writeFile(join(root,'dist/manifest.json'),JSON.stringify({format:'frechet-geometry-explorer/v2',sourceSha256,files},null,2)+'\n');
console.log(`Built dist/index.html (${Buffer.byteLength(html).toLocaleString()} bytes), ${modules.size} original modules; all assets inline.`);
console.log('The final submission ZIP contains a ready-to-open index.html and all development sources.');
