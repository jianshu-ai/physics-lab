'use strict'
// Blind run: infer g exclusively from observed length, elapsed seconds and number of swings.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const {truePeriod}=require('./review-model.cjs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5500)
 const $=id=>p.locator('#'+id),txt=id=>$(id).innerText(),click=id=>$(id).click()
 const shot=async n=>{await p.waitForTimeout(200);await p.screenshot({path:resolve('tests/review/probe-'+n+'.jpg'),quality:88})}
 await p.goto(pathToFileURL(resolve('物理实验室.html')).href+'#pend')
 await click('probeOpen')
 const guesses=[]
 const send=async x=>{await $('probeGuess').fill(String(x));await click('probeSubmit');return txt('probeReport')}
 const hidden=async()=>assert(!/(1\.62|3\.71|9\.80)\s*m\/s²|月球|地球|火星/.test(await txt('observatory')),'泄露星球')
 const measure=async(L,N,first)=>{
  assert(await $('probeSubmit').isDisabled())
  await $('probeLength').fill(String(L))
  await $('probeCycles').selectOption(String(N))
  await click('probeRun')
  if(first){
   await p.waitForTimeout(240);await click('probeRun')
   const t=await txt('probeElapsed')
   await p.waitForTimeout(230);assert.equal(await txt('probeElapsed'),t)
   assert(await $('probeLength').isDisabled())
   await click('probeReset')
   await p.waitForTimeout(90)
   assert((await txt('probeElapsed')).includes('0.00'))
   await click('probeRun')
  }
  if(await txt('probeSpeed')==='1×'){await click('probeSpeed');await click('probeSpeed')}
  await p.locator('#probeRecord:enabled').waitFor({timeout:18000})
  assert(await $('probeSubmit').isDisabled())
  await click('probeRecord')
  assert(await $('probeRecord').isDisabled())
  const table=await p.locator('#probeList tr').evaluateAll(a=>a.slice(1).map(r=>[...r.cells].map(c=>+c.textContent)))
  const [l,n,total,T]=table[0]
  assert.equal(L,l);assert.equal(N,n)
  assert(Math.abs(total/n-T)<.00006)
  const g=4*Math.PI**2*l/(total/n)**2
  console.log({l,n,total,T,g})
  return {l,n,total,T,g}
 }
 if(process.argv.includes('guess')){
  await measure(.65,5,false)
  for(const x of [1.62,3.71,9.80]){
   console.log('guess',x,await send(x))
   if(await $('probeNext').isVisible())break
  }
  const label=await txt('probeBest')
  console.log('best',label)
  assert(!/最佳误差.*0\.000%/.test(label),'猜测直接写入零误差个人纪录')
  return
 }
 let previous='',best=''
 for(let round=0;round<3;round++){
  if(round){
    await click('probeNext');await p.waitForTimeout(100);await hidden()
    assert(!await $('probeNext').isVisible())
    assert.equal(await p.locator('#probeList tr').count(),0)
    assert.equal(await $('probeGuess').inputValue(),'')
  }
  if(round===2)await p.setViewportSize({width:390,height:844})
  await hidden()
  if(!round)for(let k=0;k<3;k++){await click('probeHint');await hidden()}
  let rows=[]
  rows.push(await measure([.4,1,1.6][round],[10,5,3][round],!round))
  if(!round){
    for(const x of [-1,'',1001,0]){await send(x);assert(!await $('probeNext').isVisible())}
    console.log('wrong',await send(.1));await hidden()
    await shot('retry')
    await click('probeReset')
    rows.push(await measure(.65,5,false))
    assert.equal(await p.locator('#probeList tr').count(),3)
  }
  if(round===1){await click('probeCalc');assert((await txt('obsCalc')).includes(rows.at(-1).g.toFixed(3)))}
  const estimate=Number(rows.at(-1).g.toFixed(3))
  const result=await send(estimate)
  console.log(result)
  assert(await $('probeNext').isVisible())
  const title=await txt('probeTitle')
  assert.notEqual(title,previous)
  previous=title
  const actual=title.includes('地球')?9.8:title.includes('月球')?1.62:title.includes('火星')?3.71:NaN
  const error=Math.abs(estimate/actual-1)*100
  assert(result.includes(error.toFixed(3)+'%'))
  for(const row of rows){
    const ref=truePeriod(row.l,actual,6)*row.n
    assert(Math.abs(row.total-ref)<.0051,'计时误差 '+row.total+' vs '+ref)
  }
  if(!round){best=await txt('probeBest');console.log('after retry',best)}
  if(round===1){assert(!/独立计算完成/.test(await txt('probeAim')));console.log('after help',await txt('probeBest'))}
  await shot('success'+round)
 }
 assert((await txt('probeBest')).includes('%'),'按记录独立成功应该留下个人成绩')
 assert.deepEqual(errors,[])
 console.log('PASS measurement, invalid guesses, repeat, retry, help and reveal')
 }finally{await b.close()}
})().catch(e=>{console.error(String(e.stack).slice(0,530));process.exitCode=1})
