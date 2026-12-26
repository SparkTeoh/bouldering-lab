
import {str} from './core.js';
import {icon as I} from '../src/icons.js';

export const safety='这是屏幕模拟。真跳前请先由现场教练评估起跳、接点和落地区，按馆规清空落区并学会安全落地。';
const round=Math.round;
export const number=m=>m.dyno?'D'+str(m.dyno):str(m.id);
export const also=m=>[40,47,48,49,50,56,59,60].includes(m.id)?`<button data-act="jump:${({47:67,48:64,49:68,50:70,56:70})[m.id]||61}" class="jumpTo">看 Dyno · ${({47:'接点时机',48:'起跳方向',49:'减速控摆',50:'手脚协调',56:'手脚协调'})[m.id]||'有支点和全腾空'}${I('arrow',14)}</button>`:'';
export const jumpList=(all,m,btn)=>`<div class="jumpList">${all.map(l=>btn('jump:'+l.id,'<em>'+number(l)+'</em>'+l.title,l===m?'on':'')).join('')}</div>`;
export const practiceDefaults=()=>({dx:0,dy:0,ms:220});
const avg=(v,t)=>round(60*Math.abs(v)/100/t);
export function dynoTheory(m,btn){
 const j=m.jumps[0],u=j.u,T=j.T;
 const item=(title,x)=>`<div><small>${title}</small><b>${x}</b></div>`;
 return `<p class="why">${m.why}</p>
 <div class="infoCard"><div class="overline"><b>重心运动 · 模型时间</b>${btn('model','模型说明 '+I('info',14))}</div>
 <div id="motionReadout"></div></div>
 <div class="row compact">${btn('seek:2','离墙','outline')+btn('seek:2.5',j.paddle?'拍点':'腾空中','outline')+btn('seek:2.998','接触前','outline')+btn('seek:4','减速后','outline')}</div>
 <div class="answer"><b>离墙时</b><div class="stats">
 ${item('向上初速度',(u.y/100).toFixed(2)+' m/s')+item('水平向右',(u.x/100).toFixed(2)+' m/s')+item('偏离竖直向右',Math.round(Math.atan2(u.x,u.y)*180/Math.PI)+'°')+item('示例飞行时间',round(T*1000)+' ms')}
 </div><p>以最低点竖速为零、质量 60 kg 为例，向上净冲量等于质量乘速度变化，约 ${round(.6*u.y)} N·s。若用 ${round(j.press*1000)} ms 完成，平均向上净力约 ${avg(u.y,j.press)} N。手脚合计向上反力还要加上约 589 N 的重力大小。</p>
 <p>${m.dyno===2?'浅沉对照假设只推 140 ms。要取得同样初速度，平均净力要到 '+avg(u.y,.14)+' N。蹲深和实际推力时间不一定成正比。':''}</p>
 <h3>腾空时</h3><p>以离点为起点，竖直位移 = 初始竖速 × 时间 − ½ × 9.81 × 时间²。重力加速度始终向下。横向速度在没有外力时不变。${j.paddle?'第 175 ms 左手短暂接触，示例向右速度改变 '+(j.relay.x/100).toFixed(2)+' m/s。两段分别计算。':''}</p>
 <h3>手碰到点后</h3><p>接触前竖速 ${(j.out.y/100).toFixed(2)} m/s。若把这份速度减至零，所需平均竖直净力的大小约为质量 × 速度变化量 ÷ 减速时间。方向与原速度相反。每根手指的峰值力无法由此得出。</p>
 </div>${btn('mode:3','自己改变速度和减速时间 '+I('arrow',16),'primary')}<p class="micro">${safety}</p>`
}
export function jumpReadout(shot,j,time){
 const f=shot.flight,t=f.t;
 const title=time<=2?time===2?'蹬伸结束':'还在墙上':f.mid?'中继点接触':f.inAir?'空中 '+round(t*1000)+' ms':f.missed?'错过预定位置':'已接触 · 轨迹改由接触力影响';
 const meter=(x,name,val)=>`<g transform="translate(${x},0)"><text x="0" y="13" fill="#506661" font-size="11">${name}</text><text x="0" y="35" font-weight="650" fill="#075e52" font-size="16">${val}</text></g>`;
 const speed=f.velocity||j.out;
 return `<div class="motionLabel">${title}</div><svg viewBox="0 0 278 45" aria-label="当前重心位移与速度">${meter(1,'离点后升高',time<2?'—':(shot.b.cog.y-j.start.y).toFixed(1)+' cm')+meter(105,time<2?'离墙竖速':time>=3?'接前竖速':'竖速',((time<2?j.u:speed).y/100).toFixed(2)+' m/s')+meter(210,'接触',f.count+' 处')}</svg>`
}
export function jumpLab(m,btn,inputs){
 const slider=(k,name,low,high,delta,unit)=>`<label class="slider"><span>${name}</span><input type="range" data-jump="${k}" min="${low}" max="${high}" value="${inputs[k]}" step="${delta}"><output>${k==='ms'?inputs[k]:(inputs[k]/100).toFixed(2)}${unit}</output></label>`;
 return `<div class="overline"><b>${m.dyno===9?'改变拍点后的速度':'改变离墙速度'}</b>${btn('jumpReset','还原示范')}</div>
 <p class="micro">滑杆是相对示范的增减值。手脚动作、伸手时间固定。先看预计接点，再回放。</p>
 ${slider('dx','向右增量',-90,90,5,' m/s')+slider('dy','向上增量',-65,65,5,' m/s')+slider('ms','减速时间',60,400,10,' ms')}
 <div id="trial"></div><div class="row compact">${btn('seek:2.998','对准接点','outline')+btn('replay',I('play',15)+'回放试算','primary')}</div>
 <div id="motionReadout"></div><p class="micro">偏差是同一伸手时刻与预定抓点的几何距离。只让完全对齐的示范继续播放接点动作。实际可以改变伸手时间和姿势，画面不预测成败或受伤。减速时间只改变下方计算。</p><p class="micro">${safety}</p>`
}
export function trialResult(j,inputs){
 const {x,y}=j.offset;
 return `<div class="note ${j.hit?'':'warn'}"><b>${j.hit?'预定时刻对齐':'预定时刻偏差 '+j.gap.toFixed(1)+' cm'}</b>
 <p>${j.hit?'接住后继续观察腰带与补脚。':(Math.abs(x)>.01?(x>0?'偏右 ':'偏左 ')+Math.abs(x).toFixed(1)+' cm　':'')+(Math.abs(y)>.01?(y>0?'偏高 ':'偏低 ')+Math.abs(y).toFixed(1)+' cm':'')}</p></div>
 <p class="micro">若在此刻接住，竖速从 ${(j.out.y/100).toFixed(2)} m/s 减至零，平均竖直净力大小约 <b>${avg(j.out.y,inputs.ms/1000)} N</b>。不含抵消体重所需的力。</p>`
}
const checks=[
 ['找到所有接触刚消失的时刻。',2.01,2.24,'绿圈刚全部消失，身体还在起跳点附近。'],
 ['定格在髋沉到最低、还没开始大幅上升的位置。',.85,1.12,'看腰带转向的瞬间。'],
 ['停在蹬伸的最后一小段，脚还可以从踏点得到力。',1.77,2,'刻度 2 是离墙边界，再晚就没接触了。'],
 ['找出身体仍在空中、横向位移刚过一半的时刻。',2.49,2.72,'水平速度恒定，腾空时间过半时横移就过半了。'],
 ['在右手已接稳、左手还没有补上时暂停。',3,3.68,'观察右手的绿圈，左手应仍在空中。'],
 ['找到双手刚接触、双脚还在空中的时刻。',3,3.26,'两手绿色圈刚出现，身体还没有收摆。'],
 ['停在手即将触点、重心竖速仍为正的最后一段。',2.78,2.999,'靠近第三个刻度左侧，看向上的蓝箭头。'],
 ['停在接点后的第一次摆出，脚还没回墙。',3.6,4.14,'看侧面腰带离墙的距离。'],
 ['找到中间拍点。用下方刻度吸附到最接近的一拍。',2.46,2.54,'中继点在起跳和接住两刻度正中间。'],
 ['定格在右鞋已经踏入、身体尚未大幅蹬伸时。',.91,1.31,'第一拍落脚后、第二拍推起前。']
];
export function jumpQuiz(m,btn,chip){
 return `<div class="tabs">${chip('mode:4','1 · 原理题',false)}${chip('mode:5','2 · 操作题',true)}</div>
 <h2>${checks[m.dyno-1][0]}</h2><p class="why">播放后暂停，或拖动下方时间轴。用左右箭头微调，再检查这一帧。</p>
 <div class="row compact">${[1,2,2.5,3,4].map((n,i)=>btn('seek:'+n,'刻度 '+n,'outline')).join('')}</div>
 <div id="motionReadout"></div><div id="checkShot"></div>
 <div class="row">${btn('replay','重新播放','outline')+btn('gradeShot','检查这一帧','primary')}</div>`
}
export function gradeShot(m,time){
 const [,a,b,hint]=checks[m.dyno-1],ok=time>=a&&time<=b;
 return {ok,hint,at:m.dyno===9&&ok?2.5:time}
}
