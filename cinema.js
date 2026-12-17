'use strict'
// The independent players use the lab's actual renderer. Both stop at the
// reference observation time. A conceptual scene shares a progress fraction.
const cinema=(()=>{
 const d=$('cinema')
 let raf=0,resume=false
 function close(restore=true){
   if(!d.open)return
   cancelAnimationFrame(raf);d.close();d.replaceChildren()
   if(restore&&resume)run(true)
 }
 function start(l,pair){
  if(d.open)return
  resume=running;run(false);stopSpeech()
  const o=l.controls[pair.i],end=pair.stamp
  const source=[pair.ref,pair.test],m=source.map(v=>l.calc(...v))
  let p=0,last=0,playing=true,rate=1,revealed=false,guess=-1,hiddenGroup=Number(Math.random()>=.5)
  const order=hiddenGroup?[0,1]:[1,0]
  const label=v=>controlText(o,v[pair.i])
  const key=pair.fraction?'同步进度':'同步时刻'
  const clock=q=>pair.fraction?fmt(100*q,1)+'%':fmt(q,4)+' '+timeUnit(l.id)
  const frames=[pair.a.at,pair.b.at],readouts=[pair.a,pair.b]
  d.innerHTML=`<div class="cinemaRoom">
   <div class="cinemaBar"><button id="cinemaExit">${ic('ChevronLeft',16)} 返回实验</button><h2 id="cinemaTitle">${l.name}</h2><span>对照放映</span></div>
   <div class="cinemaRiddle"><div><small>找不同 · 其余条件相同</small><h3>哪一组的${o.label}是 ${label(pair.test)}？</h3></div><div id="cinemaPrediction">
    <button data-guess="0">A 组</button><button data-guess="1">B 组</button><button id="cinemaReveal">揭晓</button>
   </div></div>
   <div class="cinemaScreens">${[0,1].map(i=>`<div class="movie">
    <div><strong>${'AB'[i]} 组</strong><span id="variable${i}">${o.label}　？</span></div>
    <canvas id="film${i}" aria-label="${'AB'[i]} 组实验" width="1200" height="675"></canvas>
    <div><span>${pair.a.label}</span><b id="instrument${i}">待揭晓</b></div></div>`).join('')}</div>
    <div class="cinemaSeek">
    <div><span>${key}　<output id="cinemaTime"></output></span><small>关键帧　${clock(end)}</small></div>
    <input id="cinemaFrame" aria-label="两组同步回放" type="range" min="0" max="1000" step="1" value="0">
    <div><div class="cinemaButtons"><button id="cinemaPlay">暂停</button><button id="cinemaReplay">重放</button><button id="cinemaSlow">1×</button><button id="cinemaFreeze">定格关键帧</button></div>
    <small>${pair.fraction?'示意进度，无实际时长':'教学回放，1× 用 6 秒播到关键帧'}</small></div></div>
    <p id="cinemaFinding" role="status">另一组的${o.label}为 ${label(pair.ref)}。${({circle:'比较指向圆心的金色箭头，越长代表向心力越大。',engine:'比较右侧的净功率条。相同吸热与频率下，功率越高，效率越大。',motor:'看右下方的峰值力矩条。电流和磁场相同时，线圈匝数越多，峰值力矩越大。',resist:'比较接入导线的圆截面，越粗的同种导线每米电阻越小。',orbit:'两组的地球等大，比较轨道半径和相同时间内转过的角度。'})[l.id]||'拖动时间条，两组会同时回放。'}</p>
   </div>`
  const bar=$('cinemaFrame'),play=$('cinemaPlay')
  const views=order.map((index,i)=>({
   canvas:$('film'+i),output:$('instrument'+i),variable:$('variable'+i),index,
   v:source[index],peer:source[1-index],m:m[index]
  }))
  function draw(){
    for(const {canvas,index,v,peer,m,output,variable} of views){
      const f=clip(p*frames[index])
      render(canvas,l,v,f,true,peer)
      if(revealed){
       variable.textContent=o.label+'　'+label(v)
       const value=pair.method?readouts[index].value:pair.j?m.value(f*m.duration):m.at(f*m.duration)
       output.textContent=pair.read({...readouts[index],value})
      }
    }
    $('cinemaTime').textContent=clock(p*end)
    setRange(bar,p*1000)
    play.textContent=playing?'暂停':'播放';play.hidden=p>=1
  }
  function tick(now){
    if(!d.open)return
    if(!document.hidden&&playing){
      p=min(1,p+min(100,now-(last||now))*rate/6000)
      if(p===1)playing=false
      draw()
    }
    last=now;raf=requestAnimationFrame(tick)
  }
  function seek(q,runAfter=false){playing=runAfter;p=clip(q);last=0;draw()}
  function reveal(){
   revealed=true;seek(1)
   $('cinemaPrediction').innerHTML='<button id="cinemaAgain">再猜一轮</button>'
   $('cinemaAgain').onclick=()=>{const prev=resume;close(false);start(l,pair);resume=prev}
   const result=guess===-1?'':guess===hiddenGroup?'猜对了！':'再看一眼。'
   $('cinemaFinding').textContent=result+'关键帧中，'+('AB'[hiddenGroup])+' 组的'+o.label+'为 '+label(pair.test)+'。'+pair.summary
   d.classList.add('revealed')
  }
  d.classList.remove('revealed')
  d.oncancel=e=>{e.preventDefault();close()}
  d.onkeydown=e=>{
   if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();play.click()}
   if(e.target===bar)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(p+(e.key==='ArrowRight'?.01:-.01))}
  }
  $('cinemaExit').onclick=()=>close()
  $('cinemaReplay').onclick=()=>seek(0,true)
  $('cinemaSlow').onclick=()=>{rate=rate===1?.25:rate===.25?.5:1;$('cinemaSlow').textContent=rate+'×'}
  $('cinemaFreeze').onclick=()=>seek(1)
  $('cinemaReveal').onclick=reveal
  qa('[data-guess]',d).forEach(b=>b.onclick=()=>{guess=+b.dataset.guess;reveal()})
  play.onclick=()=>seek(p>=1?0:p,!playing)
  bar.oninput=()=>seek(bar.value/1000)
  d.showModal();d.scrollTop=0;draw();raf=requestAnimationFrame(tick)
 }
 return {start,close}
})()
