// The first stage uses the same model, gestures and timeline as the full bench.
const journey=(()=>{
 const lessons={
  pend:{
   stages:['认识周期','比较摆长','双摆同步'],
   title:'摆球到另一端，算一次往返吗？',
   intro:'悬点到球心的距离叫摆长。拖动摆球试试，再从右端释放，观察一次完整往返要多久。',
   play:['从右端释放','摆回起点'],stops:[.125,.25],
   during:['摆球经过最低点，向左端运动。','观察它怎样回到出发点。'],
   half:t=>'到左端用了 '+fmt(t/2,3)+' 秒。摆球暂时停住，下一步会往哪边走？',
   check:t=>'回到右端共用 '+fmt(t,3)+' 秒，这就是一个周期 T。从右端到左端用了多久？',
   choices:['半个周期','一个周期'],answer:0,clue:'想想摆球回到起点前，一共走过几段这样的路。',
   recap:'一个周期要回到同一位置和相同运动状态。下一步把摆长加倍，看看周期会不会也加倍。'
  },
  project:{
   stages:['分清两个方向','比较落地时间','定点投送'],
   title:'金球往前飞时，为什么也在下落？',
   intro:'金球水平抛出后只受重力作用，青球从同一高度自由下落。可以先调初速度，再看两个球是否始终等高。',
   play:['同时释放两球','继续到落地'],stops:[.5,1],
   during:['观察同一时刻两球之间的水平虚线。','留意相邻光点之间的竖直距离。'],
   half:(_,h)=>'时间过去一半，两球都下落了 '+fmt(h/4,3)+' m。再看后半段，哪个方向的速度在增加？',
   check:(_,h)=>'前半段下落 '+fmt(h/4,3)+' m，后半段下落 '+fmt(h*.75,3)+' m。金球在哪个方向加速？',
   choices:['水平方向','竖直方向'],answer:1,clue:'光点的时间间隔相同。比较水平间距和竖直间距。',
   recap:'水平方向匀速，竖直方向加速。下一步只改变水平初速度，看看落地时间怎么变。'
  },
  lens:{
   stages:['找到焦点','比较物距与像距','投影放大'],
   title:'焦距是从哪里量到哪里？',
   intro:'中间厚、边缘薄的凸透镜能会聚光线。拖动蜡烛或光屏，再跟着金色光线找焦点 F。',
   play:['追踪入射光','观察折射光'],stops:[.5,1],
   during:['金色光线从烛焰出发，平行于主光轴。','观察金色光线经透镜后与主光轴相交的位置。'],
   half:()=> '光线到达透镜。水平虚线是主光轴，镜片中心是光心 O。接下来看平行光经过哪里。',
   check:(_,f)=>'金色出射光线或它的延长线经过焦点 F。现在焦距是 '+f+' cm，指的是哪段距离？',
   choices:['光源到透镜','光心到焦点'],answer:1,clue:'光源移动时，透镜上的 O 和 F 并不会跟着移动。',
   recap:'光心 O 到焦点 F 的距离就是焦距。接下来固定焦距，看看物体靠近时，清晰的像往哪里移动。'
  }
 }
 let level=0,phase=0,goal=null,done=new Set(),ready=false,wrong=false,resume=false,measure=null
 const topic=()=>lessons[active.id],frame=()=>$('courseFrame')
 const tell=data=>{if(ready)frame()?.contentWindow.postMessage(data,'*')}
 function drawSteps(){
  observatory.dock(level)
  const unit=topic()
  $('pathBar').hidden=!unit
  if(!unit)return
  $('pathBar').innerHTML=unit.stages.map((title,i)=>'<button data-level="'+i+'" class="'+(level===i?'active ':'')+(done.has(i)?'complete':'')+'" '+(level===i?'aria-current="step"':'')+'><span class="stepNum">0'+(i+1)+'</span><span><b>'+['基础','进阶','挑战'][i]+'</b><small>'+title+'</small></span>'+(done.has(i)?ic('CircleCheck',17):'')+'</button>').join('<i>'+ic('ChevronRight',17)+'</i>')
 }
 function drawGuide(){
  const l=topic()
  $('basicGuide').hidden=!l||level!==0
  if(!l||level!==0)return
  const t=measure?.[0],v=measure?.[1],waiting=goal!=null
  const title=phase===3?'基础完成':phase===2?'检验一下':phase===1?'观察结果':l.title
  const copy=waiting?l.during[phase]:phase===0?l.intro:phase===1?l.half(t,v):phase===2?(wrong?l.clue:l.check(t,v)):l.recap
  let buttons
  if(waiting)buttons='<button data-path="pause">'+ic(running?'Pause':'Play',16)+(running?'暂停':'继续观察')+'</button>'
  else if(phase<=1)buttons='<button data-path="demo">'+ic('Play',16)+l.play[phase]+'</button>'
  else if(phase===2)buttons=l.choices.map((a,i)=>'<button data-path="'+i+'" class="choice">'+a+'</button>').join('')
  else buttons='<button data-path="advance">进入 02 进阶 · '+l.stages[1]+ic('ArrowRight',16)+'</button>'
  $('basicGuide').innerHTML='<div><strong>'+title+'</strong><p>'+copy+'</p></div><div class="pathActions">'+buttons+'</div>'
 }
 function begin(){
  const l=topic()
  if(!help)$('guides').click()
  if(active.id==='lens'&&params[2]<params[1]){
   // Keep the user's screen position. The dotted construction extends the ray beyond the screen.
   toast('光屏在焦点前方，观察虚线表示的延长光路')
  }
  measure=[timeline(params,compare).duration/(active.id==='pend'?4:1),params[1]]
  progress=phase===0?0:l.stops[0];goal=l.stops[phase]
  run(true);paint();drawGuide()
 }
 function interrupt(){
  if(!topic()||level!==0||phase>=3)return
  if(goal!==null||phase!==0){goal=null;phase=0;wrong=false;drawGuide()}
 }
 function stopAtGoal(){
  if(goal==null||level!==0||progress<goal)return false
  progress=goal;goal=null;phase++;run(false);drawGuide()
  return true
 }
 function go(n){
  if(!topic())return
  if(level===0&&n!==0){resume=running;run(false);stopSpeech()}
  level=n
  $('freeBench').hidden=n!==0
  drawSteps();drawGuide()
  tell({lesson:'level',n})
  if(n===0){run(resume);resume=false;paint();drawGuide()}
  window.scrollTo(0,0)
 }
 // Keep encoded images out of the iframe markup. Blob URLs live with this document.
 const resources=new Map()
 function objectURL(data){
  if(!resources.has(data)){
   const comma=data.indexOf(','),raw=atob(data.slice(comma+1)),bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   resources.set(data,URL.createObjectURL(new Blob([bytes],{type:data.slice(5,data.indexOf(';'))})))
  }
  return resources.get(data)
 }
 function setup(){
  level=0;phase=0;goal=null;wrong=false;resume=false;done=new Set();ready=false
  const slot=$('courseSlot'),enabled=!!topic()
  slot.replaceChildren();slot.hidden=!enabled
  $('freeBench').hidden=false;root.classList.toggle('inCourse',enabled)
  drawSteps();drawGuide()
  if(enabled){
   const child=document.createElement('iframe')
   child.id='courseFrame';child.name='physics:'+active.id;child.title=active.name+' · 进阶、挑战与实际应用'
   if(lessonSource)child.srcdoc=lessonSource.replace('__labImage__',objectURL(studio.src))
     .replace(/__photo([012])__/g,(_,i)=>objectURL(lessonImages[active.id][i]))
   else child.src='challenge.html#'+active.id
   slot.append(child)
   progress=active.id==='lens'?1:0
  }
  syllabus.setup();run(!enabled);paint()
  qa('#trio button').forEach(b=>b.classList.toggle('active',b.dataset.topic===active.id))
 }
 $('basicGuide').onclick=e=>{
  if(syllabus.current())return syllabus.respond(e)
  const btn=e.target.closest('button');if(!btn)return
  const action=btn.dataset.path
  if(action==='demo')begin()
  else if(action==='advance')go(1)
  else if(action==='pause'){run(!running);drawGuide()}
  else if(+action===topic().answer){phase=3;done.add(0);drawGuide();drawSteps()}
  else {wrong=true;drawGuide()}
 }
 $('pathBar').onclick=e=>{
  const b=e.target.closest('button')
  if(b&&syllabus.current())return syllabus.go(+b.dataset.level)
  if(b&&+b.dataset.level!==level)go(+b.dataset.level)
 }
 $('trio').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.topic)}
 window.addEventListener('message',e=>{
   if(!frame()||e.source!==frame().contentWindow)return
   const {lesson,n,h,id}=e.data||{}
   if(lesson==='observe')observatory.enter(e.data.kind,e.data.exercise)
   if(lesson==='ready'){ready=true;tell({lesson:'level',n:level})}
   if(lesson==='height'&&Number.isFinite(h))frame().style.height=clip(h,100,4500)+'px'
   if(lesson==='jump'&&Number.isFinite(e.data.offset)){
    const slot=$('courseSlot')
    const y=slot.getBoundingClientRect().top+window.scrollY+e.data.offset-parseFloat(getComputedStyle(slot).scrollMarginTop)
    window.scrollTo({top:y,behavior:'smooth'})
   }
   if(lesson==='completed'&&(n===1||n===2)){done.add(n);drawSteps()}
   if(lesson==='advance'&&level===1)go(2)
   if(lesson==='choose'&&lessons[id])choose(id)
   if(lesson==='top'&&level&&!view)window.scrollTo(0,0)
 })
 function play(){
  const guidedStart=topic()&&level===0&&!compare&&!running&&goal===null&&phase<2&&
   (phase===1||progress===0||(active.id==='lens'&&progress===1))
  if(guidedStart)begin()
  else run(!running)
 }
 $('practiceJump').onclick=()=>syllabus.current()?syllabus.jump('topicPractice'):tell({lesson:'section',section:'practice'})
 return {applications:()=>syllabus.current()?syllabus.jump('topicUse'):tell({lesson:'section',section:'use'}),setup,play,interrupt,stopAtGoal,refresh:()=>{if(goal!==null)drawGuide()},inBasic:()=>level===0,has:()=>!!topic()||syllabus.current()}
})()

$('trio').hidden=!document.body.hasAttribute('data-trio')
labAudio.init();choose(active.id);requestAnimationFrame(tick)
