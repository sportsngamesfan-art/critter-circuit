import {list,get} from '@vercel/blob'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {raceEvent,outcomes} from './race-doctor-events.mjs'

export function reviewRaces(records,processed=[],now=Date.now()){
 const races=new Map()
 for(const record of records){
  const event=raceEvent(record),timestamp=Date.parse(record.recordedAt)
  if(!event||!Number.isFinite(timestamp))continue
  const entry=races.get(event.id)||{}
  entry[event.kind]={...event,timestamp}
  races.set(event.id,entry)
 }
 const seen=new Set(processed)
 const plays=[...races.values()].filter(r=>r.start&&!seen.has(r.start.id))
  .sort((a,b)=>a.start.timestamp-b.start.timestamp||a.start.id.localeCompare(b.start.id))
 // A start whose end is missing remains pending for an hour.
 const waiting=plays.findIndex(r=>!r.end&&now-r.start.timestamp<3600000)
 const settled=waiting<0?plays:plays.slice(0,waiting)
 const batches=[]
 for(let i=0;i+50<=settled.length;i+=50)batches.push(settled.slice(i,i+50))
 const alerts=new Map()
 for(const {start,end} of races.values()){
  if(!start||end?.outcome!=='error')continue
  const key=start.stage+'-'+end.error
  const item=alerts.get(key)||{stage:start.stage,error:end.error,count:0}
  item.count++;alerts.set(key,item)
 }
 return {batches,alerts:[...alerts.values()]}
}
export function raceMarkdown(batch,number){
 const outcomesCount=Object.fromEntries([...outcomes,'no recorded end'].map(key=>[key,0]))
 const routes=new Map()
 let recoveries=0,slow=0,samples=0
 for(const {start,end} of batch){
  outcomesCount[end?.outcome||'no recorded end']++
  const route=routes.get(start.stage)||{starts:0,finishes:0,faults:0}
  route.starts++
  if(end?.outcome==='finish')route.finishes++
  if(end?.outcome==='error')route.faults++
  routes.set(start.stage,route)
  recoveries+=end?.recoveries||0
  slow+=end?.lowFrames||0
  samples+=end?.samples||0
 }
 const notes=[]
 if(outcomesCount.error)notes.push('Review the Race Doctor issues for browser errors recorded during these races.')
 if(outcomesCount.timeout)notes.push('Recheck timed objectives and their difficulty before changing race physics.')
 if(outcomesCount['no recorded end'])notes.push('Missing outcomes can be caused by a disconnected tab or lost telemetry.')
 if(samples&&slow/samples>.15)notes.push('More than 15% of sampled seconds ran below 24 FPS. Profile the affected hardware before tuning.')
 if(!notes.length)notes.push('No browser errors, timeouts, missing outcomes, or sustained slow-frame threshold were recorded in this batch.')
 const from=new Date(batch[0].start.timestamp).toISOString()
 const to=new Date(batch.at(-1).start.timestamp).toISOString()
 return [
  '# Race Doctor batch '+number,'','50 race starts from '+from+' to '+to+'.','',
  '| Outcome | Plays |','| --- | ---: |',
  ...Object.entries(outcomesCount).map(([key,value])=>'| '+key+' | '+value+' |'),
  '','| Course ID | Starts | Finishes | Browser errors |','| --- | ---: | ---: | ---: |',
  ...[...routes].map(([key,{starts,finishes,faults}])=>'| '+key+' | '+starts+' | '+finishes+' | '+faults+' |'),
  '','Recoveries '+recoveries+'. Slow samples '+slow+' of '+samples+'.','','## Notes','',...notes.map(note=>'- '+note),''
 ].join('\n')
}
async function githubAlerts(alerts){
 const {GITHUB_TOKEN:token,GITHUB_REPOSITORY:repo}=process.env
 if(!token||!repo||!alerts.length)return
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}
 for(const {stage,error,count} of alerts){
  const title='Race Doctor: '+error+' in course '+stage
  const query=encodeURIComponent('repo:'+repo+' is:issue in:title "'+title+'"')
  const existing=await fetch('https://api.github.com/search/issues?q='+query,{headers})
  if(!existing.ok)throw new Error('Issue lookup failed: '+existing.status)
  if((await existing.json()).items.some(issue=>issue.title===title))continue
  const response=await fetch('https://api.github.com/repos/'+repo+'/issues',{
   method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({
    title,assignees:[repo.split('/')[0]],body:count+' observed '+error+' error(s) in course '+stage+'. Check this course in the deployed build. Client telemetry does not include stack traces or player identifiers.'
   })
  })
  if(!response.ok)throw new Error('Issue creation failed: '+response.status)
 }
}
async function main(){
 if(!process.env.BLOB_READ_WRITE_TOKEN)throw new Error('Configure the BLOB_READ_WRITE_TOKEN Actions secret.')
 const records=[]
 let cursor
 do{
  const page=await list({prefix:'race-doctor/',cursor})
  for(let i=0;i<page.blobs.length;i+=12){
   await Promise.all(page.blobs.slice(i,i+12).map(async entry=>{
    const file=await get(entry.url,{access:'private',useCache:false})
    if(file?.statusCode===200)records.push(await new Response(file.stream).json())
   }))
  }
  cursor=page.hasMore?page.cursor:undefined
 }while(cursor)
 const directory='docs/race-doctor'
 const stateFile=directory+'/state.json'
 const state=JSON.parse(await readFile(stateFile,'utf8'))
 const {batches,alerts}=reviewRaces(records,state.processed)
 await githubAlerts(alerts)
 for(const batch of batches){
  const number=String(++state.batch).padStart(3,'0')
  await mkdir(directory,{recursive:true})
  await writeFile(directory+'/batch-'+number+'.md',raceMarkdown(batch,number))
  state.processed.push(...batch.map(r=>r.start.id))
 }
 if(batches.length)await writeFile(stateFile,JSON.stringify(state,null,2)+'\n')
 console.log(batches.length+' batch report(s), '+alerts.length+' distinct alert group(s)')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await main()
