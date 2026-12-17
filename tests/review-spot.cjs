// Real pointer/keyboard and mobile touch spot checks, separate from full DOM sweep.
const {chromium}=require('playwright'),{resolve}=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const base=pathToFileURL(resolve(process.argv.includes('source')?'index.html':'物理实验室.html')).href
const root=resolve('tests/full-review')
const ids=process.argv.slice(2).filter(s=>!['source','mobile'].includes(s))
const small=process.argv.includes('mobile')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const page=await browser.newPage({offline:true,hasTouch:small,isMobile:small,viewport:small?{width:390,height:844}:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message.slice(0,180)))
 page.setDefaultTimeout(5500)
 const q=s=>page.locator(s).first(),click=s=>small?q(s).tap():q(s).click(),wait=t=>page.waitForTimeout(t)
 let tag=''
 const shot=async (suffix,fullPage=false)=>{await wait(160);await page.screenshot({path:root+'/'+tag+'-'+suffix+'.jpg',quality:88,fullPage})}
 await page.goto(base+'#res')
 for(let id of ids.length?ids:['res','orbit','lever','float','tir','boil','fault','motor','decay']){
  tag=(small?'mobile-':'')+id
  await page.goto(base+'#'+id)
  await page.waitForFunction(id=>active.id===id,id)
  await q('#lessonBegin').waitFor()
  await shot('basic',true)
  for(let stage=0;stage<2;stage++){
    await click('#lessonBegin')
    await q('[data-predict]').waitFor()
    const key=await page.evaluate(()=>syllabus.state().answer)
    await click('[data-predict="'+(1-key)+'"]')
    await click('[data-predict="'+key+'"]')
    await click('#basicGuide .lessonNext')
    if(!stage)await shot('compare')
  }
  await shot('target')
  await click('#missionSubmit')
  await click('#missionHint')
  const target=await page.evaluate(()=>{
    const {i,value}=syllabus.state().mission
    return {i,value,dropdown:!!active.controls[i].options}
  })
  const {i,value,dropdown}=target
  if(dropdown)await click('#params [data-set="'+i+'"][data-v="'+value+'"]')
  else {
    const box=q('#num'+i)
    await box.fill(String(value));await box.press('Tab')
  }
  await click('#missionSubmit')
  await q('#missionRetry').waitFor()
  assert.equal(await page.evaluate(()=>syllabus.state().phase),'won')
  await shot('win',true)
  await click('#missionRetry')
  assert.notEqual(await page.evaluate(()=>syllabus.state().phase),'won')
  await click('#topicPractice .problemSolution summary')
  await click('#topicPractice #tryExample')
  await shot('verify')
  console.log(id,'ok')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,380));process.exitCode=1})
