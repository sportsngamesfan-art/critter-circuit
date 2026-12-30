export const outcomes=['finish','restart','exit','timeout','error']
export const faults=['runtime','promise','webgl']
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max

export function raceEvent(value){
 if(!value||typeof value!=='object'||typeof value.id!=='string'||!uuid.test(value.id))return null
 const {kind,id}=value
 if(kind==='start'&&integer(value.stage,25)&&['touch','standard'].includes(value.input)){
  return {kind,id,stage:value.stage,input:value.input}
 }
 if(kind!=='end'||!outcomes.includes(value.outcome))return null
 const {outcome,error,elapsed,checkpoints,recoveries,minFps,lowFrames,samples}=value
 if((outcome==='error')!==faults.includes(error))return null
 if(error!==undefined&&!faults.includes(error))return null
 if(!integer(elapsed,86400)||!integer(checkpoints,1000)||!integer(recoveries,1000)||
    !(minFps===null||integer(minFps,240))||!integer(samples,86400)||!integer(lowFrames,samples))return null
 return {kind,id,outcome,error,elapsed,checkpoints,recoveries,minFps,lowFrames,samples}
}
