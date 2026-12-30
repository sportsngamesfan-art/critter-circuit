// Tea-tin chassis. Metres, kg, seconds. Vehicle columns follow the garage order.
const masses=[92,124,80,68,145,85,78,116],
  thrust=[13,12,16,14,11,15,14,12],
  vmax=[20,19,24,21,18,20,25,21],
  springs=[270,330,310,240,285,225,345,255],
  turnGain=[1,.9,.91,1.12,.84,1.07,.95,.98],
  traction=[1,1.1,.9,1,.98,1.05,1.12,1],
  dirt=[.65,.93,.62,.71,.84,.98,.55,.89],
  friction={asphalt:1,grass:.76,sand:.68,mud:.56,gravel:.84,snow:.57,ice:.31,water:.48},
  stroke=new Float32Array(4),
  spin=new Float32Array(4),
  hubs=N.map(node=>node.position.clone()),
  probe=new iQ.Ray({x:0,y:0,z:0},{x:0,y:-1,z:0});
let lastVehicle=-1, lastPose=null, steering=0;
function drive(dt,surface,index,boost){
  const k=masses[index]?index:0, mass=masses[k], pos=P.translation();
  if(k!==lastVehicle){
    buildChassis(mass);P.setTranslation(pos);lastPose=null;
    lastVehicle=k;
  }
  if(!lastPose || Math.hypot(pos.x-lastPose.x,pos.z-lastPose.z,pos.y-lastPose.y)>.001){
    P.setRotation({x:0,y:Math.sin(b/2),z:0,w:Math.cos(b/2)},true);
    P.setAngvel({x:0,y:0,z:0},true);
    steering=0;
  }
  const vel=P.linvel(), rot=P.rotation(), omega=P.angvel(),
    front=new sC(0,0,1).applyQuaternion(rot),
    up=new sC(0,1,0).applyQuaternion(rot),
    right=new sC(1,0,0).applyQuaternion(rot),
    input=MA<0?0:qQ.clamp(KI("KeyA","ArrowLeft")-KI("KeyD","ArrowRight")+wheelSteering,-1,1),
    throttle=MA<0?0:KI("KeyW","ArrowUp")-KI("KeyS","ArrowDown"),
    mu=friction[surface]??1,
    limit=mu===1?vmax[k]:vmax[k]*(dirt[k]+mu*.16);
  j=front.dot(vel);
  steering+=(input-steering)*Math.min(1,dt*16);
  const side=right.dot(vel), speed=Math.abs(j),
    slipAngle=Math.atan2(side,Math.max(2,speed));
  nA=!!(input&&aE.has("Space")&&j>6);
  if(nA) lA=Math.min(1,lA+dt*(.7+Math.abs(slipAngle)));
  else {if(lA>.28)vA=lA*.9; lA=0}
  vA=Math.max(0,vA-dt);
  const extra=MA>=0?((boost?9:0)+(vA?6:0)):0,
    target=throttle<0?-6:throttle*limit+extra,
    torque=thrust[k]*(1.14-.32*Math.min(1,speed/limit)),
    accel=qQ.clamp((target-j)*(throttle||extra?4:1.12),throttle<0&&j>0?-27:-torque,torque+extra*1.6),
    steer=steering*turnGain[k]*(nA?.53:.48)/(1+speed*.115),
    yaw=qQ.clamp(j*Math.tan(steer)/1.38,-2.24,2.24)*Math.sqrt(mu);
  let grounded=0;
  for(let w=0;w<4;w++){
    const hub=hubs[w], arm=right.clone().multiplyScalar(-hub.x).addScaledVector(front,-hub.z),
      mount=arm.clone().add(pos);
    probe.origin={x:mount.x,y:mount.y+.3,z:mount.z};
    const hit=l.castRay(probe,1.02,true,iQ.QueryFilterFlags.ONLY_FIXED);
    stroke[w]=hit?qQ.clamp(.79-hit.timeOfImpact,-.2,.25):-.2;
    const angle=hub.z<0?steer/(1+hub.x*Math.tan(steer)/1.38):0;
    spin[w]-=dt*(j+omega.y*hub.x)/.302;
    N[w].rotation.set(spin[w],angle,0,"YXZ");
    N[w].position.y=hub.y+stroke[w]-.09;
    if(!hit) continue;
    grounded++;
    const heave=vel.y+omega.z*arm.x-omega.x*arm.z,
      lift=qQ.clamp(stroke[w]*springs[k]-heave*18,0,104),
      lateral=-Math.sin(slipAngle)*Math.max(speed,2)*(nA?3.1:15)*mu,
      scale=Math.min(1,lift*mu*traction[k]*1.42/(Math.hypot(accel,lateral)+.01)),
      impulse=front.clone().multiplyScalar(accel*scale).addScaledVector(right,lateral*scale);
    impulse.y=lift;
    mount.y-=.12;
    P.applyImpulseAtPoint(impulse.multiplyScalar(dt*mass/4),mount,true);
  }
  // Anti-roll and yaw assists retain spring response on banked or uneven ground.
  const rate=P.angvel();
  P.setAngvel({
    x:rate.x*.91-up.z*dt*23,
    z:rate.z*.91+up.x*dt*23,
    y:rate.y+(yaw-rate.y)*(grounded?.45:.025)
  },true);
  P.setLinearDamping(.022+.002*speed);
  dynamics.Step(dt,1);
  const after=P.translation()
  const ground=J(after.x,after.z,after.y)
  if(after.y<ground+.24&&ground-after.y<.8){
    after.y=ground+.24
    P.setTranslation(after)
    const velocity=P.linvel()
    velocity.y=Math.max(0,velocity.y)
    P.setLinvel(velocity)
  }
  lastPose=P.translation();
  const orientation=P.rotation();
  front.set(0,0,1).applyQuaternion(orientation);
  b=Math.atan2(front.x,front.z);
  G.position.copy(lastPose).addScaledVector(up,-.4);
  G.quaternion.copy(orientation);
  G.rotateY(Math.PI);
}
