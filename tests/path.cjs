const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:930}}),errors=[],titles=new Set()
 p.setDefaultTimeout(9000)
 await p.context().setOffline(true)
 p.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(e.message)})
 const sleep=t=>p.waitForTimeout(t),frame=p.frameLocator('#courseFrame'),q=k=>frame.locator(k),click=k=>q(k).click()
 const shot=async n=>{await sleep(200);await p.screenshot({path:'tests/'+n+'.jpg',quality:89,fullPage:true})}
 const open=async id=>{await p.goto(pathToFileURL(path.resolve(process.argv.includes('source')?'index.html':'物理实验室.html')).href+'#'+id);await p.waitForFunction(id=>active.id===id,id);await q('#useTitle').waitFor()}
 const short=process.argv.includes('short')
 for(const id of ['pend','project','lens']){
  await open(id);await shot('学习'+id)
  assert(await p.isVisible('#viewer'));assert.equal(await p.locator('#pathBar button').count(),3)
  const sample=async()=>{
   const title=await q('#useTitle').innerText();titles.add(title)
   const prior=await q('#useResult').innerText()
   await click('#tryUse');await sleep(150);assert.notEqual(prior,await q('#useResult').innerText())
   await click('#examples summary');assert.equal(await q('#exampleText b').count(),2)
   await click('#examples summary');await p.evaluate(()=>window.scrollTo(0,0))
  }
  await sample()
  const v=id==='pend'?1.5:id==='project'?8:42
  await p.locator('#in0').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},v)
  if(!short){
   for(let n=0;n<2;n++){
    await p.click(n===0&&id==='pend'?'#play':'[data-path=demo]');await p.locator('[data-path=pause]').waitFor({state:'hidden'})
    assert(await p.evaluate(({id,n})=>!running&&progress===(id==='pend'?[.125,.25]:[.5,1])[n],{id,n}))
    if(id==='pend'&&n===0)await shot('一半周期')
   }
   const correct=id==='pend'?0:1
   await p.click('[data-path="'+(1-correct)+'"]');await p.click('[data-path="'+correct+'"]');await p.click('[data-path=advance]')
  }else await p.click('[data-level="1"]')
  await q('#study').waitFor();await sample()
  if(!short){
   for(let i=0;i<2;i++){await click('[data-do=run]');await q('[data-do=pause]').waitFor({state:'hidden'})}
   await shot('进阶'+id)
   const correct=id==='pend'?1:0
   await click('[data-do=answer'+(1-correct)+']');assert(await q('.wrong').isVisible())
   await click('[data-do=answer'+correct+']');await click('[data-do=advance]')
  }else await p.click('[data-level="2"]')
  await q('#go').waitFor();await shot('任务'+id);await sample()
  await p.click('[data-level="0"]');assert.equal(+await p.inputValue('#in0'),v)
  await p.setViewportSize({width:390,height:844});await shot('手机学习'+id)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert(await q('body').evaluate(el=>el.scrollWidth<=el.clientWidth))
  await p.setViewportSize({width:1440,height:930})
 }
 assert.equal(titles.size,9)
 console.log([...titles])
 assert.deepEqual(errors,[]);console.log('course + return + mobile OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
