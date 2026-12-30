import {put,head} from '@vercel/blob'
import {raceEvent} from '../tools/race-doctor-events.mjs'

export default {async fetch(request){
 if(request.method!=='POST')return new Response(null,{status:405,headers:{Allow:'POST'}})
 const origin=request.headers.get('origin')
 if(origin!=='https://critter-circuit-bramble-island.vercel.app'||request.headers.get('sec-fetch-site')==='cross-site'){
  return new Response(null,{status:403})
 }
 if(!request.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:415})
 const stream=request.body?.getReader()
 if(!stream)return new Response(null,{status:400})
 let size=0,body=''
 const decoder=new TextDecoder()
 for(;;){
  const {value,done}=await stream.read()
  if(done)break
  size+=value.byteLength
  if(size>1024){await stream.cancel();return new Response(null,{status:413})}
  body+=decoder.decode(value,{stream:true})
 }
 let event
 try{event=raceEvent(JSON.parse(body+decoder.decode()))}catch{}
 if(!event)return new Response(null,{status:400})
 if(!process.env.BLOB_READ_WRITE_TOKEN)return new Response(null,{status:503})
 event.build=process.env.VERCEL_DEPLOYMENT_ID||'unknown'
 event.recordedAt=new Date().toISOString()
 const path='race-doctor/'+event.id+'/'+event.kind+'.json'
 try{
  await put(path,JSON.stringify(event),{
   access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:false
  })
 }catch(error){
  if(!await head(path).catch(()=>null)){
   console.error('Race Doctor write failed',error.name)
   return new Response(null,{status:503})
  }
 }
 return new Response(null,{status:204})
}}
