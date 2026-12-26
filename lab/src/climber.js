import * as T from 'three';
import {v,mix} from './physics.js';
import {group,material,mesh,oval,aim,line,curve,shell,Y,rng} from './shape.js';

export function climber(parent){
  const skin=material(0xce8258), light=material(0xe6a178),finger=material(0xe4a989);
  const shirt=material(0x157f83),trim=material(0x064753),seam=material(0x25979a);
  const pants=material(0x273448),edge=material(0x172336),patch=material(0x324156);
  const hair=material(0x241a1c),strand=material(0x372627),dark=material(0x141a22);
  const rubber=material(0x242932),ochre=material(0xf39b2c),gold=material(0xffbf47),ice=material(0xe4e7dc);
  const model=group(parent);
  const torso=group(model);
  // Silhouette from pelvis through the rib cage to the shoulders.
  const top=[[1,10,7],[4,14,10],[9,14.6,10.3],[15,13,9.5],[21,12.9,9.3],[26,13.5,9.8],[32,15.4,11],[38,16.3,11.9,0,-.3],[42,17.7,11.5],[46,19,10],[50,20,8],[53,16,7.2],[56.4,6.9,6.1],[57,0,0]];
  const fabric=(p,a,t)=>{p.z+=.34*Math.sin(3*a+p.y*1.25)*Math.max(0,1-Math.abs(p.y-15)/10);p.z-=Math.sin(a)>.9?.44*Math.pow(Math.sin(a),20):0};
  shell(torso,skin,top.slice(6));
  // Racerback singlet and its edge binding.
  function cut(p,a,t,r){
    const ax=Math.abs(Math.cos(a)),back=Math.sin(a);
    const f=Math.max(0,Math.min(1,(p.y-30)/16));
    if(p.y>30){
      const inset=f*(back>=0?.46:.2);
      p.x*=1-inset*ax**.5;
      p.z*=1.05;
      if(back>=0)p.z+=f*1.4*ax;
    }
    fabric(p,a,t,r);
  }
  shell(torso,shirt,top.slice(0,-2).map(([y,x,z])=>[y,x+.5,z+.8]).concat([[55,12,7],[56.3,7,6],[56.5,.2,.2]]),cut,56);
  for(let k of [-1,1]){
    curve(torso,trim,[[15.2*k,32,4],[13.6*k,36,7.9],[10.1*k,41.8,10.7],[8.5*k,46,10.5],[8*k,50.5,8.7],[9*k,54,5],[11*k,54.8,0]],.54);
    curve(torso,seam,[[13*k,9,6.1],[12.8*k,18,5.5],[13.2*k,24,5.6],[15.7*k,32,4.4]],.18);
  }
  curve(torso,trim,[[-8.8,54.5,4],[-5,51,8],[0,50,9.1],[5,51,8],[8.8,54.5,4]],.72);
  // Small screen-printed summit mark.
  for(let i=0;i<2;i++){
    const x=-3+i*2.5,y=39+i*.6;
    line(torso,ice,v(x,y,12.6),v(x+1.9,y+2.7,12.6),.37);
    line(torso,ice,v(x+1.9,y+2.7,12.6),v(x+3.4,y+.25,12.6),.37);
  }
  const pelvis=group(model);
  shell(pelvis,pants,[[-10,1,3],[-8,12.6,9,0,1],[-4,16.8,12,0,1.2],[2,17.6,12.6,0,1],[7.5,16.3,11.5],[10,14.8,11],[10.5,1,1]]);
  shell(pelvis,edge,[[6.2,16.7,11.85],[10.6,15.2,11.6]]);
  shell(pelvis,dark,[[7.4,16.65,12.1],[9.6,15.8,11.98]]);
  for(let k of [-1,1]){
    curve(pelvis,patch,[[k*6,7.4,11.6],[k*8,5.2,12],[k*12.2,4,9.7],[k*15,3,7]],.28);
    line(pelvis,edge,v(k*12,5.4,8.9),v(k*11,10.8,8.7),.72);
  }
  const bag=group(pelvis,5,3,14.8);bag.rotation.set(-.21,.19,-.12);
  line(bag,dark,v(-3,1,-2),v(-4,7,-3.5),1);
  line(bag,dark,v(3,1,-2),v(2,7,-3.5),1);
  shell(bag,ochre,[[-10,0],[-9.4,4.5,3.3],[-7,5.1,3.9],[0,5.9,4.8],[3.7,6,4.7]]);
  shell(bag,rubber,[[-10.15,0],[-9.7,4.6,3.5],[-7.3,5.4,4.1]]);
  shell(bag,dark,[[1.9,6.2,4.9],[3.4,6.5,5.2],[4.1,6.1,4.8],[4,5.5,4.4],[2,0,0]]);
  oval(bag,edge,0,-2.5,4.5,2.1,1.9,.32);
  line(bag,ice,v(-.8,-3,4.85),v(.15,-1.7,4.85),.28);
  line(bag,ice,v(1,-3,4.85),v(.15,-1.7,4.85),.28);
  line(bag,edge,v(-5.5,-5,2),v(-7,5.2,2),.42);
  line(bag,ice,v(-7,4,2),v(-7.5,6.8,2),.61);
  const neck=group(model);
  oval(neck,skin,0,.49,0,5.1,.85,5.2);
  const head=group(model);
  shell(head,light,[[-10.4,.2,.5,0,-5],[-9.5,4.1,4.3,0,-4],[-6.2,6.9,7.6,0,-1.8],[-1,8,9.4,0,-.8],[6,7.8,8.9],[9,6.1,7],[11,.1]]);
  oval(head,skin,0,-2.7,-9.6,1.53,2.35,1.65).rotation.x=.45;
  oval(head,skin,0,-6,-9.1,1.9,.37,.6);
  for(let k of [-1,1]){
    oval(head,skin,k*7.8,-1.8,.6,1.2,2.36,1.65);
    oval(head,gold,k*8.36,-3.35,.68,.58,.59,.54);
    curve(head,hair,[[2*k,0,-9.7],[3.7*k,-.4,-9.3],[5.6*k,.25,-7.85]],.28);
    curve(head,strand,[[1.85*k,1.9,-9.7],[3.6*k,2.25,-9.1],[5.5*k,1.75,-8.2]],.36);
  }
  oval(head,hair,0,3.6,1.9,9,9.65,10.3);
  oval(head,hair,0,1.1,4.4,8.6,9.4,7.1);
  oval(head,hair,0,7.5,-3,8.4,5.5,7.3).rotation.z=-.22;
  const random=rng(9);
  for(let k of [-1,1])for(let i=0;i<10;i++){
    const y=-4+i*1.15;
    curve(head,i%2?strand:hair,[[k*6.9,y,-3],[k*(8.4+random()*.5),y+1,.5],[k*(6.8+.5*random()),y*.8+2,7],[k*3,6.7,10]],.45);
  }
  oval(head,trim,0,9,9,4,4,3.2);
  oval(head,hair,-.6,11.7,11,6.6,5.9,5.65);
  for(let i=0;i<7;i++)oval(head,i%3?hair:strand,4.5*Math.cos(i*.9)-1,11.6+3.25*Math.sin(i*.9),11.6,2.5,2.9,4).rotation.z=i*.9;
  for(let k of [-1,1])curve(head,hair,[[k*6.7,4,-5],[k*8.3,0,-3.2],[k*7.96,-4.6,-2.9],[k*8.1,-7,-2.4]],.39);
  const parts=[-1,1].map(k=>{
    const arm=group(model),forearm=group(model),thigh=group(model),calf=group(model);
    // Bone lengths in cm, circumference profiles vary between joints.
    shell(arm,skin,[[-5,0],[-3,4.7],[0,6.1],[4,6.35],[8,5.64],[13,5.12],[18,4.86],[24,3.8],[27,3.5],[30,3.7],[33,.3]]);
    shell(forearm,skin,[[-3,0],[0,3.78],[4,4.28],[8,4.14],[14,3.46],[21,2.67],[25,2.3],[27,2.31],[28,1.3]]);
    if(k===-1){
      shell(forearm,dark,[[20.7,2.93],[23.6,2.72]]);
      oval(forearm,edge,0,22,2.48,1.78,2,.84);
    }
    const palm=group(model);
    oval(palm,light,0,2.4,-1.5,3.8,5.5,2.25).rotation.x=-.48;
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.73;
      curve(palm,i===3?finger:light,[[x*.84,4,-2],[x,7.2,-3.8],[x,8.6-Math.abs(x)*.24,-6.6],[x,7.1-Math.abs(x)*.24,-8.5]],.94);
    }
    curve(palm,skin,[[-k*2,1,-1],[-k*4,3.1,-2.8],[-k*4.4,4.5,-5.5]],1.38);
    const rumple=(p,a,t)=>{const f=Math.sin(5*a+p.y*.9)*.28*Math.pow(Math.sin(t*Math.PI*1.76),2);p.x+=Math.cos(a)*f;p.z+=Math.sin(a)*f};
    shell(thigh,pants,[[-9,0],[-6,7.8],[-1,10],[7,10.4],[13,9.8],[23,8.6],[29,7.9],[35,7.24],[40,6.65],[44,6.5],[47,5.6],[50,.2]],rumple);
    shell(calf,pants,[[-5,.2],[-3,5.2],[1,6.6],[5,6.46],[10,6.95],[15,6.77],[21,5.8],[26,5.24],[28,5.52],[29,5],[30,.2]],rumple);
    shell(calf,patch,[[27,5.63],[29,5.72],[32.4,5.16],[32.7,3.3]]);
    shell(calf,skin,[[30,4.2],[36,3.49],[41,3.26],[45,3.5],[47,.2]]);
    const foot=group(model);
    // Rubber rand, contrasting heel patch and straps. Local -Z points to the toe.
    oval(foot,dark,0,-4,-3.3,4.95,4.6,10.7).rotation.x=-.19;
    oval(foot,rubber,0,-6.05,-4.2,4.82,2.7,10.75).rotation.x=-.105;
    oval(foot,ochre,0,-2.8,-3.7,5.04,4.3,9.02).rotation.x=-.25;
    oval(foot,dark,0,-4.4,-10,4.72,3.54,5.6);
    oval(foot,dark,0,-3.14,3,4.65,4.78,4.36);
    for(let j=0;j<2;j++)curve(foot,edge,[[-4.72,-3,-3-j*3.2],[-3,.1-j,-3-j*3.2],[.3,.78-j,-3-j*3.2],[4.3,-1.4-j,-3-j*3.2]],1.03);
    curve(foot,gold,[[-3,-3,5.6],[0,-4,7.4],[3,-3,5.6]],.68);
    curve(foot,dark,[[-1,0,4],[0,3.4,5],[1,0,4]],.69);
    return {arm,forearm,thigh,calf,palm,foot};
  });
  return (b)=>{
    torso.scale.setScalar(b.size??1);pelvis.scale.setScalar(b.size??1);
    torso.position.copy(b.hip);
    const z=b.across.clone().cross(b.up).normalize();
    const mat=new T.Matrix4().makeBasis(b.up.clone().cross(z).normalize(),b.up,z);
    torso.quaternion.setFromRotationMatrix(mat);
    pelvis.position.copy(b.hip);pelvis.rotation.z=b.roll??-.1;pelvis.rotation.y=b.yaw??.09;
    aim(neck,b.sc,b.head,true);
    head.position.copy(b.head);head.rotation.set(b.nod??.18,b.look??-.38,-.045);
    b.sides.forEach((s,i)=>{
      const p=parts[i];
      for(const [obj,a,c,len] of [[p.arm,s.arm,s.elbow,30],[p.forearm,s.elbow,s.wrist,26.5],[p.thigh,s.thigh,s.knee,44],[p.calf,s.knee,s.ankle,44]]){
        aim(obj,a,c);obj.scale.y=a.distanceTo(c)/len;
      }
      p.palm.position.copy(s.wrist);p.palm.rotation.z=s.grip??(-s.k*.19);
      p.foot.position.copy(s.ankle);
      const d=s.toe.clone().sub(s.ankle);
      p.foot.rotation.order='YXZ';p.foot.rotation.set(s.free?-.31:0,Math.atan2(-d.x,-d.z),s.k*.12);if(s.shoe)p.foot.rotation.copy(s.shoe);
    });
  };
}
