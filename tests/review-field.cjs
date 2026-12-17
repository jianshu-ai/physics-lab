const {chromium}=require('playwright'),{pathToFileURL}=require('url'),{resolve}=require('path'),assert=require('assert/strict'),fs=require('fs')
const dir=resolve('tests/full-review')+'/',url=pathToFileURL(resolve('物理实验室.html')).href
const mobile=process.argv.includes('mobile'),prefix=mobile?'mobile-':''
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const errors=[],report=[]
 const p=await b.newPage({offline:true,viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile})
 p.on('pageerror',e=>errors.push(e.message.slice(0,160)))
 p.on('requestfailed',r=>errors.push(r.url().slice(0,80)))
 p.setDefaultTimeout(8500)
 const q=s=>p.locator(s),tap=s=>mobile?q(s).tap():q(s).click(),read=s=>q(s).innerText()
 const shot=async name=>{await p.waitForTimeout(220);await p.screenshot({path:dir+prefix+name+'.jpg',quality:91})}
 const check=async()=>assert(await q('#observatory').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await p.goto(url+'#project')
 await tap('#rescueOpen');await check()
 await tap('#dropRate')
 for(let i=0;i<3;i++){
  const txt=await read('#obsTools')
  const h=+txt.match(/海面\s*([.\d]+)/)[1],v=+txt.match(/无人机\s*([.\d]+)/)[1],vx=+(txt.match(/目标\s*([.\d]+)/)?.[1]||0)
  const t=Math.sqrt(2*h/9.8),d=(v-vx)*t
  if(i===0){
   await tap('#dropRun');await q('#dropReplay:enabled').waitFor()
   assert(await q('#dropNext').isHidden())
   assert.match(await read('#dropOutcome'),/偏右/)
  }
  const answer=String(+d.toFixed(1))
  await q('#dropLead').fill(answer)
  await tap('#dropRun');await p.waitForTimeout(i?540:270);await shot('flight-'+i)
  await q('#dropNext').waitFor()
  const msg=await read('#dropOutcome')
  assert(msg.includes(t.toFixed(3))&&msg.includes(Math.abs(d-answer).toFixed(3)))
  report.push({h,v,vx,t,d,answer,msg})
  await shot('land-'+i);await check()
  if(i===2&&!mobile){await tap('#dropReplay');await q('#dropNext').waitFor();assert.equal(await read('#dropOutcome'),msg)}
  await tap('#dropNext')
 }
 await tap('#obsExit')
 await p.goto(url+'#lens')
 await tap('#starsOpen')
 await check()
 for(let i=0;i<3;i++){
  const txt=await read('#obsSide')
  const f=+txt.match(/焦距为\s*([.\d]+)/)[1],tol=+txt.match(/误差须在\s*([.\d]+)/)[1]
  await shot('blur-'+i);await tap('#focusCapture')
  assert(await q('#focusNext').isHidden())
  const delta=Math.floor(tol*20+1e-7)/20
  await q('#focusScreen').fill(String(+(f+delta+.05).toFixed(2)));await tap('#focusCapture')
  assert(await q('#focusNext').isHidden())
  await tap('#focusMinus');await tap('#focusCapture')
  await q('#focusNext').waitFor()
  await q('#focusScreen').fill(String(f))
  await tap('#focusCapture');await q('#focusNext').waitFor()
  await check()
  const msg=await read('#focusResult')
  assert(msg.includes('0.00')&&msg.includes(['月球','木星','土星'][i]))
  report.push({f,tol,msg})
  await shot('sharp-'+i);await tap('#focusNext')
 }
 await tap('#obsExit')
 assert.deepEqual(errors,[])
 fs.writeFileSync(dir+prefix+'field.json',JSON.stringify(report,null,1))
 console.log(prefix,report.length,'field tasks passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,450));process.exitCode=1})
