// Periodic 2D gradient noise. Integer periods keep opposite texture edges identical.
/** @param {number} x @param {number} z @param {number} period */
function terrainNoise(x,z,period){
 const ix=Math.floor(x),iz=Math.floor(z),dx=x-ix,dz=z-iz
 /** @param {number} i @param {number} j */
 function dot(i,j){
  let h=Math.imul((ix+i)&(period-1),0x1f1f1f1f)^Math.imul((iz+j)&(period-1),0x74bba1b7)^431
  h=Math.imul(h^(h>>>16),0x45d9f3b);h^=h>>>16
  const a=dx-i,b=dz-j
  return (h&4)?(h&1?-a:a)*.7071+(h&2?-b:b)*.7071:(h&1?-1:1)*(h&2?b:a)
 }
 const u=dx**3*(dx*(dx*6-15)+10),v=dz**3*(dz*(dz*6-15)+10)
 return (dot(0,0)*(1-u)+dot(1,0)*u)*(1-v)+(dot(0,1)*(1-u)+dot(1,1)*u)*v
}
/** @param {number} u @param {number} v */
function erodedNoise(u,v){
 const x=u+.086*terrainNoise(4*u,4*v,4)
 const z=v+.086*terrainNoise(4*v-.41,4*u+1.6,4)
 let sum=0,amp=.54
 for(let f=4;f<=128;f*=2){
  const value=terrainNoise(x*f,z*f,f)
  sum+=amp*(value-.23*Math.abs(value))
  amp*=.53
 }
 return sum
}
