const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[]
 await p.context().setOffline(true)
 p.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(e.message)})
 const f=p.frameLocator('#courseFrame')
 const el=q=>q.startsWith('[data-level')||q.startsWith('[data-step')?p.locator(q):f.locator(q)
 const chooseTopic=async key=>{await p.evaluate(key=>choose(key),key);await f.locator('#useTitle').waitFor()}
 const sleep=t=>p.waitForTimeout(t),click=q=>el(q).click({timeout:5500}),shot=async n=>{await sleep(150);await p.screenshot({path:'tests/'+n+'.jpg',quality:91,fullPage:true})}
 await p.goto(pathToFileURL(path.resolve(process.argv.includes('source')?'index.html':'三大实验.html')).href)
 const slid=(k,v)=>el('#'+k).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v)
 await shot('三课入口');await click('[data-level="2"]');await shot('双摆挑战');await click('#expand')
 const move=async(x,y,X,Y)=>{
   const r=await el('#stage').boundingBox()
   const mouse=(xx,yy)=>p.mouse.move(r.x+r.width*xx/1200,r.y+r.height*yy/700,{steps:8})
   await mouse(x,y);await p.mouse.down();await mouse(X,Y);await p.mouse.up()
 }
 await click('#sound');await move(958,390,1010,468);assert.equal(await el('#klong').inputValue(),'1.8')
 await click('#explain');await sleep(1650);await shot('摆速拆解');await click('#continue');await click('#back')
 assert.equal(await el('#klong').inputValue(),'1.8')

 await slid('klong',1.8);await click('#go');await f.locator('#state').filter({hasText:'同步归位'}).waitFor({timeout:6000});await shot('同步归位')
 await click('#special');await click('#more');await click('[data-ans="0"]');assert((await el('#answer').innerText()).includes('答对'));await click('#close')
 await chooseTopic('project');await click('[data-level="2"]');await shot('平抛挑战');await move(721,207,867,207);assert.equal(await el('#kv').inputValue(),'9');await slid('kv',8);await click('#go');await f.locator('#finishLesson').waitFor({timeout:6000});assert((await el('#msg').innerText()).includes('成功'));await shot('平抛落地');await click('#special');await sleep(900);await shot('竖直投影');await click('#expand')
 await click('#explain');await sleep(1800);await shot('平抛慢镜');await click('#back')
 await chooseTopic('lens');await click('[data-level="2"]');await shot('透镜挑战');await click('#expand');await click('#play');await f.locator('#finishLesson').waitFor({timeout:6000});assert.equal(await el('#state').innerText(),'合焦');await shot('清晰成像');await click('#slow');await shot('光屏特写');await click('#slow');await click('#special');await shot('放大镜')
 await click('#explain');await click('#continue');await click('#continue');await shot('透镜拆解');await click('#back')
 await move(510,300,240,300);await move(780,340,920,340);assert.equal(await el('#ku').inputValue(),'36');assert.equal(await el('#kd').inputValue(),'32')
 await slid('ku',12);await sleep(90);assert.equal(await el('#state').innerText(),'平行出射')
 await click('[data-level="0"]');await click('[data-step="2"]')
 assert(await p.evaluate(()=>!running&&params[0]<params[1]&&stepIdx===2))
 await p.evaluate(()=>choose('pend',true));await click('[data-step="1"]')
 assert(await p.evaluate(()=>!running&&Math.abs(+document.querySelector('#y span').textContent)<0.0001))
 await p.setViewportSize({width:390,height:844})
 for(let key of ['pend','project','lens']){await chooseTopic(key);await click('[data-level="2"]');await shot('手机挑战'+key);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 await p.setViewportSize({width:1280,height:720});await chooseTopic('pend');await shot('笔记本挑战')
 assert.deepEqual(errors,[]);console.log('offline challenges passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
