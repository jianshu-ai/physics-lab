const {chromium}=require('playwright'),{resolve}=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 const issues=[],errors=[],rows=[]
 try {
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
  p.on('pageerror',e=>errors.push(e.message.slice(0,180)))
  await p.goto(pathToFileURL(resolve('物理实验室.html')).href+'#motor')
  for(const id of ['motor','ohm','sensor','lever','res','throw','float','tension','echo','decay','orbit','eye','boil','conduct','hook','tone','spring','generator','waterwave']){
   const row=await p.evaluate(id=>{
    if(!byId[id])return
    choose(id)
    const get=s=>document.querySelector(s)
    const click=s=>{const el=get(s);if(el?.offsetWidth&&!el.disabled){el.click();return true}return false}
    const step=i=>click('[data-level="'+i+'"]')
    const set=(i,v)=>{if(active.controls[i].options)return click('[data-set="'+i+'"][data-v="'+v+'"]')
     const e=get('#in'+i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));return true}
    const issues=[],record={id,issues}
    const same=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-6)
    const {i}=trials[id],k=active.controls.findIndex((x,n)=>n!==i)
    if(k===-1)return
    const ctrl=active.controls[k]
    set(k,ctrl.lo===params[k]?ctrl.hi:ctrl.lo)
    const initial=params.slice()
    click('#record')
    step(2)
    const {mission}=syllabus.state()
    record.fixed=mission.base
    set(i,mission.value)
    click('#missionSubmit')
    if(syllabus.state().phase!=='won')issues.push('跳级操作失败')
    click('.tabs button:nth-child(4)')
    record.canRestore=click('[data-restore="0"]')
    record.after=params.slice()
    if(record.canRestore&&!same(params,mission.base.map((v,j)=>i===j?params[i]:v)))issues.push('恢复记录后挑战锁定值与实验不符')
    if(syllabus.state().phase==='won'&&Math.abs(params[i]-mission.value)>1e-5)issues.push('恢复后保留旧通关反馈')
    step(0)
    if(!same(params,initial))issues.push('基础参数丢失')
    return record
   },id)
   if(row){rows.push(row);if(row.issues.length)issues.push([id,row.issues])}
  }
 }finally{await b.close()}
 require('fs').writeFileSync('tests/full-review/state.json',JSON.stringify({errors,rows},null,1))
 console.log(rows.length,issues.length,issues.slice(0,2),errors.slice(0,3))
 if(issues.length||errors.length)process.exitCode=1
})()
