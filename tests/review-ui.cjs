// Independent offline walkthrough. State changes go through the controls, not internal app functions.
'use strict'
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path')
const {truePeriod}=require('./review-model.cjs'),fs=require('node:fs'),assert=require('node:assert/strict')
const opts=process.argv.slice(2),dir=path.resolve('tests/review')
const file=path.resolve(opts.includes('source')?'index.html':opts.includes('trio')?'三大实验.html':'物理实验室.html')
fs.mkdirSync(dir,{recursive:true})
const issues=[]
function check(ok,msg){if(!ok){console.log('FAIL',msg);issues.push(msg)}}
const base=pathToFileURL(file).href
async function tour(browser,mode,width,height){
 const phone=width<=500
 const context=await browser.newContext({offline:true,viewport:{width,height},hasTouch:phone,isMobile:phone,locale:'zh-CN'})
 const page=await context.newPage(),get=q=>page.locator(q).first()
 const click=async q=>phone?get(q).tap():get(q).click()
 const delay=t=>page.waitForTimeout(t)
 const number=async q=>Number(await get(q).inputValue())
 const enter=async(q,x)=>{await get(q).fill(String(x));await get(q).press('Tab')}
 const text=q=>get(q).innerText()
 const shot=async tag=>{await delay(130);await page.screenshot({path:path.join(dir,mode+'-'+tag+'.jpg'),quality:89})}
 page.setDefaultTimeout(4000)
 page.on('pageerror',e=>check(false,e.message.slice(0,160)))
 page.on('requestfailed',r=>check(false,r.url().slice(0,90)))
 const layout=async ref=>{
  const misfit=await page.evaluate(()=>{
   const popup=document.querySelector('dialog[open]')
   const root=popup||document.documentElement
   const clips=[...root.querySelectorAll('button,input,canvas')].filter(el=>{
    const r=el.getBoundingClientRect()
    if(el.closest("aside")&&innerWidth<1050&&!document.body.classList.contains("open"))return false
    if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight)return false
    return r.left< -2||r.right>innerWidth+2
   }).map(el=>el.id||el.textContent.trim().slice(0,20))
   return {clips,bad:root.scrollWidth-root.clientWidth>2}
  })
  check(!misfit.bad&&!misfit.clips.length,mode+' '+ref+' '+JSON.stringify(misfit))
 }
 const open=async name=>{
   await click('#'+name+'Open')
   await get('#observatory[open]').waitFor()
   await delay(220)
   await layout(name)
 }
 const close=async()=>{
   await click('#obsExit')
   await get('#observatory').waitFor({state:'hidden'})
 }
 const world=name=>click('#pendDock [data-world="'+name+'"]')
 try{
  await page.goto(base+'#pend')
  await get('#basicGuide button').waitFor()
  await shot('start')
  await layout('start')
  if(mode==='baseline')return
  if(mode==='gravity'){
   for(const deg of [5,32,50]){
    await enter('#num1',deg)
    for(const [name,g] of [['moon',1.62],['mars',3.71],['earth',9.8]]){
     await world(name)
     const {L,angle,acc,range,z}=await page.evaluate(()=>{
       const input=id=>Number(document.getElementById(id).value)
       return {L:input('num0'),angle:input('num1'),acc:input('num2'),range:input('in2'),z:Number(document.querySelector('#z span').textContent)}
     })
     const expected=truePeriod(1,g,deg)
     console.log(name,L,angle,acc,range,z,expected.toFixed(4))
     check(L===1&&angle===deg&&acc===g&&range===g,'切换星球时输入不一致 '+name+' '+deg)
     check(Math.abs(z-expected)<.0015,'周期读数错误 '+name+' '+deg)
     if(deg===32)await shot(name)
    }
   }
   await enter('#num1',5)
   await click('#compare')
   await world('moon')
   const ref=await text('#refValue')
   check(ref.includes('2.008'),'地球对照组变化 '+ref)
   await shot('compare')
   await click('#compare')
   await world('earth');await world('moon')
   if(!await get('[data-path=pause]').isVisible())await click('[data-path=demo]')
   await get('[data-path=demo]').waitFor({timeout:9000})
   const first=await text('#basicGuide')
   console.log('half',first)
   check(first.includes('2.469')||first.includes('2.47'),'半周期用时 '+first)
   await click('[data-path=demo]')
   await get('[data-path="0"]').waitFor({timeout:9000})
   await click('[data-path="0"]')
   await click('[data-path=advance]')
   await page.frameLocator('#courseFrame').locator('#study').waitFor()
   await shot('step2')
   await click('[data-level="2"]')
   await shot('step3')
   await click('[data-level="0"]')
   check(await number('#num2')===1.62,'跨阶段月球重力丢失')
  }
  if(mode==='wave'||phone||mode==='compact'){
   await world('mars')
   await shot('mars')
   await open('wave')
   await shot('wave')
   await delay(750)
   await shot('moving')
   console.log(mode,'wave',await text('#obsClock'))
   await click('#waveFinal')
   await shot('finale')
   await close()
   check(await number('#num2')===3.71,'关闭摆波后火星重力丢失')
  }
  if(mode==='probe'||phone||mode==='compact'){
   await open('probe')
   await shot('probe')
   console.log(mode,'probe',await text('#obsClock'))
   await click('#probeHint')
   await shot('hint')
   await click('#probeRun')
   await delay(400)
   await shot('run')
   await close()
   check(await get('#basicGuide button').isVisible(),'退出任务后引导不可见')
  }
  if(mode==='compact'){
   await open('wave')
   await page.keyboard.press('Escape')
   await get('#observatory').waitFor({state:'hidden'})
   await page.goto(base+'#res')
   await delay(300)
   check(!await get('#pendDock').isVisible(),'串入共振实验')
  }
 }catch(e){await shot('error').catch(()=>{});check(false,mode+' '+e.message.slice(0,330))}
 finally{await context.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 for(const [name,w,h] of [['baseline',1280,720],['gravity',1440,900],['wave',1440,900],['probe',1440,900],['mobile',390,844],['compact',1280,720],['small',360,740]]){
   if(opts.includes(name)||(!opts.length&&name!=='baseline'))await tour(browser,name,w,h)
 }
 }finally{await browser.close()}
 assert.deepEqual(issues,[])
 console.log('PASS',file)
})().catch(e=>{console.error(e.message.slice(0,300));process.exitCode=1})
