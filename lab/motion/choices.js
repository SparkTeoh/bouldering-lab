import {parse,keys,on,holdAt,pose,info,jointAngle,torque,sample,fluid} from './core.js';
import {v,rad} from '../src/physics.js';

function moment(code){
 const [at,metric]=code.split(' ');
 if(!focus[metric])throw Error('Unknown metric '+metric);
 return {at:+at,metric,focus:focus[metric]}
}
const focus={footH:'B',handH:'R',lever:'cog',away:'cog',along:'cog',cog:'cog',load:'B',arms:'elbow',arm:'elbow',x:'hip',knee:'knee',leg:'leg',shoe:'B',reach:'shoulder',width:'B',count:'hip',torque:'cog',roll:'B',pitch:'B',space:'B',z:'hip',offset:'hip',swing:'hip',yaw:'hip',twist:'shoulder',footZ:'B',height:'hip',foot:'B',feet:'B',shoulder:'shoulder',footX:'cog',hand:'R',rise:'cog',miss:'R'};
function alternate(t,script){
 const track=t.map(p=>({...p}));
 for(const token of script.split(';')){
  const [span,params]=token.split(':'),[from,to=from]=span.split('-').map(Number);
  if(!track[to]||to<from)throw Error(token);
  const patch=parse(params);
  for(let i=from;i<=to;i++)Object.assign(track[i],patch)
 }
 return track
}
export function prepare(lessons,text){
 const lines=text.trim().split('\n');
 if(lessons.length!==lines.length)throw Error('Missing comparison');
 return lessons.map((m,index)=>{
  const [id,q,left,code,look,why,alt,script,other,change,test]=lines[index].split('|');
  if(+id!==m.id||!test)throw Error('Lesson '+m.id);
  const extra=alternate(m.tracks[0],script),variants=m.tracks.map((t,i)=>({name:m.versions[i],track:t,...moment(code),look,why}));
  variants[0].name=left;
  if(m.id===5){
   Object.assign(variants[1],{name:'先拉身体',...moment('3 height'),look:'两边都已抓到顶。左边腰向右移才抬左脚，右边先屈臂把身体拉高。',why:'手放在哪里和谁抬起身体要分开选。若需要先拉一小段才能放脚，脚一吃重就让腿接手。'});
   variants[2].name='手留 3 先蹬';
   variants[2].why='两种都能蹬。两层都好抓、够 4 时脚仍稳，这里先抓 4，起步可伸展手臂，也省去站高后两次换手。若上面太远、难抓或一够就掉脚，用 3 先蹬一段，等肩靠近再换。';
   variants[2].cues=['两边脚都踩 L1、R1。左边先右手、再左手去第 4 层。看脚和腰带，双手变高时身体并没有一起升。','先把重量交给右脚。手握第 3 层也要做这次转移，不然左脚仍然很重。','两边左脚都上 L2。腰带几乎没抬高，抬脚和蹬腿是前后两件事。','左脚踩到 L2 后，把腰带向左移。右边双手仍在 3。看两边都还没明显站高。','暂停看右肩。两边左腿都能把人送高。左边右手还在肩上方，右边肩已越过 R3，手臂要改变用力方向。','右边等脚踩实，再先右后左换到 4。这是为了看清差别。实际可在站起途中换手，不必刻意等到底。']
  }
  variants.push({name:alt,track:extra,...moment(other),look:change,why:test,changed:true});
  for(const d of variants){
   if(d.at>m.steps.length||d.at<1)throw Error(m.id+' no frame');
   d.holds=m.id===5?m.holds:[];
   if(m.id!==5)for(const p of d.track)for(const k of keys){
    if(!on(p[k])||holdAt(d.holds,p[k])>=0)continue;
    const pt=m.id===52&&k==='B'?[35,42,6,1]:p[k];
    if(holdAt(d.holds,pt)<0)d.holds.push(pt)
   }
   // Targets that exist on this wall even before an attempted reach.
   if(!d.changed&&m.id!==52)d.holds=m.holds;
   d.target=d.track.at(-1).R
  }
  m.decision={q,left,test,why,variants,primary:m.id===5?2:1};
  return m
 })
}
const round=Math.round,cm=(title,n)=>title+' '+round(n)+' cm',deg=(title,n)=>title+' '+round(n)+'°';
export function readout({p,b},metric,variant){
 const d=info(b,p),s=b.sides[0],x=b.cog.x,a=p.a*rad,pt=b.points;
 const extra={};
 let label='';
 switch(metric){
 case 'footH':label=cm('右脚沿墙',pt.B.y);break;
 case 'handH':label=cm('右手沿墙',pt.R.y);break;
 case 'arm':label=deg('右肘',d.arm);break;
 case 'arms':label='肘 '+jointAngle(s.arm,s.elbow,s.wrist)+'° / '+d.arm+'°';break;
 case 'leg':label=deg('右膝',d.leg);break;
 case 'knee':label=deg('左膝',d.knee);break;
 case 'lever':label=cm('力臂',Math.abs((b.cog.z-pt.A.z)*Math.cos(a)+(b.cog.y-pt.A.y)*Math.sin(a)));break;
 case 'away':label=(d.out<0?'压墙 ':'离墙 ')+round(Math.abs(d.out)*100)+'%';break;
 case 'along':label='沿墙 '+round(d.along*100)+'%';break;
 case 'load':label='双脚设定 '+round(p.load)+'%';break;
 case 'x':label=cm('腰横坐标',p.x);break;
 case 'cog':label=cm('重心横移',x-variant.origin.x);break;
 case 'shoe':label=deg('右鞋朝向',p.f);break;
 case 'roll':label=deg('右鞋侧倾',p.rollB);break;
 case 'pitch':label=deg('鞋尖俯仰',p.tipB);break;
 case 'reach':extra.to=v(...variant.target);extra.from=pt.shoulder;label=cm('肩到点',pt.shoulder.distanceTo(extra.to));break;
 case 'miss':label='差 '+b.err.R.toFixed(1)+' cm';extra.to=v(...p.R);extra.from=pt.R;break;
 case 'width':label=cm('脚横距',Math.abs(pt.A.x-pt.B.x));extra.from=pt.A;extra.to=pt.B;break;
 case 'space':label=cm('两鞋间距',pt.A.distanceTo(pt.B));extra.from=pt.A;extra.to=pt.B;break;
 case 'count':label=d.touched.length+' 个接触';break;
 case 'torque':{
  const k=variant.track.at(-1).A[2]<8.5?'A':'B',body=p.sw?pose({...p,sw:0}):b;
  label=(p.sw?'转开前 ':d.touched.length===2?'两点 ':'预估 ')+Math.abs(torque(body,p.a,'L',k)*5.886).toFixed(1)+' N·m';
  extra.axis=['L',k];break
 }
 case 'swing':label=deg('转开',Math.abs(p.sw));break;
 case 'z':label=cm('髋离墙',p.z);break;
 case 'offset':label=cm('腰与手横距',Math.abs(p.x-pt.L.x));extra.from=pt.hip;extra.to=pt.L;break;
 case 'yaw':label=deg('转胯',p.p);break;
 case 'twist':label=deg('转肩',p.t);break;
 case 'footZ':label=cm('右鞋离墙',pt.B.z);break;
 case 'height':label=cm('腰带沿墙',p.y);break;
 case 'rise':label=cm('重心高度',b.cog.y*Math.cos(a)-b.cog.z*Math.sin(a));break;
 case 'shoulder':label=cm('右肩沿墙',pt.shoulder.y);break;
 case 'footX':label=cm('距左脚横向',Math.abs(x-pt.A.x));extra.from=pt.A;extra.to=b.cog;break;
 case 'foot':label=b.contact.B?'右鞋接触':'右鞋离点';break;
 case 'hand':label=b.contact.R?'右手接触':'右手离点';break;
 case 'feet':label='脚接触 '+(+b.contact.A + b.contact.B)+' / 2';break;
 }
 return {metric,label,...extra}
}
export function annotate(shot,m,version,index){
 const {variants}=m.decision,d=variants[version],a=index?d:variants[0];
 const main=!index||d.changed;
 a.origin??=pose(a.track[0]).cog;
 shot.caption=a.name;shot.holds=a.holds;shot.measure=readout(shot,d.metric,a);
 if(m.id===5&&version===2&&shot.time>=3){
  const {arm,hand}=shot.b.sides[1],dist=hand.y-arm.y;
  shot.measure={metric:'level',label:'右手'+(dist>0?'高于肩 ':'低于肩 ')+Math.abs(Math.round(dist))+' cm',from:arm,to:hand}
 }
 const key='line'+d.focus;
 if(!a[key])a[key]=Array.from({length:49},(_,i)=>pose(sample(a.track,i*m.steps.length/48,main&&fluid(m.id))).points[d.focus]);
 if(m.id!==5)shot.follow=a[key];
 return shot
}
export function leverForce(offset,height){return 60*9.81*offset/height}

// The two ladders start with the same feet and shoulders. Move only one
// hand at a time, so the choice of grip height precedes the leg drive.
export function comparisonPose(m,index,time){
 const d=m.decision.variants[index];
 if(m.id===5&&index===2&&time>=5){
  const a=d.track[5],end=d.track[6];
  const half={...a,x:-5,y:132,z:29,R:end.R};
  return sample([a,half,end],2*(time-5))
 }
 if(m.id===5&&time<1){
  const low=m.tracks[2][0],end=d.track[1];
  const half={...low,R:end.R};
  return sample([low,half,end],time*2)
 }
 return sample(d.track,time,fluid(m.id)&&(!index||d.changed))
}
