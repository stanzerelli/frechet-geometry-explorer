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
// Archive only original project source and records. The build regenerates dist.
execFileSync('python3',['-c',`import pathlib,zipfile\nr=pathlib.Path(${JSON.stringify(root)})\ndef add(z,p,name):\n info=zipfile.ZipInfo(name,(1980,1,1,0,0,0)); info.compress_type=zipfile.ZIP_DEFLATED; info.external_attr=0o100644<<16; z.writestr(info,p.read_bytes())\nwith zipfile.ZipFile(r/'dist/frechet-geometry-explorer-source.zip','w',zipfile.ZIP_DEFLATED) as z:\n for base in ['src','scripts','docs','experiments']:\n  for p in sorted((r/base).rglob('*')):\n   if p.is_file() and p.name!='.DS_Store': add(z,p,'frechet-geometry-explorer/'+str(p.relative_to(r)))\n for name in ['README.md','package.json','.gitignore','bibliography.bib','LICENSE']:\n  p=r/name\n  if p.exists(): add(z,p,'frechet-geometry-explorer/'+name)\n`]);
const sourceZip=(await readFile(join(root,'dist/frechet-geometry-explorer-source.zip'))).toString('base64');
script=`window.FRECHET_EXPERIMENTS=${JSON.stringify(results)};\nwindow.FRECHET_SOURCE_ZIP=${JSON.stringify(sourceZip)};\n`+script;
const template=await readFile(join(root,'src/index.template.html'),'utf8');
const html=template.replace('/*__STYLES__*/',await readFile(join(root,'src/styles.css'),'utf8')).replace('/*__REPORT__*/',await readFile(join(root,'src/report.html'),'utf8')).replace('/*__SCRIPT__*/',script.replace(/<\/script/gi,'<\\/script'));
if(/(?:src|href)=["'](?:https?:)?\/\//i.test(html.replace(/<a\b[^>]*>/g,'')))throw new Error('Remote runtime asset detected.');
await writeFile(join(root,'dist/index.html'),html);
const sha256=data=>createHash('sha256').update(data).digest('hex');
await writeFile(join(root,'dist/manifest.json'),JSON.stringify({format:'frechet-geometry-explorer/v1',files:[{path:'index.html',bytes:Buffer.byteLength(html),sha256:sha256(html)},{path:'frechet-geometry-explorer-source.zip',bytes:Buffer.from(sourceZip,'base64').length,sha256:sha256(Buffer.from(sourceZip,'base64'))}]},null,2)+'\n');
console.log(`Built dist/index.html (${Buffer.byteLength(html).toLocaleString()} bytes), ${modules.size} original modules; all assets inline.`);
console.log('Created dist/frechet-geometry-explorer-source.zip; also embedded in the standalone page.');
