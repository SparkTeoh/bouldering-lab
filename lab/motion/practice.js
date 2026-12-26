import {skillTask} from './criteria.js';
import {keys,base,pose,info,active,names,on,same,holdAt} from './core.js';
import {solve} from './forces.js';
import {rng} from '../src/shape.js';
export const copy=p=>structuredClone(p);
export function wallVariation(m,n=0){
 let holds=copy(m.holds),p=copy(m.tracks[0][0]);
 const random=rng((m.id*73+401*n+12345)*997);
 if(!n)return {holds,p};
 if(m.id===5&&n%4===1)holds.splice(2,1);
 else if(m.id===5&&n%4===2)p.a=30;
 else{
  // Change the problem while retaining a kinematically reachable reference
  // for every planted landmark. Scale a displacement down at a reach limit.
  const dx=Math.round(20*(random()-.5));
  p.x+=dx;
  for(const k of keys)p[k][0]+=dx;
  const offsets=m.holds.map(([x,y,z,t],i)=>{
    const shift=[Math.round((random()-.5)*28),Math.round((random()-.5)*24)];
    if(i%3===1&&t===0&&random()>.35)t=y>120?(x<0?3:4):1;
    return [shift[0],shift[1],t]
  });
  holds=m.holds.map(([x,y,z,t],i)=>[x+dx,y,z,t]);
  m.holds.forEach(([x,y,z],i)=>{
   const [xx,yy,type]=offsets[i];
   const refs=m.tracks[0].flatMap(frame=>keys.filter(k=>on(frame[k])&&same(frame[k],m.holds[i])).map(k=>[frame,k]));
   for(const scale of [1,.65,.3,0]){
    const pt=[x+dx+Math.round(xx*scale),y+Math.round(yy*scale),z,type];
    if(scale&&holds.some((h,j)=>i!==j&&Math.hypot(h[0]-pt[0],h[1]-pt[1])<16))continue;
    if(refs.every(([frame,k])=>pose({...frame,x:frame.x+dx,[k]:pt}).contact[k])){
     holds[i]=pt;
     for(const k of keys)if(on(m.tracks[0][0][k])&&same(m.holds[i],m.tracks[0][0][k]))p[k]=[...pt];
     break
    }
   }
  });
  p.a=Math.max(-15,Math.min(85,p.a+Math.round(random()*24)-10));
 }
 return {p,holds}
}
export function createChallenge(m,n=1){
 const {id}=m,track=m.tracks[0],rnd=rng(id*32257+n*3794187);
 let p=copy(track[0]),holds=copy(m.holds),goal='',test,advice='',answer=copy(track.at(-1)),flag=false;
 const move=(k,idx)=>{const q=holds[idx];return xyz=>xyz.contact[k]&&same(xyz.points[k].toArray(),q)};
 const choose=(a,b)=>rnd()>.5?a:b;
 const defined=(s,f,tip)=>{goal=s;test=f;advice=tip};
 if(id===34)p=copy(track[3]);
 const custom=skillTask(m,p,holds,choose);
 if(custom)return {p,holds,flag,...custom};
 if([2,30,31,57].includes(id)){
  const a=id===57?80:choose(30,60),percent=Math.round(100*Math.sin(a*Math.PI/180));
  answer={...p,a};p.a=0;
  defined('只改变墙角，让离墙的重力分量约为体重力的 '+percent+'%。保留原来的抓踩。',(s,b,d)=>Math.abs(d.out-percent/100)<.012&&active(b).length===active(pose(answer)).length,'从直墙算起，试试 '+a+'°。观察绿色箭头。')
 }else if(id===5){
  const k=choose('A','B');
  holds.splice(k==='A'?3:2,1);
  const coords=k==='A'?[-24,84,6,0]:[24,84,6,0];
  defined('第二层只剩一个点。先移髋给一只脚减重，再把任意一脚踩到剩下的第二层。双手留在墙上。',(s,b,d,t)=>keys.slice(2).some(h=>b.contact[h]&&same(s[h],coords)&&t.some(u=>Math.abs(u.x)>7&&on(u[h])&&u[h][1]===20&&Math.sign(u.x)!==Math.sign(u[h][0])))&&b.contact.L&&b.contact.R,'先把腰带向准备保留的脚移动约 10 cm，松开滑杆，再选另一只脚和第二层岩点。');
  answer={...p,[k]:coords,x:k==='A'?11:-11}
 }else if([22,25,26,27].includes(id)){
  p=copy(track[0]);p.a=choose(23,33);p.R=[36,183,23,0];answer={...answer,sw:0,a:p.a};
  if(id===22){answer={...p,x:-18}}
  flag=true;
  defined('只靠画面中留下的一手一脚，调整髋与空腿，使绕轴重力矩的绝对值小于 10 N·m（示例体重 60 kg）。',(s,b,d)=>d.touched.length===2&&d.touched.every(k=>pose(p).contact[k])&&Math.abs(d.tau*5.886)<10&&s.a===p.a,'保留原墙角。把腰带移向轴，用空腿微调。这个阈值只用于本题。')
 }else if([3,6,12].includes(id)){
  p=copy(base);const right=rnd()>.5;
  answer={...p,x:right?18:-18,load:80};
  defined('四点保留，让双脚合计承担约 80% 的竖直支撑，并让'+(right?'右':'左')+'脚比另一脚承担更多。',(s,b,d,t,result)=>result.model==='对齐双列'&&Math.abs(s.load-80)<2&&(right?1:-1)*b.cog.x>4,'用双脚分担滑杆，再把腰带移向想加重的一侧。');
  holds=keys.map(k=>p[k])
 }else if([23,24,36].includes(id)){
  p.a=choose(15,25);answer={...track[id===23?3:2],p:46,a:p.a,f:60,j:.82};
  defined('保留右脚原点，让右髋靠近墙。骨盆转过 35°，右鞋跟也跟着绕向右侧。',(s,b)=>s.p>=35&&s.f>40&&b.contact.B&&same(s.B,p.B),'分别调右鞋朝向和转胯。只移动整个人或只转肩不够。')
 }else if([1,18,21,32].includes(id)){
  p.z=47+Math.floor(rnd()*4);answer={...p,z:26};
  defined('手脚保留原点，缩短重力力臂。把腰带收回到离墙 30 cm 以内。',(s,b)=>s.z<=30&&keys.every(k=>b.contact[k]&&same(s[k],p[k])),'侧面观察，调节髋离墙距离。')
 }else if([8,15,16,39,41,42,43].includes(id)){
  if(id===8){
   p.y=111+Math.round(4*rnd());answer={...track[3]};
   defined('双手不松开，降低身体，把右肘打开到 140° 以上。',(s,b,d)=>d.arm>140&&b.contact.R&&b.contact.L,'降低髋的高度，留意肘关节角度。')
  }else{
   if(id===41){p.heelB=0;p.f=-20;p.tipB=0}
   const end={15:3,16:3,39:2,41:2,42:2,43:3,44:2}[id];answer=copy(track[end]);
   const hold=holdAt(holds,answer.B),shoe=id===15?'换到脚跟向右的外刃方向':id===16?'让鞋跟落到低位':id===39||id===41?'换成脚跟接触并把脚尖朝外':id===43?'用脚跟接触，再抬起鞋尖形成对压':'翘起脚尖，用鞋背抵住下缘';
   defined('让右脚接触 '+(hold+1)+' 号点，'+shoe+'。',(s,b)=>move('B',hold)(b)&&(id===15?s.f>37:id===16?s.tipB>4:id===43?s.heelB>.8&&s.tipB>36:id===39||id===41?s.heelB>.8&&s.f<-55:s.tipB>20),'选择右脚再点目标。展开鞋与手的设置，调整接触位置、朝向或鞋尖俯仰。')
  }
 }else{
  // Transform the contact layout, retain a reachable reference pose. A learner
  // may solve the spatial task with any other reachable configuration.
  const end=track.at(-1);
  answer=copy(end);
  const diff=keys.filter(k=>on(answer[k])&&!same(answer[k],p[k]));
  if(!diff.length){
   const k='B';
   const original=p[k];
   answer[k]=[original[0]+(k==='A'?-10:7),original[1]+(k==='R'?5:14),6,0];
   holds.push(answer[k]);
  }
  let aim=keys.filter(k=>on(answer[k])&&!same(answer[k],p[k]));
  if(![10,20,50,54,55,56,59,60].includes(id))aim=aim.slice(0,1);
  const idx=aim.map(k=>holdAt(holds,answer[k]));
  const dx=Math.round(22*rnd())-11;
  const shift=u=>{u.x+=dx;for(const k of keys)u[k]=[u[k][0]+dx,...u[k].slice(1)]};
  shift(p);shift(answer);
  holds=holds.map(h=>[h[0]+dx,...h.slice(1)]);
  for(let i=0;i<aim.length;i++){
   const k=aim[i],spot=holds[idx[i]],orig=[...spot];
   for(let n=0;n<12;n++){
    const next=[orig[0]+Math.round((rnd()-.5)*19),orig[1]+Math.round((rnd()-.5)*14),6,orig[3]];
    if(!holds.some((h,j)=>j!==idx[i]&&Math.hypot(h[0]-next[0],h[1]-next[1])<10)&&pose({...answer,[k]:next}).contact[k]){holds[idx[i]]=answer[k]=next;break}
   }
  }
  const min=Math.min(3,active(pose(answer)).length);
  defined('在变化后的线路上，让'+aim.map((k,i)=>names[k]+'到 '+(idx[i]+1)+' 号').join('、')+'。完成时保留至少 '+min+' 处接触。顺序自选。',(s,b,d,t)=>aim.every((k,i)=>move(k,idx[i])(b))&&d.touched.length>=min&&(![50,60].includes(id)||t.length>=aim.length+1),'点选手脚和编号点。够不到时先调髋位或站高。'+(aim.length>1?'可以逐个换点，留意换点后原来的接触还在不在。':''))
 }
 return {p,holds,goal,test,advice,answer,flag}
}
export function mark(ch,p,track){
 const b=pose(p),d=info(b,p),r=solve(p,b);
 return ch.test(p,b,d,track,r)
}
