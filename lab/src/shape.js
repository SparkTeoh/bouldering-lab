import * as T from 'three';
import {v} from './physics.js';
export const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group(); g.position.set(x,y,z);parent.add(g);return g;
};
export const material=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.84,...props});
export const mesh=(p,geo,mat,x=0,y=0,z=0)=>{
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m;
};
const ball=new T.SphereGeometry(1,32,20),rod=new T.CylinderGeometry(1,1,1,16);
export function oval(p,m,x,y,z,a,b,c){
  const o=mesh(p,ball,m,x,y,z);o.scale.set(a,b,c);return o;
}
export const Y=v(0,1,0),Z=v(0,0,1),X=v(1,0,0);
export function aim(obj,a,b,scale=false){
  const delta=b.clone().sub(a),d=delta.length();
  obj.position.copy(a);obj.quaternion.setFromUnitVectors(Y,delta.normalize());
  if(scale)obj.scale.y=d;
  return obj;
}
export function line(p,m,a,b,r){
  const o=mesh(p,rod,m);aim(o,a,b,true);o.position.lerp(b,.5);
  o.scale.x=o.scale.z=r;return o;
}
export function curve(p,m,pts,r,n=12){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(t=>v(...t))),n,r,7,false),m);
}
// Smooth lathed surface with elliptical, offset stations, optionally tailored per angle.
export function shell(p,mat,stations,warp=null,N=36,sub=3){
  const pos=[],uv=[],idx=[];
  const profile=new T.CatmullRomCurve3(stations.map(([y,w,d=w])=>v(w,y,d)),false,'catmullrom',.42);
  const offsets=new T.CatmullRomCurve3(stations.map(([y,,,x=0,z=0])=>v(x,y,z)),false,'catmullrom',.42);
  const count=(stations.length-1)*sub;
  for(let i=0;i<=count;i++){
    const t=i/count, r=profile.getPoint(t),o=offsets.getPoint(t);
    for(let j=0;j<N;j++){
      const a=j*Math.PI*2/N, point=v(Math.cos(a)*r.x+o.x,r.y,Math.sin(a)*r.z+o.z);
      if(warp)warp(point,a,t,r);
      pos.push(point.x,point.y,point.z);uv.push(j/N,t);
      if(i){
        const a=(i-1)*N+j,b=(i-1)*N+(j+1)%N;
        idx.push(a,a+N,b,b,a+N,b+N);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();return mesh(p,geo,mat);
}
export function rng(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
