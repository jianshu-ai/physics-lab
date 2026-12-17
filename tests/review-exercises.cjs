const {chromium}=require('playwright'),fs=require('fs'),{resolve}=require('node:path'),{pathToFileURL}=require('url')
const ref=require('./review-catalog.cjs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 const errors=[],rows=[]
 try{
 const page=await b.newPage({offline:true,viewport:{width:1366,height:800}})
 page.on('pageerror',e=>errors.push(e.message.slice(0,120)))
 await page.goto(pathToFileURL(resolve('物理实验室.html')).href+'#res')
 for(const id of Object.keys(ref).filter(id=>!['project','lens','pend'].includes(id))){
 const data=await page.evaluate(id=>{
   const $=s=>document.querySelector(s),same=(a,b)=>a&&b&&a.length===b.length&&a.every((v,j)=>Math.abs(v-b[j])<1e-6)
   choose(id)
   const tr=trialInfo(active),all=[]
   for(let level=0;level<3;level++){
    if(level)$('[data-level="'+level+'"]').click()
    for(let v=0;v<2;v++){
     if(v)$('#swapProblem').click()
     const problem=$('#topicPractice'),sol=problem.querySelector('.problemSolution'),hint=problem.querySelector('.problemHint')
     const item={level,v,q:problem.querySelector('h3').textContent,issues:[]}
     const check=(ok,msg)=>{if(!ok)item.issues.push(msg)}
     check(!hint.open&&!sol.open,'泄题')
     const choices=[...problem.querySelectorAll('[data-choice]')]
     const a=choices.map(x=>x.textContent.slice(1).trim())
     check(a.length===2&&a[0]!==a[1],'选项重复')
     const key=problem.querySelector('.resultLine').textContent.split('　')
     const right=['A','B'].indexOf(key[1])
     check(right>=0&&key.slice(2).join('　')===a[right],'解析选项不对应')
     item.accepted=a[right];item.rejected=a[1-right]
     choices[1-right].click()
     check(choices[1-right].classList.contains('retry'),'错题未拒绝')
     choices[right].click()
     check(choices[right].classList.contains('right'),'正解未通过')
     hint.querySelector('summary').click()
     check(!sol.open&&hint.open,'提示直接泄题')
     sol.querySelector('summary').click()
     check(sol.open&&sol.querySelectorAll('li').length>=2&&!/undefined|NaN|Infinity|\[object Object\]/.test(problem.innerText),'解法缺项')
     $('#tryExample').click()
     
     const k=trials[id].i
     if(level===2&&v){
       check(params[k]!==compare[k]&&params.every((x,i)=>i===k||x===compare[i]),'挑战变式条件不唯一')
       item.fresh=!same(params,tr.ref)&&!same(params,tr.test)
     }else check(same(params,v?tr.ref:tr.test)&&same(compare,v?tr.test:tr.ref),'题设未正确载入')
     if(level===2){
       const o=active.controls[k],given=o.options?.[params[k]]||String(params[k])+o.unit
       check(given===item.accepted,'载入参数与反推结果不符 '+given)
       check(!!$('#resumeMission')&&!$('#missionSubmit'),'验证状态混入挑战')
     }
     if(!level&&!v&&['ruler','tir','rgb'].includes(id))check(item.accepted===({ruler:'5格',tir:'有折射光',rgb:'255 · 0 · 255'})[id],'独立检查读数不符')
     if(!v&&level<2&&['ruler','tir','rgb'].includes(id))check(!item.q.includes('入射角应取')&&!item.q.includes('长度应取')&&!item.q.includes('绿色通道应取'),'重复给定条件')
     if(!active.controls.every((o,i)=>params[i]>=o.lo&&params[i]<=o.hi))item.issues.push('值域越界')
     item.resultAt=progress
     if(!v){
      $('#topicTry').click()
      check(same(params,tr.test)&&same(compare,tr.ref)&&!$('#topicFinding').hidden,'应用未载入')
      $('#topicTry').click()
      check(same(params,tr.ref)&&same(compare,tr.test),'应用无法切换')
     }
     if(level===2){
      $('#resumeMission').click()
      check(!!$('#missionSubmit')&&!$('#resumeMission'),'无法恢复挑战')
     }
     all.push(item)
    }
   }
   $('[data-level="0"]').click()
   if(document.querySelector('#params .param[inert]'))all[0].issues.push('基础参数未解锁')
   return all
 },id)
 for(const row of data)rows.push({id,...row})
 }
 }finally{await b.close()}
 const err=rows.filter(r=>r.issues.length)
 console.log({fresh:rows.filter(r=>r.fresh).length,questions:rows.length,unique:new Set(rows.map(r=>r.q)).size,errors,issues:err.length,examples:err.slice(0,2)})
 fs.writeFileSync('tests/full-review/exercises.json',JSON.stringify({errors,rows},null,1))
 if(err.length||errors.length)process.exitCode=1
})().catch(e=>{console.error(e.message.slice(0,250));process.exitCode=1})
