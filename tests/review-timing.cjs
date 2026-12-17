const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(7000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
   window.notesPlayed=[]
   const start=OscillatorNode.prototype.start
   OscillatorNode.prototype.start=function(...args){window.notesPlayed.push(this.frequency.value);return start.apply(this,args)}
 })
 await p.goto(pathToFileURL(resolve('物理实验室.html')).href+'#pend')
 await p.tap('#pendEnergy summary')
 await p.locator('#pendEnergy p').first().waitFor()
 await p.screenshot({path:'tests/review/energy.jpg',quality:90})
 await p.tap('#pendEnergy summary')
 await p.fill('#num0','1.6')
 await p.press('#num0','Tab')
 await p.tap('[data-world="moon"]')
 const then=await p.evaluate(()=>performance.now())
 await p.locator('[data-path="demo"]').waitFor()
 const elapsed=await p.evaluate(()=>performance.now())-then
 const half=Number(await p.innerText('#z span'))/2
 console.log('1x lunar half period, wall / physics',elapsed/1000,half)
 assert(Math.abs(elapsed/1000-half)<.4)
 await p.tap('#waveOpen')
 await p.waitForTimeout(300)
 const events=()=>p.evaluate(()=>window.notesPlayed.length)
 assert.equal(await events(),0)
 await p.tap('#obsAudio')
 await p.waitForTimeout(750)
 const n=await events()
 assert(n>1)
 await p.tap('#obsAudio')
 const after=await events()
 await p.waitForTimeout(380)
 assert.equal(await events(),after)
 console.log('synth events only while enabled',n)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,360));process.exitCode=1})
