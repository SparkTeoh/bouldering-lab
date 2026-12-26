import * as T from 'three';
import {climber} from '../src/climber.js';
import {makeWall} from '../src/wall.js';
import {group} from '../src/shape.js';
import {v,clamp,rad} from '../src/physics.js';
import {keys,names,gravity,on,info,same,holdName,jointAngle} from './core.js';
import {solve,share} from './forces.js';
export const views={'正':[0,0],'斜':[-41,6],'侧':[78,0],'俯':[-12,60],'脚':[38,12]};
export function viewFor(name){return {name,yaw:views[name][0],pitch:views[name][1],zoom:1}}
const orange='#e56024',ink='#193835',green='#007362',white='#fff',red='#d34938',yellow='#ffca48',blue='#217dc9';
export function studio(canvas,layer){
 let renderer,scene,rack,world,dress,setWall,body;
 const camera=new T.OrthographicCamera(-150,150,125,-125,.1,1600);
 const pool=[];
 let w=0,h=0,handles={},toWall;
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(1.8,devicePixelRatio||1));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.autoClear=false;
  scene=new T.Scene();
  rack=group(scene);world=group(rack,0,-110,-10);
  setWall=makeWall(world,true);
  body=group(world);dress=climber(body);
  body.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});
  const hemi=new T.HemisphereLight(0xfffbf6,0xf2e2d5,1.83);
  const sun=new T.DirectionalLight(0xfffaf4,1.92);
  sun.position.set(-182,258,300);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-220,right:220,top:240,bottom:-240,near:1,far:750});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);
  sun.shadow.normalBias=.31;sun.shadow.bias=-.00025;
  const rim=new T.DirectionalLight(0xdeeeff,.98);rim.position.set(197,114,-120);
  scene.add(hemi,sun,rim);
 }catch(e){console.warn('使用投影动画',e);renderer=null;canvas.hidden=true}
 function wallHolds(holds){
  while(pool.length<holds.length){
   const g=group(world);
   const a=setWall.hold(g,0,0,10.5,6.4,8,.04,0xf47734,1);
   const b=setWall.hold(g,0,0,10,6.4,8,0,0xf47734);
   const c=setWall.hold(g,0,0,9,4,8,0,0xe96827,1);
   pool.push([g,a,b,c])
  }
  pool.forEach(([g,a,b,c],i)=>{
   g.visible=i<holds.length;if(!g.visible)return;
   const [x,y,,type]=holds[i],side=[3,4,9,10].includes(type),small=type===1;
   g.position.set(x,y+(type===7||type===5?5:side?0:small?-2:-4),.02);
   g.rotation.z=side?1.57:type===5||type===7?Math.PI:0;
   g.scale.set(small?.65:type===2||type===6||type===11?1.48:1,small?.52:type===2||type===11?1.45:1,1);
   a.visible=type!==2;b.visible=!a.visible;c.visible=type===8;
   c.position.set(15,23,0)
  })
 }
 function resize(){
  w=Math.round(layer.clientWidth);h=Math.round(layer.clientHeight);
  if(renderer&&w&&h)renderer.setSize(w,h,false)
 }
 function draw(scenes,view,opt){
  if(!w||!h)return;
  const split=scenes.length>1,ww=split?Math.floor(w/2):w;
  let out='';
  if(renderer){renderer.setScissorTest(true)}
  for(const [i,shot] of scenes.entries()){
   const {p,b,holds}=shot,angle=p.a*rad;
   let yaw=view.yaw*rad,pitch=view.pitch*rad;
   const side=Math.abs(view.yaw)>65,close=view.name==='脚',top=view.name==='俯';
   const focus=opt.focus,sign=Math.sign(view.yaw)||1;
   const sideAxis=v(1,0,0),zero=v(0,110,10);
   const transform=point=>point.clone().sub(zero).applyAxisAngle(sideAxis,angle);
   const look=transform(v(0,shot.flight?139:opt.id===5?116:115,21));
   if(close)look.copy(transform(b.points[focus==='A'?'A':'B'].clone().add(v(0,9,0))));
   const dir=v(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
   const normal=v(0,0,1).applyAxisAngle(sideAxis,angle);
   if(top||close||view.name==='正')dir.applyAxisAngle(sideAxis,angle);
   else if(dir.dot(normal)<.14)dir.addScaledVector(normal,.14-dir.dot(normal)).normalize();
   camera.position.copy(look).addScaledVector(dir,550);
   camera.up.copy(view.name==='正'||top||close?v(0,1,0).applyAxisAngle(sideAxis,angle):v(0,1,0));
   if(Math.abs(camera.up.dot(dir))>.975)camera.up.set(0,0,1);
   camera.lookAt(look);
   let height=close?104:top?190:shot.flight?333:opt.id===5?265:254;
   if(!close&&!top&&(h<490||split))height+=15;
   if(split&&!close&&!top)height+=Math.min(64,18500/h);
   const span=Math.max(height,(close?98:side?Math.max(148,230*Math.sin(angle)):split?172:201)*h/ww)/view.zoom;
   const width=span*ww/h;
   Object.assign(camera,{left:-width/2,right:width/2,top:span/2,bottom:-span/2});
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
   const P=point=>{const n=transform(point).project(camera);return [(n.x+.5*2)*ww*.5,(1-n.y)*h*.5]};
   if(renderer){
    rack.rotation.x=angle;
    setWall.extras.visible=!opt.edit&&!split&&!close&&!side&&!opt.clean&&view.zoom>.79;
    wallHolds(holds);
    dress(b);
    body.visible=!opt.xray;
    renderer.setViewport(i*ww,0,ww,h);renderer.setScissor(i*ww,0,ww,h);
    renderer.clear();renderer.render(scene,camera)
   }
   if(!i){
    const origin=P(v()),unitX=P(v(1,0,0)),unitY=P(v(0,1,0));
    const [a,c]=unitX.map((n,j)=>n-origin[j]),[d,e]=unitY.map((n,j)=>n-origin[j]);
    toWall=(x,y,z=6)=>{
     const off=P(v(0,0,z)),u=x-off[0],r=y-off[1];
     if(Math.abs(a*e-d*c)<.01)return null;
     return [(u*e-d*r)/(a*e-d*c),(a*r-u*c)/(a*e-d*c)]
    };
    handles={spots:holds.map(h=>P(v(...h))),...Object.fromEntries([...keys,'hip'].map(k=>[k,P(b.points[k])]))}
   }
   out+=overlay(ww,h,shot,P,{...opt,side,top,close,split,flat:!renderer,px:h/span,idx:i},i*ww)
  }
  layer.innerHTML=out
 }
 resize();
 return {draw,resize,flat:!renderer,get handles(){return handles},wall:(...p)=>toWall?.(...p)}
}
function overlay(w,h,shot,P,o,offset){
 const {p,b,holds,track,time,caption}=shot,small=w<470,tiny=w<300,focus=o.focus,details=o.details;
 const measure=info(b,p),axes=shot.measure?.axis||measure.axis;
 const scale=o.px,com=P(b.cog);
 let a='';
 function line([x,y],[u,z],c=ink,width=2,dash='',alpha=1){
  a+=`<path d="M${x} ${y}L${u} ${z}" stroke="${c}" fill="none" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round" opacity="${alpha}"/>`
 }
 function ring([x,y],r,c,fill='none',lw=2,dash=''){
  a+=`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${lw}" stroke-dasharray="${dash}" fill="${fill}"/>`
 }
 function arrow(s,t,c=green,lw=3){
  const angle=Math.atan2(t[1]-s[1],t[0]-s[0]);
  if(dist(s,t)<4)return;
  line(s,t,'#ffffffe0',lw+2.5);line(s,t,c,lw);
  a+=`<path d="M-8 -4 1 0 -8 4Z" fill="${c}" stroke="${c}" stroke-linejoin="round" transform="translate(${t[0]},${t[1]}) rotate(${angle/rad})"/>`
 }
 function label([x,y],s,c=ink,bg='#fffffff2',f=12){
  const d=Array.from(s).reduce((a,z)=>a+(z.charCodeAt(0)>255?1:.62),0)*f+15,r=d/2;
  x=clamp(x,r+3,w-r-3);y=clamp(y,14,h-14);
  a+=`<g transform="translate(${x},${y})"><rect x="${-r}" y="${-f/2-5}" width="${d}" height="${f+10}" rx="6" fill="${bg}"/><text text-anchor="middle" fill="${c}" y="${f*.34}" font-weight="650" font-size="${f}">${s}</text></g>`
 }
 const add=([x,y],u,r)=>[x+u,y+r],dist=([x,y],[u,r])=>Math.hypot(x-u,y-r);
 if(o.flat){
  for(const pt of holds){
   const q=P(v(...pt));line(add(q,-8*scale,3*scale),add(q,8*scale,3*scale),orange,10*scale);
   ring(add(q,0,3*scale),1.4*scale,'#95431a','#643511',0)
  }
 }
 if(o.flat||o.xray){
  const limb=(s,t,c,size)=>{line(P(s),P(t),'#ffffffba',size*scale+2);line(P(s),P(t),c,size*scale)};
  limb(b.hip,b.sc,green,22);ring(P(b.head),10*scale,ink,'#db9468');
  for(const s of b.sides){
   limb(b.sc,s.arm,green,13);limb(s.arm,s.elbow,'#c47954',9);limb(s.elbow,s.hand,'#df9468',7);
   limb(b.hip,s.thigh,ink,14);limb(s.thigh,s.knee,ink,14);limb(s.knee,s.ankle,'#32475a',10);limb(s.ankle,s.toe,'#dd8412',8);
   for(const q of [s.arm,s.elbow,s.thigh,s.knee,s.ankle])ring(P(q),4,ink,white,1.5)
  }
 }
 if(o.labels&&!o.close&&!o.side&&(!tiny||o.id===5)){
  for(const [j,pt] of holds.entries()){
   const q=P(v(...pt)),k=pt[0]>0?1:-1;
   if(q[1]<16||q[1]>h-16||q[0]<0||q[0]>w)continue;
   const tag=holdName(o.id,pt,j);
   if(o.edit&&!keys.some(k=>b.contact[k]&&same(p[k],pt)))ring(q,11,orange,'#ffedd54a',2,'3 3');
   if(o.edit&&o.spot===j)ring(q,19,green,'#00887521',3);
   label(add(q,k*(o.edit?31:Math.min(scale*15+14,48)),o.edit?-5:5),tag,o.edit&&o.spot===j?white:ink,o.edit&&o.spot===j?green:'#ffffffe0',small?10:12)
  }
 }
 if(o.trace&&track.length>1){
  const n=shot.trail?.length-1;
  for(let i=1;i<=n;i++){
   const path=shot.trail;
   if(!path)break;
   const pt=P(path[i]),pr=P(path[i-1]),past=i/n<=time/(track.length-1);
   if(past)line(pr,pt,'#ffca48',3.8);
   else if(i%2)line(pr,pt,'#fff',2.5)
  }
 }
 if(o.axis&&axes){
  const [k,r]=axes,u=P(b.points[k]),z=P(b.points[r]);
  line(u,z,white,4,'6 5');line(u,z,blue,2.5,'6 5');
  for(const t of [u,z])ring(t,7,blue,'#fff8');
  if(!tiny){const mid=[(u[0]+z[0])/2,(u[1]+z[1])/2];line(mid,add(mid,-54,-20),blue,1.6);label(add(mid,-73,-23),'支撑轴',white,blue)}
 }
 if(o.gravity){
  const g=gravity(p.a);
  const at=dir=>P(b.cog.clone().addScaledVector(dir,Math.min(51,100/scale)));
  const down=at(g);
  if(o.side&&[1,18,21,32,35].includes(o.id)){
   const q=P(b.points.A),d=add(com,0,q[1]-com[1]);
   line(com,d,red,2,'5 5');line(d,q,ink,2,'4 3');
   label(add(d,(q[0]-d[0])/2,-14),'力臂 '+Math.round(Math.abs((b.cog.z-b.points.A.z)*Math.cos(p.a*rad)+(b.cog.y-b.points.A.y)*Math.sin(p.a*rad)))+' cm')
  }
  if(!shot.flight&&((o.side&&![1,18,21,32,35].includes(o.id))||o.components)){
   const along=at(v(0,g.y,0)),away=at(v(0,0,g.z));
   line(along,down,blue,1.3,'3 4');line(away,down,green,1.3,'3 4');
   arrow(com,along,blue);arrow(com,away,green);
   if(!tiny&&dist(com,away)>18)label(add(away,away[0]<com[0]?-25:25,-14),(g.z<0?'向墙 ':'离墙 ')+Math.round(Math.abs(g.z)*100)+'%',white,green);
   if(!tiny&&dist(com,along)>25&&dist(along,down)>15)label(add(along,24,12),'沿墙 '+Math.round(-g.y*100)+'%',white,blue)
  }
  arrow(com,down,red,3.3);
  if(!tiny&&dist(com,down)>20)label(add(down,-12,15),'重力',white,red)
 }
 if(o.forces&&!shot.flight){
  const result=shot.result||solve(p,b);
  if(result.fit<=.045)for(const [k,f] of Object.entries(result.F)){
   const q=P(b.points[k]),t=P(b.points[k].clone().addScaledVector(f,Math.min(94,178/scale)));
   arrow(q,t,green);
   if(!tiny&&f.length()>.025)label(add(t,'LA'.includes(k)?-21:21,-5),share(f,p)+'%',white,green,11)
  }
 }
  if(shot.follow&&!o.close&&!o.gravity){
  const line3=shot.follow,n=line3.length-1,end=Math.floor(time/(track.length-1)*n);
  for(let i=1;i<=n;i++){
   const q=P(line3[i]),u=P(line3[i-1]);
   if(dist(q,u)<.2)continue;
   if(i<=end){line(u,q,white,4);line(u,q,o.idx?'#9b562c':green,2.4)}
   else if(i%2)line(u,q,ink,1.6,'',.5)
  }
 }
 if(shot.measure){
  const {from,to,metric}=shot.measure;
  if(from&&to&&!o.close){
   const x=P(from),y=P(to);
   if(metric==='level'){
    const u=Math.max(x[0],y[0])+Math.min(23,w*.07),v=[u,x[1]],z=[u,y[1]];
    line(x,v,green,1.8,'3 3');line(y,z,green,1.8,'3 3');
    arrow(v,z,o.idx?'#ac5221':green,2.5);ring(x,5,white,green)
   }else{
    line(x,y,white,4,'5 4');line(x,y,'#834318',2,'5 4');ring(y,7,'#af511a','#ffedc444',2.5)
   }
  }
  if(['arms','arm','leg','knee'].includes(metric))for(const [i,s] of b.sides.entries()){
   if((metric==='arm'||metric==='leg')&&!i||metric==='knee'&&i)continue;
   const pts=(['arms','arm'].includes(metric)?[s.arm,s.elbow,s.wrist]:[s.thigh,s.knee,s.ankle]).map(P);
   for(let j=0;j<=1;j++){line(pts[j],pts[j+1],white,5);line(pts[j],pts[j+1],green,2.7)}
   ring(pts[1],5,white,green)
  }
  if(['feet','count','hand','foot','footH'].includes(metric)){
   const keysSeen=metric==='count'?keys:metric==='hand'?['R']:metric==='feet'?['A','B']:['B'];
   for(const k of keysSeen){
    const pt=P(b.points[k]);ring(pt,10,white,'none',5);ring(pt,10,b.contact[k]?green:orange,'none',3,b.contact[k]?'':'3 4')
   }
  }
  if(o.close&&['pitch','shoe','roll'].includes(metric)){
   const s=b.sides[1],ankle=s.ankle;
   const q=dy=>P(ankle.clone().add(v(0,-7,dy).applyEuler(s.shoe)));
   line(q(7),q(-12),white,5);line(q(7),q(-12),green,2.5);ring(q(7),4,white,green);
  }
 }
 if(shot.flight){
  const f=shot.flight;
  for(const [j,pt] of f.targets.entries()){
   const q=P(v(...pt));ring(q,Math.max(10,12*scale),white,'none',4);
   ring(q,Math.max(10,12*scale),f.missed?red:green,'none',2.6,'4 4')
  }
  if((f.inAir||f.mid)&&f.velocity){
   const to=P(b.cog.clone().addScaledVector(f.velocity,.20));
   arrow(com,to,blue,3.5);
   if(f.mid){
    const q=P(b.points.L);ring(q,16,white,'none',4);ring(q,16,green,'none',2.5);
    label(add(q,-15,-28),'左手拍点',white,green,11)
   }
  }
  if(f.missed){
   const q=P(v(...f.targets[0]));
   line(P(b.points.R),q,red,2.4,'4 4');label(add(q,0,-23),'偏差 '+f.gap.toFixed(1)+' cm',white,red)
  }
  for(const k of keys)if(b.contact[k])ring(P(b.points[k]),8,green,'#ffffff70',2.5)
 }
 if(o.cog||o.gravity||o.axis){ring(com,6.7,ink,yellow,2);ring(com,2,ink,ink,1)}
 if(o.edit){
  for(const k of [...keys,'hip']){
   const q=P(b.points[k]),r=k===o.sel?16:11;
   ring(q,r,white,'#fff3',3.5);ring(q,r,k===o.sel?orange:green,'none',2.2);
   if(!tiny||o.sel===k){
    const shift=o.side&&k!=='hip'?('LA'.includes(k)?-22:22):0;
    label(add(q,shift,k==='hip'?24:23),names[k],white,k===o.sel?orange:ink,11)
   }
  }
 }else if(!details&&!(focus==='cog'&&(o.gravity||shot.flight))){
  const t=P(b.points[focus]),s=tiny?10:focus==='hip'?21:17;
  if(!o.split&&!shot.flight&&!tiny&&!(o.gravity&&o.side)&&!(o.forces&&w<520)&&!(o.labels&&keys.includes(focus)&&w<510)){
   const side=t[0]>w/2?1:-1,sign=focus==='A'||focus==='B'?-1:1;
   const target=add(t,side*Math.min(115,w*.21),sign*(o.labels?48:22));
   if(!o.close||focus==='B'||focus==='A'){
    line(add(t,side*s,0),target,white,3);line(add(t,side*s,0),target,green,1.6);
    label(target,names[focus],white,green,12)
   }
  }
  ring(t,s,white,'#ffffff12',4);ring(t,s,green,'none',2.6);
  if(shot.next&&!shot.measure&&!shot.flight){
   const q=P(shot.next.points[focus]);
   if(dist(q,t)>s+14){
    line(t,q,white,3,'4 6');line(t,q,orange,2,'4 6');
    ring(q,9,orange,'#fff6',2.5)
   }
  }
 }
 if(focus==='hip'&&[23,24,36].includes(o.id)){
  const xz=v(Math.cos(b.yaw),0,-Math.sin(b.yaw));
  const q=P(b.hip.clone().addScaledVector(xz,18)),r=P(b.hip.clone().addScaledVector(xz,-18));
  line(r,q,white,5);line(r,q,orange,3);ring(q,6,white,orange);ring(r,6,white,ink)
 }
 if(o.angles){
  for(const s of b.sides){
   for(const [r,j,e] of [[s.arm,s.elbow,s.wrist],[s.thigh,s.knee,s.ankle]]){
    const q=P(j);
    if(q[0]<0||q[0]>w||q[1]<0||q[1]>h)continue;
    ring(q,4,white,ink);
    label(add(q,s.k*28,-14),jointAngle(r,j,e)+'°',white,ink,11)
   }
  }
 }
 if(o.id===43&&o.close&&p.B[2]<9&&p.tipB>=38){
  const ankle=b.sides[1].ankle,tip=ankle.clone().add(v(0,-2,-13).applyEuler(b.sides[1].shoe));
  arrow(P(b.points.B),P(b.points.B.clone().add(v(0,14,0))),green);
  arrow(P(tip),P(tip.clone().add(v(0,-14,0))),blue)
 }
 for(const k of keys)if(b.err[k]>.65&&on(p[k])){
  const q=P(v(...p[k]));line(P(b.points[k]),q,red,3,'4 4');ring(q,8,red);
  label(add(q,0,23),'差 '+b.err[k].toFixed(1)+' cm',white,red)
 }
 if(o.id===5&&!o.edit&&!o.close&&!o.side&&!o.top&&!o.split&&!details&&w>640){
  const x=w-155;
  const forces=shot.result;
  const amount=k=>!forces?.F[k]?'离开':forces.fit>.045?'—':share(forces.F[k],p)+'%';
  const data=[['左脚','+'+Math.max(0,Math.round(p.A[1]-20))+' cm'],['腰带','+'+Math.max(0,Math.round(p.y-track[0].y))+' cm'],['左脚',amount('A')],['右脚',amount('B')]];
  a+='<g transform="translate('+x+' 80)"><rect width="134" height="169" rx="12" fill="#ffffffed"/><path d="M12 83H122" stroke="#d7e1dc"/>';
  for(const [i,s] of ['升高距离','竖直支撑 · 估算'].entries())a+='<text x="13" y="'+(21+i*84)+'" font-size="11" fill="#4d605c">'+s+'</text>';
  data.forEach(([k,value],i)=>{
   const y=45+i*23+(i>=2?38:0);
   a+='<text x="13" y="'+y+'" fill="#526760" font-size="12">'+k+'</text><text x="121" y="'+y+'" text-anchor="end" fill="#006654" font-size="14" font-weight="650">'+value+'</text>'
  });
  a+='</g>'
 }
 if(o.split){
  label([w/2,tiny?17:23],caption,white,o.idx?ink:green,tiny?11:13);
 }
 return `<svg width="${w}" height="${h}" style="position:absolute;left:${offset}px;top:0;${offset?'border-left:2px solid white':''}" aria-hidden="true">${a}</svg>`
}
