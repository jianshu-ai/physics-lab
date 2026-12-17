const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[],images=new Set(),names=new Set()
 p.setDefaultTimeout(4500)
 await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message))
 const source=process.argv.includes('source')
 const url=pathToFileURL(path.resolve(source?'index.html':'物理实验室.html')).href
 const f=p.frameLocator('#courseFrame'),q=k=>f.locator(k),sleep=t=>p.waitForTimeout(t)
 const tap=k=>q(k).click()
 const expected={pend:[2,0,0,2,1,0],project:[1,2,2,0,0,1],lens:[1,2,1,0,2,1]}
 for(const id of ['lens','pend','project']){
  await p.goto(url+'#'+id)
  await q('#practice h2').waitFor()
  if(id==='lens'){
   await p.click('#practiceJump');await sleep(800)
   const y=(await q('#practice').boundingBox()).y
   assert(y>50&&y<430,'jump to practice, y = '+y)
   await p.click('.tabs button:nth-child(3)');await sleep(800)
   assert((await q('#use').boundingBox()).y<600)
  }
  for(let level=0;level<3;level++){
   await p.click('[data-level="'+level+'"]')
   await q('#practice .kicker').filter({hasText:['基础','进阶','挑战'][level]}).waitFor()
   assert(await q('#scenePhoto').isVisible())
   if(!source){
    images.add(await q('#scenePhoto').evaluate(async el=>{await el.decode();return el.src.slice(-400)}))
    assert(await q('#scenePhoto').evaluate(el=>el.naturalWidth>=900))
   }
   await tap('#switchView')
   assert(await q('#useView').isVisible())
   const first=await q('#useResult').innerText()
   await tap('#tryUse')
   assert.notEqual(first,await q('#useResult').innerText())
   await tap('#switchView')
   assert(await q('#scenePhoto').isVisible())
   for(let i=0;i<2;i++){
    const name=await q('#practice h2').innerText()
    names.add(name)
    assert.equal(await q('#practice details[open]').count(),0,name)
    const ans=expected[id][level*2+i]
    await tap('[data-choice="'+(ans+1)%3+'"]')
    assert(await q('.problemReply.retry').isVisible())
    await tap('.problemHint summary')
    assert(await q('.problemHint p').isVisible())
    assert(!await q('.resultLine').isVisible())
    await tap('[data-choice="'+ans+'"]')
    assert(await q('.problemReply.right').isVisible())
    assert(!await q('.resultLine').isVisible())
    await tap('.problemSolution summary')
    assert(await q('.resultLine').isVisible())
    assert.equal(await q('#practice li').count(),3)
    if(id==='lens'&&level===0&&!i){
      await sleep(200)
      await q('#practice').screenshot({path:'tests/解题示例.jpg'})
    }
    await tap('#swapProblem')
   }
   assert(await q('.problemReply.right').isVisible())
   assert(!await q('.resultLine').isVisible())
   await p.setViewportSize({width:390,height:844});await sleep(170)
   assert(await q('body').evaluate(el=>el.scrollWidth<=el.clientWidth))
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(level===2&&id==='project')await q('#use').screenshot({path:'tests/手机应用.jpg'})
   await p.setViewportSize({width:1440,height:900})
   if(id==='pend'&&level===2)await q('#use').screenshot({path:'tests/月面应用.jpg'})
   console.log(id,level)
  }
 }
 assert.equal(names.size,18)
 if(!source)assert.equal(images.size,9)
 assert.deepEqual(errors,[])
 console.log('18 questions, hints, feedback, answers, navigation, scenes OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
