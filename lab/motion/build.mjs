import {prepare} from './choices.js';
import {dynoLessons} from './dyno.js';
import fs from 'node:fs/promises';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {compile} from './core.js';
const file=s=>new URL(s,import.meta.url),read=s=>fs.readFile(file(s),'utf8');
const [css,mark,html,license,txt]=await Promise.all(['style.css','../mark.svg','index.html','../THREE-LICENSE.txt','lessons.txt'].map(read));
const courses=prepare(compile(txt),await read('decisions.txt'));
const jumps=dynoLessons(await read('dyno.txt'));
if(jumps.length!==10)throw Error('Expected 10 Dyno chapters');
if(courses.length!==60)throw Error('Expected 60 lessons');
const {outputFiles:[js]}=await build({entryPoints:[fileURLToPath(file('app.js'))],loader:{'.txt':'text'},bundle:true,minify:true,write:false,target:['safari16','chrome105'],format:'iife'});
const page=html.replaceAll('MARK_URL','data:image/svg+xml;base64,'+Buffer.from(mark).toString('base64')).replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js.text.replaceAll('</script','<\\/script'));
const output=page+'\n<!--\n'+license+'\n-->';
await fs.mkdir(file('../../dist/'),{recursive:true});
for(const name of ['../V0-V5.html','../../index.html','../../dist/index.html'])await fs.writeFile(file(name),output);
console.log('V0–V5.html',courses.length,'modules',courses.reduce((s,m)=>s+m.steps.length,0),'steps',jumps.length,'Dyno chapters',Buffer.byteLength(page),'bytes')
