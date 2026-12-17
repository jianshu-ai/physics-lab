'use strict'
const observatory=(()=>{
 const modal=$('observatory'),canvas=$('obsCanvas'),c=canvas.getContext('2d'),side=$('obsSide'),tools=$('obsTools')
 const worlds={earth:{name:'地球',g:9.8},moon:{name:'月球',g:1.62},mars:{name:'火星',g:3.71}}
 for(const [k,src] of [['moon','assets/moon.jpg'],['mars','assets/mars.jpg']]){
   const img=worlds[k].image=new Image()
   img.onload=()=>{if(active.id==='pend'&&params.length)paint()}
   img.src=src
 }
 let mode='',level=0,prev=0,resume=false,raf=0,step=()=>{},sound=false,ctx,fx=0
 const text=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val}
 const color='#79ffe5',amber='#ffcd82'
 function terrain(g,acc,showLabel=true){
   const name=acc===1.62?'moon':acc===3.71?'mars':'',img=worlds[name]?.image
   if(img?.naturalWidth){
    g.drawImage(img,0,0,W,H)
    g.fillStyle='#00112d30';g.fillRect(0,0,W,H)
   }
   if(showLabel&&acc!=null){
    g.save();g.fillStyle='#031329bf';g.beginPath();g.roundRect(842,572,337,67,12);g.fill()
    g.font='600 24px sans-serif';g.textAlign='center';g.fillStyle='#e1faff'
    g.fillText((worlds[name]?.name||(acc===9.8?'地球':'自定'))+'   g = '+acc.toFixed(2)+' m/s²',1010,614);g.restore()
   }
 }
 function dock(n){
  $('rescueOpen').hidden=active.id!=='project'
  $('starsOpen').hidden=active.id!=='lens'
  $('fieldDock').hidden=!['project','lens'].includes(active.id)
  $('fieldSuggestion').textContent=n===2?'挑战成功后，来一场实战模拟。':active.id==='project'?'想试试平抛救援？完成定点投送后再挑战移动目标。':'想拍清土星环？先观察光路，再去天文台调焦。'
  level=n;$('pendDock').hidden=active.id!=='pend'
  $('pendEnergy').hidden=active.id!=='pend'||n!==0
  if(active.id!=='pend')return
  $('worlds').hidden=n!==0
  $('waveOpen').classList.toggle('featured',n===1)
  $('probeOpen').classList.toggle('featured',n===2)
  syncWorld()
 }
 function syncWorld(){
  const g=params[2]
  qa('[data-world]').forEach(b=>b.setAttribute('aria-pressed',worlds[b.dataset.world].g===g))
  text('worldNote',level===1?'地球 · g = 9.80 m/s²　先比较摆长，再看摆波。':level===2?'地球 · g = 9.80 m/s²　双摆同步后去探测未知星球。':(g===9.8?'换个星球，周期会怎么变？':'同一摆在地球上周期为 '+bobT(params[0],9.8,params[1]).toFixed(2)+' s'))
 }
 $('worlds').onclick=e=>{
   const key=e.target.closest('button')?.dataset.world
   if(!key)return
   progress=0;run(false);update(2,worlds[key].g);journey.play()
 }
 function note(freq,duration=.28,delay=0){
  if(!sound||!ctx||document.hidden)return
  let t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
  o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+duration+.02)
 }
 function win(){
  fx=1;[392,493.88,587.33,783.99,987.76].forEach((f,i)=>note(f,.7,.08*i))
 }
 $('obsAudio').onclick=()=>{
   try{ctx??=new AudioContext();ctx.resume();sound=!sound;if(sound)note(523);else {ctx.close();ctx=null}}catch{sound=false}
   text('obsAudio',sound?'关闭音效':'开启音效');$('obsAudio').setAttribute('aria-pressed',sound)
 }
 function enter(kind,i){
   if(modal.open||!({pend:['wave','probe','example'],project:['rescue'],lens:['stars']})[active.id]?.includes(kind))return
   mode=kind;resume=running;run(false);stopSpeech()
   $('courseFrame')?.contentWindow.postMessage({lesson:'pause'},'*')
   modal.showModal();modal.scrollTop=0;fx=0;prev=0
   text('obsAudio',sound?'关闭音效':'开启音效')
   text('obsTitle',kind==='stars'?'天文观测':kind==='rescue'?'海上救援':kind==='wave'?'摆波剧场':kind==='probe'?'未知星球探测':'实验验证')
   canvas.onclick=null;canvas.style.cursor='auto'
   if(kind==='stars')telescope()
   if(kind==='rescue')rescue()
   if(kind==='wave')wave()
   if(kind==='probe')probe()
   if(kind==='example')example(i)
   frame(performance.now())
 }
 function exit(restore=true){
   cancelAnimationFrame(raf);modal.close();mode='';step=()=>{}
   if(restore&&resume&&journey.inBasic())run(true)
 }
 modal.oncancel=e=>{e.preventDefault();exit()}
 $('obsExit').onclick=()=>exit()
 $('rescueOpen').onclick=()=>enter('rescue')
 $('starsOpen').onclick=()=>enter('stars')
 $('waveOpen').onclick=()=>enter('wave')
 $('probeOpen').onclick=()=>enter('probe')
 function frame(now){
   if(!modal.open)return
   let dt=prev&&!document.hidden?min(.1,(now-prev)/1000):0;prev=now
   c.setTransform(1.6,0,0,1.6,0,0)
   c.lineCap='round';c.lineJoin='round'
   step(dt)
   if(fx>0){
     c.save();c.globalCompositeOperation='lighter'
     for(let i=0;i<65;i++){
       let q=rand(i+1)*tau,x=600+cos(q)*(1-fx)*1000*rand(i),y=330+sin(q)*(1-fx)*810*rand(i)
       c.globalAlpha=fx;dot(x,y,2+rand(i)*3,i%2?amber:color)
     }
     c.restore();fx=max(0,fx-dt*.7)
   }
   raf=requestAnimationFrame(frame)
 }
 // Scene primitives in virtual 1200 x 675 coordinates
 function gradient(x,y,X,Y,...palette){
  const g=c.createLinearGradient(x,y,X,Y);palette.forEach((u,j)=>g.addColorStop(j/(palette.length-1),u));return g
 }
 function line(x,y,X,Y,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 function dot(x,y,r,fill,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fillStyle=fill;c.fill()}
 function glow(x,y,r,col,h=r){
  c.save();c.translate(x,y);c.scale(1,h/r)
  let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(0,0,r,g);c.restore()
 }
 function orb(x,y,r,col){
  glow(x,y,r*2.7,col+'5a')
  let g=c.createRadialGradient(x-r*.34,y-r*.42,1,x,y,r)
  ;['#fffffa',col,col,'#223040','#071224',col].forEach((k,j)=>g.addColorStop(j/5,k))
  dot(x,y,r,g);dot(x-r*.25,y-r*.49,.26*r,'#ffffffc9',r*.08)
  dot(x+r*.6,y-r*.11,.045*r,'#ffffffa1',r*.26)
  glow(x,y+r*.68,r*.74,col+'ba',r*.14)
 }
 function label(str,x,y,col='#c7dff9',sz=23){
  c.save();c.textAlign='center';c.fillStyle=col;c.font='600 '+sz+'px sans-serif';c.shadowColor='#001127';c.shadowBlur=6;c.fillText(str,x,y);c.restore()
 }
 function base(){
   c.fillStyle=gradient(0,0,0,H,'#050c1f','#102948','#050e21');c.fillRect(0,0,W,H)
   glow(144,120,560,'#184bbf55');glow(1000,130,370,'#aa499633')
   for(let i=0;i<160;i++)dot(rand(i)*W,rand(i+155)*500,rand(i+37)*1.65,'#acdcff77')
   for(let i=-12;i<13;i++)line(600+i*70,480,600+i*130,H,'#72a8ed24',1)
   for(let i=0;i<9;i++)line(0,480+i*i*3,W,480+i*i*3,'#72a8ed29',1)
 }
 function rail(x,y,w){
  line(x-8,y,x+w+8,y,'#031326',22)
  line(x-8,y,x+w+8,y,gradient(0,y-9,0,y+9,...metal),17)
  line(x,y-7,x+w,y-7,'#bce8ffb3',1.5)
 }
 function slider(id,title,min,max,step,value,unit){
  return `<label class="obsLine" for="${id}">${title}<output id="${id}Val">${value} ${unit}</output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`
 }
 function input(id,unit,fn){
  const el=$(id)
  const sync=()=>{setRange(el,el.value);text(id+'Val',el.value+' '+unit)}
  el.oninput=()=>{sync();fn(+el.value)};sync()
 }
 function wave(){
  let count=15,span=48,t=0,playing=true,speed=2,pick=0,angle=35,track=true,accent=0
  const n=26
  tools.innerHTML=`<button id="wavePlay" class="ignite">暂停</button><input id="waveSeek" aria-label="摆波演示时刻" type="range" min="0" max="48" step="0.01"><button id="waveSpeed">2×</button><button id="waveFinal">看重聚</button>
   <div class="waveCross"><canvas id="waveProfile" width="310" height="202" aria-label="选中摆球的同步侧视图"></canvas>
     <div><b id="waveCrossTitle"></b><span id="waveStats"></span><label><input type="checkbox" checked id="waveTrails"> 显示余迹</label></div>
   </div>`
  side.innerHTML=`<div class="over">进阶 · 多摆同步</div><h3>散开的摆，何时再相遇？</h3>
   <p>从斜上方看，摆球前后划弧，摆线长度不变。点选摆球可在侧视图跟踪它。选一个瞬间，看看摆球分成几组。</p>
   <div class="obsActions"><button data-part="0.0833333333">波浪</button><button data-part="0.3333333333">三组</button><button data-part="0.5">交错</button></div>
   ${slider('waveCount','摆球数量',9,21,1,count,'只')}${slider('waveSpan','重聚时间',30,60,1,span,'s')}
   <div class="obsTip" id="waveTip"></div>
   <details><summary>怎样设计摆长？</summary><p>从左到右，相邻的摆依次多完成一次往返。若在 D 秒内完成 k 次，周期 T = D / k。小角度下 L ≈ g(T / 2π)²。这里的摆角为 35°，摆长按修正周期反算，g 取 9.80 m/s²。</p><div id="waveTable"></div></details>
   <button class="fullAction" id="waveNext">去探测未知星球 →</button>`
  const profile=$('waveProfile').getContext('2d')
  function drawProfile(L,shade){
    const a=pendAt(L,9.8,angle,t),x=155+148*sin(a),y=21+148*cos(a)
    text('waveCrossTitle','第 '+(pick+1)+' 只 · 侧视 '+(a/rad).toFixed(1)+'°')
    const g=profile
    g.clearRect(0,0,310,202);g.save();g.lineCap='round'
    g.beginPath();g.arc(155,21,148,PI/2-angle*rad,PI/2+angle*rad);g.lineWidth=4;g.strokeStyle='#6598c4';g.stroke()
    g.beginPath();g.setLineDash([6,9]);g.moveTo(155,21);g.lineTo(155,169);g.stroke();g.setLineDash([])
    g.beginPath();g.moveTo(155,21);g.lineTo(x,y);g.strokeStyle=shade;g.lineWidth=3;g.stroke()
    for(const [X,Y,R] of [[155,21,8],[x,y,18]]){
      g.beginPath();g.arc(X,Y,R,0,tau);g.fillStyle=shade;g.shadowColor=shade;g.shadowBlur=13;g.fill()
    }
    g.restore()
  }
  const cycle=j=>span/(n+j)
  const length=j=>sq(cycle(j)/bobT(1,9.8,angle))
  function refresh(){
    $('waveSeek').max=span
    pick=clip(pick,0,count-1)
    $('waveTable').innerHTML='<table><tr><th>编号</th><th>摆长 / m</th><th>周期 / s</th><th>次数</th></tr>'+Array.from({length:count},(_,i)=>'<tr><td>'+(i+1)+'</td><td>'+length(i).toFixed(3)+'</td><td>'+cycle(i).toFixed(3)+'</td><td>'+(n+i)+'</td></tr>').join('')+'</table>'
  }
  function jump(tt,play=false){
    t=tt;playing=play;fx=0
    text('wavePlay',playing?'暂停':t>=span?'重播':'播放')
  }
  refresh()
  $('wavePlay').onclick=()=>jump(t>=span?0:t,!playing)
  $('waveFinal').onclick=()=>jump(span-2.6,true)
  $('waveSeek').oninput=e=>jump(+e.target.value)
  $('waveSpeed').onclick=()=>{speed=speed===2?.5:speed===.5?1:2;text('waveSpeed',speed+'×')}
  $('waveTrails').onchange=e=>track=e.target.checked
  input('waveCount','只',v=>{count=v;refresh();jump(0,true)})
  input('waveSpan','s',v=>{span=v;refresh();jump(0,true)})
  qa('[data-part]',side).forEach(el=>el.onclick=()=>jump(span*+el.dataset.part))
  if(level===1)text('waveNext','进入 03 挑战 · 让双摆同步 →')
  $('waveNext').onclick=()=>{exit();if(level===1)document.querySelector('[data-level="2"]').click();else enter('probe')}
  canvas.style.cursor='pointer'
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect()
    pick=clip(round(((e.clientX-r.x)/r.width*1200-86)/1028*(count-1)),0,count-1)
    note(220*pow(2,pick/12))
  }
  step=dt=>{
   const old=t
   if(playing){
    t=min(span,t+dt*speed)
    if(t===span){jump(span);win()}
   }
   setRange($('waveSeek'),t)
   const state=t===span?'同步归位':t===0?'同时释放':abs(t-span*.5)<.01?'奇偶交错':abs(t-span/3)<.01?'三组相位':playing?'摆波演奏中':'定格观察'
   text('obsState',state);text('obsClock',t.toFixed(2)+' / '+span+' s')
   drawProfile(length(pick),paintTone(pick/(count-1)))
   text('waveStats','L = '+length(pick).toFixed(3)+' m　T = '+cycle(pick).toFixed(3)+' s')
   base()
   const roof=123,r=min(29,390/count),pitch=38*rad
   rail(55,roof,1090)
   const balls=[],third=abs(t-span/3)<.005,half=abs(t-span/2)<.005
   if(third)text('waveTip','每隔三只摆就回到同一组。「始」组回到起点。「去」与「回」两组摆角相同，运动方向相反。点播放看它们分开。')
   else if(half)text('waveTip','相邻摆相差半次往返。「始」组回到起点，「反」组到达对侧。点「看重聚」观察下半场。')
   else if(t===span)text('waveTip','每只摆都完成了整数次往返。它们同时停在各自的出发点，速度都为零。试试增加几只摆，能否再次同步？')
   else text('waveTip','最长摆完成 '+n+' 次，最短摆完成 '+(n+count-1)+' 次。到第 '+span+' 秒，它们都恰好回到各自的出发点。点选摆球可查读数。')
   for(let j=0;j<count;j++){
     const x=86+1028*j/(count-1),L=length(j),size=415*L/length(0),col=paintTone(j/(count-1))
     const theta=pendAt(L,9.8,angle,t),ay=q=>roof+size*cos(pitch-q),y=ay(theta)
     const near=t===span||t===0
     const Y=552+size*sin(theta)*.22
     glow(x,Y,70,col+'63',16)
     line(x,roof,x,y,col+'ae',1.65)
     dot(x,roof,6,col)
     if(track)for(let k=12;k>0;k--){
       if(t<k*.011||near)continue
       let z=ay(pendAt(L,9.8,angle,t-k*.011))
       c.globalAlpha=(13-k)*.019;dot(x,z,r*.88,col);c.globalAlpha=1
     }
     if(old<t&&floor(old/cycle(j)*2+.5)!==floor(t/cycle(j)*2+.5)&&accent<=0){note(196*pow(2,([0,2,4,7,9][j%5]+12*floor(j/5))/12),.23);accent=.065}
     balls.push({x,y,col})
     if(third||half){
      const group=(n+j)%(third?3:2)
      label((third?['始','去','回']:['始','反'])[group],x,607,[amber,color,'#c2abff'][group],26)
     }else if(j===pick||j===0||j===count-1)label((j+1)+' 号',x,621,j===pick?color:'#a1c6dd',23)
   }
   accent-=dt
   c.beginPath();balls.forEach(({x,y})=>c.lineTo(x,y))
   c.strokeStyle=t===span?'#ffdc91':'#a3eaff60';c.lineWidth=t===span?5:2;c.stroke()
   balls.forEach(({x,y,col},j)=>{
     orb(x,y,r,col)
     if(j===pick||t===span){c.beginPath();c.arc(x,y,r+7,0,tau);c.lineWidth=2;c.strokeStyle=t===span?amber:color;c.stroke()}
   })
   if(t===span)label('全部回到各自起点',600,543,amber,32)
  }
 }
 function paintTone(q){
  const palette=[[41,205,255],[64,252,209],[124,157,255],[230,123,255],[255,183,85]]
  const i=min(3,floor(q*4))
  return '#'+palette[i].map((v,j)=>round(mix(v,palette[i+1][j],q*4-i)).toString(16).padStart(2,'0')).join('')
 }
 let previousWorld=''
 function probe(){
  const candidates=Object.keys(worlds).filter(k=>k!==previousWorld)
  let target=candidates[floor(Math.random()*candidates.length)]
  previousWorld=target
  const world=worlds[target],angle=6
  let L=1,N=3,time=0,playing=false,speed=1,finished=false,stored=false,rows=[],hint=0,solved=false,attempts=0
  let best=get('pendulum.verified',null)
  tools.innerHTML=`<button id="probeRun" class="ignite">释放并计时</button><button id="probeSpeed">1×</button><button id="probeReset">复位</button><button id="probeRecord" disabled>记录数据</button>
    <div class="obsLegend"><span id="probeElapsed"></span><span id="probeCount"></span><b id="probePeriod"></b></div>
    <div class="obsLegend" id="probeNote">观测舱已遮蔽地貌特征 · 模拟计时精度 0.01 s · 倍速只改变播放速度</div>`
  side.innerHTML=`<div class="over" id="probeStep">01 / 03　测量周期</div><h3 id="probeTitle">我们着陆在哪里？</h3>
   <p id="probeAim">用单摆测出当地的重力加速度，误差在 3% 以内即通过。选好摆长，按「释放并计时」。</p>
   <div id="probeConfig">${slider('probeLength','摆长 L',0.4,1.6,.05,1,'m')}
    <label class="obsLine">自动停表<select id="probeCycles"><option value="3">往返 3 次</option><option value="5">往返 5 次</option><option value="10">往返 10 次</option></select></label>
    <p class="obsSub">从 6° 静止释放，回到同侧才算一次。计时中锁定条件，点复位可调整。</p>
   </div>
   <div id="probeList"></div>
   <form id="probeForm">
   <div class="obsLine" id="guessRow"><label for="probeGuess">估算 g</label><input type="number" step="any" inputmode="decimal" placeholder="输入数值" id="probeGuess" disabled><span>m/s²</span></div>
   <div class="obsRow"><button type="button" id="probeHint">提示 1 / 3</button><button type="button" id="probeCalc" disabled>计算辅助</button></div>
   <div id="obsCalc" class="obsTip"></div>
   <button class="fullAction ignite" id="probeSubmit" disabled>提交结果</button></form>
   <div class="obsTip" role="status" id="probeReport"></div>
   <button class="fullAction ignite" id="probeNext" hidden>再探测一颗星球 →</button>
   <p id="probeBest" class="obsSub"></p>`
  const period=()=>bobT(L,world.g,angle)
  const lastRow=()=>rows[rows.length-1]
  const estimate=row=>tau*tau*row.L/sq(row.total/row.N)
  const start=$('probeRun'),record=$('probeRecord'),guess=$('probeGuess'),report=$('probeReport')
  function bestLabel(){text('probeBest',(best!=null?'个人最佳误差 '+best.toFixed(3)+'%。':'')+'只统计首次、无辅助、与最新记录推算一致的结果。保留 3 位小数，中间不取整。')}
  bestLabel()
  let assisted=false
  function controls(){
    $('guessRow').hidden=$('probeCalc').hidden=$('probeSubmit').hidden=!stored
    start.disabled=solved;record.disabled=stored||!finished||solved
    $('probeSpeed').disabled=solved
    $('probeLength').disabled=$('probeCycles').disabled=(time>0&&!finished)||playing||solved
    $('probeCalc').disabled=$('probeSubmit').disabled=guess.disabled=!rows.length||solved||playing||!stored
    start.classList.toggle('ignite',!finished&&!solved)
    record.classList.toggle('ignite',!record.disabled)
    start.hidden=record.hidden=$('probeSpeed').hidden=solved
    text('probeRun',solved?'已完成':playing?'暂停计时':finished?'再测一次':time?'继续计时':'释放并计时')
    if(!solved){
     text('probeStep',stored?'03 / 03　反推重力':finished?'02 / 03　记录数据':'01 / 03　测量周期')
     if(finished&&!stored)text('probeAim','已完成 '+N+' 次往返。点「记录数据」保存本次读数，算出一次往返用时。')
     else if(stored)text('probeAim','用最新一组的摆长和周期反推 g。想更精确？换个摆长，或增加往返次数再测。')
     else if(playing)text('probeAim','观察摆球回到右端的次数。完成 '+N+' 次时会自动停表，可以加速观察。')
     else text('probeAim','用单摆测出重力加速度，误差在 3% 以内即通过。'+(time?'点「继续计时」完成测量。':'选好摆长，按「释放并计时」。'))
    }
  }
  function reset(){
   time=0;playing=false;finished=false;stored=false;hint=0;fx=0
   text('obsCalc','');text('probeHint','提示 1 / 3');guess.value='';report.textContent=''
   controls()
  }
  input('probeLength','m',v=>{L=v;reset()})
  $('probeCycles').onchange=e=>{N=+e.target.value;reset()}
  start.onclick=()=>{if(finished)reset();playing=!playing;controls();note(392)}
  $('probeReset').onclick=reset
  $('probeSpeed').onclick=()=>{speed=speed===1?4:speed===4?8:1;text('probeSpeed',speed+'×')}
  record.onclick=()=>{
   const total=+time.toFixed(2)
   rows.push({L,N,total})
   $('probeList').innerHTML='<table><tr><th>L / m</th><th>次数</th><th>总时长 / s</th><th>T / s</th></tr>'+rows.slice().reverse().map(r=>'<tr><td>'+r.L.toFixed(2)+'</td><td>'+r.N+'</td><td>'+r.total.toFixed(2)+'</td><td>'+(r.total/r.N).toFixed(4)+'</td></tr>').join('')+'</table>'
   $('probeList').scrollTop=0;stored=true;controls();note(587);if(innerWidth<=940)side.scrollIntoView({block:'start',behavior:'smooth'})
  }
  $('probeHint').onclick=()=>{
    hint=hint%3+1
    text('obsCalc',[
     '每次回到释放点才完成一个周期。先记录总时间，再用总时间除以往返次数。',
     '小角度下 T ≈ 2π√(L/g)。把等式两边平方，怎样把 g 单独放在一边？',
     'g ≈ 4π²L / T²。摆长用米，周期用秒。'+(stored?'本组代入 39.4784 × '+L+' ÷ ('+time.toFixed(2)+' ÷ '+N+')²。':'把总时间换算成周期后再代入。')
    ][hint-1])
    text('probeHint',hint===3?'重看提示':'提示 '+(hint+1)+' / 3')
  }
  $('probeCalc').onclick=()=>{
   const r=lastRow()
   assisted=true
   text('obsCalc','T = '+r.total.toFixed(2)+' ÷ '+r.N+' ≈ '+(r.total/r.N).toFixed(4)+' s。用未舍入的平均值计算，g ≈ 4π² × '+r.L+' / T² ≈ '+estimate(r).toFixed(3)+' m/s²。请填入估算值。')
   text('probeBest','本轮已使用辅助，不计个人最佳。')
  }
  $('probeForm').onsubmit=e=>{
   e.preventDefault()
   if(!stored||solved)return
   const value=Number(guess.value)
   if(!Number.isFinite(value)||!(value>0&&value<=1000)){text('probeReport','请输入 0 到 1000 之间的正数，单位是 m/s²。');return}
   attempts++
   const err=abs(value-world.g)/world.g*100
   if(err>3+1e-9){
    report.className='obsTip retry'
    text('probeBest','本轮已重试，仍可过关，不计个人最佳。')
    text('probeReport','估计偏'+(value>world.g?'大':'小')+'，还没进入 3% 的范围。'+(value<estimate(lastRow())*.4?'检查是否把总时间当成了周期。':'确认两次方用在周期上，摆长以米为单位。'))
    note(220,.26);return
   }
   solved=true;controls();win()
   // Rank measured estimates, never a memorized reference value.
   const derived=estimate(lastRow()),consistent=abs(value-derived)<=.0005001
   const eligible=!assisted&&attempts===1&&consistent,measuredError=abs(derived-world.g)/world.g*100
   if(eligible&&(best==null||measuredError<best)){best=measuredError;put('pendulum.verified',best)}
   text('probeBest',eligible?'首次独立推算 · 按原始记录计算，个人最佳误差 '+best.toFixed(3)+'%。':(assisted?'已使用辅助':attempts!==1?'经过重试':'提交值与记录推算的 '+derived.toFixed(3)+' m/s² 不一致')+'，本轮不计个人最佳。')
   text('probeStep','探测完成　'+(err<.2?'★★★':err<1?'★★☆':'★☆☆'))
   text('probeTitle','你找到了'+world.name+'！')
   text('probeAim','测量 '+rows.length+' 组，提交 '+attempts+' 次。'+(eligible?'独立计算完成。':'完成探测。'))
   $('probeConfig').hidden=$('probeForm').hidden=$('probeReset').hidden=true
   $('probeNext').hidden=false
   report.className='obsTip success'
   text('probeReport','你的估算 '+value+' m/s²，'+world.name+'参考值 '+world.g.toFixed(2)+' m/s²。相对误差 '+err.toFixed(3)+'%。小角度近似和计时取整都会影响测量结果。')
   modal.scrollTop=0; text('probeNote','地貌已揭晓 · 理想单摆模拟 · 参考值取近似表面重力加速度')
  }
  $('probeNext').onclick=()=>{fx=0;probe();step(0);modal.scrollTop=0}
  controls()
  step=dt=>{
   const T=period(),limit=N*T
   if(playing){
    const old=time
    time=min(limit,time+speed*dt)
    if(time===limit){finished=true;playing=false;controls();note(523);note(783,.3,.12)}
    else if(floor(old/T)<floor(time/T))note(440)
   }
   const count=finished?N:floor(time/T)
   text('probeElapsed','总时长 '+time.toFixed(2)+' s')
   text('probeCount','往返 '+count+' / '+N+' 次')
   text('probePeriod',finished?'平均周期 '+((+time.toFixed(2))/N).toFixed(4)+' s':'摆长 '+L.toFixed(2)+' m')
   text('obsState',solved?world.name+' · 探测完成':finished?'自动停表':playing?'测量中 · '+speed+'×':'重力未知')
   text('obsClock',time.toFixed(2)+' s')
   base()
   if(!solved){
     // Identical cover landscape and instrumentation for every target.
     const mask=worlds.moon.image
     if(mask.naturalWidth)c.drawImage(mask,0,mask.height*.57,mask.width,mask.height*.43,0,385,1200,290)
     c.fillStyle=gradient(0,385,0,675,'#102646','#10264670','#001a3d5c');c.fillRect(0,385,1200,290)
     glow(180,202,138,'#6ff4ff88');dot(180,202,95,gradient(135,132,225,232,'#bcedff','#3762a1','#061026','#040d1c'))
     c.save();c.translate(180,202);c.rotate(-.4);c.beginPath();c.ellipse(0,0,169,26,0,0,PI);c.strokeStyle='#bce7ffb3';c.lineWidth=4;c.stroke();c.restore()
     label('模拟地貌',170,580,'#dceeff',22)
   }else if(target==='earth'){if(studio.naturalWidth)c.drawImage(studio,0,0,W,H)}
   else terrain(c,world.g,false)
   const X=582,Y=111,len=230+125*L,q=pendAt(L,world.g,angle,time)
   const x=X+len*sin(q),y=Y+len*cos(q)
   rail(274,562,210);rail(325,97,355)
   line(377,92,377,557,gradient(365,0,389,0,...metal),23)
   orb(377,98,17,'#becedf')
   c.setLineDash([7,7]);line(X,Y,X,Y+len+50,'#c9ecffa8');c.setLineDash([])
   glow(x,578,120,'#060915b5',23)
   line(X,Y,x,y,'#ffe1a1',4);orb(x,y,35,'#ffaf43');orb(X,Y,12,'#cedbff')
   line(784,Y,784,Y+len,color)
   for(const v of [Y,Y+len])line(770,v,798,v,color,3)
   label('L = '+L.toFixed(2)+' m',933,Y+len/2,color,30)
   label('释放角 6°',942,Y+len/2+52,'#e5eaff',24)
   const width=935
   line(130,628,130+width,628,'#425578',6)
   line(130,628,130+time/limit*width,628,color,6)
   for(let i=0;i<=N;i++)dot(130+width*i/N,628,9,i<=count?color:'#7286a2')
  }
 }
 function example(i){
  const e=[
   ['半个周期与一个周期','从左端 A 释放，看到右端 C 时只走了一半。','A → C 用 0.90 s，A → C → A 用 1.80 s。',[1.8],1,1],
   ['同向经过最低点','第一次向右经过 B 记 0 个周期，每次同向经过再加一。','16 s 共 10 个周期，所以周期为 1.60 s。',[1.6],10,2],
   ['摆长改变，周期怎么变？','比较摆长为 0.36 m 和 0.81 m 的两只摆。','长度比 2.25，周期比 1.5。3.60 s 内短摆走 3 次，长摆走 2 次。',[1.2,1.8],3,1],
   ['校正摆钟','第一只摆的周期为 2.20 s。把第二只摆缩短，观察它每次早回来多少。','周期缩短到 2.00 s，长度变为原来的 82.64%。',[2.2,2],1,1],
   ['两次和一次同步','短摆 0.40 m，长摆 1.60 m。从相同的小角度释放。','短摆走两次，长摆走一次，两个摆同时回到右端。',[bobT(.4,9.8,5),bobT(1.6,9.8,5)],2,1],
   ['三次和两次同步','甲摆 0.64 m，乙摆 1.44 m。利用倍速观察 30 次和 20 次。','甲乙周期比 2 ∶ 3，摆长比 4 ∶ 9。',[bobT(.64,9.8,5),bobT(1.44,9.8,5)],30,4]
  ][i]
  const [title,msg,result,T,N,rate]=e
  const duration=N*T[0]
  let t=0,play=true
  tools.innerHTML='<button class="ignite" id="demoPlay">暂停</button><input id="demoTime" type="range" aria-label="实验进度" min="0" max="1" step=".001"><span>'+rate+'×</span>'
  side.innerHTML='<div class="over">典型题 · 实验验证</div><h3>'+title+'</h3><p>'+msg+'</p><div class="obsTip">'+result+'</div><p>拖动进度条，核对时间和往返次数。'+(i<4?'按题设的理想周期与比例演示。':'采用小角度 5°，g = 9.8 m/s²。')+'摆幅放大示意。</p><button class="fullAction" id="demoBack">返回解法</button>'
  $('demoBack').onclick=()=>exit()
  function jump(tt,p){t=tt;play=p;text('demoPlay',play?'暂停':t===duration?'重播':'继续')}
  $('demoPlay').onclick=()=>jump(t===duration?0:t,!play)
  $('demoTime').oninput=e=>jump(+e.target.value*duration,false)
  step=dt=>{
   if(play){t+=dt*rate;if(t>=duration)jump(duration,false)}
   setRange($('demoTime'),t/duration);text('obsState',i===1?'向右经过 B 共 '+(1+floor(t/T[0]+1e-8))+' 次':play?'验证中':'定格观察')
   text('obsClock',t.toFixed(2)+' s');base()
   T.forEach((period,j)=>{
    const col=j?amber:color,X=T.length===1?600:320+560*j,Y=138,L=365*sq(period/max(...T))
    const q=.53*(i===1?sin(tau*t/period):(i===0?-1:1)*cos(tau*t/period)),x=X+L*sin(q),y=Y+L*cos(q)
    rail(X-158,Y,316);line(X,Y,X,Y+L,'#abdcff70')
    line(X,Y,x,y,'#d2e5ff',3);orb(X,Y,9,col);orb(x,y,27,col)
    if(i<2){for(let k=-1;k<=1;k++)label('ABC'[k+1],X+k*L*sin(.53),Y+L*cos(.53*k)+56)}
    label('T = '+period.toFixed(3)+' s',X,103,col,26)
    label('完成 '+floor(t/period+1e-8)+' 次往返',X,612,col,30)
    if(i>=2)label('摆长 '+(i===3?(j?'82.64%':'100%'):([null,null,[.36,.81],null,[.4,1.6],[.64,1.44]][i][j]+' m')),X,565,'#b7dbfb')
   })
  }
 }
 function rescue(index=0){
   const stage=index%3
   const Ht=[4.9,6.5,7.2][stage],speed=[5,6,7][stage],targetSpeed=[0,0,1.5][stage]
   const duration=sqrt(2*Ht/9.8),lead=(speed-targetSpeed)*duration
   let running=false,landed=false,success=false,clock=0,at=0,drop=3,playRate=.5,replay=false,hints=0,attempts=0
   const scale=45,sea=518,goal=690
   tools.innerHTML=`<button class="ignite" id="dropRun">释放救生圈</button><button id="dropRate">0.5×</button><button id="dropReplay" disabled>慢镜回放</button>
    <div class="obsLegend"><span>离海面 ${Ht} m</span><span>无人机 ${speed} m/s →</span><b>目标 ${targetSpeed?targetSpeed+' m/s →':'静止'}</b></div>`
   side.innerHTML=`<div class="over">海上救援 · 第 ${stage+1} / 3 关</div><h3>${['命中静止浮标','调整高度，再投一次','追上移动目标'][stage]}</h3>
   <p>无人机水平向右飞。把释放位置调到浮标左侧，让救生圈落水时距目标不超过 0.20 m。</p>
   ${slider('dropLead','提前距离',0,12,.1,drop,'m')}
   <div class="obsTip" id="dropOutcome" role="status">想一想，松手后救生圈还有水平速度吗？</div>
   <button class="fullAction" id="dropHint">给我一点提示</button>
   <button class="fullAction ignite" id="dropNext" hidden>${stage===2?'重新挑战 →':'下一关 →'}</button>
   <p class="obsSub">平抛模型 · g = 9.8 m/s²。忽略风、空气阻力和物体尺寸。仅模拟浮标训练，不能作为实际救援参数。</p>`
   const run=$('dropRun'),next=$('dropNext'),repeat=$('dropReplay')
   function reset(){
     at=0;landed=running=success=false;next.hidden=true
     repeat.disabled=true;text('dropRun','释放救生圈');text('dropOutcome','对比释放点和浮标位置，再试试看。')
   }
   input('dropLead','m',v=>{drop=v;reset()})
   $('dropRate').onclick=()=>{playRate=playRate===.5?1:playRate===1?.2:.5;text('dropRate',playRate+'×')}
   function launch(isReplay){
    at=0;landed=false;running=true;replay=isReplay
    if(!replay)attempts++
    text('dropOutcome',replay?'0.2× 慢放。观察单位时间内的水平和竖直位移。':'投送中。注意无人机和救生圈的相对位置。')
    next.hidden=run.disabled=repeat.disabled=$('dropLead').disabled=true;note(391)
    modal.scrollTop=0
   }
   run.onclick=()=>launch(false)
   repeat.onclick=()=>launch(true)
   next.onclick=()=>{fx=0;modal.scrollTop=0;rescue(index+1);step(0)}
   $('dropHint').onclick=()=>{
    hints=hints%3+1
    text('dropOutcome',['先由落差计算飞行时间 t = √(2h/g)。','飞行时间约 '+duration.toFixed(3)+' s。救生圈每秒比目标多前进 '+(speed-targetSpeed)+' m。','提前量 = 相对速度 × 飞行时间。试试提前 '+lead.toFixed(1)+' m 释放。'][hints-1])
   }
   canvas.style.cursor='ew-resize'
   canvas.onclick=e=>{
    if(running)return
    const r=canvas.getBoundingClientRect()
    const el=$('dropLead');el.value=clip((goal-(e.clientX-r.left)*W/r.width)/scale,0,12);el.dispatchEvent(new Event('input'))
   }
   step=dt=>{
    clock+=dt
    if(running){
      at=min(duration,at+dt*(replay?.2:playRate))
      if(at>=duration){
       const error=lead-drop
       success=abs(error)<=.2+1e-9
       running=false;landed=true;run.disabled=repeat.disabled=$('dropLead').disabled=false
       text('dropRun','再次投送')
       text('dropOutcome',(success?'投送成功！':'落点偏'+(error>0?'右，应更早松手。':'左，应更晚松手。'))+'误差 '+abs(error).toFixed(3)+' m。飞行 '+duration.toFixed(3)+' s，救生圈前进 '+(duration*speed).toFixed(2)+' m，目标前进 '+(duration*targetSpeed).toFixed(2)+' m。'+(success?'本关尝试 '+attempts+' 次。':''))
       next.hidden=!success
       if(success)win();else note(220)
      }
    }
    const x0=goal-drop*scale,x=x0+at*speed*scale,yy=sea-scale*(Ht-4.9*at*at),target=goal+at*targetSpeed*scale
    text('obsState',landed?success?'投送成功':'落点偏'+(lead>drop?'右':'左')+' '+abs(lead-drop).toFixed(2)+' m':running?'飞行中 · '+(replay?.2:playRate)+'×':'点海面上方调整投放位置')
    text('obsClock',at.toFixed(2)+' s')
    c.fillStyle=gradient(0,0,0,405,'#091836','#265c83','#dd9390','#ffc677');c.fillRect(0,0,W,H)
    glow(170,310,250,'#ffde8cd9');dot(170,310,44,'#fff7c6')
    for(let i=0;i<30;i++)glow(rand(i)*1200,80+rand(i+2)*211,60+rand(i+12)*125,'#f7b59048',9)
    c.fillStyle=gradient(0,393,0,H,'#23677e','#0c4763','#083353','#031b3d');c.fillRect(0,393,W,282)
    for(let i=0;i<440;i++){
      const x=rand(i)*1220+4*sin(clock+i),y=394+rand(i+556)*281
      line(x,y,x+4+rand(i+44)*37,y+sin(i+clock*2)*1.5,abs(x-160)<rand(i+88)*108?'#ffca89b0':'#6bdaff42',rand(i+48)*3+1)
    }
    for(let j=0;j<2;j++){
     const x=1000+j*133
     c.fillStyle='#142940';c.fillRect(x,370,90,23);c.fillRect(x+8,354,27,20);c.fillRect(x+17,338,2,20)
     dot(x+18,337,3,amber)
    }
    line(goal,136,goal,sea,'#9af7ff6a',2)
    line(x0,sea+60,goal,sea+60,amber,3)
    for(let x of [x0,goal])line(x,sea+50,x,sea+69,amber,4)
    label('提前 '+drop.toFixed(1)+' m',(x0+goal)/2,625,amber,28)
    c.save();c.translate(target,sea);dot(0,0,65,'#05ffc434',20);c.strokeStyle=color;c.lineWidth=4;c.beginPath();c.ellipse(0,0,65,20,0,0,tau);c.stroke()
    line(0,-3,0,-66,color,5);c.fillStyle=color;c.fillRect(0,-66,35,24)
    label('目标',19,-82,color,27);c.restore()
    for(let i=0;i<=(at/duration*16);i++){
      const s=i*duration/16
      dot(x0+speed*scale*s,sea-scale*(Ht-4.9*s*s),4,'#ffe393')
    }
    c.save();c.translate(x,sea-Ht*scale-56)
    for(let side of [-1,1]){
      line(0,0,side*72,-15,'#122035',13);line(side*72,-15,side*72,-32,'#273b46',16)
      dot(side*72,-35,44,'#b7e4ff86',5);line(side*72-42*cos(clock*47),-35,side*72+42*cos(clock*47),-35,'#fff',3)
      line(side*21,6,side*37,31,'#253348',6);line(side*37,31,side*49,31,'#253348',6)
    }
    c.fillStyle=gradient(0,-21,0,19,'#fff1ae','#ff7f12','#892a04');c.beginPath();c.roundRect(-48,-22,96,42,13);c.fill()
    orb(0,13,13,'#263843');dot(34,-6,5,color);label(speed+' m/s →',156,-7,'#fff5cc',24);c.restore()
    c.save();c.translate(x,yy);c.scale(1,.55)
    for(let i=0;i<8;i++){c.beginPath();c.arc(0,0,26,i*tau/8,(i+1)*tau/8);c.strokeStyle=i%2?'#fffde7':'#ff5a1f';c.lineWidth=13;c.lineCap='butt';c.stroke()}
    c.restore()
    if(landed)for(let k=1;k<=3;k++){c.beginPath();c.ellipse(x,yy,27+k*16+sin(clock*3)*8,9+k*4,0,0,tau);c.strokeStyle='#bceaff90';c.lineWidth=2;c.stroke()}
   }
 }
 function telescope(index=0){
   const list=['月球','木星','土星'],stage=index%3
   const f=[12,18,24][stage],margin=[.4,.25,.12][stage],file=['assets/lunarDisk.jpg','assets/jovianDisk.jpg','assets/ringPlanet.jpg'][stage]
   const astro=new Image();astro.src=file
   let distance=[18,11,15][stage],capture=false,tries=0,hints=0
   tools.innerHTML=`<button class="ignite" id="focusCapture">拍摄并检查</button><button id="focusReset">重新对焦</button>
    <div class="obsLegend"><span id="blurQuality"></span><span>成像图为 AI 模拟 · 非真实观测</span></div>`
   side.innerHTML=`<div class="over">天文观测 · 第 ${stage+1} / 3 站</div><h3>拍清${list[stage]}</h3>
    <p>物镜焦距为 ${f} cm。沿光轴移动感光面，直到远处的平行光束收拢。对焦误差须在 ${margin} cm 以内。</p>
    ${slider('focusScreen','感光面距镜头',6,30,.05,distance,'cm')}
    <div class="obsRow"><button id="focusMinus">− 0.05 cm</button><button id="focusPlus">+ 0.05 cm</button></div>
    <div class="obsTip" id="focusResult" role="status">观察光斑和图像清晰度的变化。</div>
    <button class="fullAction" id="focusHint">给我一点提示</button>
    <button class="fullAction ignite" id="focusNext" hidden>${stage===2?'重新观测 →':'下一站 →'}</button>
    <p class="obsSub">薄透镜近轴模型，天体视为无穷远。图像方向按相机校正后显示，模糊程度与天体视大小为示意。</p>`
   const next=$('focusNext')
   input('focusScreen','cm',v=>{
    distance=v;capture=false;next.hidden=true
    text('focusResult',distance===f?'已接近最清晰位置，可以试拍。':'观察光束与感光面的交点，再尝试微调。')
   })
   function set(d){const field=$('focusScreen');field.value=clip(d,6,30);field.dispatchEvent(new Event('input'))}
   $('focusMinus').onclick=()=>set(distance-.05)
   $('focusPlus').onclick=()=>set(distance+.05)
   $('focusReset').onclick=()=>set([18,11,15][stage])
   $('focusHint').onclick=()=>{
    hints=hints%2+1
    text('focusResult',hints===1?'来自遥远天体的光近似平行。平行光经物镜折射后会聚在哪里？':'感光面应通过焦点 F。这里焦距为 '+f+' cm，把感光面调到这个位置。')
   }
   $('focusCapture').onclick=()=>{
    tries++
    const err=abs(distance-f)
    capture=err<=margin+1e-9;next.hidden=!capture
    if(capture){win();text('focusResult','成功拍下'+list[stage]+'！对焦误差 '+err.toFixed(2)+' cm，拍摄 '+tries+' 次。平行光聚在焦平面上，离焦光斑在这里最小。')}
    else{note(220);text('focusResult',distance<f?'光束还没收拢。感光面再远离物镜一些。':'光线已经越过焦点。把感光面向物镜靠近。')}
   }
   next.onclick=()=>{fx=0;modal.scrollTop=0;telescope(index+1);step(0)}
   canvas.style.cursor='ew-resize'
   canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W
    if(x>605)set((x-705)/14)
   }
   let cache='',cached=document.createElement('canvas')
   cached.width=cached.height=880
   step=()=>{
    const err=abs(distance-f),blur=52*sqrt(err/6),screen=705+distance*14,quality=round(100/(1+sq(err/1.6)))
    text('obsState',capture?'拍摄成功':list[stage]+' · 取景中')
    text('obsClock','f = '+f+' cm')
    text('blurQuality','清晰度示意 '+quality+'%')
    base();glow(300,329,320,'#439dbccc')
    dot(300,329,271,'#273651');dot(300,329,266,'#030813')
    if(astro.naturalWidth){
      if(cache!==distance){
       cache=distance;const d=cached.getContext('2d')
       d.fillStyle='#000';d.fillRect(0,0,880,880);d.filter='blur('+blur+'px)';d.drawImage(astro,0,0,880,880);d.filter='none'
      }
      c.save();c.beginPath();c.arc(300,329,260,0,tau);c.clip();c.drawImage(cached,40,69,520,520);c.restore()
    }
    for(let j=0;j<4;j++){
     const a=j*PI/2
     line(300+235*cos(a),329+235*sin(a),300+260*cos(a),329+260*sin(a),'#c2f1ff',3)
    }
    line(585,336,1170,336,'#6190b9')
    for(let i=-2;i<=2;i++){
     const h=i*36
     line(590,336+h,705,336+h,amber,3)
     line(705,336+h,screen,336+h*(1-distance/f),color,3)
    }
    dot(705,336,19,'#83dfff70',120);label('物镜',705,188,'#d3f1ff',30)
    line(screen,206,screen,470,'#f0f6ff',7)
    label('感光面',screen,151,'#d3f1ff',27)
    dot(705+f*14,336,7,amber);label('F',705+f*14,383,amber,28)
    line(705,511,screen,511,amber,2);line(705,501,705,521,amber);line(screen,501,screen,521,amber)
    label(distance.toFixed(2)+' cm',(705+screen)/2,560,amber,30)
    glow(screen,336,13+err*3,'#ffedb077',10+abs(72*(1-distance/f)))
    label(capture?'影像已锁定':'移动感光面 · 缩小光斑',300,638,capture?color:'#adcce2',25)
   }
 }
 return {dock,syncWorld,terrain,enter,exit}
})()
