const id=eA
const at=k=>h(_+(stage?Math.min(finish,Math.max(0,k)):k))
const node=stage?Math.max(0,Math.floor(cA[id])):Math.floor(cA[id])
const direction=k=>{const dir=at(k+2).clone().sub(at(k));return Math.atan2(dir.x,dir.z)}
const bend=Math.abs(Math.sin(direction(node+6)-direction(node)))
let speed=(14+id*1.45+(episode<0?(raceLevel??profile.level):chapters[episode][3])*1.6)*(1-.45*bend)
if(MA<stunned[id]&&MA>0)speed=2
let lane=[-2.5,2.5,1.6][id]
if(MA>0)for(let other=0;other<3;other++)if(other!==id&&cA[other]>cA[id]&&cA[other]-cA[id]<5&&Math.abs(lanes[other]-lane)<1.6)lane=lane>0?-2:2
if(MA>0&&iA.position.distanceTo(G.position)<5)lane=lane>0?2.8:-2.8
lanes[id]+=(lane-lanes[id])*.04
pace[id]+=qQ.clamp(speed-pace[id],-.28,.17)
if(MA>0)cA[id]+=pace[id]/(60*Math.max(1,at(node).distanceTo(at(node+1))))
if(stage)cA[id]=Math.min(finish,cA[id])
let kA=(stage?Math.max(0,Math.floor(cA[id])):Math.floor(cA[id]))+_,mA=direction(Math.min(node,finish-2))
;
