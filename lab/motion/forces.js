import {v} from '../src/physics.js';
import {keys,gravity,active} from './core.js';
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const plus=(r,a,n)=>{for(let i=0;i<a.length;i++)r[i]+=a[i]*n};
export function normal(type,foot){
 if(type===2)return v(0,.55,.84).normalize();
 if(type===3||type===10)return v(-1,0,0);
 if(type===4||type===9)return v(1,0,0);
 if(type===5)return v(0,-1,-.42).normalize();
 if(type===7)return v(0,-.38,-1).normalize();
 if(type===6||type===8)return v(0,.58,-.81).normalize();
 return foot?v(0,1,.13).normalize():v(0,1,-.64).normalize()
}
// Directions form a polyhedral approximation, e.g. a positive lip can pull
// inward. No tensile force is available on an ordinary flat foothold.
function cone(type,foot,mu){
 const n=normal(type,foot),side=v(0,0,1).cross(n).normalize(),up=n.clone().cross(side),r=[];
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const dir=n.clone().addScaledVector(side,mu*Math.cos(a)).addScaledVector(up,mu*Math.sin(a));
  if(foot&&type===2)dir.z=Math.max(0,dir.z);
  r.push(dir.normalize())
 }
 if(!foot&&[0,1].includes(type))r.push(v(0,0,-1),v(0,1,0));
 if(foot&&type===8)r.push(v(0,-1,0));
 return r
}
function exact(p,b){
 if(p.a||!keys.every(k=>b.contact[k]&&!p[k][3])||p.L[0]!==p.A[0]||p.R[0]!==p.B[0]||p.L[1]!==p.R[1]||p.A[1]!==p.B[1]||p.R[0]-p.L[0]<1||p.L[1]-p.A[1]<5)return;
 const left=(p.R[0]-b.cog.x)/(p.R[0]-p.L[0]),z=(b.cog.z-6)/(p.L[1]-p.A[1]),f=p.load/100;
 if(left<0||left>1||z<0)return;
 const F={};
 for(const k of keys){
  const side='LA'.includes(k)?left:1-left,foot='AB'.includes(k);
  F[k]=v(0,(foot?f:1-f)*side,(foot?1:-1)*side*z)
 }
 return {F,fit:0,model:'对齐双列'}
}
export function solve(p,b){
 const two=exact(p,b);if(two)return two;
 const g=gravity(p.a),contacts=active(b),F={},cols=[];
 for(const k of contacts){
  F[k]=v();
  const r=b.points[k].clone().sub(b.cog).multiplyScalar(.014);
  for(const dir of cone(p[k][3],'AB'.includes(k),p.mu)){
   const m=r.clone().cross(dir);
   cols.push({k,dir,col:[...dir.toArray(),...m.toArray()]})
  }
 }
 // Nonnegative force coefficients. Fit the three force and three normalized
 // moment equations together. Show feasibility only under the stated cones.
 const init=[...g.toArray(),0,0,0],res=init.slice(),s=1/(.01+cols.reduce((n,c)=>n+dot(c.col,c.col),0));
 let x=cols.map(()=>0),y=x.slice();
 for(let i=0;i<150;i++){
  for(let q=0;q<6;q++)res[q]=init[q];
  cols.forEach(({col},j)=>plus(res,col,y[j]));
  const gain=i/(i+3);
  cols.forEach(({col},j)=>{
   const tmp=Math.max(0,y[j]-s*(dot(res,col)+.0008*y[j]));
   y[j]=tmp+gain*(tmp-x[j]);x[j]=tmp
  })
 }
 for(let q=0;q<6;q++)res[q]=init[q];
 cols.forEach(({k,dir,col},j)=>{plus(res,col,x[j]);F[k].addScaledVector(dir,x[j])});
 return {F,fit:Math.sqrt(dot(res,res)),model:'方向约束'}
}
export function status(p,b,s){
 const misses=keys.filter(k=>b.err[k]>.65);
 if(misses.length)return '目标超出范围 · '+misses.map(k=>({L:'左手',R:'右手',A:'左脚',B:'右脚'})[k]+'差 '+b.err[k].toFixed(1)+' cm').join('，');
 if(active(b).length<2)return '支点太少，无法估算稳定姿势';
 if(s.fit>.045)return '未找到静态平衡 · 换支点或调方向';
 return '模型可平衡 · '+active(b).length+' 个接触'
}
export const share=(F,p)=>+(vertical(F,p)*100).toFixed(1);
export const vertical=(F,p)=>-gravity(p.a).dot(F);
