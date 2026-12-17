const {chromium}=require('playwright'),{pathToFileURL}=require('url'),{resolve}=require('path'),assert=require('assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 const log=[],errors=[]
 try{
 const p=await b.newPage({offline:true,viewport:{width:1366,height:768}})
 p.on('pageerror',e=>errors.push(e.message.slice(0,120)))
 await p.goto(pathToFileURL(resolve('物理实验室.html')).href+'#res')
 for(let id of Object.keys(require('./review-catalog.cjs'))){
   const row=await p.evaluate(id=>{
    choose(id)
    const tab=document.querySelector('.tabs button:nth-child(2)')
    tab.click()
    const text=document.querySelector('#lesson').innerText
    const pair=document.querySelector('#lesson .trial p').innerText
    return {id,text,pair}
   },id)
   log.push(row)
   assert(row.text.length>12&&!/undefined|NaN|Infinity|\[object Object\]|function\(/.test(row.text),id)
   if(['ruler','rgb','tir'].includes(id))console.log(id,row.pair)
   if(id==='ruler')assert(/6格.*5格/.test(row.pair))
   if(id==='rgb')assert(/255 · 217 · 255.*255 · 0 · 255/.test(row.pair))
   if(id==='tir')assert(/全反射.*有折射光/.test(row.pair)&&/临界角约 4[0-9]/.test(row.pair))
 }
 assert.deepEqual(errors,[])
 console.log(log.length,'principles OK')
 require('fs').writeFileSync('tests/full-review/principles.json',JSON.stringify(log,null,1))
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,170));process.exitCode=1})
