// Optional asynchronous WebGL timings. Never wait on the driver for a result.
const capturePerf=new URLSearchParams(location.search).has('bench')
const gpuContext=I.getContext(),gpuTimer=capturePerf&&gpuContext.getExtension('EXT_disjoint_timer_query_webgl2')
let pendingTimer=null,runningTimer=false,lastGPU=null,cpuStart=0,cpuTotal=0,cpuCount=0
let slowWindows=0,fastWindows=0
function startBench(){
 cpuStart=performance.now()
 if(!gpuTimer)return
 if(pendingTimer&&gpuContext.getQueryParameter(pendingTimer,gpuContext.QUERY_RESULT_AVAILABLE)){
  const ok=!gpuContext.getParameter(gpuTimer.GPU_DISJOINT_EXT)
  lastGPU=ok?gpuContext.getQueryParameter(pendingTimer,gpuContext.QUERY_RESULT)/1e6:null
  gpuContext.deleteQuery(pendingTimer);pendingTimer=null
 }
 if(!pendingTimer&&cpuCount%10===0){
  pendingTimer=gpuContext.createQuery()
  if(pendingTimer){gpuContext.beginQuery(gpuTimer.TIME_ELAPSED_EXT,pendingTimer);runningTimer=true}
 }
}
function endBench(){
 if(runningTimer){gpuContext.endQuery(gpuTimer.TIME_ELAPSED_EXT);runningTimer=false}
 cpuTotal+=performance.now()-cpuStart;cpuCount++
}
function adaptResolution(rate){
 cpuTotal=cpuCount=0
 if(!v||document.hidden||qualityPreset()===3||profile.fixedResolution){slowWindows=fastWindows=0;return}
 slowWindows=rate<48?slowWindows+1:0
 fastWindows=rate>=58?fastWindows+1:0
 const next=slowWindows>=2?Math.max(.72,scaleFactor-.09):fastWindows>=6?Math.min(1,scaleFactor+.045):scaleFactor
 if(next!==scaleFactor){scaleFactor=next;slowWindows=fastWindows=0;C()}
}
