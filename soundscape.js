// The context and master mute remain owned by Cy. Recycle the same five noise voices.
const soundscapeFrame=(()=>{
 let bed,active=false,previousStep=0,previousLanding=0,elapsed=0,refresh=0
 function init(){
  const noise=Gg.createBuffer(1,Gg.sampleRate*2,Gg.sampleRate)
  const data=noise.getChannelData(0)
  let seed=191
  for(let i=0;i<data.length;i++){
   seed=Math.imul(seed,1664525)+1013904223|0
   data[i]=seed/2147483648
  }
  const mix=Gg.createGain()
  mix.gain.value=0;mix.connect(Gg.destination)
  function voice(hz,q,offset){
   const source=Gg.createBufferSource(),filter=Gg.createBiquadFilter()
   const pan=Gg.createStereoPanner(),amp=Gg.createGain()
   source.buffer=noise;source.loop=true
   filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q
   amp.gain.value=0
   source.connect(filter).connect(amp).connect(pan).connect(mix)
   source.start(0,offset)
   return {gain:amp.gain,hz:filter.frequency,side:pan.pan}
  }
  return {mix:mix.gain,fall:voice(620,.54,0),leaves:voice(1800,.79,.39),
   rain:voice(4600,.71,.83),pad:voice(160,1.15,1.23),scuff:voice(1250,.72,1.7)}
 }
 function aim(voice,p,x,z,radius,level){
  const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),now=Gg.currentTime
  const right=A.matrixWorld.elements
  voice.side.setTargetAtTime((dx*right[0]+dz*right[2])/Math.max(2,d),now,.085)
  voice.gain.setTargetAtTime(level*Math.max(0,1-d/radius)**2,now,.12)
 }
 function tap(voice,level,side,hz,decay){
  const now=Gg.currentTime
  voice.hz.value=hz;voice.side.value=side
  voice.gain.cancelScheduledValues(now)
  voice.gain.setValueAtTime(0,now)
  voice.gain.linearRampToValueAtTime(level,now+.006)
  voice.gain.exponentialRampToValueAtTime(.00001,now+decay)
 }
 return dt=>{
  if(!Gg)return
  if(foot&&v)wE.gain.value=Oh.gain.value=Th.gain.value=0
  const live=zs&&v&&!sheet.open&&!document.hidden
  const step=Math.floor(stride/Math.PI)
  if(live!==active){
   active=live
   if(!bed)bed=init()
   bed.mix.setTargetAtTime(+active,Gg.currentTime,.018)
   previousLanding=landing;previousStep=step;refresh=0
  }
  if(!live)return
  elapsed+=dt;refresh-=dt
  const wet=rainfall.value
  if(refresh<=0){
   refresh=.1
   const p=activePoint()
   let near=farms[0].root.position
   for(const {root} of farms)if(root.position.distanceToSquared(p)<near.distanceToSquared(p))near=root.position
   aim(bed.leaves,p,near.x,near.z,17,(.046+.019*Math.sin(elapsed*2.3))*(1-.53*wet))
   aim(bed.fall,p,724,56,64,.22)
   bed.rain.gain.setTargetAtTime(.052*wet,Gg.currentTime,.18)
  }
  const land=landing>previousLanding
  if(foot&&!cut&&!dueling()&&!air&&(land||step!==previousStep&&gaitSpeed)){
   const side=land?0:step%2?.15:-.15
   const power=land?1.3:Math.abs(gaitSpeed)>4?.89:.72
   tap(bed.pad,.43*power,side,land?112:169+side*125,land?.24:.116)
   tap(bed.scuff,(.09+.049*wet)*power,side,1100+wet*1750,land?.18:.09)
  }
  previousLanding=landing;previousStep=step
 }
})()
