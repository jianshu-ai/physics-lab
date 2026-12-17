'use strict'
// Read the public data table and observe ball coordinates emitted to Canvas. No internal state changes.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const {truePeriod}=require('./review-model.cjs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1440,height:900}})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
   const orig=CanvasRenderingContext2D.prototype.ellipse
   const set=CanvasRenderingContext2D.prototype.setTransform
   window.bobs=[]
   CanvasRenderingContext2D.prototype.setTransform=function(...args){
     if(this.canvas.id==='obsCanvas')window.bobs=[]
     return set.apply(this,args)
   }
   CanvasRenderingContext2D.prototype.ellipse=function(x,y,r,h,...rest){
     if(this.canvas.id==='obsCanvas'&&Math.abs(x)>40&&Math.abs(h-r)<.001&&r>16&&r<32)window.bobs.push({x,y,r})
     return orig.call(this,x,y,r,h,...rest)
   }
 })
 await p.goto(pathToFileURL(resolve('物理实验室.html')).href+'#pend')
 const click=s=>p.locator(s).click()
 await click('#waveOpen')
 await click('#waveTrails')
 const shot=async n=>p.screenshot({path:resolve('tests/review/wave-'+n+'.jpg'),quality:91})
 const wait=async()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
 const slide=async(s,v)=>{await p.locator(s).fill(String(v));await wait()}
 const balls=()=>p.evaluate(()=>window.bobs)
 for(const [n,D] of [[15,48],[9,30],[21,60],[21,31]]){
  await slide('#waveCount',n);await slide('#waveSpan',D);await slide('#waveSeek',0)
  const data=await p.locator('#waveTable tr').evaluateAll(rows=>rows.slice(1).map(r=>[...r.cells].map(c=>+c.textContent)))
  assert.equal(data.length,n)
  for(const [i,L,T,k] of data){
    const ref=D/k
    assert(Math.abs(T-ref)<.00051,'周期 '+[i,T,ref])
    const refLength=(ref/truePeriod(1,9.8,35))**2
    assert(Math.abs(L-refLength)<.0007,'摆长 '+[i,L,refLength])
    if(i>1)assert.equal(k,data[i-2][3]+1)
  }
  const start=await balls()
  assert.equal(start.length,n,'initial balls '+JSON.stringify(start.slice(0,2)))
  await click('[data-part="0.5"]');await wait()
  const half=await balls()
  const offsets=half.map((bob,i)=>Math.abs(bob.y-start[i].y))
  assert(offsets.every((dy,i)=>data[i][3]%2?dy>10:dy<.001),'half '+JSON.stringify(offsets))
  if(n===15)await shot('alternating')
  await click('[data-part^="0.333"]');await wait()
  if(n===15)await shot('third')
  await click('[data-part^="0.083"]');await wait()
  if(n===15)await shot('crest')
  const c=await p.locator('#obsCanvas').boundingBox()
  await p.mouse.click(c.x+c.width*start.at(-1).x/1200,c.y+c.height*start.at(-1).y/675)
  await wait()
  assert((await p.innerText('#waveCrossTitle')).includes(String(n)))
  if(n===15){
   await click('#waveFinal')
   await p.locator('#obsState').filter({hasText:'同步归位'}).waitFor({timeout:8500})
   await shot('sync')
  }else await slide('#waveSeek',D)
  const end=await balls()
  assert.equal(end.length,n)
  const delta=Math.max(...end.map((bob,i)=>Math.hypot(bob.x-start[i].x,bob.y-start[i].y)))
  assert(delta<.1,'归位误差 '+delta)
  console.log(n,D,'length and cycle checks OK. final deviation',delta)
 }
 await click('#waveNext');await p.locator('#probeRun').waitFor()
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,380));process.exitCode=1})
