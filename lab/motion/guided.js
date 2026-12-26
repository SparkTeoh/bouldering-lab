import {icon as I} from '../src/icons.js';
import {leverForce} from './choices.js';

export const prompt=m=>`<button data-act="guide" class="prompt">${I('compare',20)}<span><small>换一种走法</small>${m.decision.q}</span>${I('arrow',17)}</button>`;
export function compareHTML(m,version,btn){
 const {variants,primary,test}=m.decision,d=variants[version];
 const options=m.id===5?[2,3,1]:variants.slice(1).map((_,i)=>i+1);
 return `<div class="optionRow">${m.dyno?'<div class="duo"><b>'+variants[0].name+'</b><b>'+d.name+'</b></div>':options.map(i=>btn('version:'+i,(m.id===5?'':i===primary?'动作差别':'换个条件')+'<b>'+variants[i].name+'</b>',version===i?'on':'')).join('')}</div>
 ${m.id===5?'<div class="beats">'+['选手点','抬脚','蹬腿','收尾'].map((s,i)=>btn('beat:'+i,'<i>'+[1,3,5,6][i]+'</i> '+s,'beat')).join('')+'</div>':''}
 <div class="guide">
 <div class="overline"><b id="watchAt"></b><span>左右同步</span></div>
 <p id="reason"></p><div class="row compact">${btn('clip',I('play',14)+'只看关键段','outline')+btn('freeze',I('aim',14)+'定格对照','outline')+btn('replay','完整回放','outline')}</div></div>
 <div class="answer"><b>${d.changed?'回到原来的墙':'怎么选更省力'}</b><p>${d.changed?m.decision.why:d.why}</p></div>
 ${m.id===5?ladderHTML(btn):''}
 <div class="watchFor"><b>看动作是否顺畅</b><p>${test}</p></div>
 <div class="row">${btn('mode:1','看力学','outline')+(d.changed?btn('tryVariant','用右边姿势练习 '+I('arrow',16),'primary'):btn('mode:3','换我试 '+I('arrow',16),'primary'))}</div>`
}
export function explainFrame(m,version,step){
 const d=m.decision.variants[version],base=m.steps[step];
 let title='第 '+(step+1)+' 步 · '+base.label;
 let text=base.cue;
 if(m.dyno){title='同步观察 · '+base.label;text=Math.abs(step+.5-d.at)<.95?d.look:base.cue}
 else if(d.cues)text=d.cues[step];
 else if(step+1===Math.floor(d.at)||Math.abs(step+.5-d.at)<.51){
  title='看分歧 · '+base.label;
  text=d.look
 }else if(step+1<d.at)text='先看左边。'+base.cue;
 else if(step===m.steps.length-1)text=d.changed?d.look:base.cue;
 else text='左边接下来这样做。'+base.cue;
 if(m.id===5&&version===2)title=['先选手的高度','让左脚变轻','把左脚放上 L2','让左脚接力','左腿蹬起，比较手和肩','站高以后再换手'][step];
 if(m.id===5&&version===3){
  text=['右画面只让右手先去 R4，左手留 L3。看看两肘各弯了多少。','两边都把髋移向右脚。高低手不对称，松脚前要留意身体会不会旋开。','左鞋落在 L2。这时左手还可留在 L3，不必一次把两手都搬到最高处。','往左把重量交给新脚。此时左手是否好松开，比它放在第几层更重要。','左腿蹬起时，左手顺势去 L4，右脚跟到 R2。','右画面多一次换手，换来较容易的起步。若一高一低会扭开，就先重新安排脚。'][step]
 }
 return [title,text]
}
export function ladderDiagram(d){
 return `<svg viewBox="0 0 314 140" class="ladderModel" aria-label="同一重心偏距下比较两层手点的水平反力">${[192,128].map((h,i)=>{
 const x=14+155*i,y=117-.43*h,c=i?'#aa4b21':'#007563',force=leverForce(d,h),w=force*.38;
 return `<g transform="translate(${x},0)"><path d="M12 21V118h115" stroke="#b6cac2" fill="none" stroke-width="3"/>
 <path d="M12 117L${12+2*d} 76L12 ${y}" stroke="#8fa39c" fill="none" stroke-width="3"/>
 <path d="M${12+2*d} 76V125" stroke="#bd4935" stroke-dasharray="3 2" stroke-width="2"/><circle cx="${12+2*d}" cy="76" r="5" fill="#ffcc45" stroke="#173936"/>
 <path d="M12 ${y}h${w}m-6 -4 6 4 -6 4" stroke="${c}" stroke-width="3" fill="none"/>
 <text x="4" y="13" fill="${c}" font-size="12" font-weight="650">第 ${4-i} 层 · ${force.toFixed(0)} N</text>
 <text x="129" y="${y+4}" font-size="11" text-anchor="end" fill="${c}">${h} cm</text>
 <circle cx="12" cy="${y}" r="3" fill="${c}"/><circle cx="12" cy="117" r="3" fill="${c}"/></g>`
 }).join('')}</svg>`
}
export const ladderHTML=btn=>`<details class="leverBox"><summary>手放得高，究竟省哪一股力？</summary><p>固定双脚、体重和重心偏距，单独换手的高度。手对岩点的水平拉力 × 手脚高差，平衡体重力 × 偏距。</p>
 <div id="ladderGraph">${ladderDiagram(20)}</div>
 <label class="slider"><span>重心偏距</span><input type="range" min="8" max="38" value="20" id="offset"><output>20 cm</output></label>
 <p class="micro">直墙静止、60 kg、手脚接触面等深。箭头为两手合计对点的水平力。偏距相同时，手从 3 换到 4，这股力减约三分之一。竖直分担、肌肉用力和总能耗不能照此换算。上方动画的实际姿势和偏距也在变。</p></details>
 <details class="leverBox"><summary>第二层太高，或缺一颗脚点呢？</summary><p>相邻两层差 64 cm。先看膝能否抬入，再看髋能否移过去。脚放到了却压不上去，就找较低的中间脚。若 L2 消失，可先让左脚接重、右脚上 R2，再向右移髋。</p>${btn('missing','试试缺少 L2 的墙 '+I('arrow',14),'quiet')}</details>`
