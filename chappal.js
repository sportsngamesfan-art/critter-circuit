const slipperIcon=`<svg viewBox="0 0 86 150" aria-hidden="true"><g stroke="#26182a" stroke-width="5" stroke-linejoin="round"><path fill="#e04c34" d="M8 43Q7 13 37 8Q76 2 79 39C81 67 66 78 72 112C78 157 9 160 14 114Q20 91 8 43Z"/><path fill="#ffd253" d="M6 37Q7 7 36 4Q72 1 76 35C80 56 61 88 68 107C77 145 10 151 11 107Q17 87 6 37Z"/><path fill="none" stroke="#ee9534" d="M25 101L53 99M26 112L52 110M28 122L48 120"/><path fill="#40dcca" d="M12 83Q13 52 39 30Q66 51 69 78L58 82Q53 56 39 47Q21 63 23 84Z"/></g></svg>`
const throwBtn=action(GI('hud'),'Chappal',launchSlipper)
throwBtn.id='throwBtn';throwBtn.innerHTML=slipperIcon+'<span></span>'
const shoe=document.createElement('div'),pow=document.createElement('div')
shoe.innerHTML=slipperIcon;shoe.id='shoe';pow.id='pow';pow.textContent='THWAP!'
GI('hud').append(shoe,pow)
const stunned=new Float32Array(3)
let nextThrow=0,throwAt=-5,victim=-1,heldThrow=false
function resetSlipper(){
 stunned.fill(0);nextThrow=0;throwAt=-5;victim=-1;shoe.hidden=pow.hidden=true
}
function squeak(hit){
 if(!zs||!Gg)return
 const now=Gg.currentTime
 for(const [delay,start,end,duration,type] of hit?[[0,350,47,.115,'square'],[.06,800,158,.24,'triangle'],[.17,190,510,.13,'sine']]:[[0,320,1350,.15,'sine'],[.14,1350,190,.27,'sine']]){
 const src=Gg.createOscillator(),amp=Gg.createGain(),at=now+delay
 src.type=type;src.frequency.setValueAtTime(start,at);src.frequency.exponentialRampToValueAtTime(end,at+duration)
 amp.gain.setValueAtTime(.001,at);amp.gain.linearRampToValueAtTime(type==='square'?.095:.19,at+.009);amp.gain.exponentialRampToValueAtTime(.001,at+duration)
 src.connect(amp).connect(Gg.destination);src.start(at);src.stop(at+duration+.01)
 }
}
function targetRival(){
 let best=-1,range=38
 f.forEach((car,id)=>{
 const d=car.position.distanceTo(G.position)
 if(cA[id]<finish&&d<range&&cA[id]>=EA-2){range=d;best=id}
 })
 return best
}
function launchSlipper(){
 if(!gA||!v||MA<nextThrow)return
 const id=targetRival();if(id<0)return
 victim=id;throwAt=MA;nextThrow=MA+8;squeak(false)
}
function comicFrame(){
 throwBtn.hidden=!gA
 if(!v||!gA)return
 const press=navigator.getGamepads?.()[0]?.buttons[2]?.pressed
 if(press&&!heldThrow)launchSlipper()
 heldThrow=press
 const ready=MA>=nextThrow
 throwBtn.disabled=!ready||targetRival()<0
 throwBtn.lastChild.textContent=MA<0?'Chappal':!ready?Math.ceil(nextThrow-MA)+' s':throwBtn.disabled?'Get closer':'F · Throw'
 const elapsed=MA-throwAt
 shoe.hidden=victim<0||elapsed>=.47
 pow.hidden=victim<0||elapsed<.47||elapsed>1.16
 if(victim<0||elapsed>1.16)return
 const pt=f[victim].position.clone();pt.y+=1.3;pt.project(A)
 const dx=qQ.clamp(pt.x,-.7,.7)*50,dy=qQ.clamp(-pt.y,-.48,.48)*50
 const u=Math.min(1,elapsed/.47)
 shoe.style.left=50+dx*u+'%';shoe.style.top=50+dy*u+25*(1-u)-29*Math.sin(Math.PI*u)+'%'
 shoe.style.transform='translate(-50%,-50%) rotate('+(profile.still?0:740*u)+'deg) scale('+(1.2-.65*u)+')'
 pow.style.left=50+dx+'%';pow.style.top=44+dy+'%'
 pow.style.transform='translate(-50%,-50%) rotate(-10deg) scale('+(profile.still?1:1+.22*Math.sin((elapsed-.47)*25)*Math.exp(-4*(elapsed-.47)))+')'
}
