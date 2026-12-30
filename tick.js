if(victim>=0&&MA>=throwAt+.47&&stunned[victim]<=throwAt){stunned[victim]=MA+1.65;pace[victim]*=.18;squeak(true)}
MA+=1/60
const pos=P.translation()
let distance=Infinity,near=CA,roadDist=Infinity
for(let k=0;k<e;k++){
 const p=t[k],d=(p.x-pos.x)**2+(p.z-pos.z)**2
 if(d<distance){distance=d;near=k}
}
CA=near
roadDist=distance
if(stage===25)region=5;else if(!gA || stage){
 roadDist=Infinity
 for(let idx=-1;idx<8;idx++){
 const path=idx<0?pass:island[idx]
 for(let k=0;k<path.length;k+=2){
 const p=path[k],d=(p.x-pos.x)**2+(p.z-pos.z)**2
 if(d<roadDist){roadDist=d;region=Math.max(0,idx)}
 }
 }
 if(!profile.visited.includes(region)){profile.visited.push(region);profile.xp+=25;save()}
}
if(pos.y< -18 || !Number.isFinite(pos.x+pos.y+pos.z)){recover();return}
TA=!stage&&region===0?(xA.find(k=>h(k).distanceTo(G.position)<9)??-1):-1
if(gA && MA>0){
 const next=Math.min(gate+12,finish), before=h(_+next-1),target=h(_+next)
 const forward=target.clone().sub(before).normalize()
 const delta=G.position.clone().sub(target)
 if(delta.lengthSq()<49 && delta.dot(forward)>=0 && forward.dot(P.linvel())>0)gate=next
 const rel=(near-_+e)%e
 EA=gate===finish?finish:Math.min(finish-1,Math.max(gate,rel<=gate+13?rel:gate))
}
surface=roadDist>25?['grass','sand','snow','gravel','sand','mud','grass','gravel'][region]:region===2?(near%55<13?'ice':'snow'):region===3?'gravel':'asphalt'
boosting=MA>=0&&j>1&&fuel>.006&&Boolean(KI('ShiftLeft','ShiftRight'))
fuel=qQ.clamp(fuel+(boosting?-.0058:nA?.004:j>6?.0014:.00045),0,1)
if(MA>0&&Math.abs(j)>3)P.applyImpulse({x:masses[profile.vehicle]*Math.sin(MA*1.43)*[.1,.3,.7,.9,.45,.26,.13,.58][region]/60,y:0,z:0},true);drive(1/60,surface,profile.vehicle,boosting)
;
const corrected=G.position.clone()
if(constrain(corrected,false)){recover();return}
const correction=corrected.sub(G.position)
if(correction.lengthSq()>0){
 const dest=new sC().copy(P.translation()).add(correction)
 P.setTranslation(dest,true);G.position.add(correction)
 const normal=correction.normalize(),vel=P.linvel()
 const intoWall=vel.x*normal.x+vel.z*normal.z
 if(intoWall<0){
  vel.x-=normal.x*intoWall;vel.z-=normal.z*intoWall
  P.setLinvel(vel,true)
 }
}
if(mission&&gA&&MA>35){doctorEnd('timeout');ig();GI('title').textContent='Time expired';GI('resume').hidden=true;GI('result').textContent='Restart to retry the bridge.'}
