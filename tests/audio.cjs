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
 const wait=n=>page.waitForTimeout(n)
 const shot=name=>page.screenshot({path:'tests/'+name+'.jpg',quality:91})
 const click=s=>page.click(s,{timeout:4000})
 const scene=s=>page.evaluate(s=>choose(s),s)
 const clear=()=>page.evaluate(()=>pcm.length=0)
 const stats=(ms=180)=>page.evaluate(ms=>{
   let a=pcm.slice(-Math.floor(ms*hz/1000)),rms=Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length)
   let peaks=[];for(let i=1;i<a.length;i++)if(a[i-1]<0&&a[i]>=0)peaks.push(i)
   let f=peaks.length>1?hz*(peaks.length-1)/(peaks.at(-1)-peaks[0]):0
   return {rms:+rms.toFixed(5),f:+f.toFixed(2),n:a.length}
 },ms)
 const expectTone=async(f,tolerance=2)=>{
    await wait(360);let s=await stats(165)
    console.log('Hz',f,s);assert(s.rms>.001&&Math.abs(s.f-f)<tolerance)
    return s
 }
 const silence=async()=>{await wait(250);let s=await stats(80);assert(s.rms<.00001&&s.n>800,'silent? '+JSON.stringify(s))}
 const echo=async(ms)=>{
   let times=await page.evaluate(()=>{
     let times=[],old=-hz
     for(let i=0;i<pcm.length;i++)if(Math.abs(pcm[i])>.004){if(i-old>hz*.025)times.push(i);old=i}
     return [times.length,(times[1]-times[0])/hz*1000,pcm.length]
   })
   console.log('echo',ms,times)
   assert(times[0]===2&&Math.abs(times[1]-ms)<3)
 }
 await page.goto(pathToFileURL(path.resolve('物理实验室.html')).href+'#sound')
 await page.evaluate(()=>studio.decode())
 await shot('声学实验')
 await click('#listen');await wait(850)
 await echo(2*51/343*1000)
 await shot('回声明细')
 await page.evaluate(()=>update(0,82));await wait(115);await page.click('[data-set="1"][data-v="0"]');await silence()
 await clear();await click('[data-set="1"][data-v="1"]');await wait(800);await echo(164/343*1000)
 await page.evaluate(()=>update(0,5));await click('[data-set="1"][data-v="3"]')
 await wait(160);console.log(await page.innerText('#audReading'))
 await click('[data-set="1"][data-v="1"]')
 await page.evaluate(()=>{update(0,51);rate=2})
 await wait(180);await clear();await click('#audioChoices [data-mode="1"]');await wait(2980)
 const slow=await page.evaluate(()=>{
    let events=[],old=-hz
    for(let i=0;i<pcm.length;i++)if(Math.abs(pcm[i])>.004){if(i-old>hz*.05)events.push(i);old=i}
    return [events.length,(events[1]-events[0])/hz,progress]
 })
 console.log('slow',slow);assert(slow[0]===2&&Math.abs(slow[1]-2.25)<.5)
 await scene('tone');let t1=await expectTone(440)
 await page.evaluate(()=>update(0,220));await expectTone(220)
 await page.evaluate(()=>update(1,25));let t2=await expectTone(220);assert(Math.abs(t2.rms/t1.rms-25/55)<.04)
 await page.evaluate(()=>update(2,1))
 await wait(290)
 let harmonics=await page.evaluate(()=>{
   let a=pcm.slice(-Math.floor(hz*.12))
   function power(f){let r=0,i=0;for(let [k,x] of a.entries()){r+=x*Math.sin(k*2*Math.PI*f/hz);i+=x*Math.cos(k*2*Math.PI*f/hz)}return Math.hypot(r,i)}
   return [power(440)/power(220),power(660)/power(220)]
 })
 console.log('timbre',harmonics);assert(Math.abs(harmonics[0]-.48)<.03)
 await click('#play');await silence();await click('#play');await wait(160)
 await click('#mute');await silence();await click('#mute')
 await scene('doppler');await expectTone(440*343/(343-70));await click('#audioChoices [data-mode="1"]');await expectTone(440)
 await click('#audioChoices [data-mode="0"]');await click('#compare')
 await page.evaluate(()=>update(0,-70));await expectTone(440*343/(343+70))
 await click('#audioRef');await expectTone(440*343/(343-70))
 await page.evaluate(()=>$('toast').classList.remove('show'));await wait(280)
 await shot('多普勒听音')
 await scene('standing');await expectTone(150)
 await click('#audioChoices [data-mode="1"]');await silence()
 await click('#audioChoices [data-mode="0"]');await expectTone(150)
 await scene('noise');await page.evaluate(()=>{update(1,1);update(2,0)});await wait(380);let n1=await stats()
 await page.evaluate(()=>update(2,30));await wait(380);let n2=await stats();console.log('noise',n1,n2)
 assert(n2.rms>0&&n2.rms<n1.rms/4)
 await scene('wave');await silence();await click('#listen');await expectTone(220)
 await scene('waterwave');await click('#listen');await expectTone(330)
 await scene('res');await click('#listen');await expectTone(300)
 await scene('tone');await expectTone(440);await click('#atlas');await silence();await click('#desk');await expectTone(440)
 await click('#guide');await silence();await click('#close');await expectTone(440);await scene('pend');await silence()
 await scene('sound');await page.setViewportSize({width:390,height:844});await wait(280);await shot('手机回声')
 await click('#compare');await wait(100)
 for(let w of [320,390,768,890,1110,1440]){
   await page.setViewportSize({width:w,height:810});let size=await page.evaluate(()=>[document.body.scrollWidth,$('ear').clientWidth,$('ear').scrollWidth])
   assert(size[0]<=w&&size[1]>=size[2],w+'px '+size)
 }
 await click('#listen');await silence()
 assert.deepEqual(errors,[])
 console.log('Acoustic output and controls OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,700));process.exit(1)})
