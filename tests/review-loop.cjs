// Exercise every non-trio route in a fresh browser context via DOM events and visible controls.
// Exact trial output is checked independently in review-catalog.cjs.
const {chromium}=require('playwright'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path')
const expected=require('./review-catalog.cjs')
const opts=new Set(process.argv.slice(2))
const filename=resolve(opts.has('source')?'index.html':'物理实验室.html')
const dir=resolve('tests/full-review')+'/'
const bugs=[],errors=[],log=[]
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
  const phone=opts.has('mobile')
  const p=await b.newPage({offline:true,viewport:phone?{width:360,height:740}:{width:1366,height:768},isMobile:phone,hasTouch:phone})
  p.setDefaultTimeout(6000)
  p.on('pageerror',e=>errors.push(e.message.slice(0,180)))
  p.on('requestfailed',r=>errors.push(r.url().slice(0,120)))
  await p.goto(pathToFileURL(filename).href+'#res')
  const ids=Object.keys(expected).filter(id=>!['pend','project','lens'].includes(id))
  for(const id of ids){
   if(opts.has('one')&&!('spring res sound gravity light float orbit tir vapor heat gap eff sensor home motor coil eddy gas rc generator mass decay relativity'.split(' ').includes(id)))continue
   const row=await p.evaluate(({id,ref})=>{
    const $=s=>document.querySelector(s),read=()=>syllabus.state()
    const issues=[],questions=[],attempts=[]
    const requireOk=(v,msg)=>{if(!v)issues.push(msg)}
    const clean=s=>s.trim().replace(/\s+/g,' ')
    const onScreen=el=>!!(el?.offsetWidth&&el?.offsetHeight)
    function click(sel){
      const el=$(sel)
      if(!onScreen(el)||el.disabled)throw Error(sel+' 不能操作')
      el.click()
    }
    function change(i,v){
     const c=active.controls[i]
     if(c.options)click('#params [data-set="'+i+'"][data-v="'+v+'"]')
     else{
      const el=$('#in'+i);if(!el)throw Error('no slider '+i)
      el.value=v
      el.dispatchEvent(new Event('input',{bubbles:true}))
     }
    }
    const out={id,issues,questions,attempts}
    try{
     choose(id)
     for(let stage=0;stage<2;stage++){
       requireOk(read().level===stage,'level '+stage)
       click('#lessonBegin')
       requireOk(read().phase==='ask','ask '+stage)
       const choices=[...document.querySelectorAll('#basicGuide [data-predict]')]
       const answer=read().answer
       const title=clean($('#basicGuide').innerText)
       const right=choices.find(el=>+el.dataset.predict===answer),wrong=choices.find(el=>+el.dataset.predict!==answer)
       requireOk(!!wrong&&!!right&&right.innerText!==wrong.innerText,'选项无效 '+stage)
       questions.push({title,answer:right?.innerText,other:wrong?.innerText})
       click('#basicGuide [data-predict="'+wrong.dataset.predict+'"]')
       requireOk(read().phase==='wrong'||!!$('#basicGuide .wrong'),'错误被接受 '+stage)
       click('#basicGuide [data-predict="'+answer+'"]')
       requireOk(read().phase==='won','正确未通过 '+stage)
       requireOk(!/undefined|null|NaN|Infinity/.test($('#basicGuide').innerText),'反馈异常')
       click('#basicGuide .lessonNext')
     }
     requireOk(read().level===2,'未进入 03')
     for(let round=0;round<2;round++){
       const {i,value,goal,base}=read().mission
       const initial=[...params],start=clean($('#basicGuide').innerText)
       const option=active.controls[i]
       const record={i,value,goal,initial,start}
       attempts.push(record)
       requireOk(value>=option.lo&&value<=option.hi,'目标参数越界')
       requireOk(typeof goal==='string'||Number.isFinite(goal),'无效目标')
       requireOk(Math.abs(value-initial[i])>.000001,'初始即答案 '+round)
       click('#missionHint');record.hint=clean($('#basicGuide').innerText)
       click('#missionSubmit')
       record.miss=clean($('#basicGuide').innerText)
       requireOk(read().phase!=='won','默认即可过关 '+round)
       change(i,value)
       requireOk(Math.abs(params[i]-value)<.000001,'无法调到目标参数')
       click('#missionSubmit')
       record.result=clean($('#basicGuide').innerText)
       requireOk(read().phase==='won','目标不能通过 '+round)
       requireOk(!/undefined|Infinity|NaN|\[object Object\]/.test(record.result),'数值反馈异常')
       if(!round)click('#missionRetry')
     }
     requireOk(attempts[0].goal!==attempts[1].goal||attempts[0].value!==attempts[1].value||attempts[0].start!==attempts[1].start,'再玩完全相同')
     for(let level=0;level<3;level++){
       click('[data-level="'+level+'"]')
       const sol='#topicPractice .problemSolution'
       if(!$(sol).open)click(sol+' summary')
       click('#topicPractice #tryExample')
       requireOk(active.id===id&&params.every(Number.isFinite),'题设参数异常 '+level)
       requireOk(!document.body.innerText.includes('undefined'),'验证出现残留 '+level)
       const dialog=$('dialog[open]')
       if(dialog){const exit=dialog.querySelector('[aria-label*="关闭"],[id$="Back"],[id$="Exit"]');if(exit)exit.click()}
     }
    }catch(e){issues.push(e.message.slice(0,220))}
    return out
   },{id,ref:expected[id]})
   log.push(row)
   if(row.issues.length)bugs.push([id,row.issues])
   if(log.length%30===0)console.log(log.length,'routes')
  }
 }finally{await b.close()}
 const key=opts.has('one')?'loop-sample':opts.has('mobile')?'loop-mobile':'loop'
 fs.writeFileSync(dir+key+'.json',JSON.stringify({log,bugs,errors},null,1))
 console.log({rows:log.length,questions:log.flatMap(l=>l.questions).length,attempts:log.flatMap(l=>l.attempts).length,bugs:bugs.length,errors:errors.slice(0,2)})
 if(bugs.length||errors.length){console.log(JSON.stringify(bugs.slice(0,6)));process.exitCode=1}
})().catch(e=>{console.error(e.message.slice(0,320));process.exitCode=1})
