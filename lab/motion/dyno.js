import {base,pose,keys,active,on,sample,holdAt} from './core.js';
import {clamp,v} from '../src/physics.js';
const G=981;
const point=(x,y,z=6)=>[x,y,z,0];
const cog=p=>pose(p).cog;
const airborne=(origin,speed,t)=>origin.clone().addScaledVector(speed,t).add(v(0,-.5*G*t*t,0));
const kick=(a,b,t)=>b.clone().sub(a).divideScalar(t).add(v(0,G*t/2,0));
const velocity=(u,t)=>u.clone().add(v(0,-G*t,0));
function shift(p,d){
 const next={...p,x:p.x+d.x,y:p.y+d.y,z:p.z+d.z,q:p.q+d.z};
 for(const k of keys)next[k]=point(p[k][0]+d.x,p[k][1]+d.y,p[k][2]+d.z);
 return next
}
function blend(a,b,f,lift=0){
 const p={};
 for(const k of Object.keys(a)){
  if(!keys.includes(k))p[k]=a[k]+(b[k]-a[k])*f;
  else p[k]=a[k].map((n,j)=>n+(b[k][j]-n)*f+(j===2&&'LR'.includes(k)?lift*Math.sin(Math.PI*f):0))
 }
 return p
}
export function dynoLessons(text){
 return text.trim().split('\n').map(line=>{
  const [n,title,name,q,left,alt,at,look,why,test,quiz,right,w1,w2,first,second]=line.split('|'),dyno=+n;
  const steps=[
   ['预备与踏入','hip',first],['蹬伸到离墙','leg',second],
   [dyno===9?'拍点与转向':'腾空与伸手','cog',dyno===9?'中间绿圈闪现时，左手给出短暂冲量。观察两段黄线之间的转向。':'绿圈消失后，黄色点沿抛物线运动。蓝箭头是重心速度，红箭头是重力。手继续伸向上方的圈。'],
   ['接触与减速',dyno===5?'R':'hip',dyno===5?'右手先取得接触，身体继续向侧面走。观察另一只手何时补上。':dyno===7?'接触时重心仍在上行，随后才到顶。接触后外力改变，抛物线描述到此为止。':'手接到以后，腰带仍移动一段距离。手臂与躯干参与减速，观察摆幅。'],
   ['收摆与补脚','B','让脚重新获得接触，看髋如何回到能承接下一步的位置。'+test]
  ].map(([label,focus,cue])=>({label,focus,cue}));
  const m={id:60+dyno,dyno,grade:6,pr:[[2,5],[4,5],[4,5],[3,5],[1,2],[1,2],[5],[2,5],[1,5],[3,4,5]][dyno-1],title,name,steps,view:dyno===8?'侧':'正',quiz,right,wrong:[w1,w2],why,
   decision:{q,left,why,test,primary:1,variants:[{name:left},{name:alt,look,why,at:+at,focus:'cog'}]}};
  m.jumps=[plan(dyno),plan(dyno,true)];
  m.tracks=m.jumps.map(a=>a.track);m.holds=m.jumps[0].holds;return m
 })
}
// Wall coordinates in centimetres. The airborne phase is explicitly timed
// in seconds, independently of the lesson's slow-motion presentation clock.
export function plan(n,alt=false,input={}){
 const single=n===5&&!alt,late=n===6&&alt,one=single||late,paddle=n===9,held=n===1&&alt,coord=n===10;
 const dx=[0,6,7,12,39,24,8,0,22,44,29][n];
 const still={...base,x:coord?-18:0,y:98,z:30,q:25,L:point(-25,188),R:point(25,188),A:point(-27,24),B:coord?point(-5,47,32):point(27,24),o:21,h:-15};
 const dip={...still,x:coord?-7:0,y:n===2&&alt?96:84,z:n===2&&alt?26:35,q:22,B:coord?(alt?point(23,34,27):point(29,34)):still.B};
 const take={...dip,x:coord?7:0,y:113,z:25,q:22,f:8,g:-8};
 const aim=point(dx+22,254),pair=point(dx-22,254);
 const touch={...take,x:dx,y:159,z:30,q:23,R:aim,L:held?still.L:one?point(dx-32,late?229:201,24):pair,
  A:point(dx-39,82,49),B:point(dx+22,80,43),t:single?13:0,d:single?4:0};
 const brake={...touch,x:dx+7,y:151,z:39,q:26,L:pair,d:-3,t:0,A:point(dx-17,76,67),B:point(dx+31,85,62)};
 if(n===8&&alt)Object.assign(brake,{x:dx+17,y:159,z:62,q:37,B:point(dx+44,102,102),A:point(dx+4,85,105)});
 const rest={...brake,x:dx+3,y:148,z:28,q:22,d:-2,B:point(dx+29,79),A:point(dx-26,77),o:-12};
 if(n===8&&alt)Object.assign(rest,{z:48,y:154,A:point(dx-34,80,78),B:point(dx+34,80,68)});
 const middle={...take,x:11,y:142,z:29,q:24,L:point(-12,227),R:point(44,218,19),A:point(-23,60,38),B:point(34,60,37)};
 const track=[still,dip,take,touch,brake,rest];
 const holds=[];
 for(const p of [...track,...(paddle?[middle]:[])])for(const k of keys)if(on(p[k])&&holdAt(holds,p[k])<0)holds.push(p[k]);
 if(held&&holdAt(holds,pair)<0)holds.push(pair);
 if(coord&&alt)holds.push(point(29,34));
 if(n===8&&alt)holds.push(point(dx+29,79),point(dx-26,77));
 const start=cog(take),finish=cog(touch),mid=cog(middle);
 const t1=.175,t2=.175;
 let T=paddle?t1+t2:n===7?.246:n===8?.363:.295;
 if(n===7&&alt)T=2*(finish.y-start.y)/(G*T);
 const u=kick(start,paddle?mid:finish,paddle?t1:T);
 const relay=paddle?kick(mid,finish,t2).sub(velocity(u,t1)):v();
 if(alt){
  if(n===3)u.y-=52;
  if(n===4){u.y=Math.hypot(u.y,u.x);u.x=0}
  if(n===9)relay.set(0,0,0);
  if(n===10){u.y-=32;u.x-=38}
 }
 const reference=u.clone();
 const adjusted=paddle?relay:u;
 adjusted.x+=input.dx||0;adjusted.y+=input.dy||0;
 const out=velocity(u,T).add(relay);
 const flight=t=>airborne(start,u,t).addScaledVector(relay,paddle?Math.max(0,t-t1):0);
 const offset=flight(T).sub(finish),gap=offset.length(),hit=gap<.005;
 const targets=held||one?[aim]:[aim,pair];
 const j={track,n,held,single,late,paddle,middle,holds,start,finish,u,T,out,flight,relay,reference,offset,gap,hit,targets,alt,dx,press:n===2&&alt?.14:.24,braking:n===8&&alt?.09:.22};
 j.trail=Array.from({length:101},(_,i)=>jumpFrame(j,i*.05).b.cog);
 return j
}
export function jumpFrame(j,time){
 const {track,T,u,paddle,middle,relay,held,n,alt,targets,hit,gap}=j;
 const [still,dip,take,touch,brake,rest]=track;
 const t=clamp(time-2)*T,mid=paddle&&Math.abs(time-2.5)<1e-6&&!alt;
 const inAir=!held&&time>2&&time<3&&!mid,missed=!hit&&time>=3;
 let p,vel=null;
 if(time<=1)p=sample(track,time);
 else if(time<=2)p=blend(dip,take,(time-1)**2);
 else if(held&&time<=3){
  const f=time-2;p=blend(take,touch,f,7);p.L=still.L;p.y+=6*Math.sin(f*Math.PI)
 }else if(time<3||missed){
  const f=clamp(time-2);
  let shape;
  if(paddle){
   shape=f<=.5?blend(take,middle,2*f,5):blend(middle,touch,2*f-1,6);
   if(alt)shape.L=[shape.L[0],shape.L[1],shape.L[2]+19*Math.sin(f*Math.PI),0]
  }else shape=blend(take,touch,f,9);
  // Re-centre the entire articulated body after changing its relative pose.
  // Swinging the arms can never add a second push to the airborne COM.
  p=shift(shape,j.flight(t).sub(cog(shape)));
  vel=velocity(u,t);
  if(paddle&&f>=.5)vel.add(relay)
 }else if(time<=4){
  const f=time-3;
  p=sample([touch,brake],f);
  if(j.out.y>0)p.y+=Math.min(7,j.out.y*j.out.y/(2*G))*Math.sin(Math.PI*Math.min(1,f/.6));
  if(j.late)p.L=sample([touch,brake],Math.min(1,f*1.95)).L
 }else if(n===8&&alt)p=blend(brake,rest,time-4);else p=sample([brake,rest],time-4);
 const b=pose(p);
 if(time>2&&(time<3||missed)){
  for(const k of keys)b.contact[k]=(mid||held)&&k==='L';
  b.sides.forEach(s=>s.free=true)
 }
 for(const k of keys)if(b.contact[k]&&holdAt(j.holds,b.points[k].toArray())<0)b.contact[k]=false;
 const count=active(b).length;
 const f={t,T,targets,velocity:vel,inAir,mid,missed,gap,count};
 let label='';
 if(missed)label='未接上 · 试算结束';
 else if(time<=2)label=n===2?'蹬伸行程 '+(take.y-dip.y)+' cm':count+' 处接触';
 else if(held&&time<3)label='左手仍在';
 else if(mid)label='左手拍点';
 else if(inAir)label=n===4?'右移 '+Math.round(b.cog.x-j.start.x)+' cm':n===3||n===7?'竖速 '+(vel.y/100).toFixed(2)+' m/s':'腾空 '+Math.round(1000*t)+' ms';
 else if(time<=4&&n===7)label='接前竖速 '+(j.out.y/100).toFixed(2)+' m/s';
 else if(n===8)label='髋离墙 '+Math.round(p.z)+' cm';
 else label=count+' 处接触';
 return {p,b,measure:{label},track,time,holds:j.holds,trail:j.trail,flight:f}
}
