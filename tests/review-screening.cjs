const fs=require('fs'),{chromium}=require('playwright'),{resolve}=require('path'),{pathToFileURL}=require('url')
const refs=require('./review-catalog.cjs'),dir=resolve('tests/full-review')+'/'
const mobile=process.argv.includes('mobile'),prefix=mobile?'mobile-':''
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 const issues=[],errors=[],log=[]
 try{
  const p=await b.newPage({offline:true,isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:360,height:740}:{width:1366,height:768}})
  p.on('pageerror',e=>errors.push(e.message.slice(0,120)))
  await p.goto(pathToFileURL(resolve('物理实验室.html')).href+'#res')
  await p.waitForFunction(()=>studio.naturalWidth>0)
  for(let id of Object.keys(refs).filter(id=>!['pend','project','lens'].includes(id))){
   const row=await p.evaluate(id=>{
    const row={id,issues:[]}
    const $=s=>document.querySelector(s),check=(ok,msg)=>{if(!ok)row.issues.push(msg)}
    const click=s=>{let el=$(s);if(!el?.offsetWidth)throw Error('hidden '+s);el.click()}
    try{
     choose(id);click('[data-level="1"]')
     const before=JSON.stringify([params,compare,progress])
     click('#screeningOpen')
     const d=$('#cinema'),bar=$('#cinemaFrame')
     check(d.open&&d.scrollWidth<=d.clientWidth+1,'overflow')
     const a=$('#film0').getBoundingClientRect(),b=$('#film1').getBoundingClientRect()
     row.widths=[a.width,b.width];check(a.width>230&&a.height>120&&Math.abs(b.width-a.width)<1&&(a.bottom<=b.top||a.right<=b.left),'screens')
     check($('#instrument0').textContent.includes('待揭晓'),'early reveal')
     bar.value=500;bar.dispatchEvent(new Event('input',{bubbles:true}))
     row.half=$('#cinemaTime').textContent
     click('#cinemaFreeze')
     row.end=$('#cinemaTime').textContent
     check(Math.abs(parseFloat(row.half)*2-parseFloat(row.end))<.11,'time')
     function delta(){
      const c=document.createElement('canvas');c.width=180;c.height=100
      const ctx=c.getContext('2d',{willReadFrequently:true})
      const pixels=[0,1].map(i=>{ctx.drawImage($('#film'+i),0,0,180,100);return ctx.getImageData(0,0,180,100).data})
      return pixels[0].reduce((n,x,i)=>n+(Math.abs(x-pixels[1][i])>5),0)
     }
     row.pixelDelta=delta();check(row.pixelDelta>0,"identical stills")
     click('[data-guess="0"]')
     const message=$('#cinemaFinding').textContent
     const first=message.includes('猜对了')
     const values=[0,1].map(i=>$('#instrument'+i).innerText)
     const labels=[0,1].map(i=>$('#variable'+i).innerText)
     if(first){values.reverse();labels.reverse()}
     row.input=labels;row.outputs=values
     const tr=trials[id],o=active.controls[tr.i]
     check(labels[1].endsWith(o.options?o.options[tr.v]:String(tr.v)+o.unit),'assignment')
     check(values[0]!==values[1]&&!/undefined|NaN|Infinity/.test(message+values),'outputs')
     check(d.scrollWidth<=d.clientWidth+1,'reveal overflow')
     click('#cinemaAgain');click('#cinemaReveal');click('#cinemaExit')
     check(!d.open&&before===JSON.stringify([params,compare,progress]),'restore')
    }catch(e){row.issues.push(e.message.slice(0,140))}
    return row
   },id)
   if(row.outputs){
    const expected=({tir:['全反射','有折射光'],rgb:['255 · 217 · 255','255 · 0 · 255'],ruler:['6格','5格']})[id]||refs[id]
    const read=row.outputs.map(parseFloat)
    const ok=Array.isArray(expected)?expected.every((x,j)=>typeof x==='number'?Math.abs(read[j]-x)<.001:row.outputs[j]===x):expected==='+'?read[1]>read[0]:read[1]<read[0]
    if(!ok)row.issues.push('independent values')
   }
   log.push(row)
   if(row.issues.length)issues.push(row)
  }
  for(let id of (mobile?['decay','orbit']:['decay','orbit','rgb','tir','fault','waterwave','res'])){
   await p.goto(pathToFileURL(resolve('物理实验室.html')).href+'#'+id)
   const click=sel=>mobile?p.locator(sel).tap():p.locator(sel).click()
   await click('[data-level="1"]');await click('#screeningOpen')
   await click('#cinemaFreeze');await click('#cinemaReveal')
   await p.waitForTimeout(100)
   await p.screenshot({path:dir+prefix+'film-'+id+'.jpg',quality:90})
   await click('#cinemaExit')
  }
 }finally{await b.close()}
 fs.writeFileSync(dir+prefix+'cinema.json',JSON.stringify({log,issues,errors},null,1))
 console.log('screenings',log.length,'errors',errors.slice(0,2),'issues',issues.length,issues.slice(0,3),'identical',log.filter(r=>!r.pixelDelta).map(r=>r.id))
 if(errors.length||issues.length)process.exitCode=1
})().catch(e=>{console.error(e.stack.slice(0,310));process.exitCode=1})
