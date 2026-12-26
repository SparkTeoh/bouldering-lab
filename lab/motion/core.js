import {Euler} from 'three';
import {v,rad,clamp,bodyCenter,joint} from '../src/physics.js';
export const keys=['L','R','A','B'],names={L:'左手',R:'右手',A:'左脚',B:'右脚',hip:'骨盆',cog:'重心',knee:'左膝',leg:'右膝',elbow:'右肘',shoulder:'右肩'};
export const types=['大点','窄边','斜面','左侧拉','右侧拉','倒抓','脚跟台','下缘','对夹点','左推','右推','凸块'];
export const base={x:0,y:99,z:29,q:23,d:0,p:0,t:0,h:-18,o:9,a:0,load:65,g:-18,f:18,j:0,k:0,u:-8,v:8,tipA:0,tipB:0,rollA:0,rollB:0,heelA:0,heelB:0,sw:0,scale:100,arm:100,mu:.65,L:[-30,181,6,0],R:[30,181,6,0],A:[-30,35,6,0],B:[30,35,6,0]};
export const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.8;
export const on=p=>p[2]<8.5;
export const holdAt=(holds,pt)=>holds.findIndex(h=>same(h,pt));
export function holdName(id,h,i){
 if(id===5&&Math.abs(h[0])===24&&Number.isInteger((h[1]-20)/64))return (h[0]<0?'L':'R')+(1+(h[1]-20)/64);
 return String(i+1)
}
export const str=n=>String(n).padStart(2,'0');
export function parse(line=''){
 const o={};
 for(const token of line.trim().split(/ +/).filter(Boolean)){
  const [,key,num]=token.match(/^([a-zA-Z]+)([-.0-9,]+)$/)||[];
  if(!(key in base))throw Error(token);
  if(keys.includes(key)){const [x,y,z=6,kind=0]=num.split(',').map(Number);o[key]=[x,y,z,kind]}
  else o[key]=+num
 }
 return o
}
export function compile(raw){
 return raw.trim().split(/^@/m).filter(Boolean).map(block=>{
  const lines=block.trim().split('\n'),[sid,name,title,pr,init,other,view,side]=lines.shift().split('|'),id=+sid;
  const [why,task,quiz,right,...wrong]=lines.pop().slice(1).split('|');
  const steps=lines.map(l=>{const [label,focus,cue,...motion]=l.split('|');return {label,focus,cue,motion}});
  const versions=['示范',other,...(side?[side]:[])];
  const tracks=versions.map((_,k)=>{
   const list=[{...base,...parse(init)}];
   for(const [i,st] of steps.entries()){
    const [main]=st.motion,alt=st.motion[k];
    const act=alt==='-'?{}:{...parse(main),...parse(alt)};
    if(k&&i===0&&alt&&alt!=='-'&&![10,47,56,59].includes(id))Object.assign(list[0],parse(alt));
    list.push({...list.at(-1),...act});
   }
   return list
  });
  const holds=[];
  if(id===5)for(let i=0;i<4;i++)for(const x of [-24,24])holds.push([x,20+64*i,6,0]);
  for(const p of tracks.flat())for(const k of keys)if(on(p[k])&&holdAt(holds,p[k])<0)holds.push(p[k]);
  const grade=Math.floor((id-1)/10);
  return {id,name,title,pr:[...pr].map(Number),grade,versions,view,steps,tracks,holds,why,task,quiz,right,wrong}
 })
}
function ease(t){return (t=clamp(t))*t*(3-2*t)}
export function sample(track,time,fluid=false){
 const i=clamp(Math.floor(time),0,track.length-2),a=track[i],b=track[i+1]||a;
 const f=time-i,t=fluid?clamp(f):ease((f-.035)/.82);
 const p={};
 for(const k in a){
  if(keys.includes(k)){
   const from=a[k],to=b[k],hand="LR".includes(k),arc=Math.min(hand?6:14,Math.hypot(to[0]-from[0],to[1]-from[1])*.38);
   p[k]=from.map((n,j)=>j===3?(t<.5?n:to[j]):n+(to[j]-n)*t+(j===2?arc:hand&&j===0?(k==="L"?-1:1)*arc*1.65:0)*(t===1?0:Math.sin(t*Math.PI)));
  }else{
   p[k]=a[k]+(b[k]-a[k])*t;
   if(fluid&&['x','y','z','d','q'].includes(k)){
    const m=(b[k]-(track[i-1]||a)[k])*.5,n=((track[i+2]||b)[k]-a[k])*.5;
    p[k]=a[k]+(b[k]-a[k])*ease(t)+m*t*(1-t)**2-n*t*t*(1-t);
   }
  }
 }
 return p
}
const unit=(x,y,z)=>v(x,y,z).normalize();
function limit(origin,tip,l,min){
 const r=tip.clone().sub(origin),d=r.length();
 if(d<.001)r.set(0,0,1);
 return origin.clone().add(r.setLength(clamp(d,min,l)))
}
function bend(root,end,a,b,pole,minZ){
 const m=joint(root,end,a,b,pole);
 if(m.z>=minZ)return m;
 // Keep the bend circle at bone length when a candidate joint intersects the wall.
 const u=end.clone().sub(root),d=u.length();u.normalize();
 const center=root.clone().addScaledVector(u,(a*a-b*b+d*d)/(2*d)),r=m.distanceTo(center);
 const perp=v(0,0,1).addScaledVector(u,-u.z).normalize();
 const h=clamp((minZ-center.z)/Math.max(1e-6,perp.z),-r,r);
 const tangent=u.clone().cross(perp);
 const k=tangent.dot(m.clone().sub(center))<0?-1:1;
 return center.addScaledVector(perp,h).addScaledVector(tangent,k*Math.sqrt(Math.max(0,r*r-h*h)))
}
export function pose(p){
 const size=p.scale/100,l=p.arm/100*size, yaw=rad*p.p;
 const hip=v(p.x,p.y,p.z);
 const sc=hip.clone().add(v(p.d,Math.sqrt(Math.max(1,(51*size)**2-p.d**2-(p.q-p.z)**2)),p.q-p.z));
 const up=sc.clone().sub(hip).normalize();
 const tx=p.t*rad;
 const across=unit(Math.cos(tx),0,-Math.sin(tx));
 across.addScaledVector(up,-across.dot(up)).normalize();
 const pelvis=unit(Math.cos(yaw),0,-Math.sin(yaw));
 const head=sc.clone().addScaledVector(up,17*size).add(v(0,0,-1));
 const b={hip,sc,up,across,yaw,roll:0,head,look:p.h*rad,nod:p.o*rad,sides:[],err:{},contact:{},points:{},size};
 for(const sign of [-1,1]){
  const left=sign<0,H=left?'L':'R',F=left?'A':'B';
  const arm=sc.clone().addScaledVector(across,18*size*sign);
  const thigh=hip.clone().addScaledVector(pelvis,8.5*sign*size);
  const grip=(left?p.v:p.u)*rad;
  const palm=v(0,8, -6.5).applyAxisAngle(v(0,0,1),grip);
  const h=v(...p[H]);
  const wrist=limit(arm,h.clone().sub(palm),56.49*l,7*l);
  const hand=wrist.clone().add(palm);
  const delta=wrist.clone().sub(arm).normalize();
  const poleArm=v(sign*1.7,-1.18,.68);
  {
   const influence=clamp(1+delta.z*1.4)*(1-clamp(delta.z*1.7));
   poleArm.z=.4+influence*2.25;
   poleArm.x+=sign*clamp(-sign*delta.x*3)*.72;
   poleArm.y+=clamp(-sign*delta.x*3)*.85;
  }
  const elbow=bend(arm,wrist,30*l,26.5*l,poleArm,6);
  const heel=p['heel'+F];
  const shoe=new Euler(p['tip'+F]*rad,(left?p.g:p.f)*rad,p['roll'+F]*rad,'YXZ');
  const at=v(0,-7.8,-13+19*heel).applyEuler(shoe);
  const target=v(...p[F]);
  const ankle=limit(thigh,target.clone().sub(at),87.99*size,16*size);
  const toe=ankle.clone().add(at);
  const turn=left?p.k:p.j;
  const pole=v(sign*1.6*Math.cos(turn*2.55),-.15-Math.max(0,turn)*.65,-.25+1.7*Math.sin(turn*2.55));
  const high=clamp((ankle.y-thigh.y+46)/38);
  pole.y+=high*(1.45+heel*.45);
  pole.z+=high*.68;
  const knee=bend(thigh,ankle,44*size,44*size,pole,8);
  const free=!on(p[F]);
  Object.assign(b.points,{[F]:toe,[H]:hand});
  b.err[H]=h.distanceTo(hand);b.err[F]=target.distanceTo(toe);
  for(const key of [H,F])b.contact[key]=on(p[key])&&b.err[key]<.65;
  b.sides.push({k:sign,arm,elbow,wrist,hand,thigh,knee,ankle,toe,free,shoe,grip})
 }
 if(p.sw){
  // Barn-door illustration about the two aligned remaining contacts.
  const o=b.points.A.clone(),axis=b.points.L.clone().sub(o).normalize();
  const rotate=x=>x.applyAxisAngle(axis,p.sw*rad);
  rotate(across);rotate(up);
  for(const pt of [hip,sc,head,...b.sides.flatMap(s=>[s.arm,s.elbow,s.wrist,s.hand,s.thigh,s.knee,s.ankle,s.toe])])rotate(pt.sub(o)).add(o);
  b.yaw+=p.sw*rad;b.look+=p.sw*rad;
  b.sides.forEach(s=>s.shoe.y+=p.sw*rad)
 }
 b.cog=bodyCenter(b);
 Object.assign(b.points,{hip,cog:b.cog,knee:b.sides[0].knee,leg:b.sides[1].knee,elbow:b.sides[1].elbow,shoulder:b.sides[1].arm});
 return b
}
export const gravity=a=>v(0,-Math.cos(a*rad),Math.sin(a*rad));
export const active=b=>keys.filter(k=>b.contact[k]);
export function torque(b,a,one,two){
 const origin=b.points[one],axis=b.points[two].clone().sub(origin).normalize();
 return b.cog.clone().sub(origin).cross(gravity(a)).dot(axis)
}
export const fluid=id=>[40,47,48,49,50,56,60].includes(id);
export function jointAngle(a,b,c){return Math.round(a.clone().sub(b).angleTo(c.clone().sub(b))/rad)}
export function info(b,p){
 const {arm,elbow,wrist,thigh,knee,ankle}=b.sides[1],lf=b.sides[0];
 const touched=active(b),g=gravity(p.a);
 const pair=touched.length===2?touched:[touched.find(k=>'AB'.includes(k)),touched.find(k=>'LR'.includes(k))];
 const axis=pair.every(Boolean)?pair:null;
 return {axis,tau:axis?torque(b,p.a,...axis):0,arm:jointAngle(arm,elbow,wrist),leg:jointAngle(thigh,knee,ankle),knee:jointAngle(lf.thigh,lf.knee,lf.ankle),out:g.z,along:-g.y,touched}
}
