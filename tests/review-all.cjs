// Independent, offline UI inventory. This evaluates rendered content including hidden solutions.
// Usage from physics-lab: node tests/review-all.cjs [source] [desktop|mobile] [one]
const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('node:url'),{resolve}=require('node:path')
const opts=new Set(process.argv.slice(2)),base=resolve('tests/full-review')
const filename=resolve(opts.has('source')?'index.html':opts.has('trio')?'三大实验.html':'物理实验室.html')
const dir=base+'/'
fs.mkdirSync(dir,{recursive:true})
const failures=[],log=[],unique=x=>new Set(x).size
async function review(b,width,height){
 const small=width<600
 const p=await b.newPage({offline:true,viewport:{width,height},isMobile:small,hasTouch:small,locale:'zh-CN'})
 p.setDefaultTimeout(4200)
 const pageErrors=[]
 p.on('pageerror',e=>pageErrors.push(e.message.slice(0,170)))
 p.on('requestfailed',r=>pageErrors.push(r.url().slice(0,95)))
 await p.goto(pathToFileURL(filename).href+'#res')
 const ids=await p.evaluate(()=>labs.map(l=>l.id))
 if(ids.length!==120||unique(ids)!==120)throw Error('expected 120 scenes')
 await p.waitForFunction(()=>studio.complete&&photos.every(x=>x.complete))
 await p.evaluate(()=>Promise.all([studio,...photos].map(x=>x.decode())))
 for(const [pos,id] of ids.entries()){
  if(opts.has('one')&&!['pend','res','motor','float','home','sensor','decay','relativity','project','lens'].includes(id))continue
  const special=['pend','project','lens'].includes(id)
  const list=await p.evaluate(async({id,special})=>{
    const next=()=>new Promise(r=>requestAnimationFrame(r))
    const clean=x=>(x||'').trim().replace(/\s+/g,' ')
    const results=[]
    choose(id)
    async function ready(){
       if(!special)return
       for(let n=0;n<100&&!document.querySelector('#courseFrame')?.contentDocument?.querySelector('#practice h2');n++)await next()
    }
    await ready()
    const names=Array.from(document.querySelectorAll('#pathBar [data-level]')).map(el=>el.textContent.trim())
    const stepCount=names.length
    for(let level=0;level<3;level++){
     const out={id,name:active.name,group:groups[active.group],level,issues:[]}
     const check=(v,x)=>{if(!v)out.issues.push(x)}
     const shown=el=>!!(el&&el.getBoundingClientRect().width&&el.getBoundingClientRect().height&&getComputedStyle(el).visibility!=='hidden')
     const sel=s=>document.querySelector(s)
     try{
      if(level>0)sel('#pathBar [data-level="'+level+'"]')?.click()
      if(special){await next();await next()}
      check(stepCount===3&&shown(sel('#pathBar')),'分级导航')
      check(names[level]?.includes(['基础','进阶','挑战'][level]),'分级名称')
      check(sel('#pathBar [aria-current=step]')?.dataset.level==level,'当前进度')
      const sub=special?sel('#courseFrame').contentDocument:document
      const guide=special&&level?sub.querySelector(level===1?'#study':'#controls'):sel('#basicGuide')
      check(shown(guide),'引导')
      out.guide=clean(guide?.innerText)
      check(out.guide.length>12,'任务说明')
      out.entry=clean(guide?.querySelector('button:not([hidden])')?.textContent)
      const practice=sub.querySelector(special?'#practice':'#topicPractice'),use=sub.querySelector(special?'#use':'#topicUse')
      check(shown(practice),'题目')
      check(shown(use),'应用')
      const hint=practice?.querySelector('.problemHint'),solution=practice?.querySelector('.problemSolution')
      out.problem=clean(practice?.innerText)
      out.app=clean(use?.innerText)
      out.title=clean(sub.querySelector(special?'#useTitle':'#topicTitle')?.textContent)
      check(out.title.length>=4&&out.app.length>=30,'应用内容')
      out.media=Array.from(use?.querySelectorAll('img,canvas,svg')||[]).filter(shown).map(el=>[el.tagName,el.naturalWidth??el.clientWidth])
      check(out.media.length>0||Array.from(use?.querySelectorAll('*')||[]).some(el=>getComputedStyle(el).backgroundImage.includes('url(')),'场景图')
      check(out.problem.length>=20,'题目内容')
      check(hint&&solution&&!hint.open&&!solution.open,'解法与提示默认隐藏')
      if(hint&&solution){
       hint.querySelector('summary').click()
       check(hint.open&&!solution.open,'提示和解法独立')
       hint.querySelector('summary').click()
       solution.querySelector('summary').click()
       out.solution=clean(solution.innerText)
       check(solution.open&&out.solution.length>35,'完整解法')
       check(shown(practice.querySelector('#tryExample'))||special&&id!=='pend','验证按钮')
       solution.querySelector('summary').click()
      }
      const frameWidth=sub.documentElement.clientWidth
      check(document.documentElement.scrollWidth<=innerWidth+1&&sub.documentElement.scrollWidth<=frameWidth+1,'页面横溢')
      const pane=special&&level?sub.querySelector('#stage'):sel('#scene')
      check(shown(pane),'实验动画')
      const invalid=/(undefined|NaN|Infinity|\[object Object\]|null\b)/
      check(!invalid.test([out.guide,out.problem,out.app,out.solution].join(' ')),'异常文本')
      if(!special){
       const before=[...document.querySelectorAll('#params input[type=number]')].map(el=>el.value)
       out.params=before
       check(before.every(x=>x.trim()!==''&&Number.isFinite(+x)),'参数显示')
       check(shown(sel('#play'))&&shown(sel('#params')),'自由操作')
      }
     }catch(e){out.issues.push(e.message.slice(0,100))}
     results.push(out)
    }
    return results
  },{id,special})
  if(unique(list.map(x=>x.title))!==3)list[0].issues.push('应用标题重复')
  if(unique(list.map(x=>x.problem))!==3)list[0].issues.push('三阶段题目重复')
  const records=list.map(x=>({...x,width}))
  log.push(...records)
  for(let r of records)if(r.issues.length)failures.push([width,id,r.level,r.issues])
  if(pos%30===29)console.log(width,pos+1,'lessons checked')
 }
 console.log({width,total:log.filter(x=>x.width===width).length,appNames:unique(log.filter(x=>x.width===width).map(x=>x.title)),exceptions:pageErrors.slice(0,3)})
 if(pageErrors.length)failures.push([width,'pageError',pageErrors.slice(0,3)])
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 if(!opts.has('mobile'))await review(b,1366,768)
 if(!opts.has('desktop'))await review(b,390,844)
 }finally{await b.close()}
 const key=opts.has('one')?'sample':opts.has('mobile')?'mobile':opts.has('desktop')?'desktop':'all'
 fs.writeFileSync(dir+key+'.json',JSON.stringify({failures,log},null,1))
 console.log('Issues:',failures.length,failures.slice(0,5))
 if(failures.length)process.exitCode=1
})().catch(e=>{console.error(e.message.slice(0,440));process.exitCode=1})
