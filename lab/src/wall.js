import * as T from 'three';
import {v,points} from './physics.js';
import {group,material,mesh,oval,shell,rng} from './shape.js';

const random=rng(37);
function surface(size,paint){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  paint(canvas.getContext('2d'),size);
  const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
  return t;
}
function wallTexture(ctx,size){
  const img=ctx.createImageData(size,size), data=img.data;
  const noise=new Float32Array(size**2);
  // Fractal chalk and sand on the panels.
  for(let step of [1,3,14,80,240]){
    let n=Math.ceil(size/step)+2;
    const map=Float32Array.from({length:n*n},()=>random()-.5);
    for(let y=0;y<size;y++){
      const row=Math.floor(y/step)*n,b=y%step/step;
      for(let x=0;x<size;x++){
        const i=row+Math.floor(x/step),a=x%step/step;
        noise[y*size+x]+=((map[i]*(1-a)+map[i+1]*a)*(1-b)+(map[i+n]*(1-a)+map[i+1+n]*a)*b)*(step===1?20:step<10?7:5);
      }
    }
  }
  for(let i=0;i<noise.length;i++){
    const c=221+noise[i];data[4*i]=c+2;data[4*i+1]=c+1;data[4*i+2]=c-4;data[4*i+3]=255;
  }
  ctx.putImageData(img,0,0);ctx.scale(size/480,size/480);
  function join(x,y,u,w){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,w);ctx.lineWidth=.54;ctx.strokeStyle='#726f6960';ctx.stroke();
    ctx.save();ctx.translate(.22,.29);ctx.strokeStyle='#ffffff8a';ctx.stroke();ctx.restore();
  }
  for(let y of [36,258])join(0,y,480,y);
  for(let x of [48,200,400])join(x,0,x,480);
  join(48,36,200,258);join(400,258,480,158);
  ctx.fillStyle='#a2947e10';ctx.fillRect(200,36,200,222);
  ctx.fillStyle='#75695f0b';ctx.fillRect(0,258,200,222);
  for(let j=0;j<24;j++)for(let i=0;i<24;i++){
    const x=i*20+10*(j%2)+4,y=j*20+11;
    for(const [r,d,col] of [[.99,.26,'#ffffffbb'],[.85,0,'#524e4b80'],[.58,-.12,'#4f4b4696']]){
      ctx.beginPath();ctx.arc(x,y+d,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();
    }
  }
  ctx.fillStyle='#726d6766';
  for(let x of [48,200,400])for(let y=2;y<480;y+=22){
    for(let d of [-2,2]){ctx.beginPath();ctx.arc(x+d,y,.39,0,Math.PI*2);ctx.fill()}
  }
}
const amber=0xf37531,gray=0x92999a,flint=0x737f86;
export function makeWall(root,custom=false){
  const wall=group(root),extras=group(wall);
  const tex=surface(custom?1024:2048,wallTexture);tex.colorSpace=T.SRGBColorSpace;tex.repeat.set(2,2);
  const backdrop=mesh(wall,new T.PlaneGeometry(960,960),material(0xffffff,{map:tex}),-42,107,0);
  backdrop.receiveShadow=true;
  const grain=surface(128,(c,n)=>{
    const data=c.createImageData(n,n);
    for(let i=0;i<data.data.length;i+=4){
      const x=200+random()*55;
      data.data.set([x,x,x,255],i);
    }c.putImageData(data,0,0);
  });
  grain.repeat.set(2.3,1.8);
  const socket=material(0x222228),metal=material(0x999388,{metalness:.54}),hex=material(0x363538);
  const sha=surface(64,(ctx,n)=>{
    const g=ctx.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#281e19ce');g.addColorStop(.5,'#281e1980');g.addColorStop(.8,'#281e1920');g.addColorStop(1,'#281e1900');
    ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
  });
  const shade=new T.MeshBasicMaterial({map:sha,transparent:true,depthWrite:false});
  const plate=new T.PlaneGeometry(1,1);
  const cache=new Map();
  function hold(parent,x,y,rx,ry,height,spin,color,type=0){
    const g=group(parent,x,y,.12);g.rotation.z=spin;
    const shadow=mesh(g,plate,shade,1.2,-1.8,0);shadow.scale.set(rx*3.55,ry*3.68,1);
    const shape=group(g);shape.rotation.x=Math.PI/2;
    if(!cache.has(color))cache.set(color,material(color,{bumpMap:grain,bumpScale:.32,map:grain}));
    const phase=random()*6,phase2=random()*6;
    const rings=type===1?[[0,.84],[.1,.97],[.62,1],[.91,.84],[1,.59],[.96,.33],[.92,0]]:
      [[0,.83],[.14,.99],[.38,1],[.66,.9],[.89,.67],[1,.34],[1,0]];
    const obj=shell(shape,cache.get(color),rings.map(([y,r])=>[y*height,r*rx,r*ry,0,-ry*.23*y]),(p,a,t)=>{
      const f=1+.127*Math.cos(3*a+phase)+.073*Math.cos(2*a+phase2)+.049*Math.sin(5*a+phase+t);
      p.x*=f;p.z*=f;
      p.y*=1-.12*Math.cos(a+phase)*Math.sin(Math.PI*t);
      p.x+=.21*rx*p.z/ry;
    },38,3);
    obj.castShadow=obj.receiveShadow=true;
    const d=height*(type?.94:1);
    const r=rx<10?.88:1.18;
    oval(g,socket,0,ry*.22,d-.13,r*1.22,r*1.22,.25);
    oval(g,metal,0,ry*.22,d,r*.81,r*.81,.21);
    oval(g,hex,0,ry*.22,d+.17,r*.49,r*.49,.13);
    if(rx>12)oval(g,socket,-rx*.46,-ry*.15,d*.83,.47,.47,.38);
    return g;
  }
  function wedge(x,y,w,d,rotation){
    const g=group(extras,x,y,.2);g.rotation.z=rotation;
    const a=[-w,-d,0],b=[w,-.56*d,0],c=[.26*w,d,0],t=[-.05*w,-.05*d,d*.42];
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute([a,b,t,b,c,t,c,a,t].flat(),3));geom.computeVertexNormals();
    const obj=mesh(g,geom,material(0xbcc1bf,{flatShading:true}));obj.receiveShadow=obj.castShadow=true;
    for(const p of [a,b,c])oval(g,socket,p[0]*.94,p[1]*.94,t[2]*.06,.65,.65,.5);
  }
  wedge(-183,179,66,47,.4);wedge(185,39,53,57,-.72);
  // Off-route holds frame the move. Warm holds belong to the current route.
  for(const [x,y,w,d,r,c,t] of [
    [-106,217,11,6,.4,gray],[-149,108,9,7,1.2,flint],[-91,78,11,7,-.88,gray,1],
    [-140,41,18,10,.12,gray],[-74,4,9,6,.66,flint],[-111,153,7,6,-.46,gray],
    [-55,262,17,9,-.31,flint],[-15,237,10,5,.13,custom?gray:amber,1],[75,258,12,9,-.65,gray],
    [132,210,18,12,.77,flint],[93,144,13,7,-.64,gray],[146,125,9,7,.44,gray,1],
    [91,72,9,6,.45,flint],[132,5,13,7,-.66,gray],
    [-206,75,8,8,-.16,gray],[207,180,14,8,-.28,gray],[10,283,15,6,-.19,gray],
    [-112,-22,11,6,-.2,flint],[183,-46,13,9,.1,gray],[-134,262,8,6,-1,gray]
  ])hold(extras,x,y,w,d,Math.min(w*.78,11),r,c,t);
  if(custom)return {hold,extras,backdrop};
  const routes=[0,2].map(i=>{
    const route=group(wall);
    for(const [key,p] of Object.entries(points(i))){
      const foot=key.endsWith('f');
      hold(route,p.x,p.y-(foot?4.8:3.4),foot?8.6:11.5,foot?4.9:7.4,foot?7:8,key==='lh'?.23:key==='rh'?-.34:.08,amber,foot?0:1);
    }
    return route;
  });
  return (lesson,detail)=>{extras.visible=detail;routes[0].visible=lesson!==2;routes[1].visible=lesson===2};
}
