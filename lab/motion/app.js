import dynoText from './dyno.txt';
import {dynoLessons,plan,jumpFrame} from './dyno.js';
import {safety,number,also,jumpList,practiceDefaults,dynoTheory,jumpReadout,jumpLab,trialResult,jumpQuiz,gradeShot} from './dynoPanel.js';
import decisions from './decisions.txt';
import {prepare,annotate,comparisonPose} from './choices.js';
import {compareHTML,prompt,explainFrame,ladderHTML,ladderDiagram} from './guided.js';
import raw from './lessons.txt';
import {compile,pose,info,sample,fluid,keys,names,base,types,str,holdName,on,same,holdAt} from './core.js';
import {clamp,v,rad} from '../src/physics.js';
import {solve,status,share} from './forces.js';
import {studio,views,viewFor} from './stage.js';
import {icon as I} from '../src/icons.js';
import {wallVariation,createChallenge,copy,mark} from './practice.js';
import {principles,keywords,stages,refs,assumptions,flightNotes} from './content.js';
const lessons=prepare(compile(raw),decisions),modes=['动画教学','力学解析','动作对比','自由练习','随堂考题'],paths=['watch','physics','compare','free','quiz','solve'];
const dynos=dynoLessons(dynoText),catalog=[...lessons,...dynos],grades=[...stages,'Dyno · 动态飞跃'];
let trial,inputs;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],put=(id,html)=>$(id).innerHTML=html;
const round=Math.round,max=Math.max,min=Math.min;
const btn=(act,title,cls='',tip='',disabled=false)=>`<button data-act="${act}" class="${cls}" ${disabled?'disabled':''} ${tip?'aria-label="'+tip+'" title="'+tip+'"':''}>${title}</button>`;
const ctl=(a,i,n,c='')=>btn(a,I(i),c,n);
const hot=b=>b?'on':'';
const chip=(a,s,selected)=>btn(a,s,hot(selected));
const dialog=$('dialog'),range=$('#scrub'),scene=$('#scene');
const stage=studio($('canvas'),$('#layer'));
const graphs=new WeakMap();
let ticker,holdUntil=0,pauseAt=Infinity,m,mode,view,sec=4.1,speed=1,step=0,time=0,last=0,play=false,model,version=1,opts={},track,holds,sel='B',spot=0,editWall=false,attempt=0,puzzle=null,checkMsg='',chosen=null,choices=[],openGrade=0,saved,toastTimer,gesture;
const keyProgress='climb60.progress.2026';
let record={};try{record=JSON.parse(localStorage.getItem(keyProgress))||{}}catch{}
function save(kind){
 const r=record[m.id]??={};
 if(!r[kind]){r[kind]=true;write()}
}
function write(){
 try{localStorage.setItem(keyProgress,JSON.stringify(record))}catch{}
}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
const edit=()=>!m?.dyno&&(mode===3||mode===5);
const maxT=()=>track.length-1;
function setURL(){
 const hash='#'+(m.dyno?'dyno/'+m.dyno:m.id)+(mode?'/'+paths[mode]:'');
 if(location.hash!==hash)try{history.replaceState(null,'',hash)}catch{}
 document.title=(m.dyno?'Dyno':'V'+m.grade)+' · '+m.name+' — ClimbLab'
}
function startRoute(){
 const [n,s,t]=location.hash.slice(1).split('/');
 if(n.toLowerCase()==='dyno')return enter(60+clamp(Math.trunc(+s)||1,1,10),max(0,paths.indexOf(t||s)));
 enter(+n||5,max(0,paths.indexOf(s)))
}
function initEditor(){
 const w=mode===5?(puzzle=createChallenge(m,attempt+1)):wallVariation(m,attempt);
 holds=w.holds;track=[w.p];time=0;sel=m.id===5?'A':'B';spot=0;editWall=false;checkMsg='';
 if(!attempt&&mode===3&&saved){track=copy(saved.track);holds=copy(saved.holds);time=maxT()}
}
function enter(id=m.id,target=0,at=0,animate=true){
 if(edit()&&mode===3&&m?.id===id&&target!==3)saved=copy({track,holds});
 if(m?.id!==id)saved=null;
 stop();gesture=null;inputKey='';dialog.close();window.scrollTo(0,0);m=catalog[clamp(Math.trunc(id),1,catalog.length)-1]||lessons[4];mode=target;version=m.decision.primary;
 time=at;track=m.tracks[0];holds=m.holds;
 step=clamp(Math.floor(time),0,m.steps.length-1);
 attempt=0;chosen=null;
 choices=[m.right,...m.wrong];shuffle(choices);
 if(edit())initEditor();
 if(mode===4)time=0;
 const def=mode===3?'正':mode===5?([2,18,21,30,31,32,35,57].includes(m.id)?'侧':'正'):m.view;
 view=viewFor(def);
 opts={cog:true,trace:[4,5,10,12,23,24,35,38,40,47,48,49,50,55,56,60].includes(m.id),gravity:mode===1||[1,2,18,21,30,31,32,35,57].includes(m.id),axis:[11,13,14,22,25,26,27].includes(m.id),forces:m.id===3||mode===1&&![2,21,31].includes(m.id),labels:edit()||m.id===5,clean:m.id===5||edit(),xray:false};
 if(mode===4)Object.assign(opts,{axis:false,gravity:false,forces:false,trace:false});
 if(mode===5&&[3,6,12].includes(m.id))opts.forces=true;
 if((m.id===31||m.id===2||m.id===30||m.id===21||m.id===35||m.id===32)&&mode===3)view=viewFor('侧');
 if(mode===2){
  view=viewFor(m.id===57?'侧':m.id===26?'正':m.view);opts.clean=true;
  opts.trace=[40,47,48,49,50,55,56,60].includes(m.id);
  if(m.id===13)opts.axis=true
 }
 if(m.dyno){
  view=viewFor(m.view);inputs=practiceDefaults();trial=m.jumps[0];
  Object.assign(opts,{clean:true,trace:true,gravity:mode!==2&&mode!==4,forces:false,axis:false});
 }
 sec=m.dyno?3.0:4.1;
 setURL();layout();paint();
 if(animate&&mode<3&&time<maxT())start()
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}}
function layout(){
 put('#modes',modes.map((name,i)=>btn('mode:'+i,I(['play','layers','compare','hand','aim'][i],17)+'<span>'+name+'</span>',hot(min(mode,4)===i))).join(''));
 $('#all').innerHTML=I('menu')+'课程目录'+I('down',13);
 $('#principles').innerHTML=I('book')+'<span>五大原理</span>';
 $('#log').innerHTML=I('aim')+'<span>学习进度</span>';
 $('#log').title='学习进度';$('#principles').title='五大原理';
 document.body.classList.toggle('editing',edit());document.body.dataset.mode=mode;
 document.body.classList.toggle('dyno',!!m.dyno);
 $('#dyno').classList.toggle('on',!!m.dyno);
 const limit=m.dyno?10:60;
 put('#title',`<div class="crumb">${btn('all',(m.dyno?'Dyno  动态飞跃':'V'+m.grade+'  '+stages[m.grade])+I('down',14),'badge')} <span>${m.dyno?'DYNO':'MODULE'} &nbsp;${number(m)} / ${limit}</span></div><h1>${mode===2?m.decision.q:mode>=3?m.name:m.title}</h1>`);
 put('#foot',btn('prev',I('back',16)+'上一课','quiet','',m.id===1)+btn('log',number(m)+' / '+limit,'counter')+(m.id===70?btn('log','学习进度'+I('aim'),'primary'):btn('next',(m.id===60?'进入 Dyno':'下一课')+I('arrow',16),'primary')));
 cameraControls();panel();controls();
 $('#panel').scrollTop=0;
}
function cameraControls(){
 put('#views',Object.keys(views).filter(n=>n!=='脚'||!edit()).map(n=>chip('view:'+n,n==='脚'?'脚部':n==='斜'?'斜看':n==='俯'?'俯视':n+'面',n===view.name)).join(''));
 put('#actions',ctl('layers','layers','显示图层')+ctl('fit','reset','复位视角')+ctl('wide',document.body.classList.contains('wide')?'shrink':'expand','放大或恢复画面'));
 put('#zooms',btn('zoom:1','+','','放大')+btn('zoom:-1','−','','缩小'))
}
function controls(){

 const before=edit()?'撤回':'上一帧',after=edit()?'重置':'下一帧';
 range.max=max(1,maxT());range.disabled=!maxT();
 put('#marks',track.slice(1,-1).map((_,i)=>`<i style="left:${(1+i)/maxT()*100}%"></i>`).join(''));
 put('#controls',
  btn('play',I(play?'pause':'play',23),'play',play?'暂停':'播放',!maxT())+
  ctl(edit()?'undo':'back','back',before)+ctl(edit()?'reset':'forward',edit()?'reset':'arrow',after)+
  `<span class="clock"></span><div class="grow"></div><div class="speeds">${[.25,.5,1].map(n=>chip('speed:'+n,n+'×',speed===n)).join('')}</div>`+
  btn('shortcuts',I('help',17),'','操作帮助'));
 progress()
}
function progress(){
 range.value=time;range.style.setProperty('--done',(maxT()?time/maxT()*100:0)+'%');
 const fmt=t=>Math.floor(t*sec/60)+':'+str(Math.floor(t*sec)%60);
 $('.clock').textContent=m.dyno?'刻度 '+time.toFixed(2):edit()?'回放 '+Math.ceil(time)+' / '+maxT():fmt(time)+' / '+fmt(maxT())
}
function start(){
 if(!maxT())return toast('先移动人物，系统会自动录下动作。');
 if(time>=maxT()-.002||m.dyno&&mode===3&&!trial.hit&&time>=3)time=0;
 if(play)return;
 play=true;last=performance.now();controls();ticker=requestAnimationFrame(tick)
}
function stop(){cancelAnimationFrame(ticker);pauseAt=Infinity;holdUntil=0;if(play){play=false;controls()}}
function tick(now){
 if(!play)return;
 if(now-last<24||now<holdUntil){ticker=requestAnimationFrame(tick);return}
 const d=clamp((now-last)*.001,0,.13);last=now;
 const before=time;
 time=min(maxT(),pauseAt,time+d*speed/sec);
 if(m.dyno===9&&before<2.5&&time>=2.5){
  time=2.5;holdUntil=now+780;last=holdUntil
 }
 paint();
 if(m.dyno&&mode===3&&!trial.hit&&time>=3){time=3;stop();paint();return}
 if(time>=pauseAt){stop();return}
 if(time>=maxT()){
  stop();if(mode<3)save('seen');if(edit()){syncInputs();paint()}
 }else ticker=requestAnimationFrame(tick)
}
function sampleShot(path,k=0){
 const f=(!edit()&&fluid(m.id)&&(!k||m.decision.variants[k]?.changed)),p=mode===2?comparisonPose(m,k,time):sample(path,time,f),b=pose(p);
 if(!graphs.has(path)&&path.length>1){
  const n=min(64,path.length*9);
  graphs.set(path,Array.from({length:n+1},(_,j)=>pose(sample(path,j/n*(path.length-1),f)).cog))
 }
 const next=!edit()?pose(path[step+1]):null;
 const result=edit()||mode===1||opts.forces||m.id===5?solve(p,b):null;
 return {track:path,p,b,next,result,trail:graphs.get(path),time,holds,caption:k?m.versions[k]:m.id===5?'先抬脚再蹬':'动作示范'}
}
function paint(){
 if(!track)return;
 if(!edit()){
  const was=step;step=clamp(Math.floor(time),0,m.steps.length-1);
  if(was!==step&&mode!==4)stepUI()
 }
 const sh=m.dyno?jumpFrame(trial,time):sampleShot(track);model=sh;
 const variation=m.decision.variants[version];
 const shots=mode!==2?[sh]:m.dyno?[sh,jumpFrame(m.jumps[1],time)].map((a,k)=>({...a,caption:m.decision.variants[k].name})):[sh,sampleShot(variation.track,version)].map((a,k)=>annotate(a,m,version,k));
 const focus=edit()?sel:mode===2&&!m.dyno&&m.id!==5?variation.focus:m.steps[step].focus;
 stage.draw(shots,view,{...opts,focus,id:m.id,edit:edit(),sel,spot:editWall?spot:-1,details:mode===1||mode===4,components:[2,31].includes(m.id)});
 progress();
 const {p,b,result}=sh,d=info(b,p);
 const current=round(p.a);
 put('#angle',`<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M2 17h16M6 17V2" stroke="currentColor" opacity=".43" stroke-dasharray="2 2"/><path d="M6 17V3" transform="rotate(${p.a} 6 17)" stroke="currentColor" stroke-linecap="round" stroke-width="2.5"/></svg>${current===0?'直墙':current<0?'缓斜板':'外倾'} ${Math.abs(current)}°`);
 put('#inset',!edit()&&mode!==2&&mode!==4&&[23,24,36].includes(m.id)?hips(p):'');
 if(m.dyno){
   if($('#motionReadout'))put('#motionReadout',jumpReadout(sh,trial,time));
   if(mode===5&&$('#checkShot')&&$('#checkShot').dataset.time!=time)put('#checkShot','');
 }else if(edit()||mode===1)readings(sh,d);
 let tags='';
 if(mode===2){tags=shots.map((q,i)=>`<span>${q.measure.label}</span>`).join('')}
 else if(m.dyno){
  const f=sh.flight;
  tags=`<span>${f.inAir?'<i class="dot blue"></i> 速度 · ':''}${sh.measure.label}</span>`
 }
 else if(!edit()&&mode!==4&&[22,25,26,27].includes(m.id)){
   const d=info(b,p),two=d.touched.length===2;
   tags=`<span>${two?'当前两点':'若此时只留两点'} · 力矩 ${Math.abs(d.tau*5.886).toFixed(1)} N·m</span>`
  }
  else if(!edit()&&mode!==4&&m.id===5&&scene.clientWidth<=640)tags=`<span>左脚 +${Math.max(0,Math.round(p.A[1]-20))} cm · 腰带 +${Math.max(0,Math.round(p.y-track[0].y))} cm</span>`;
  else if(!edit()&&mode!==4)tags=`<span>${opts.cog?'<i class="dot"></i> 重心':''}${opts.gravity?' <i class="dot red"></i> 重力':''}${opts.forces?' <i class="dot teal"></i> 支撑':''}${stage.flat?' · 投影模式':''}</span>`;
 put('#tags',tags)
}
function hips(p){
 return `<svg viewBox="0 0 150 124"><text x="10" y="18" fill="#233c37" font-size="11">俯看腰带</text><text x="138" y="18" fill="#116d61" font-size="12" text-anchor="end">${round(p.p)}°</text><path d="M12 31H138" stroke="#687672" stroke-width="5"/><path d="M33 78H117" stroke="#acb9b5" stroke-width="2" stroke-dasharray="4 4"/><g transform="rotate(${-p.p} 75 78)"><rect x="36" y="67" width="78" height="22" rx="11" fill="#1d5148"/><circle cx="45" cy="78" r="6" fill="#fff"/><circle cx="105" cy="78" r="8" fill="#fc873e"/></g><text x="98" y="114" font-size="11" fill="#b94c15">右髋</text></svg>`
}
function go(t,resume=false){stop();time=clamp(t,0,maxT());paint();if(resume)start()}
function gotoStep(i){
 if(edit())return;
 go(m.dyno===9&&i===2?2.5:i+.92);if(innerWidth<=820)window.scrollTo(0,0);if(mode===4)panel()
}
range.oninput=()=>{go(+range.value);if(edit())syncInputs()};
function stepUI(){
 const st=m.steps[step];if(!st)return;
 $$('.step').forEach((el,i)=>{el.classList.toggle('active',i===step);el.classList.toggle('past',i<step)});
 if($('#stepTitle'))put('#stepTitle',str(step+1)+' · '+st.label);
 if($('#cue'))put('#cue',st.cue);
 if(mode===2&&$('#reason')){
  $$('.beat').forEach((b,i)=>b.classList.toggle('on',i===[0,1,1,2,2,3][step]));
  const [title,text]=explainFrame(m,version,step);
  put('#watchAt',title);put('#reason',text)
 }
 if($('#liveCaption'))put('#liveCaption',`<b>${str(step+1)} · ${st.label}</b> ${st.cue}`);
 const active=$('.step.active');
 if(active&&innerWidth>820&&mode===0){
  const parent=$('#panel');
  if(active.offsetTop+active.offsetHeight>parent.clientHeight+parent.scrollTop)parent.scrollTop=active.offsetTop+active.offsetHeight-parent.clientHeight+16;
  if(active.offsetTop<parent.scrollTop)parent.scrollTop=active.offsetTop-10
 }
}
function contactDetails(sh){
 const {b,p,result:r}=sh;
 if(r.fit>.045)return '<p class="note warn">在当前接触方向下，模型没找到平衡解。运动中可以短暂失衡。</p>';
 return `<div class="shares">${keys.map(k=>`<div><small>${names[k]}</small><b>${r.F[k]?share(r.F[k],p)+'%':'—'}</b></div>`).join('')}</div><p class="micro">岩点对人的竖直支撑占体重力的比例 · ${r.model}示例</p>`
}
function readings(sh,d){
 const {b,p,result}=sh;
 const val=(title,v)=>`<div><small>${title}</small><b>${v}</b></div>`;
 if($('#stats'))put('#stats',
  val('离墙分量',round(d.out*100)+'%')+val('沿墙分量',round(d.along*100)+'%')+
  (d.touched.length===2?val('绕轴力矩',Math.abs(d.tau*5.886).toFixed(1)+' N·m'):val('髋离墙',round(p.z)+' cm'))+
  val('右肘 / 右膝',d.arm+'° / '+d.leg+'°'));
 if($('#contact'))put('#contact',contactDetails(sh));
 if($('#eval')){
  $('#eval').className='note '+(result.fit>.045||keys.some(k=>b.err[k]>.65)?'warn':'');
  $('#eval').textContent=status(p,b,result)
 }
 if($('#reading'))put('#reading',m.id===4?'重心横移 '+(b.cog.x-pose(track[0]).cog.x).toFixed(1)+' cm':d.touched.length===2?'绕轴重力矩 '+Math.abs(d.tau*5.886).toFixed(1)+' N·m':([3,6,12].includes(m.id)?'双脚分担 '+round(p.load)+'%':'离墙 '+round(d.out*100)+'% · 右肘 '+d.arm+'°'))
}
function principleLinks(){
 return `<div class="links">${m.pr.map(i=>btn('principles:'+i,`<b>${i}</b> ${principles[i-1][0]}`)).join('')}</div>`
}
function panel(){
 const st=m.steps[step];
 const cue=`<div class="explain"><b id="stepTitle"></b><p id="cue"></p></div>`;
 if(edit()){editor();return}
 if(m.dyno){
  if(mode===1)return put('#panel',dynoTheory(m,btn));
  if(mode===3){put('#panel',jumpLab(m,btn,inputs));put('#trial',trialResult(trial,inputs));return}
  if(mode===5)return put('#panel',jumpQuiz(m,btn,chip))
 }
 if(mode===0){
  put('#panel',`${prompt(m)}${also(m)}<div class="overline"><span>动作分解</span><span>点击步骤定格</span></div><div id="liveCaption"></div><div class="stepList">${m.steps.map((s,i)=>btn('step:'+i,`<i>${str(i+1)}</i><div><b>${s.label}</b><p>${s.cue}</p></div>`,'step')).join('')}</div>
  <div class="watchFor"><b>看动作是否顺畅</b><p>${m.decision.test}</p></div>
  ${principleLinks()}${m.dyno?'<p class="micro">'+safety+'</p>':''}`);
 }else if(mode===1){
  put('#panel',`${principleLinks()}<p class="why">${m.why}</p>${m.id===5?ladderHTML(btn):''}
  <div class="infoCard"><div class="overline"><b>当前姿势</b>${btn('model','模型说明 '+I('info',14))}</div><div class="stats" id="stats"></div><div id="contact"></div></div>
  <div class="row">${btn('layers',I('layers',16)+'显示图层','outline')}${btn('mode:3','自己调一调 '+I('arrow',16),'primary')}</div>
  ${cue}<p class="micro">用静力模型观察暂停的一帧。动态负荷不能由画面直接推断。</p>`);
 }else if(mode===2){
  put('#panel',compareHTML(m,version,btn));
 }else{
  put('#panel',`<div class="tabs">${chip('mode:4','1 · 原理题',true)}${chip('mode:5','2 · 操作题',false)}</div>
  <h2>${m.quiz}</h2><div class="choices">${choices.map((o,i)=>btn('answer:'+i,`<b>${'ABC'[i]}</b>${o}`,chosen!==null?(o===m.right?'right':i===chosen?'wrong':''):'','',chosen!==null)).join('')}</div>
  ${chosen!==null?`<div class="note ${choices[chosen]===m.right?'':'warn'}"><strong>${choices[chosen]===m.right?'判断正确':'看绿色选项，回放找原因'}</strong><p>${m.why}</p></div><div class="row">${btn('replay','回放解析','outline')}${choices[chosen]!==m.right?btn('mode:4','再答一次','outline'):''}${btn('mode:5','去操作 '+I('arrow',15),'primary')}</div>`:'<p class="micro">可以先播放动作，再作答。答题结果仅记录在本机。</p>'}`)
 }
 stepUI()
}
function timePose(){return track.at(-1)}
const clampX=x=>clamp(round(x),-98,98),clampY=x=>clamp(round(x),8,227);
const limits={
 x:['髋部左右',-59,59,'cm'],y:['髋部高度',65,159,'cm'],z:['髋离墙',19,65,'cm'],p:['转胯',-70,70,'°'],a:['墙角',-15,85,'°'],load:['双脚分担',5,95,'%'],t:['转肩',-38,38,'°'],d:['肩部横移',-24,24,'cm'],q:['肩离墙',20,50,'cm'],
 f:['右鞋朝向',-110,110,'°'],g:['左鞋朝向',-110,110,'°'],j:['右膝内转',0,1,'',.01],k:['左膝内转',0,1,'',.01],
 tipB:['右鞋尖俯仰',-40,60,'°'],tipA:['左鞋尖俯仰',-40,60,'°'],rollB:['右鞋侧倾',-25,25,'°'],rollA:['左鞋侧倾',-25,25,'°'],
 u:['右手转向',-180,180,'°'],v:['左手转向',-180,180,'°'],scale:['身材比例',85,115,'%'],arm:['手臂比例',85,115,'%'],mu:['摩擦系数',.15,1.1,'',.05],
 hx:['岩点左右',-96,96,'cm'],hy:['岩点高度',9,227,'cm'],xx:['左右',-98,98,'cm'],yy:['高度',8,227,'cm'],zz:['离墙',6,86,'cm']
};
function readField(k,p=timePose()){
 if(['hx','hy'].includes(k))return holds[spot]?.[k==='hx'?0:1];
 if(['xx','yy','zz'].includes(k))return p[sel][['xx','yy','zz'].indexOf(k)];
 return p[k]
}
function slider(k){
 const [name,lo,hi,unit,inc]=limits[k],v=readField(k);
 return `<label class="slider"><span>${name}</span><input type="range" min="${lo}" max="${hi}" step="${inc||1}" value="${v}" data-field="${k}"><output>${Number(v.toFixed(2))}${unit}</output></label>`
}
function sliders(list){return list.map(slider).join('')}
function syncInputs(){
 if(!edit())return;
 for(const el of $$('[data-field]')){
  const k=el.dataset.field,val=readField(k,model.p);
  el.value=val;el.nextElementSibling.textContent=Number(val.toFixed(2))+limits[k][3]
 }
}
const section=(name,stuff,open=false)=>`<details ${open?'open':''}><summary>${name}</summary>${stuff}</details>`;
function editor(){
 const prev=$('#panel').scrollTop;
 const expanded=$$('details[open] summary').map(s=>s.textContent);
 const question=mode===5;
 const drawer=(title,html,show=false)=>section(title,html,expanded.includes(title)||show);
 const leg=sel==='A'||sel==='B',isHip=sel==='hip';
 const foot=leg?sliders(sel==='B'?['f','tipB','rollB','j']:['g','tipA','rollA','k'])+btn('heel',timePose()['heel'+sel]>.5?'脚跟接触 · 切回脚尖':'脚尖接触 · 换到脚跟','outline fill'):sel==='R'?slider('u'):sel==='L'?slider('v'):'';
 const p=timePose(),fixed=puzzle?.flag&&question;
 const exact=solve(p,pose(p)).model==='对齐双列';
 const task=question?`<div class="tabs">${chip('mode:4','1 · 原理题',false)}${chip('mode:5','2 · 操作题',true)}</div><p class="task">${puzzle.goal}</p>
 <div class="row">${btn('check','检查动作 '+I('check',15),'primary')}${btn('vary','换题','outline')}${btn('reset','重来','quiet')}</div>
 <div id="feedback">${checkMsg}</div>`:`<p class="task">${m.task}</p>
 <div class="row compact">${btn('vary',m.id===5?['移除 L2','改成外倾','随机变式','再换一组'][attempt%4]:'随机变式','outline')}${btn('custom',editWall?'操作人物':'编辑岩点','outline')}${btn('reset','重置','quiet')}</div>`;
 const help=editWall?'拖动岩点来改位置，或在下方选编号。改墙后从当前姿势重新录制。':'点选手脚再点岩点，或直接拖动。移开岩点会悬空。每次调整自动录制。';
 put('#panel',`${task}
 <div class="labTools"><div class="pick">${editWall?holds.map((h,i)=>chip('spot:'+i,holdName(m.id,h,i),i===spot)).join(''):[...keys,'hip'].map(k=>chip('select:'+k,names[k],sel===k)).join('')}</div>
 <p class="micro">${help}</p>
 ${editWall?`<div class="row"><select id="kind" aria-label="岩点类型">${types.map((kind,i)=>`<option value="${i}" ${i===holds[spot][3]?'selected':''}>${kind}</option>`).join('')}</select>${btn('add','＋ 新点','outline')}${btn('remove','移除','quiet','',holds.length<2)}</div>${sliders(['hx','hy'])}`:
 `<div class="row compact">${btn('undo','撤回','quiet','',!maxT())}${!isHip?btn('release',on(p[sel])?'松开'+names[sel]:'就近落点','outline'):''}${btn('play',I('play',13)+'回放','outline','',!maxT())}</div>
 <div class="note" id="eval"></div><div class="micro" id="reading"></div>
 ${!fixed?slider('a'):''}${exact?slider('load'):''}
 ${sliders(['x','y','z','p'])}
 ${!isHip?drawer('手脚位置和方向',`<div class="pick spots">${holds.map((h,i)=>chip('place:'+i,holdName(m.id,h,i),on(p[sel])&&same(p[sel],h))).join('')}</div>${sliders(['xx','yy','zz'])}${foot}`,[9,15,16,24,36,39,41,42,43,44,52].includes(m.id)):''}
 ${drawer('肩膀与身体比例',sliders(['d','t','q',...(question?[]:['scale','arm','mu'])]))}
 ${drawer('查看静态估算','<div id="stats" class="stats"></div><div id="contact"></div>'+btn('model','估算范围和限制','quiet'))}
 ${!question?drawer('跳到示范姿势',m.steps.map((s,i)=>btn('pose:'+i,s.label,'outline')).join(' ')):''}`}</div>
 <p class="micro">${question?'按题目要求判定。几何题不检查整条路线是否安全。':'在时间轴上回放动作。修改回放中的画面会从该帧继续。'}</p>`);
 $('#panel').scrollTop=prev;
}
function safeEdit(){
 stop();checkMsg='';if($('#feedback'))put('#feedback','');
 if(time<maxT()-.001){
  const p=copy(model.p);track=track.slice(0,Math.floor(time)+1);if(time%1>.001)track.push(p);time=maxT()
 }
}
function begin(){
 safeEdit();if(!editWall){track=[...track,copy(timePose())];time=maxT();if(track.length>100){track.shift();time=maxT()}}
 controls()
}
function finish(){
 if(!edit())return;
 if(editWall){track=[timePose()];time=0}
 graphs.delete(track);editor();controls();paint()
}
function action(fn){
 begin();fn(timePose());finish()
}
function changeHold(pt){
 const was=holds[spot],next=pt.slice();holds[spot]=next;
 const p=timePose();
 for(const k of keys)if(on(p[k])&&same(p[k],was))p[k]=[...next]
}
function place(p,i){
 if(!keys.includes(sel))return;
 p[sel]=[...holds[i]];
 if(sel==='L'||sel==='R')p[sel==='L'?'v':'u']=({3:76,4:-76,5:180,9:-76,10:76})[p[sel][3]]||0
}
function adjust(k,value){
 const p=timePose();
 if(k==='hx'||k==='hy'){const pt=holds[spot].slice();pt[k==='hx'?0:1]=value;changeHold(pt)}
 else if(['xx','yy','zz'].includes(k)){
  const pt=p[sel].slice(),idx=['xx','yy','zz'].indexOf(k);pt[idx]=value;
  const j=holdAt(holds,pt);
  if(j>=0&&pt[2]<=8)place(p,j);else{pt[2]=max(pt[2],10);p[sel]=pt}
 }else p[k]=value;
 if(k==='a'&&view.name==='正'&&value!==0){view=viewFor('斜');opts.gravity=true;cameraControls()}
 graphs.delete(track);paint();syncInputs();
}
let inputKey='';
$('#panel').addEventListener('input',e=>{
 const j=e.target.dataset.jump;
 if(j&&m.dyno&&mode===3){
  stop();inputs[j]=+e.target.value;
  e.target.nextElementSibling.textContent=j==='ms'?inputs[j]+' ms':(inputs[j]/100).toFixed(2)+' m/s';
  trial=plan(m.dyno,false,inputs);put('#trial',trialResult(trial,inputs));go(3);return
 }
 if(e.target.id==='offset'){put('#ladderGraph',ladderDiagram(+e.target.value));e.target.nextElementSibling.textContent=e.target.value+' cm';return}
 const k=e.target.dataset.field;if(!k)return;
 if(inputKey!==k){begin();inputKey=k}adjust(k,+e.target.value)
});
$('#panel').addEventListener('change',e=>{
 const k=e.target.dataset.field;
 if(e.target.id==='kind')action(()=>changeHold([...holds[spot].slice(0,3),+e.target.value]));
 if(k){inputKey='';finish();$('[data-field="'+k+'"]')?.focus({preventScroll:true})}
});
function openDialog(title,html,type=''){
 stop();dialog.className=type;
 put('.dialogHead','<h2>'+title+'</h2>'+ctl('close','close','关闭'));
 put('#dialogBody',html);if(!dialog.open)dialog.showModal();$('#dialogBody').scrollTop=0
}
function listGrade(g,search=''){
 openGrade=g;
 const query=search.toLowerCase().trim();
 put('#gradeTabs',grades.map((s,i)=>chip('grade:'+i,i===6?'Dyno':'V'+i,!query&&g===i)).join(''));
 const filtered=catalog.filter(l=>query?([number(l),l.dyno?'Dyno 飞跃 动态跳跃':'',l.title,l.name,l.decision.q,l.decision.variants.map(d=>d.name).join(' '),'V'+l.grade,keywords[l.id-1]].join(' ')).toLowerCase().includes(query):g===l.grade);
 put('#gradeTitle',query?filtered.length+' 节匹配的动画':grades[g]);
 put('#results',filtered.map(l=>{
  const r=record[l.id]||{};return btn('jump:'+l.id,`<span class="num">${number(l)}</span><div><b>${l.name}</b><small>${l.title}</small></div>${r.quiz&&r.solve?I('check',16):l.id===m.id?I('play',16):''}`,hot(l===m))
 }).join('')||'<p>试试「转胯」或 Overhang。</p>')
}
function menu(){
 openDialog('60 课 + 10 节 Dyno',`<input type="search" placeholder="搜索知识点、动作或课号" aria-label="搜索课程" id="search">
 <div class="quick">${[5,24,26,31,61].map(id=>btn('jump:'+id,id===61?'Dyno':id===31?'Overhang':lessons[id-1].name,'quiet')).join('')}</div><div id="gradeTabs" class="tabs"></div><h3 id="gradeTitle"></h3><div id="results"></div>`,'library');
 listGrade(m.grade);$('#search').oninput=e=>listGrade(openGrade,e.target.value)
}
function theory(n=0){
 openDialog('五大攀岩原理',`<p>面对新路线，先看接触，再预测放开之后会怎样。每一步经历准备、移动、稳住。连续动作里，稳住的同时可以开始下一步准备。</p>
 ${principles.map(([name,q,why,label,id],i)=>`<article class="${hot(i+1===n)}"><h3><em>${i+1}</em> ${name}</h3><b>${q}</b><p>${why}</p>${btn('jump:'+id,label+I('arrow',15),'quiet')}</article>`).join('')}
 ${btn('model','依据与模型边界 '+I('info',16),'outline')}${refs}`,'theory');
 if(n)$('#dialogBody').scrollTop=$('article.on').offsetTop-16
}
function log(){
 const count=k=>lessons.filter(l=>record[l.id]?.[k]).length;
 const counts=principles.map((pr,i)=>{
  const a=lessons.filter(l=>l.pr.includes(i+1));
  const completed=a.filter(l=>record[l.id]?.quiz&&record[l.id]?.solve).length;
  return `<div class="bar"><b>${pr[0]}</b><progress max="${a.length}" value="${completed}"></progress><span>${completed} / ${a.length}</span></div>`
 }).join('');
 const miss=catalog.filter(l=>record[l.id]?.miss&&!record[l.id]?.quiz);
 const todo=catalog.find(l=>record[l.id]?.quiz&&!record[l.id]?.solve);
 openDialog('我的学习进度',`<div class="summary">${[['seen','看完动画'],['quiz','答对原理题'],['solve','完成操作题']].map(([k,t])=>`<div><strong>${count(k)}<small> / 60</small></strong><br>${t}</div>`).join('')}</div>
 <h3>五项原理 · 两题都通过的模块</h3>${counts}
 <h3>回看与自测</h3><p>从五项原理各选一道题。点击课名进入，完成后可从进度页继续。</p>
 <div class="quick">${[19,22,5,7,56].map(i=>btn('test:'+i,(record[i]?.quiz?'✓ ':'')+lessons[i-1].name,'outline')).join('')}</div>
 ${miss.length?'<h3>上次没答对</h3>'+miss.map(l=>btn('test:'+l.id,l.name,'outline')).join(' '):''}
 ${todo?'<h3>继续操作题</h3>'+btn('challenge:'+todo.id,todo.name+I('arrow',16),'outline'):''}
 <h3>V0–V5</h3><div class="gridLog">${lessons.map(l=>{const r=record[l.id]||{};return btn('jump:'+l.id,str(l.id),r.quiz&&r.solve?'on':r.quiz||r.seen||r.solve?'part':'',l.name)}).join('')}</div>
 <h3>Dyno 专题 · 两题都通过 ${dynos.filter(l=>record[l.id]?.quiz&&record[l.id]?.solve).length} / 10</h3>
 <div class="gridLog">${dynos.map(l=>{const r=record[l.id]||{};return btn('jump:'+l.id,number(l),r.quiz&&r.solve?'on':r.quiz||r.seen||r.solve?'part':'',l.name)}).join('')}</div>
 <p class="micro">浅色表示已开始，深色表示通过两道题。进度只保存在允许存储的本机浏览器，离线文件与不同网址可能不共享进度。这里反映题目完成情况，无法判定实际攀爬等级。</p>`)
}
function layers(){
 const all={cog:'全身重心',trace:'重心轨迹',gravity:'重力与分量',axis:'接触连线',forces:'接触力估算',labels:'岩点编号',angles:'肘膝角度',xray:'骨架视图',clean:'简洁岩壁'};
 if(m.dyno){delete all.forces;delete all.axis}
 openDialog('显示图层',`<div class="pickLayers">${Object.entries(all).map(([k,s])=>chip('toggle:'+k,(opts[k]?'✓ ':'')+s,opts[k])).join('')}</div><p>正面容易看左右移动，侧面能看离墙方向，俯视更适合看转胯。只有两点时，接触连线表示可能转动的轴。</p><p>接触力箭头指向岩点给人的力。只有模型能近似平衡时才显示。</p><div class="row">${btn('model','模型说明','outline')}${btn('close','完成','primary')}</div>`)
}
function inspectMoment(freeze=false){
 const d=m.decision.variants[version];
 const end=Number.isInteger(d.at)?d.at-.065:d.at;
 if(freeze){go(end);return}
 const lead=m.id===26&&version===1?1.15:m.id===5&&version===3?0:Math.max(0,end-1.25);
 go(lead);pauseAt=end;start()
}
function routeActions(a,i){
 switch(a){
 case 'all':menu();break;
 case 'dyno':openDialog('Dyno · 10 节动画',`<p>从能不能留住一只手开始，逐步看到真正腾空、接点和收摆。每一节都可以改速度、定格和答题。</p>${jumpList(dynos,m,btn)}<p class="micro">${safety}</p>`);break;
 case 'seek':go(+i);break;
 case 'jumpReset':inputs=practiceDefaults();trial=m.jumps[0];panel();go(0);break;
 case 'gradeShot':{
  stop();
  const result=gradeShot(m,time);
  if(result.ok){save('solve');go(result.at)}
  $('#checkShot').dataset.time=time;
  put('#checkShot',`<div class="note ${result.ok?'':'warn'}">${result.ok?'这一帧找对了。':'再看一遍。'}${result.hint}</div>`);break
 }
 case 'grade':$('#search').value='';listGrade(+i);break;
 case 'mode':enter(m.id,+i,+i===1&&mode<3&&time<maxT()?time:0,+i!==1);break;
 case 'jump':enter(+i);break;
 case 'test':enter(+i,4);break;
 case 'challenge':enter(+i,5);break;
 case 'next':enter(m.id+1);break;
 case 'prev':enter(m.id-1);break;
 case 'play':play?stop():start();break;
 case 'speed':speed=+i;controls();break;
 case 'replay':go(0,true);break;
 case 'step':gotoStep(+i);break;
 case 'back':go(time-1/(sec*30));break;
 case 'forward':go(time+1/(sec*30));break;
 case 'guide':enter(m.id,2,0,false);inspectMoment();break;
 case 'version':version=+i;panel();inspectMoment();break;
 case 'beat':go([.94,2.92,4.62,5.54][+i]);break;
 case 'freeze':inspectMoment(true);break;
 case 'clip':inspectMoment();break;
 case 'tryVariant':{
  const d=m.decision.variants[version];
  enter(m.id,3,0,false);track=[copy(d.track[d.at])];holds=copy(d.holds);
  view=viewFor(m.view==='脚'?'斜':m.view);sel=keys.includes(d.focus)?d.focus:'hip';
  layout();paint();toast('从右边的关键姿势开始 · 重置可回到原墙');break
 }
 case 'missing':enter(5,3);routeActions('vary');break;
 case 'answer':
  chosen=+i;stop();
  save(choices[chosen]===m.right?'quiz':'miss');
  panel();go(0,true);break;
 case 'principles':theory(+i);break;
 case 'model':openDialog('力学模型与资料',assumptions+flightNotes+refs);break;
 case 'log':log();break;
 case 'shortcuts':openDialog('怎样使用课堂',`<h3>观察动作</h3><p>在空白处拖动旋转，滚轮缩放，双击画面复位。空格暂停和播放，左右方向键逐帧移动，点步骤定格在该动作末尾。时间轴可以向前或向后拖动。</p><h3>拖动与编排</h3><p>在自由练习中，把人物手脚拖到岩点，或先点选身体部位，再点岩点。拖腰带可移动髋。手脚悬空时可展开方向设置调整离墙距离。转到正面更容易拖动。</p><p>回放前一个动作后再调整，会从该位置继续录制。编辑岩点会重新开始录制。所有练习都在当前页面内进行。</p>${btn('model','关于力学估算','outline')}`);break;
 case 'close':dialog.close();break;
 case 'layers':layers();break;
 case 'toggle':opts[i]=!opts[i];paint();layers();break;
 case 'view':view=viewFor(i);cameraControls();paint();break;
 case 'fit':view=viewFor(edit()?'正':mode===2&&m.id===57?'侧':mode===2&&m.id===26?'正':m.view);cameraControls();paint();break;
 case 'wide':document.body.classList.toggle('wide');cameraControls();resize();break;
 case 'zoom':view.zoom=clamp(view.zoom*(+i>0?1.18:1/1.18),.62,2.6);paint();break;
 case 'vary':case 'reset':
  stop();saved=null;attempt=a==='vary'?attempt+1:0;
  initEditor();
  if(m.id===5&&mode===3){view=viewFor(attempt%4===2?'侧':'正');opts.gravity=attempt%4===2}
  layout();paint();break;
 case 'pose':stop();track=[copy(m.tracks[0][+i+1])];holds=copy(m.holds);time=0;finish();break;
 case 'undo':stop();checkMsg='';if(maxT()){track=track.slice(0,-1);time=maxT();finish()}break;
 case 'custom':stop();editWall=!editWall;spot=0;if(editWall)view=viewFor('正');cameraControls();editor();paint();break;
 case 'select':sel=i;editor();paint();break;
 case 'spot':spot=+i;editor();paint();break;
 case 'place':action(p=>place(p,+i));break;
 case 'release':action(p=>{
  if(on(p[sel]))p[sel]=[p[sel][0],p[sel][1],35,0];
  else place(p,closest(p[sel],holds,Infinity))
 });break;
 case 'heel':action(p=>{const k='heel'+sel;p[k]=p[k]>.5?0:1});break;
 case 'add':if(holds.length>=22)return toast('当前岩壁最多容纳 22 个点');
  action(()=>{spot=holds.length;holds.push([0,128,6,0])});break;
 case 'remove':action(p=>{const removed=holds.splice(spot,1)[0];for(const k of keys)if(same(p[k],removed))p[k]=[...p[k].slice(0,2),24,0];spot=0});break;
 case 'check':{
  stop();time=maxT();paint();
  const ok=mark(puzzle,timePose(),track);
  if(ok)save('solve');
  checkMsg=ok?`<div class="note">达到本题条件。${btn('play','回放我的动作','quiet')}</div>`:`<div class="note warn">${puzzle.advice}</div>`;
  editor();paint();break}
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');
 if(!el)return;
 const [a,i]=el.dataset.act.split(':');routeActions(a,i)
});
function resize(){stage.resize();paint()}
new ResizeObserver(resize).observe(scene);
window.addEventListener('hashchange',startRoute);
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open){document.body.classList.remove('wide');cameraControls()}
 if(dialog.open||e.target.matches('input,select'))return;
 const a={' ':'play',ArrowRight:'forward',ArrowLeft:'back'}[e.key];
 if(a){e.preventDefault();routeActions(a)}
});
function closest(pt,list,maxdist){
 let best=-1;
 list.forEach((p,i)=>{const d=Math.hypot(pt[0]-p[0],pt[1]-p[1]);if(d<maxdist){best=i;maxdist=d}});
 return best
}
function local(e){const r=scene.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
const drags=[...keys,'hip'];
scene.onpointerdown=e=>{
 if(e.target.closest('button,.float')||e.button!==0)return;
 const pt=local(e),zones=stage.handles;
 const hit=edit()?closest(pt,zones.spots,24):-1;
 const limb=edit()&&!editWall?drags[closest(pt,drags.map(k=>zones[k]),23)]:null;
 const k=editWall&&edit()?hit>=0?'hold':'':limb||'';
 if(k==='hold')spot=hit;
 gesture={pt,k,hit,moved:false,old:{...view}};scene.setPointerCapture(e.pointerId)
};
scene.onpointermove=e=>{
 if(!gesture)return;
 const pt=local(e),[dx,dy]=pt.map((n,j)=>n-gesture.pt[j]),{k,old}=gesture;
 if(!gesture.moved&&Math.hypot(dx,dy)<4)return;
 if(!gesture.moved){
  gesture.moved=true;
  if(k){begin();if(k!=='hold')sel=k}
 }
 if(!k){
  view.yaw=clamp(old.yaw+dx*.42,-85,85);view.pitch=clamp(old.pitch+dy*.32,-56,67);
  if(view.name!=='脚')view.name='';cameraControls()
 }else{
  const p=timePose(),target=stage.wall(...pt,k==='hip'?p.z:6);
  if(!target)return;
  const x=clampX(target[0]),y=clampY(target[1]);
  if(k==='hold')changeHold([x,y,6,holds[spot][3]]);
  else if(k==='hip'){p.x=clamp(x,-59,59);p.y=clamp(y,65,159)}
  else{
   const spot=closest(pt,stage.handles.spots,23);
   if(spot>=0)place(p,spot);
   else p[k]=[x,y,max(16,p[k][2]),0]
  }
  graphs.delete(track)
 }
 paint()
};
scene.onpointerup=scene.onpointercancel=e=>{
 if(!gesture)return;
 const {k,moved,hit}=gesture;gesture=null;
 if(!edit())return;
 if(moved&&k)finish();
 else if(!moved){
  if(editWall&&hit>=0)spot=hit;
  else if(!editWall&&k)sel=k;
  else if(!editWall&&hit>=0&&keys.includes(sel))action(p=>place(p,hit));
  editor();paint()
 }
};
scene.ondblclick=e=>{if(!e.target.closest('button'))routeActions('fit')};
scene.addEventListener('wheel',e=>{
 if(!e.ctrlKey&&innerWidth<820)return;
 e.preventDefault();view.zoom=clamp(view.zoom*Math.exp(-e.deltaY*.002),.62,2.6);paint()
},{passive:false});
startRoute()
