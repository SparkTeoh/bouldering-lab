import {pose,active,on,same,keys,info,holdAt} from './core.js';
// These are observable tasks, not rules that every climb must follow.
export function skillTask(m,p,holds,choose){
 const id=m.id,t=m.tracks[0],end=t.at(-1);
 const result=(goal,answer,test,advice,path=[p,answer])=>({goal,answer,test,advice,path});
 const all=(b,str)=>[...str].every(k=>b.contact[k]);
 const at=(s,k,pt)=>on(s[k])&&same(s[k],pt)&&pose(s).contact[k];
 const idx=k=>holdAt(holds,end[k])+1;
 const moved=(t,k,to)=>t.findIndex(p=>at(p,k,to));
 const before=(t,first,next)=>{
  const a=t.findIndex(first),b=t.findIndex(next);return a>=0&&b>a
 };
 if(id===4){
  const x=choose(-46,80);const dir=x>0?'右':'左',sign=Math.sign(x);
  return result('只移动空着的右脚，让重心向'+dir+'移动至少 1.5 cm。髋和另外三个支点保持原位。',{...p,B:[x,65,36,0]},
   (s,b)=>s.x===p.x&&s.y===p.y&&s.z===p.z&&all(b,'LRA')&&!on(s.B)&&sign*(b.cog.x-pose(p).cog.x)>=1.5,'把右腿送得更远，离墙距离保持大于 9 cm。')
 }
 if(id===7||id===35){
  const amount=choose(12,16),k=id===7?'R':'L',text=k==='R'?'右':'左';
  return result('双脚留在原点。先把髋升高至少 '+amount+' cm，再把'+text+'手送到 '+idx(k)+' 号点。',end,
   (s,b,d,path)=>all(b,'AB')&&keys.slice(2).every(z=>same(p[z],s[z]))&&at(s,k,end[k])&&before(path,u=>u.y>=p.y+amount,u=>at(u,k,end[k])),
   '先调髋部高度，让肩膀被腿送高，再点选手和目标。',t)
 }
 if([11,13,14].includes(id)){
  const pair=id===13?'LB':'LA',q=id===11?'先让右手离开，保留三点，再撤右脚。':'只留下左手和'+(id===13?'右脚':'左脚')+'，让其余两肢悬空。';
  const answer=t[3];
  return result(q+'完成时只保留两个接触。',answer,
   (s,b,d,path)=>d.touched.length===2&&all(b,pair)&&(id!==11||path.some(u=>!on(u.R)&&active(pose(u)).length===3)),
   '点选一只手或脚，按松开。看蓝色连线对应的支点。',t.slice(0,4))
 }
 if(id===17){
  return result('把右脚换到左脚原踩的 '+(holdAt(holds,p.A)+1)+' 号点，左脚另找落点。不要两脚同时挤上小点。',end,
   (s,b,d,path)=>at(s,'B',p.A)&&b.contact.A&&!same(s.A,p.A)&&!path.some(u=>at(u,'A',p.A)&&at(u,'B',p.A)),
   '先松开左脚，再让右脚接替，最后把左脚补到新的台阶。',t)
 }
 if([19,28,53].includes(id)){
  const side=id!==53,limit=side?9:-7;
  const a=side?'左手侧拉不松，把髋向右移到 +9 cm 以外':'把髋带回左手下方，横移到 −7 cm 或更左';
  const answer=id===19?t[3]:t[4];
  return result(a+'。让右手悬空，两脚仍留在墙上。',answer,
   (s,b)=>all(b,'LAB')&&same(s.L,p.L)&&!on(s.R)&&(side?s.x>=limit:s.x<=limit),
   '先用髋部左右滑杆找到位置，再松开右手。')
 }
 if(id===29)return result('右手从竖边改到 '+idx('R')+' 号倒抓，翻转手掌，再让身体站到髋高 105 cm 以上。',end,
  (s,b,d,path)=>at(s,'R',end.R)&&Math.abs(s.u)>145&&s.y>=105&&before(path,u=>at(u,'R',end.R),u=>u.y>=105),'点右手，再选倒抓点。确认手转向后再提高腰带。',t);
 if([9,33,52].includes(id)){
  const required=id===9?35:25;
  const a=id===33?end:t.at(-1);
  const goal=id===33?'先踩右脚 '+idx('B')+' 号，再把右手送到 '+idx('R')+' 号。右手移动期间右脚不能离开。':'右脚放到 '+idx('B')+' 号窄边上。保持鞋尖原位，把右鞋朝向增加至少 '+required+'°。';
  return result(goal,a,(s,b,d,path)=>{
   const i=moved(path,'B',a.B);
   if(i<0||!path.slice(i).every(q=>at(q,'B',a.B)))return false;
   return id===33?at(s,'R',a.R)&&moved(path,'R',a.R)>i:s.f-path[i].f>=required
  },id===33?'踩稳后再用腿把肩带高，最后接住。':'点右脚，踩上目标，再展开手脚位置和方向，调右鞋朝向。',t)
 }
 if(id===34){
  const answer=t.at(-1);
  return result('从双脚离开的瞬间开始，把右脚先补到 '+idx('B')+' 号点，恢复至少三点接触。',answer,
   (s,b)=>at(s,'B',answer.B)&&all(b,'LR')&&!on(s.A),'选右脚落到中间台阶，保持左脚暂时悬空。')
 }
 if(id===37||id===38){
  const left=id===38,k=left?'A':'B',q=left?'左':'右';
  return result('把'+q+'脚放在 '+idx(k)+' 号高点。腰带向'+q+'移到 '+(left?'−25':'+12')+' cm 以外，再升到 118 cm 以上。',end,
    (s,b,d,path)=>at(s,k,end[k])&&s.y>=118&&before(path,u=>at(u,k,end[k])&&(left?u.x<=-25:u.x>=12),u=>u.y>=118),
    '先移髋再站高。低脚拉住你时可以释放低脚。',t)
 }
 if(id===40||id===47||id===48){
  const swing=id===48,axis=swing?'x':'y',start=p[axis],a=choose(8,10),n=idx('R');
  return result((swing?'先把髋向左摆':'先把髋下沉')+'至少 '+a+' cm，再'+(swing?'往右摆过中间':'抬高到起步高度以上')+'，让右手接到 '+n+' 号点。',end,
   (s,b,d,path)=>at(s,'R',end.R)&&before(path,u=>u[axis]<=start-a,u=>u[axis]>start&&at(u,'R',end.R)),
   '把反向准备和接点分成不同动作录下。本题只检查位置变化顺序，不测真实速度。',t)
 }
 if(id===45||id===46)return result('双手保持两侧的'+(id===45?'夹抱':'外推')+'，髋升高至少 12 cm。再移动'+(id===45?'右脚':'右手')+'到 '+idx(id===45?'B':'R')+' 号。',end,
  (s,b,d,path)=>{const k=id===45?'B':'R';return at(s,k,end[k])&&before(path,u=>u.y>=p.y+12&&at(u,'L',p.L)&&at(u,'R',p.R),u=>at(u,k,end[k]))},
  '先提高腰带，同时保留两个原来的手点，再换一个支点。',t);
 if(id===49||id===54){
  const hook=id===54;
  return result('先让右手接稳 '+idx('R')+' 号，再把右脚移到 '+idx('B')+' 号。'+(hook?'出手时保留原来的脚跟勾点。':'接点后再补脚。'),end,
   (s,b,d,path)=>at(s,'R',end.R)&&at(s,'B',end.B)&&before(path,u=>at(u,'R',end.R)&&at(u,'B',p.B)&&(!hook||u.heelB>.5),u=>at(u,'B',end.B)),
   '让髋移近目标，右手落点后再撤右脚。',t)
 }
 if(id===44)return result('左脚踩在 '+idx('A')+' 号凸块上，右脚从 '+idx('B')+' 号下方勾住。让右鞋尖翘起超过 20°。',t[3],
  s=>at(s,'A',end.A)&&at(s,'B',end.B)&&s.tipB>20,'先找到上面的踩点，再把右脚放到下缘，调节右鞋尖俯仰。')
 return null
}
