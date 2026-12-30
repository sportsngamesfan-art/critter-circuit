// Production builds only. The standalone HTML keeps working offline.
const doctorOnline=location.protocol==='https:'&&location.hostname==='critter-circuit-bramble-island.vercel.app'
let doctorRace=null
function sendDoctor(body){
 if(!doctorOnline)return
 fetch('/api/race-doctor',{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json'},keepalive:true}).catch(()=>{})
}
function doctorStart(){
 if(!doctorOnline)return
 doctorEnd('restart')
 doctorRace={id:crypto.randomUUID(),started:performance.now(),lowFrames:0,samples:0,minFps:240,recoveries:0}
 sendDoctor({kind:'start',id:doctorRace.id,stage,input:navigator.maxTouchPoints>0?'touch':'standard'})
}
function doctorSample(fps){
 if(!doctorRace||MA<0||!v||document.hidden||!Number.isFinite(fps))return
 doctorRace.minFps=Math.min(doctorRace.minFps,fps)
 doctorRace.samples++
 if(fps<24)doctorRace.lowFrames++
}
function doctorEnd(outcome,error){
 if(!doctorRace)return
 const race=doctorRace
 doctorRace=null
 sendDoctor({
  kind:'end',id:race.id,outcome,error,
  elapsed:Math.min(86400,Math.round((performance.now()-race.started)/1000)),
  checkpoints:Math.max(0,gate),recoveries:Math.min(1000,race.recoveries),
  minFps:race.samples?Math.round(race.minFps):null,
  lowFrames:Math.min(86400,race.lowFrames),samples:Math.min(86400,race.samples)
 })
}
if(doctorOnline){
 addEventListener('pagehide',()=>doctorEnd('exit'))
 addEventListener('error',event=>{if(event.error)doctorEnd('error','runtime')})
 addEventListener('unhandledrejection',()=>doctorEnd('error','promise'))
 GI('view').addEventListener('webglcontextlost',()=>doctorEnd('error','webgl'))
}
