// Tap only the program's Web Audio output; no microphone or user audio.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:980}})
 let errors=[]
 page.on('pageerror',e=>{console.log(e.stack.slice(0,360));errors.push(e.message)})
 await page.context().setOffline(true)
 await page.addInitScript(()=>{
   let connect=AudioNode.prototype.connect
   window.pcm=[]
   AudioNode.prototype.connect=function(target,...rest){
     if(target===this.context.destination&&!window.tap){
       const ctx=this.context,proc=ctx.createScriptProcessor(512,1,1)
       window.tap=proc;window.hz=ctx.sampleRate
       proc.onaudioprocess=e=>pcm.push(...e.inputBuffer.getChannelData(0))
       connect.call(this,proc);connect.call(proc,target)
     }
     return connect.call(this,target,...rest)
   }
 })
 await page.goto(pathToFileURL(path.resolve('物理实验室.html')).href+'#tone')
 await page.click('#listen')
 const checks=[]
 for(let i=0;i<12;i++){
  const f=i%2?220:440
  await page.evaluate(f=>{pcm.length=0;update(0,f)},f)
  await page.waitForFunction(()=>pcm.length>=hz*.54)
  const answer=await page.evaluate(f=>{
   const data=pcm.slice(-Math.round(hz*.24))
   let best=0,peak=0
   for(let bin=-60;bin<=60;bin++){
     const center=f+bin*.2,w=center*2*Math.PI/hz
     let x=0,y=0
     for(let j=0;j<data.length;j++){
       let v=data[j]*(.5-.5*Math.cos(2*Math.PI*j/(data.length-1)))
       x+=Math.cos(j*w)*v;y+=Math.sin(j*w)*v
     }
     if(Math.hypot(x,y)>peak){peak=Math.hypot(x,y);best=center}
   }
   return {target:f,best,amplitude:peak*4/data.length}
  },f)
  checks.push(answer)
 }
 require('fs').writeFileSync('tests/full-review/pitch.json',JSON.stringify(checks,null,1))
 console.log('peak frequency measurements',checks.length,'max abs deviation Hz',Math.max(...checks.map(x=>Math.abs(x.best-x.target))))
 assert(checks.every(x=>x.amplitude>.005&&Math.abs(x.best-x.target)<=1))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1})
