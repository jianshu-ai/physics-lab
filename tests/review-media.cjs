const {chromium}=require('playwright'),{resolve}=require('path'),{pathToFileURL}=require('url'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1050,height:990}})
 await p.goto(pathToFileURL(resolve('物理实验室.html')).href+'#orbit')
 await p.waitForFunction(()=>photos.every(img=>img.naturalWidth>0))
 const result=await p.evaluate(async()=>{
  const out=[],ids=labs.map(l=>l.id).filter(id=>!['pend','lens','project'].includes(id))
  const sheet=document.createElement('div')
  sheet.id='reviewSheet'
  sheet.style.cssText='position:fixed;top:0;left:0;width:1050px;background:#fff;display:grid;grid-template-columns:repeat(6,175px);z-index:100000'
  for(let id of ids){
   choose(id)
   for(let stage=0;stage<3;stage++){
    document.querySelector('[data-level="'+stage+'"]').click()
    const box=document.querySelector('#topicUse .appPhoto'),img=box.querySelector('img')
    const group=photos.findIndex(el=>el.src===img.src),title=document.querySelector('#topicTitle').textContent
    const no=group*16+Math.round((-parseFloat(img.style.top)-.75)/101.5)*4+Math.round((-parseFloat(img.style.left)-.75)/101.5)
    const item=document.createElement('div'),view=box.cloneNode(true)
    view.querySelector('span')?.remove()
    view.style.cssText+=';width:114px;height:114px;flex:none;overflow:hidden;border-radius:0px'
    item.style.cssText='height:140px;font:12px/22px sans-serif;white-space:nowrap;overflow:hidden'
    item.append(view,document.createTextNode(no+' '+title))
    sheet.append(item)
    out.push({id,stage,title,no,caption:img.alt,valid:group>=0&&photos[group].naturalWidth>0&&parseFloat(img.style.left)<0&&parseFloat(img.style.top)<0})
   }
  }
  run(false);document.body.append(sheet)
  return out
 })
 fs.writeFileSync('tests/full-review/media.json',JSON.stringify(result))
 if(result.some(x=>!x.valid))throw Error('missing image');console.log('uses',result.length,'unique',new Set(result.map(x=>x.no)).size,'shared all three',new Set(result.filter((x,j)=>!x.stage&&x.no===result[j+1].no&&x.no===result[j+2].no).map(l=>l.id)).size)
 for(let i=0;i<9;i++){
  await p.evaluate(i=>{document.getElementById('reviewSheet').style.top=(-980*i)+'px'},i)
  await p.screenshot({path:resolve('tests/full-review/photos-'+i+'.jpg'),quality:82,clip:{x:0,y:0,width:1050,height:i===8?420:980}})
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1})
