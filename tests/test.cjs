const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:940},acceptDownloads:true})
 await page.context().setOffline(true)
 let errors=[];page.on('pageerror',e=>{if(errors.length<3)console.log(e.stack);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,120))})
 await page.goto(pathToFileURL(path.resolve(process.argv.includes('source')?'index.html':'物理实验室.html')).href)
 await page.evaluate(()=>Promise.all([studio,...photos].map(x=>x.decode())))
 const shot=async(n)=>page.screenshot({path:'tests/'+n+'.jpg',quality:91})
 await page.evaluate(()=>{seek(.13);$('hint').style.opacity=0})
 await shot('首页')
 console.log(await page.evaluate(()=>[labs.length,initialJ.length,initialG.length,!!studio.naturalWidth,document.body.scrollWidth]))
 if(!process.argv.includes('quick')){
 let checks=await page.evaluate(()=>{
  let faults=[];const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270
  for(let l of labs)for(let val of ['lo','value','hi'])for(let p of [.001,.39,.81,1]){
   try{const pars=l.controls.map(o=>o[val]);let s=makeState(l,pars,p)
    if(!isFinite(s.y)||typeof s.z==='number'&&!isFinite(s.z))throw Error('NaN')
    render(canvas,l,pars,p,true)
    if(val==='value'){
      let {ref,test}=trialInfo(l)
      render(canvas,l,test,p,true,ref);render(canvas,l,ref,p,true,test)
    }
   }catch(e){faults.push([l.id,val,p,e.stack.slice(0,230)])}
  }
  return faults
 })
 const still=await page.evaluate(()=>{
    const c=document.createElement('canvas');c.width=400;c.height=225
    let fixed=[]
    function image(l,p){render(c,l,l.controls.map(o=>o.value),p,true);return c.toDataURL()}
    for(let l of labs)if(image(l,.14)===image(l,.765)&&image(l,0)===image(l,.48))fixed.push(l.id)
    return fixed
 }).catch(e=>[e.message])
 console.log('still',still)
 if(!process.argv.includes('source')&&still.length)errors.push('still')
 let verify=await page.evaluate(()=>{
  let fail=[]
  for(let l of labs){
   choose(l.id,true);lesson(1)
   document.querySelector('[data-trial="seek"]').click()
   if(!compare||running||params[trials[l.id].i]!==trials[l.id].v||Math.abs(progress-trialInfo(l).at)>1e-7)fail.push(l.id)
   lesson(2);if(document.querySelectorAll('.example').length!==3)fail.push(l.id)
  }
  choose('pend',true);seek(.13);return fail
 })
 console.log('trials',verify)
 if(verify.length)errors.push('trial actions')
 console.log('extremes',checks.length,checks.slice(0,4)); if(checks.length)errors.push('renderer')
 if(!process.argv.includes('source'))for(let j=0;j<4;j++){
 const data=await page.evaluate(j=>{
   let canvas=document.createElement('canvas');canvas.width=1440;canvas.height=1218
   const g=canvas.getContext('2d'),pic=document.createElement('canvas');pic.width=640;pic.height=360
   labs.slice(j*36,j*36+36).forEach((l,i)=>{
     const x=i%4*360,y=Math.floor(i/4)*135;render(pic,l,l.controls.map(o=>o.value),.674,true);g.drawImage(pic,x,y,240,135);g.fillStyle='#1d2b41';g.fillRect(x+240,y,120,135);g.fillStyle='white';g.font='15px sans-serif';g.fillText(l.id,x+245,y+70)
   });return canvas.toDataURL('image/jpeg',.94).split(',')[1]
 },j)
 fs.writeFileSync('tests/grid'+j+'.jpg',Buffer.from(data,'base64'))
 }
 }
 await page.click('.tabs button:nth-child(2)');await page.click('.trialActions [data-trial=""]');await page.waitForTimeout(550)
 if(!await page.evaluate(()=>params[0]===2&&compare[0]===1&&refPlot.length===161))throw Error('trial')
 await page.evaluate(()=>{seek(.278);$('toast').classList.remove('show')});await page.waitForTimeout(270);await shot('一键对照')
 await page.click('#compare');await page.evaluate(()=>{choose('pend',true);seek(.16)});await page.click('#compare');await page.evaluate(()=>update(0,1.6));await page.click('.tabs button:nth-child(3)');await page.evaluate(()=>$('toast').classList.remove('show'));await page.waitForTimeout(270);await shot('同屏')
 await page.click('#compare');await page.click('#record')
 const pending=page.waitForEvent('download');await page.click('[data-export]');let csv=await pending
 if(!fs.readFileSync(await csv.path(),'utf8').includes('摆长'))throw Error('CSV')
 await page.click('[data-restore="0"]');await page.click('#save');await page.click('#marks');await page.click('[data-id=pend]')
 await page.click('#directory');console.log('entries',await page.locator('.mapitem').count());await page.click('#close')
 await page.click('#atlas');await page.evaluate(()=>$('toast').classList.remove('show'));await page.waitForTimeout(480);await shot('图鉴')
 await page.evaluate(()=>{choose('lc');seek(.306)});await shot('电磁振荡')
 await page.evaluate(()=>{choose('self');seek(.29)});await shot('自感')
 await page.evaluate(()=>choose('lens',true));await page.evaluate(()=>seek(1));await page.waitForTimeout(520);await shot('光路')
 const r=await page.locator('#scene').boundingBox()
 async function drag(x,x1,y){await page.mouse.move(r.x+r.width*x/1200,r.y+r.height*y/675);await page.mouse.down();await page.mouse.move(r.x+r.width*x1/1200,r.y+r.height*y/675,{steps:6});await page.mouse.up()}
 await drag(740,826,431)
 if(!await page.evaluate(()=>params[2]>27&&params[2]<31))throw Error('screen drag')
 await shot('离焦');await drag(308,524,302)
 if(!await page.evaluate(()=>params[0]===9))throw Error('object drag')
 await shot('虚像')
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>{choose('pend',true);seek(.01)});await page.waitForTimeout(380);await page.evaluate(()=>$('toast').classList.remove('show'));await shot('手机')
 await page.click('#mobile');await page.fill('#query','欧姆');await page.locator('#tree button[data-lab="ohm"]').click()
 await page.evaluate(()=>{seek(.7);lesson(2)});await page.waitForTimeout(380);await shot('手机电路')
 console.log(await page.evaluate(()=>[active.id,document.body.scrollWidth]))
 await page.evaluate(()=>{choose('pend',true);lesson(1);document.querySelector('[data-trial=seek]').click()})
 await page.waitForTimeout(500);await page.evaluate(()=>$('toast').classList.remove('show'));await page.waitForTimeout(300)
 let info=await page.evaluate(()=>[document.body.scrollWidth,innerWidth,progress,!!compare])
 if(info[0]>info[1])errors.push('mobile overflow')
 await shot('手机对照')
 console.log('compare',info)
 if(errors.length)throw Error(errors.slice(0,4).join(' / '))
 console.log('ok')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,500));process.exit(1)})
