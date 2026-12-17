const {chromium}=require('playwright'),{pathToFileURL}=require('url'),{resolve}=require('path'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const page=await browser.newPage({offline:true,viewport:{width:1366,height:768}})
 const bugs=[]
 page.on('pageerror',e=>bugs.push(e.message))
 page.setDefaultTimeout(6500)
 await page.goto(pathToFileURL(resolve('物理实验室.html')).href+'#pend')
 const frame=page.frameLocator('#courseFrame')
 const f=s=>frame.locator(s),m=s=>page.locator(s),tap=s=>f(s).click()
 const waitDialog=()=>m('#observatory[open]').waitFor(),exit=async()=>{await m('#obsExit').click();await m('#observatory').waitFor({state:'hidden'})}
 const shot=async n=>{await page.waitForTimeout(180);await page.screenshot({path:'tests/review/route-'+n+'.jpg',quality:87})}
 const checkPractice=async k=>{
  const key=[2,0,0,2,1,0][k]
  const label=await f('#practice h2').innerText()
  assert(!await f('#tryExample').isVisible())
  await tap('[data-choice="'+key+'"]')
  assert(await f('.problemReply.right').isVisible())
  await tap('.problemSolution summary')
  const answer=await f('.resultLine').innerText()
  await tap('#tryExample')
  await waitDialog()
  await shot('q'+(k+1))
  const scene=(await m('#observatory').innerText()).replace(/\s+/g,' ')
  assert(!/NaN|undefined|Infinity/.test(scene))
  console.log(k+1,label,answer,scene.slice(-200))
  await exit()
  assert(await f('.resultLine').isVisible())
  assert.equal(await f('#practice h2').innerText(),label)
  assert.equal(await m('[aria-current="step"]').getAttribute('data-level'),String(Math.floor(k/2)))
  await tap('#swapProblem')
 }
 for(let i=0;i<2;i++){
  await m('[data-path="demo"]').click()
  await m('[data-path="pause"]').waitFor({state:'hidden'})
 }
 await m('[data-path="0"]').click()
 await checkPractice(0);await checkPractice(1)
 await m('[data-path="advance"]').click()
 for(let i=0;i<2;i++){
  await tap('[data-do="run"]')
  await f('[data-do="pause"]').waitFor({state:'hidden'})
 }
 await tap('[data-do="answer1"]')
 await tap('[data-do="waves"]')
 await waitDialog();await shot('from-study');await exit()
 await checkPractice(2);await checkPractice(3)
 await tap('[data-do="advance"]')
 await f('#klong').waitFor({state:'visible'})
 await f('#klong').evaluate(el=>{el.value='1.80';el.dispatchEvent(new Event('input',{bubbles:true}))})
 assert.equal(await f('#klong').inputValue(),'1.8')
 await tap('#go')
 await f('#finishLesson').waitFor({timeout:12000}).catch(async e=>{await shot('timeout');console.log(await f('#controls').innerText());throw e})
 await tap('#finishLesson')
 await waitDialog();await shot('from-duo');await exit()
 await checkPractice(4);await checkPractice(5)
 await page.waitForTimeout(250)
 assert.equal(await m('#pathBar .complete').count(),3)
 assert.deepEqual(bugs,[])
 console.log('3 stages and all six practice links pass')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1})
