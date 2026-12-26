// Positions are cm in the wall's frame. X right, Y up the wall, Z out of the wall.
import {Vector3} from 'three';
export const v=(x=0,y=0,z=0)=>new Vector3(x,y,z);
export const mix=(a,b,t)=>a.clone().lerp(b,t);
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const rad=Math.PI/180;
const ease=t=>(t=clamp(t))*t*(3-2*t);
export const defaults=[
  {press:60, shift:7, gap:24, angle:0, mass:60},
  {press:68, shift:1, gap:39, angle:0, mass:60},
  {press:66, shift:0, gap:24, angle:25, mass:60, leg:30, method:'back', release:0, mirror:false}
];
export function points(lesson, s) {
  if(lesson===2)return {lh:v(-15,184,6),rh:v(28,169,6),lf:v(-15,37,6),goal:v(46,196,6)};
  return {lh:v(-46,165,6),rh:v(46,198,6),lf:v(-46,51,6),rf:v(46,27,6)};
}
// Intersect two bone-length spheres, choose the point in the preferred bend plane.
export function joint(root,end,a,b,pole){
  const u=end.clone().sub(root), d=u.length();
  u.normalize();
  const n=pole.addScaledVector(u,-u.dot(pole)).normalize();
  const l=clamp((a*a-b*b+d*d)/(2*d),0,a);
  return root.clone().addScaledVector(u,l).addScaledVector(n,Math.sqrt(Math.max(0,a*a-l*l)));
}
export function bodyCenter(b){
  let total=0;
  const sum=v();
  const add=(w,p)=>{sum.addScaledVector(p,w);total+=w};
  add(49.7,mix(b.hip,b.sc,.48));add(8.1,b.head);
  for(const {arm,elbow,wrist,hand,thigh,knee,ankle,toe} of b.sides){
    add(2.8,mix(arm,elbow,.436)); add(1.6,mix(elbow,wrist,.43));add(.6,hand);
    add(10,mix(thigh,knee,.433));add(4.65,mix(knee,ankle,.433));add(1.45,mix(ankle,toe,.45));
  }
  return sum.divideScalar(total);
}
export function pose(lesson,s) {
  const flag=lesson===2, h=points(lesson,s);
  const x=s.shift, inside=flag&&s.method==='inside', swap=flag&&s.method==='swap';
  const gap=inside?36:s.gap, t=flag?s.release:0;
  const reach=ease((t-.05)/.88);
  const hip=v(x,flag?106:98-.12*(gap-23),gap+6);
  const sc=v(flag?x*.66+6+4*reach:x*.45+3,0,flag?(inside?31:24):gap*.38+15);
  sc.y=hip.y+Math.sqrt(51*51-(sc.x-hip.x)**2-(sc.z-hip.z)**2);
  const up=sc.clone().sub(hip).normalize();
  const across=v(1,flag?.12+.10*reach:.13,flag?.11:-.07).normalize();
  const head=sc.clone().addScaledVector(up,17).add(v(1,1,flag?-4:1.8));
  const b={sc,hip,head,up,across,sides:[]};
  for(const k of [-1,1]){
    const left=k<0, free=flag && (left===swap);
    const arm=sc.clone().addScaledVector(across,18*k);
    const thigh=hip.clone().add(v(8.5*k,-1.5*k,0));
    let hand=left?h.lh.clone():flag?mix(h.rh,h.goal,reach):h.rh.clone();
    const lift=(!left&&flag)?Math.sin(reach*Math.PI)*18+2*reach:0;
    hand.z+=lift;
    const wrist=hand.clone().add(v(-k*1.7,-8,6.5));
    const elbow=joint(arm,wrist,30,26.5,v(k*.9,-1.2,flag?1.18:.53));
    let toe,ankle;
    if(free){
      const a=swap?(-65):s.leg;
      const lateral=a-thigh.x+x;
      const dz=(inside?-23:swap?1:16)+3*Math.sin(a*.04);
      ankle=v(x+a,thigh.y-Math.sqrt(Math.max(16,83**2-lateral**2-dz**2)),thigh.z+dz);
      toe=ankle.clone().add(v(a<0?-11:10,-10,-8));
    } else {
      toe=(left||swap?h.lf:h.rf).clone();
      // Shoe points inwards while loading the inside edge.
      ankle=toe.clone().add(v((flag?1:k)*5,7.5,11));
    }
    const knee=joint(thigh,ankle,44,44,free?v(k*.18,-.7,inside?-.14:1):v(k*1.5,.16,flag?-.18:-.38));
    b.sides.push({k,arm,elbow,wrist,hand,thigh,knee,ankle,toe,free});
  }
  b.cog=bodyCenter(b);
  b.anchors=h;
  return b;
}
// Stop the illustrative turn if the other hand or a limb would hit the wall.
// These geometric bounds are not part of the static moment calculation.
function limitTurn(b,angle){
  if(!angle)return 0;
  const axis=b.anchors.lf;
  const checks=[];
  for(const limb of b.sides){
    checks.push([limb.elbow,5],[limb.knee,7.5],[limb.wrist,5],[limb.hand,5.95]);
    if(limb.free)checks.push([limb.toe,6],[limb.ankle,9]);
  }
  const clear=t=>{
    const c=Math.cos(t),s=Math.sin(t);
    return checks.every(([p,r])=>axis.z+(p.z-axis.z)*c-(p.x-axis.x)*s>=r);
  };
  if(clear(angle))return angle;
  let near=0,far=angle;
  for(let i=0;i<14;i++){
    const mid=(near+far)/2;
    if(clear(mid))near=mid;else far=mid;
  }
  return near;
}
export function analyze(lesson,s) {
  const body=pose(lesson,s), {cog,anchors:h}=body;
  const a=s.angle*rad, W=9.81*s.mass;
  if(lesson===2){
    // Only components perpendicular to the hand-foot axis can turn the climber.
    const axis=h.lh.clone().sub(h.lf).normalize();
    const weight=v(0,-W*Math.cos(a),W*Math.sin(a));
    const r=cog.clone().sub(h.lf);
    const tau=r.clone().cross(weight).dot(axis)/100;
    const offset=cog.x-h.lf.x;
    // Illustrative displacement around the two contacts. Analytic quasi-static
    // torque at release is separate from the animation, not a fall prediction.
    const swing=limitTurn(body,-Math.atan2(offset,r.z)*Math.sin(a)*1.65*ease((s.release-.14)/.86));
    return {body,tau,offset,swing,axis,W,mirror:!!s.mirror};
  }
  // Two columns of vertically aligned contacts. In each column the hand carries
  // q of the vertical load and has its own horizontal hand-foot couple. The two
  // couples add up to the gravitational moment about the feet in side view.
  const left=(h.rh.x-cog.x)/(h.rh.x-h.lh.x);
  const q=1-s.press/100;
  const fractions=[left*q,(1-left)*q,left*(1-q),(1-left)*(1-q)];
  const footY=h.lf.y*left+h.rf.y*(1-left);
  const span=(h.lh.y*left+h.rh.y*(1-left)-footY)*Math.cos(a);
  const arm=(cog.z-h.lf.z)*Math.cos(a)+(cog.y-footY)*Math.sin(a);
  // On overhangs hand vertical forces also have a horizontal moment arm.
  const horizontal=W*(arm-q*span*Math.tan(a))/span;
  return {body,left,q,fractions,arm,span,horizontal,W,footY,swing:0,mirror:false};
}
