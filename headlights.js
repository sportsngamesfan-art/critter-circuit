// Keep the beam in the kart's steering frame, independent of the view camera.
const headlamp=new $E(0xffe2ad,0,34,.31,.64,1.45)
Q.add(headlamp,headlamp.target)
const headlampLenses=[-.32,.32].map(x=>{
 const lens=shape(y,0xffd18c,x,.64,-.98,.104,.065,.045)
 lens.castShadow=false
 lens.material.emissive.setHex(0xffc77a)
 return lens
})
const lampAim=new sC(), lampHeading=new sC()
let lampPower=0,lampMode=0,lampNoticeUntil=0
function headlightsFrame(dt){
 const enabled=lampMode===1||lampMode===0&&darkness.value>.21
 const driving=(v||m==='pause')&&!foot&&!cut
 const desired=enabled&&driving?1:0
 lampPower=profile.still?desired:lampPower+(desired-lampPower)*(1-Math.exp(-dt*9))
 const yaw=b+(driving?.32*steering:0)
 lampHeading.set(Math.sin(b),0,Math.cos(b))
 headlamp.position.copy(G.position).addScaledVector(lampHeading,.94)
 headlamp.position.y+=.65
 lampAim.set(Math.sin(yaw),-.062,Math.cos(yaw))
 headlamp.target.position.copy(headlamp.position).addScaledVector(lampAim,19)
 lampOrigin.value.copy(headlamp.position)
 lampDir.value.set(lampAim.x,0,lampAim.z)
 lampGlow.value=lampPower
 headlamp.intensity=125*lampPower
 for(const lens of headlampLenses)lens.material.emissiveIntensity=.05+3.4*lampPower
}
function cycleHeadlights(){
 lampMode=(lampMode+1)%3
 lampNoticeUntil=performance.now()+2000
}
