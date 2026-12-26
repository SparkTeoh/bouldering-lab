import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compile,base,keys,pose,info,sample,fluid,on,gravity,holdAt,holdName,active} from './core.js';
import {solve,vertical,share} from './forces.js';
import {createChallenge,mark,wallVariation} from './practice.js';
import {v} from '../src/physics.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const ms=compile(read('lessons.txt'));
test('Six grades of ten complete modules, distinct titles, questions and animations',()=>{
 assert.equal(ms.length,60);
 for(const k of ['title','name','quiz','why','task'])assert.equal(new Set(ms.map(m=>m[k])).size,60,k);
 assert.equal(new Set(ms.map(m=>JSON.stringify(m.tracks[0]))).size,60);
 ms.forEach((m,i)=>{
  assert.equal(m.id,i+1);assert.equal(m.grade,Math.floor(i/10));
  assert.ok(m.pr.length&&m.pr.every(p=>p>0&&p<6));assert.ok(m.steps.length>=4);
  assert.ok(m.right&&m.wrong.length===2);
  for(const st of m.steps)assert.ok(st.cue&&st.label&&pose(base).points[st.focus]);
  assert.ok(m.tracks.length>=2);
  for(const t of m.tracks.slice(1))assert.notDeepEqual(t,m.tracks[0]);
 })
});
test('All 121 timelines, two bones per limb, planted contacts and continuous motion',()=>{
 let n=0;
 for(const m of ms)for(const [k,track] of m.tracks.entries()){
  n++;let prev;
  for(let i=0;i<=(track.length-1)*60;i++){
   const p=sample(track,i/60,!k&&fluid(m.id)),b=pose(p);
   const where='module '+m.id+' track '+k+' frame '+i;
   assert.ok(b.cog.toArray().every(Number.isFinite),where);
   for(const h of keys){
    if(i%60===0&&on(p[h]))assert.ok(holdAt(m.holds,p[h])>=0,where+' missing hold '+h);
    if(!k&&on(p[h]))assert.ok(b.err[h]<.65,where+' contact '+h);
   }
   b.sides.forEach((s,j)=>{
    for(const [a,c,length] of [['arm','elbow',30*p.arm/100],['elbow','wrist',26.5*p.arm/100],['thigh','knee',44],['knee','ankle',44]]){
     assert.ok(Math.abs(s[a].distanceTo(s[c])-length)<1e-4,where+' '+a)
    }
    if(prev)for(const joint of ['elbow','knee'])assert.ok(s[joint].distanceTo(prev.sides[j][joint])<6,where+' jump '+joint);
   });
   prev=b
  }
 }
 assert.equal(n,121)
});
test('Eight holds stay two straight, equally spaced columns. Compare lift, reach and loading',()=>{
 const m=ms[4],t=m.tracks[0];
 assert.deepEqual(m.holds.map(pt=>pt.slice(0,2)),[20,84,148,212].flatMap(y=>[[-24,y],[24,y]]));
 assert.deepEqual(m.tracks[2][0].R.slice(0,2),[24,148]);
 assert.equal(t[3].y,t[2].y);assert.equal(t[3].A[1]-t[2].A[1],64);
 assert.ok(t[6].y>t[4].y&&t[2].x>0&&t[4].x<0);
 const support=p=>vertical(solve(p,pose(p)).F.A,p);
 assert.ok(support(t[2])<support(t[1]));
 assert.ok(info(pose(t[1]),t[1]).arm>150);
 assert.ok(info(pose(t[3]),t[3]).arm>info(pose(m.tracks[1][3]),m.tracks[1][3]).arm);
 const pts=wallVariation(m,1).holds;
 assert.deepEqual(pts.map((h,i)=>holdName(5,h,i)),['L1','R1','R2','L3','R3','L4','R4']);
 assert.equal(wallVariation(m,2).p.a,30)
});
test('Weight sharing satisfies static force and moment balance on parallel columns',()=>{
 for(const load of [35,60,80])for(const x of [-17,0,14]){
  const p={...base,x,load},b=pose(p),r=solve(p,b);
  assert.equal(r.model,'对齐双列');
  const sum=gravity(0),moment=v();
  for(const k of keys){sum.add(r.F[k]);moment.add(b.points[k].clone().sub(b.cog).cross(r.F[k]))}
  assert.ok(sum.length()<1e-9&&moment.length()<1e-8);
  assert.ok(Math.abs(100*(r.F.A.y+r.F.B.y)-load)<1e-9);
  assert.equal(keys.reduce((a,k)=>a+share(r.F[k],p),0).toFixed(0),'100')
 }
});
test('Overhang and back flag respect gravity and the support axis',()=>{
 for(const a of [-10,0,15,30,45,60,85]){
  const g=gravity(a);assert.ok(Math.abs(g.length()-1)<1e-9);
  if(a===30)assert.ok(Math.abs(g.z-.5)<1e-9)
 }
 for(const m of ms)for(const p of m.tracks.flat()){
  const b=pose(p),r=solve(p,b);
  assert.ok(Number.isFinite(r.fit));
  for(const k of Object.keys(r.F))assert.equal(b.contact[k],true);
 }
 const m=ms[25],t=m.tracks[0];
 const tor=p=>Math.abs(info(pose(p),p).tau);
 assert.ok(tor(t[1])>tor(t[3])&&tor(t[3])>tor(t[4])&&tor(t.at(-1))<1);
 assert.equal(tor({...t[1],a:0}),0);
 assert.ok(solve({...base,a:30},pose(base)).fit<.045);
 const [turn,straight]=ms[23].tracks;
 assert.ok(turn.at(-2).p>35&&straight.every(p=>p.p===0&&p.t===0));
 assert.equal(turn.at(-2).y,straight.at(-2).y);
 assert.ok(pose(straight.at(-1)).err.R>4)
});
test('A fresh challenge starts unsolved and admits a reference solution across 24 variants per module',()=>{
 for(const m of ms)for(let seed=1;seed<=24;seed++){
  const ch=createChallenge(m,seed),label=m.id+' seed '+seed;
  assert.ok(ch.goal&&ch.advice&&ch.holds.length>=3,label);
  assert.equal(!!mark(ch,ch.p,[ch.p]),false,label+' started solved');
  const path=ch.path||[ch.p,{...ch.p,x:ch.answer.x},...m.tracks[0],ch.answer];
  assert.ok(mark(ch,ch.answer,path),label+' unreachable');
  for(const k of keys)if(on(ch.answer[k]))assert.ok(holdAt(ch.holds,ch.answer[k])>=0,label+' missing '+k);
  const w=wallVariation(m,seed);
  assert.ok(w.holds.every(h=>h.every(Number.isFinite)));
  assert.deepEqual(active(pose(w.p)),active(pose(m.tracks[0][0])),label+' variation start');
 }
});
test('Motion checks reject shortcuts for the ladder, foot swap, and moving to a catch',()=>{
 const c=createChallenge(ms[4]);
 assert.ok(!mark(c,c.answer,[c.p,c.answer]));
 const d=createChallenge(ms[16]);
 assert.ok(!mark(d,d.answer,[d.p,{...d.p,B:d.p.A},d.answer]));
 const e=createChallenge(ms[48]);
 assert.ok(!mark(e,e.answer,[e.p,e.answer]))
});
test('Complete offline lesson bundle loads without remote script or image dependencies',()=>{
 const html=read('../V0-V5.html');
 assert.ok(!/<script[^>]+src=|<link[^>]+href="https?:/i.test(html));
 assert.ok(html.includes('ClimbLab')&&html.includes('Three.js')||html.includes('three.js'));
 assert.ok(!html.includes('/*JS*/')&&!html.includes('/*CSS*/'))
})

import {prepare,annotate,comparisonPose,leverForce} from './choices.js';
import {compareHTML,explainFrame} from './guided.js';
import {dynoLessons,jumpFrame,plan} from './dyno.js';
import {gradeShot,dynoTheory,jumpQuiz,jumpLab,trialResult,practiceDefaults} from './dynoPanel.js';

const courses=prepare(compile(read('lessons.txt')),read('decisions.txt'));
const jumps=dynoLessons(read('dyno.txt')),button=(action,name)=>name;
test('Every question has a timed visual contrast, an altered situation and a concrete observable cue',()=>{
 const questions=new Set(),paths=new Set();
 for(const m of courses){
  const {q,test,why,variants,primary}=m.decision;
  assert.ok(q.endsWith('？')&&test.length>10&&why.length>20);
  questions.add(q);
  assert.ok(variants[primary]&&!variants[primary].changed);
  assert.equal(variants.length,m.id===5?4:3);
  const change=variants.at(-1);
  paths.add(JSON.stringify(change.track));
  assert.ok(change.changed);
  assert.notDeepEqual(variants[0].track,change.track);
  assert.notDeepEqual(variants[primary].track,change.track);
  for(let i=1;i<variants.length;i++){
   const d=variants[i],tag='lesson '+m.id+' variant '+i;
   assert.ok(d.name&&d.look.length>14&&d.why.length>8,tag);
   assert.doesNotMatch(compareHTML(m,i,button),/undefined|NaN/,tag);
   for(let s=0;s<m.steps.length;s++)assert.ok(explainFrame(m,i,s).every(Boolean),tag);
   const measures=[0,i].map((idx,side)=>{
    const p=comparisonPose(m,idx,d.at),b=pose(p),shot=annotate({p,b},m,i,side);
    assert.ok(shot.measure.label&&!/NaN|undefined/.test(shot.measure.label),tag);
    return shot.measure.label
   });
   assert.notEqual(measures[0],measures[1],tag+' same key reading');
  }
 }
 assert.equal(questions.size,60);assert.equal(paths.size,60)
});
test('New wall variations have articulated movement and preserve reachable contacts except the intentional short reach in 58',()=>{
 for(const m of courses){
  const idx=m.decision.variants.length-1,d=m.decision.variants[idx];
  for(let frame=0;frame<=m.steps.length*50;frame++){
   const p=comparisonPose(m,idx,frame/50),b=pose(p),tag=m.id+' at '+frame;
   assert.ok(b.cog.toArray().every(Number.isFinite),tag);
   for(const k of keys){
    if(!on(p[k]))continue;
    if(frame%50===0)assert.ok(holdAt(d.holds,p[k])>=0,tag+' missing '+k);
    if(m.id===58&&k==='R'&&frame>=100)continue;
    assert.ok(b.err[k]<.65,tag+' unreachable '+k)
   }
   for(const side of b.sides)for(const [a,c,n] of [['arm','elbow',30],['elbow','wrist',26.5],['thigh','knee',44],['knee','ankle',44]])
    assert.ok(Math.abs(side[a].distanceTo(side[c])-n*(['arm','elbow'].includes(a)?p.arm/100:1))<.001,tag)
  }
 }
});
test('Hand-height choice on the eight holds changes one hand at a time before the leg drive',()=>{
 const m=courses[4],get=(k,t)=>comparisonPose(m,k,t);
 for(const k of [0,1,2,3]){
  assert.equal(get(k,0).R[1],148);
  for(let i=0;i<=100;i++){
   const p=get(k,i/100),b=pose(p);
   assert.ok(b.contact.A&&b.contact.B&&(b.contact.L||b.contact.R));
   assert.equal(p.y,100);assert.ok(Math.max(...Object.values(b.err))<.65)
  }
 }
 assert.deepEqual([0,2,3].map(k=>[get(k,1).L[1],get(k,1).R[1]]),[[212,212],[148,148],[148,212]]);
 assert.deepEqual(get(3,5).L,get(0,5).L);
 assert.equal(Math.round(leverForce(20,192)),61);assert.equal(Math.round(leverForce(20,128)),92);
 for(const d of [8,20,38])assert.ok(Math.abs(leverForce(d,192)/leverForce(d,128)-2/3)<1e-9);
});
test('The two planted points stay on the barn-door axis even while the body rotates',()=>{
 for(const m of [courses[21],courses[25]])for(const track of m.tracks){
  for(let i=0;i<=100;i++){
   const p=sample(track,i*m.steps.length/100),b=pose(p);
   if(!p.sw)continue;
   for(const k of ['A','L'])assert.ok(b.points[k].distanceTo(v(...p[k]))<.001,m.name+' '+k)
  }
 }
});
test('Each of ten Dyno chapters includes a contrast, physics, sandbox, quiz and a solvable frame challenge',()=>{
 assert.equal(jumps.length,10);
 for(const key of ['quiz','name','title'])assert.equal(new Set(jumps.map(m=>m[key])).size,10);
 for(const [i,m] of jumps.entries()){
  assert.equal(m.id,61+i);assert.equal(m.dyno,1+i);
  assert.equal(m.steps.length,5);assert.ok(m.steps.every(s=>s.label&&s.cue));
  assert.equal(m.wrong.length,2);assert.equal(new Set([m.right,...m.wrong]).size,3);
  assert.notDeepEqual(m.jumps[0].trail,m.jumps[1].trail);
  const texts=[compareHTML(m,1,button),dynoTheory(m,button),jumpLab(m,button,practiceDefaults()),jumpQuiz(m,button,button),trialResult(m.jumps[0],practiceDefaults())];
  assert.ok(texts.every(s=>s.length>30&&!/undefined|NaN/.test(s)),m.name);
  assert.ok(!gradeShot(m,0).ok);
  assert.ok(Array.from({length:501},(_,j)=>gradeShot(m,j/100)).some(r=>r.ok),m.name);
 }
});
test('Every airborne frame follows gravity with no false hand or foot support, including both paddle arcs',()=>{
 for(const m of jumps)for(const j of m.jumps){
  const name=m.name+' '+(j.alt?'B':'A');
  let prev;
  for(let i=0;i<=500;i++){
   const time=i/100,{b,p,flight:f}=jumpFrame(j,time);
   assert.ok(b.cog.toArray().every(Number.isFinite),name);
   if(f.inAir){
    assert.equal(active(b).length,0,name);
    const t=f.t,r=j.start.clone().addScaledVector(j.u,t);
    r.y-=981*t*t/2;
    if(j.paddle&&t>j.T/2)r.addScaledVector(j.relay,t-j.T/2);
    assert.ok(r.distanceTo(b.cog)<1e-6,name+' trajectory '+i)
   }
   if(f.missed)assert.deepEqual(active(b),[]);
   for(const k of active(b))assert.ok(holdAt(j.holds,b.points[k].toArray())>=0,name+' unanchored '+k+' '+i);
   if(prev)assert.ok(prev.distanceTo(b.cog)<3,name+' jump '+i);
   prev=b.cog
  }
  assert.equal(j.hit,!j.alt||![3,4,9,10].includes(j.n));
 }
});
test('Launch, single/double catches, early/late timing and intermediate impulse are different events',()=>{
 const at=(n,t,k=0)=>active(jumpFrame(jumps[n-1].jumps[k],t).b);
 assert.deepEqual(at(1,2.5,1),['L']);
 assert.deepEqual(at(1,2.5),[]);assert.deepEqual(at(5,3),['R']);assert.deepEqual(at(6,3),['L','R']);
 assert.deepEqual(at(6,3,1),['R']);
 assert.deepEqual(at(9,2.5),['L']);assert.deepEqual(at(9,2.5,1),[]);
 const [a,b]=jumps[6].jumps;
 assert.ok(a.out.y>0&&b.out.y<0);assert.ok(Math.abs(a.u.y-b.u.y)<1e-6);
 const [near,high]=jumps[3].jumps;
 assert.ok(Math.abs(near.u.length()-high.u.length())<1e-6&&high.gap>30);
 assert.ok(at(10,1).includes('B')&&!at(10,1,1).includes('B'));
});
test('Changing launch speed in the lab changes the measured miss without snapping to the target',()=>{
 for(const m of jumps)for(const dx of [-90,0,35])for(const dy of [-65,0,65]){
  const j=plan(m.dyno,false,{dx,dy});
  const {b,flight:f}=jumpFrame(j,3);
  const g=Math.hypot(dx,dy)*j.T/(j.paddle?2:1);
  assert.ok(Math.abs(j.gap-g)<1e-6);assert.ok(Math.abs(b.points.R.distanceTo(v(...j.targets[0]))-g)<1e-6,m.name);
  if(dx||dy)assert.ok(f.missed&&!f.count);
 }
});
test('Both third-row hands stay through the leg drive. The late re-grips are sequential and align with the fourth row',()=>{
 const m=courses[4];
 for(let n=0;n<=200;n++){
  const t=4+n/100,p=comparisonPose(m,2,t),b=pose(p);
  assert.ok(b.contact.L||b.contact.R);
  if(t<=5)assert.ok(p.L[1]===148&&p.R[1]===148&&p.y===comparisonPose(m,0,t).y);
  if(t>5)assert.ok(b.contact.A&&b.contact.B);
  if(n===62){
   const high=pose(comparisonPose(m,0,t));
   assert.ok(high.points.R.y>high.points.shoulder.y&&b.points.R.y<b.points.shoulder.y)
  }
 }
 assert.deepEqual(comparisonPose(m,2,6),comparisonPose(m,0,6))
});
