'use strict'
// Common scientific measurement layer. A physical-time reference never becomes a phase fraction.
function lessonPair(l){
 const tr=trialInfo(l),{i,j}=trials[l.id],ref=l.calc(...tr.ref),test=l.calc(...tr.test)
 const id=l.id
 const method={ruler:'用十分度游标。将长度的毫米小数部分乘 10，得到与主尺重合的游标格数。',tir:'出射介质为空气，临界角约 '+fmt(ref.value(0),2)+'°。超过临界角才发生全反射。',rgb:'按 R、G、B 顺序，将各通道百分比乘 255 并四舍五入。'}[id]
 const fraction=conceptual.has(l.id),stamp=tr.at*(fraction?1:test.duration)
 const observe=values=>{
  const m=l.calc(...values)
  const at=fraction?stamp:stamp/m.duration
  const time=at*m.duration
  const r={at}
  if(id==='ruler')return {...r,label:'游标对齐格（末位）',value:Math.round(values[0]*10)%10,unit:'格'}
  if(id==='tir')return {...r,label:'传播模式',value:values[0]>m.ex?'全反射':'有折射光',unit:''}
  if(id==='rgb')return {...r,label:'混合色 · RGB',value:values.map(v=>Math.round(v*255/100)).join(' · '),unit:''}
  const value=j?m.value(time):m.at(time)
  return {value,at,unit:j?m.eu:m.unit,label:j?m.extra:m.y}
 }
 const a=observe(tr.ref),b=observe(tr.test)
 const invariant=j?typeof test.ex!=='function':test.at(0)===test.at(test.duration*.37)&&test.at(0)===test.at(test.duration*.83)
 const when=invariant?'':fraction?'进度 '+fmt(100*stamp,1)+'%':'t = '+fmt(stamp,4)+' '+timeUnit(l.id)
 const read=v=>fmt(v.value,4)+v.unit
 const explain=(a,b)=>a.label+'从 '+read(a)+' 变为 '+read(b)
 return {...tr,a,b,i,j,when,observe,read,explain,stamp,fraction,method,summary:method?explain(a,b)+'。'+method:tr.summary}
}

const missionStyles={
 tune:'res standing tone wave doppler em generator lc spring clock sound waterwave noise self'.split(' '),
 aim:'throw acc fall electron refract reflect slit diff eye prism laser hole concave lorentz scatter orbit induct rod'.split(' '),
 limit:'gravity slope sensor float gap tir home photo frost inertia static solid gas eddy fault magnet parallel relative'.split(' '),
 balance:'lever balance balanceforce newton hook friction vector kinetic energy impulse lift pair lift recoil amp work collision circle tension buoy'.split(' '),
 power:'motor solar lamp joule capacitor battery resistor resist slider coil field rc ohm series transform wire potential engine boil heat conduct'.split(' '),
 spectrum:'rgb spectra polar quantum mass decay relativity'.split(' ')
}
const styleName={tune:'信号调谐',aim:'轨迹定位',limit:'状态诊断',balance:'力学调校',power:'工程调试',spectrum:'信号识别',meter:'测量反演'}
function lessonMission(l,pair,round=0){
 const {i,ref}=pair,o=l.controls[i],id=l.id
 const title=round?'复测 · '+pair.a.label:topics[id].mission
 const style=Object.keys(missionStyles).find(k=>missionStyles[k].includes(id))||'meter'
 // These assays use a state that cannot be inferred by copying the input.
 function inspect(values){
   const m=l.calc(...values),r=pair.observe(values)
   if(id==='home')return {...r,label:'保护开关',value:m.at(m.duration)===0?'已断开':'保持接通',unit:''}
   if(id==='photo')return {...r,label:'电子逸出',value:m.at(m.duration)>0?'有初动能':'无正初动能',unit:''}
   if(id==='reflect')return {...r,label:'入射线和反射线夹角',value:2*values[0],unit:'°'}
   if(id==='slope')return {...r,label:'斜面状态',value:r.value>0?'开始滑动':'保持静止',unit:''}
   return r
 }
 const data=[],seen=new Set(),n=roundSteps(o)
 function sample(v){
  const inputs=ref.slice();inputs[i]=v
  const r=inspect(inputs)
  const key=pair.read(r)
  if(seen.has(key)||r.at>1+1e-8||typeof r.value==='number'&&!Number.isFinite(r.value))return
  seen.add(key);data.push({...r,v})
 }
 sample(ref[i]);sample(pair.test[i])
 for(let s=0;s<=n;s++)sample(+(o.lo+s*o.step).toFixed(8))
 const first=data[0],targets=data.slice(1)
 if(!targets.length)throw Error('挑战需要不同的可达目标 '+id)
 // Shuffle a succession of distinct outcomes. A two-state switch reverses its fault on replay.
 const sorted=targets.toSorted?targets.toSorted((u,v)=>u.v-v.v):targets.slice().sort((u,v)=>u.v-v.v)
 const middle=floor(sorted.length*.65)
 const set=[...sorted.slice(middle),...sorted.slice(0,middle),first]
 const priority={res:1.5,balance:80,lever:30,eye:-6,tir:54,lift:-9.8,kinetic:-2,laser:.4,therm:4,cap:45,polar:90,em:100,gravity:15,float:1000,collision:0,balanceforce:5,gap:1,scatter:0,amp:-3,inertia:0,home:5,slider:30}
 const firstGoal=data.find(r=>r.v===priority[id])
 if(firstGoal){set.splice(set.indexOf(firstGoal),1);set.unshift(firstGoal)}
 const target=set[round%set.length]
 const origin=round?set[(round-1)%set.length]:first===target?data[1]:first
 const initial=ref.slice();initial[i]=origin.v
 const vals=data.map(r=>r.value).filter(v=>typeof v==='number')
 const scale=vals.length?max(...vals)-min(...vals):1
 const tol=typeof target.value==='number'&&data.length>=10&&id!=='ruler'?min(abs(target.value-origin.value)*.35,min(max(abs(target.value)*.01,.00001),scale*.015)):0
 return {base:initial.slice(),goal:target.value,target,initial,round,i,value:target.v,tries:0,hints:0,inspect,title,style,scale,minimum:vals.length?min(...vals):0,tol,changes:data.length}
}
function roundSteps(o){return Math.round((o.hi-o.lo)/o.step)}
function controlText(o,x){return o.options?o.options[x]:fmt(x,6)+o.unit}
function compareText(a,b){
 if(typeof a.value==='number'&&typeof b.value==='number')return a.value===b.value?'数值相同':b.value>a.value?'变大':'变小'
 return String(b.value)
}
const syllabus=(()=>{
 const g=$('basicGuide'),path=$('pathBar'),panel=$('topicPractice'),use=$('topicUse')
 let l=null,info,pair,level=0,phase='ready',answer=0,mission,done=new Set(),saved=[],variant=0,seen={},tries=0,changed=false
 const current=()=>!!l&&active===l
 let exercise
 const state=()=>({level,phase,answer,mission,done,exercise})
 const names=['基础','进阶','挑战']
 const pathLabels=()=>[trials[l.id].names[0],'对比'+l.controls[pair.i].label,info.mission]
 function steps(){
  path.hidden=g.hidden=false
  path.innerHTML=pathLabels().map((title,i)=>`<button data-level="${i}" class="${level===i?'active ':''}${done.has(i)?'complete':''}" ${level===i?'aria-current="step"':''}><span class="stepNum">0${i+1}</span><span><b>${names[i]}</b><small>${title}</small></span>${done.has(i)?ic('CircleCheck',17):''}</button>`).join('<i>'+ic('ChevronRight',16)+'</i>')
 }
 function setup(){
   l=topics[active.id]?active:null
   panel.hidden=use.hidden=!l
   root.classList.toggle('expandedCourse',!!l)
   root.classList.remove('missionOpen')
   $('missionPanel').hidden=true
   if(!l)return
   root.classList.add('inCourse')
   info=topics[l.id];pair=lessonPair(l);level=0;phase='ready';done=new Set();saved=[];seen={};mission=null;tries=0;variant=0;answer=0
   steps();guide();practice();application()
 }
 function snapshot(){return {v:params.slice(),comp:compare?.slice(),progress,running,phase,answer,tries,variant}}
 function apply(v,p,comp=null,play=false){
   run(false)
   if(compare)$('compare').click()
   if(comp){params=comp.slice();controls();prepare();$('compare').click();$('toast').classList.remove('show')}
   params=v.slice();progress=clip(p);controls();prepare();paint()
   if(play)run(true)
 }
 function go(n){
   if(!current()||level===n)return
   saved[level]=snapshot();level=n;stopSpeech()
   root.classList.toggle('missionOpen',level===2)
   $('missionPanel').hidden=n!==2
   if(saved[n]){
     const s=saved[n]
     ;({phase,answer,tries,variant}=s)
     apply(s.v,s.progress,s.comp,s.running)
   }else{
     phase='ready';tries=0;variant=0
     if(n===1)apply(pair.ref,0)
     else if(n===2)startRound(0)
   }
   lesson(0);steps();guide();practice();application();window.scrollTo(0,0)
 }
 function chooseAnswer(){
   return level===0?[info.trueText,info.falseText]:typeof pair.a.value==='string'||typeof pair.b.value==='string'?[pair.read(pair.b),pair.read(pair.a)]:[compareText(pair.a,pair.b),compareText(pair.b,pair.a)]
 }
 function ask(){
   answer=(l.id.charCodeAt(l.id.length-1)+level)%2;phase='ask'
   if(level===1)apply(pair.test,pair.at,pair.ref)
   else{if(progress>=.98)progress=0;run(true)}
   guide()
 }
 function guide(){
   const o=l.controls[pair.i]
   let title=info.question||l.q
   let msg=l.steps[0]+'。'+l.steps[1]+'。'
   let controls='<button id="lessonBegin">'+ic('Play',16)+'观察并作答</button>'
   if(level===1){
    title='只改变'+o.label+'，'+pair.a.label+'有何变化？'
    msg=pair.text+'，保持其他条件相同。'+(pair.when?'在'+pair.when+' 对比两组。':'对比两组读数。')
    controls='<button id="lessonBegin">'+ic('ArrowLeftRight',16)+'同屏验证</button>'
   }
   if(level===2){challengeGuide();return}
   if(phase==='won'){
     title=names[level]+'完成 · '+(level===0?info.trueText:pair.explain(pair.a,pair.b))
     msg=(level&&pair.method||'')+l.principle
     controls=`<button class="lessonNext">进入 0${level+2} ${names[level+1]} ${ic('ArrowRight',16)}</button>`
   }else if(phase==='ask'||phase==='wrong'){
     const opts=chooseAnswer()
     controls=[0,1].map(i=>`<button class="choice" data-predict="${i}">${opts[i===answer?0:1]}</button>`).join('')
     if(phase==='wrong')msg='再想想。'+(level?pair.explain(pair.a,pair.b)+'。':l.principle)
     else if(!level)msg='观察画面，再选出符合物理规律的一项。'+l.steps[1]+'。'
   }
   if(level===1)controls+='<button id="screeningOpen">'+ic('Play',16)+'对照放映</button>'
   g.innerHTML=`<div class="${phase==='wrong'?'wrong':''}"><strong>${title}</strong><p>${msg}</p></div><div class="pathActions">${controls}</div>`
 }
 function startRound(r){
   mission=lessonMission(l,pair,r);phase='ready'
   const z=mission.inspect(mission.initial)
   apply(mission.initial,z.at)
 }
 function check(){
   const base=mission.base.slice();base[mission.i]=params[mission.i]
   const now=mission.inspect(base),goal=mission.goal
   const numeric=typeof now.value==='number'&&typeof goal==='number'
   const delta=numeric?now.value-goal:null
   const valid=now.at<=1+1e-8
   const pass=valid&&(numeric?abs(delta)<=mission.tol+1e-10:now.value===goal)
   return {now,base,pass,delta,valid}
 }
 function challengeGuide(){
   if(phase==='example'){
     g.innerHTML='<div><strong>题设与原理对照</strong><p>当前加载的是示例条件，挑战暂停。'+(pair.method||l.principle)+'</p></div><div class="pathActions"><button id="resumeMission">返回挑战</button></div>'
     gauge();return
   }
   const m=mission,o=l.controls[m.i],passed=phase==='won'
   const target=pair.read(m.target)
   const requirement=(pair.when?pair.when+'　':'')+m.target.label+' → '+target+(m.tol?'（允许偏差 ±'+fmt(m.tol,5)+m.target.unit+'）':'')
   const tasks={tune:'看相对刻度，调到目标读数。',aim:'把指示点移入目标区。',limit:'观察状态切换，找到满足条件的方案。',balance:'看偏差方向，调到目标。',power:'锁定其余条件，完成设备标定。',spectrum:'根据目标信号反推输入。',meter:'根据仪表读数反推条件。'}
   const currentData=check()
   let msg='调节「'+o.label+'」。'+tasks[m.style]+' '+requirement
   let controls='<button id="missionSubmit">检验方案</button><button id="missionHint" class="choice">提示</button>'
   if(phase==='wrong'){
     msg=(currentData.valid?'刚才的读数 '+pair.read(currentData.now)+(currentData.delta===null?'，状态不符。':currentData.delta>0?'，偏高。':'，偏低。'):'此时实验已经结束，请调整条件。')+requirement
   }
   if(passed){
    const best=get('best.'+l.id,999)
    msg='第 '+(m.round+1)+' 轮用 '+m.tries+' 次完成。'+o.label+'为 '+controlText(o,params[m.i])+' 时，'+m.target.label+'为 '+pair.read(currentData.now)+'。'+(best!==999?'个人最佳 '+best+' 次。':'')+l.principle
    controls='<button id="missionRetry">换个任务</button><button class="choice lessonNext">下一课 →</button>'
   }
   if(m.hints&&!passed){
    msg+=' 提示 '+m.hints+' · '+[pair.method||l.form,l.principle,'可试 '+o.label+' = '+controlText(o,m.value)+'。'][m.hints-1]
   }
   g.innerHTML=`<div class="${phase==='wrong'?'wrong':''}"><strong>${passed?'挑战成功 · ':styleName[m.style]+' · '}${m.title}</strong><p>${msg}</p></div><div class="pathActions">${controls}</div>`
   gauge()
 }
 function submit(){
   const r=check()
   apply(r.base,r.now.at)
   mission.tries++;phase=r.pass?'won':'wrong'
   if(r.pass){
    done.add(2)
    if(!mission.hints&&mission.tries<get('best.'+l.id,999))put('best.'+l.id,mission.tries)
    steps();celebrate()
   }
   guide()
 }
 function celebrate(){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const wrap=$('first')
   for(let i=0;i<24;i++){
     const star=document.createElement('i');star.className='finishSpark';star.style.background=['#9eeafc','#ffcd61','#4fe3bd'][i%3];wrap.append(star)
     const a=tau*i/24
     star.animate([{transform:'translate(0,0)'},{transform:'translate('+cos(a)*175+'px,'+sin(a)*125+'px) rotate(350deg)',opacity:0}],{duration:850+i*7,easing:'ease-out'}).finished.then(()=>star.remove())
   }
 }
 function gauge(){
  if(!current()||level!==2||!mission)return
  const m=mission,r=check(),o=l.controls[m.i],container=$('missionPanel')
  qa('.param').forEach((p,j)=>{p.classList.toggle('adjustHere',j===m.i);p.inert=j!==m.i})
  if(phase==='example'){
   qa('.param').forEach(p=>{p.classList.remove('adjustHere');p.inert=true})
   container.innerHTML='<b>示例验证</b><p>'+pair.explain(pair.observe(compare||params),pair.observe(params))+'。</p>'
   return
  }
  const shown=typeof m.goal==='number'&&typeof r.now.value==='number'&&r.valid&&m.scale>0
  const pct=v=>clip((v-m.minimum)/m.scale)*100
  const x=shown?pct(r.now.value):r.pass?100:0,y=shown?pct(m.goal):100
  const cue=r.valid?pair.read(r.now):'已结束'
  const aim=pair.read(m.target)
  const direction=r.pass?'命中':r.delta===null?'待切换':r.delta<0?'偏低':'偏高'
  let widget=`<div class="mTrack"><i style="width:${x}%"></i><b style="left:${y}%"></b><em style="left:${x}%"></em></div>`
  if(m.style==='tune'&&shown){

   const trace=v=>Array.from({length:29},(_,i)=>'<i style="height:'+Math.round(7+33*Math.exp(-Math.pow((i-v*.28)*.73,2)))+'px"></i>').join('')
   widget='<div class="mBand"><div>'+trace(x)+'</div><span style="left:'+y+'%"></span></div>'
  }else if(m.style==='spectrum'){
   widget=l.id==='rgb'?'<div class="colourMatch"><i style="background:rgb('+r.base.map(v=>Math.round(v*255/100)).join(',')+')"></i><i style="background:rgb('+m.goal.replaceAll(' · ',',')+')"></i></div>':
     '<div class="mRainbow"><b style="left:'+y+'%"></b><em style="left:'+x+'%"></em></div>'
  }else if(m.style==='aim'){
   const shift=clip(x-y,-40,40)*1.12
   widget='<div class="mAim"><span style="left:'+(50+shift)+'%"></span></div>'
  }else if(m.style==='power'){
   widget='<div class="mPower">'+Array.from({length:18},(_,j)=>'<i class="'+(x>=j/17*100?'active':'')+'"></i>').join('')+'<b style="left:'+y+'%"></b></div>'
  }else if(m.style==='limit')widget=`<div class="mStatus"><i class="${r.pass?'lit':''}"></i>${direction}</div>`
  else if(m.style==='balance')widget=`<div class="mTrack scale"><b style="left:50%"></b><em style="left:${50+(x-y)*.48}%"></em></div>`
  container.innerHTML=`<div class="meterTop"><b>${styleName[m.style]} · ${String(m.round+1).padStart(2,'0')}</b><span>${m.tries} 次尝试</span></div>
    <div class="meterPair"><span>当前 ${cue}</span><span>目标 ${aim}</span></div>${widget}
    <small>${m.style==='balance'?'相对偏差 · 中点为目标':m.style==='tune'&&shown?'相对刻度 · 峰标当前，金线标目标':m.style==='spectrum'?(l.id==='rgb'?'左为当前光色，右为目标光色':'相对读数指示 · 金线标目标'):m.style==='power'?'相对刻度 · 金线为目标':m.style==='aim'?'左偏低，右偏高 · 靶心表示目标':'仅调节 '+o.label+' · '+(pair.when||'模型读数')}</small>`
 }
 function respond(e){
   const b=e.target.closest('button')
   if(!b||!current())return
   if(b.id==='lessonBegin')ask()
   if(b.id==='screeningOpen')cinema.start(l,pair)
   if(b.dataset.predict!==undefined){
    tries++
    if(+b.dataset.predict===answer){phase='won';done.add(level);steps()}else phase='wrong'
    guide()
   }
   if(b.id==='resumeMission'){
    phase='ready';apply(mission.initial,mission.inspect(mission.initial).at);guide()
   }
   if(b.id==='missionHint'){mission.hints=min(3,mission.hints+1);guide()}
   if(b.id==='missionSubmit')submit()
   if(b.id==='missionRetry'){startRound(mission.round+1);guide();practice();application()}
   if(b.classList.contains('lessonNext')){
     if(level<2)go(level+1)
     else choose(labs[(labs.indexOf(l)+1)%labs.length].id)
   }
 }
 function onParam(i){
  if(!current())return
  if(level===2&&mission){
   if(i===mission.i){
    const r=check()
    if(phase!=='ready'){phase='ready';guide()}
    run(false);progress=clip(r.now.at)
   }
  }
 }
 function onPrepare(){
   if(current()&&level===2&&mission)gauge()
 }
 // A second inverse problem uses a new reachable setting. For a switch,
 // change another fixed condition equally on both sides of the comparison.
 function inversePair(){
   const i=pair.i,o=l.controls[i],n=roundSteps(o)
   const possible=(a,b)=>{
    const A=pair.observe(a),B=pair.observe(b)
    return [A,B].every(r=>r.at<=1+1e-8&&(typeof r.value!=='number'||Number.isFinite(r.value)))&&pair.read(A)!==pair.read(B)
   }
   for(let j=0;j<=n;j++){
    const b=pair.ref.slice();b[i]=+(o.lo+((j+Math.round(n*.73))%(n+1))*o.step).toFixed(7)
    if([pair.ref[i],pair.test[i]].includes(b[i]))continue
    if(possible(pair.ref,b))return [pair.ref,b]
    if(possible(pair.test,b))return [pair.test,b]
   }
   for(let j=0;j<l.controls.length;j++){
    if(j===i)continue
    const q=l.controls[j],a=pair.ref.slice(),b=pair.test.slice()
    for(let k=roundSteps(q);k>=0;k--){
      a[j]=b[j]=+(q.lo+k*q.step).toFixed(7)
      if(a[j]!==pair.ref[j]&&possible(a,b))return [a,b]
    }
   }
   return [pair.test,pair.ref]
 }
 function verify(a,b,A,B){
   if(level===2)phase='example'
   apply(b,B.at,a)
   guide();$('viewer').scrollIntoView({block:'center',behavior:'smooth'})
   toast(pair.explain(A,B))
 }
 function practice(){
   const o=l.controls[pair.i],k=pair.i
   const [a,b]=variant?(level===2?inversePair():[pair.test,pair.ref]):[pair.ref,pair.test]
   const A=pair.observe(a),B=pair.observe(b)
   exercise={a,b,A,B}
   const labels=[controlText(o,a[k]),controlText(o,b[k])]
   const rows=[pair.read(A),pair.read(B)]
   const key=level+'-'+variant
   const question=level===0?(variant?'在「'+info.uses[0]+'」中，哪种解释符合物理规律？':'将'+o.label+'设为 '+labels[1]+'，'+B.label+'应取哪个读数？'):
    level===1&&variant?'要「'+info.uses[1]+'」，哪项判断符合实验原理？':
    level===2?(variant?'换一组实验条件。':'只有两种备选设置。')+B.label+'为 '+rows[1]+'，应选哪种'+o.label+'？':
    o.label+'从 '+labels[0]+' 调到 '+labels[1]+'，'+B.label+'会怎样变化？'
   const reasoning=level<2&&variant?[l.apps[level],l.principle,info.links[level]]:[
    '固定其他条件。'+l.controls.map((v,j)=>j===k?'':v.label+' '+controlText(v,b[j])).filter(Boolean).join('，')+'。'+(pair.when?'比较条件为'+pair.when+'。':''),
    (pair.method||l.form+'。')+l.principle,
    o.label+'为 '+labels[0]+' 时，'+A.label+'为 '+rows[0]+'；改为 '+labels[1]+' 后为 '+rows[1]+'。'
   ]
   let choices=variant&&level===1?[info.links[1],info.falseText]:level===0?(variant?[info.links[0],info.falseText]:[rows[1],rows[0]]):level===2?[labels[1],labels[0]]:[rows[0]+' → '+rows[1],rows[1]+' → '+rows[0]]
   const correct=(l.id.charCodeAt(0)+level+variant)%2
   if(correct)choices.reverse()
   const hint=level<2&&variant?l.steps[1]:pair.method|| (level===2?'把两个备选条件分别代入模型，排除不符合给定读数的一项。':'比较两次读数时，只改变'+o.label+'。')
   const practiceTitle=level===0?(variant?'应用辨析':'仪表读数'):level===2?(variant?'新条件反演':'从读数反推条件'):(variant?'原理辨析':'单变量对照')
   panel.innerHTML=`<div class="courseTop"><b>典型题 · ${names[level]}　${practiceTitle}</b><button class="soft" id="swapProblem">${variant?'回到例题':'再做一道'}　${variant+1}/2</button></div>
    <h3>${question}</h3><p>${level<2&&variant?'选出符合本实验条件的一项。':paramsText(b,l).split(' · ').filter((_,i)=>i!==k).join(' · ')+'　'+pair.when}</p>
    <div class="topicChoices">${choices.map((v,j)=>`<button data-choice="${j}">${'AB'[j]}　${v}</button>`).join('')}</div>
    <div class="problemReply" role="status"></div>
    <details class="problemHint"><summary>给我一点提示</summary>${hint}</details>
    <details class="problemSolution"><summary>查看解法与答案</summary><ol>${reasoning.map(v=>'<li>'+v+'</li>').join('')}</ol>
    <p class="resultLine">答案　${'AB'[correct]}　${choices[correct]}</p>
    <p>易错点　${level<2&&variant?'不要误以为“'+info.falseText+'”。':o.label+'是改变的条件，'+B.label+'是要观察的结果。'+(pair.when?'要按题中指定的条件比较。':'')}</p>
    <button class="soft" id="tryExample">在实验台验证 →</button></details>`
   const options=qa('[data-choice]',panel)
   function select(i){
    seen[key]=i
    options.forEach((el,j)=>{el.className=i===j?i===correct?'right':'retry':'';el.setAttribute('aria-pressed',j===i)})
    panel.querySelector('.problemReply').textContent=i===correct?'答对了！展开解法核对理由。':'再想想，可以先查看提示。'
   }
   options.forEach((b,j)=>b.onclick=()=>select(j))
   if(key in seen)select(seen[key])
   panel.querySelector('#swapProblem').onclick=()=>{variant=1-variant;practice()}
   panel.querySelector('#tryExample').onclick=()=>{
    verify(a,b,A,B)
   }
 }
 function application(){
   const map={
    res:[2,7,2],tone:[3,58,72],sound:[4,19,58],wave:[5,5,43],waterwave:[58,5,4],standing:[7,72,7],doppler:[6,4,45],clock:[78,78,75],acc:[6,70,78],fall:[13,78,46],throw:[15,15,74],orbit:[46,45,71],density:[20,17,17],friction:[10,23,10],inertia:[13,23,10],newton:[6,6,70],pair:[23,10,19],balanceforce:[69,48,70],lift:[70,70,71],lever:[9,9,9],pulley:[12,12,12],energy:[13,18,13],impulse:[15,10,15],recoil:[71,69,31],gravity:[70,10,21],hydro:[18,19,18],buoy:[19,19,20],float:[20,19,20],pascal:[21,10,21],flow:[18,74,8],vessel:[18,24,18],refract:[42,19,42],prism:[34,42,32],rgb:[37,66,37],slit:[38,42,32],diff:[39,32,45],polar:[40,73,32],hole:[32,68,47],eye:[33,32,33],heat:[28,5,24],conduct:[29,24,63],frost:[26,23,23],engine:[28,55,20],cap:[68,27,27],gas:[31,28,10],first:[28,23,28],expand:[2,6,29],coulomb:[67,67,67],field:[64,51,67],electron:[66,79,67],rc:[64,32,64],ohm:[49,50,63],resist:[59,54,50],series:[50,50,49],parallel:[48,52,10],fault:[49,48,50],joule:[54,54,59],battery:[53,41,49],sensor:[48,73,63],solar:[44,65,45],lamp:[48,10,48],capacitor:[64,63,73],slider:[50,63,50],magnet:[56,56,56],wire:[51,56,49],coil:[57,21,57],amp:[58,57,49],motor:[57,57,12],generator:[55,41,59],induct:[72,58,73],eddy:[61,29,57],transform:[59,60,60],lc:[62,64,73],em:[62,73,45],spectra:[66,45,42],mass:[46,45,59],quantum:[79,67,79],relativity:[46,67,71]
   }
   Object.assign(map,{
     spring:[1,80,45],res:[2,7,81],tone:[3,82,72],noise:[58,94,83],ruler:[16,84,85],micro:[86,87,88],speed:[77,89,90],fall:[91,92,78],throw:[15,93,74],circle:[75,94,95],relative:[6,96,97],balance:[17,98,17],density:[20,98,116],hook:[80,1,99],vector:[12,2,12],friction:[10,100,90],inertia:[13,100,117],pair:[100,101,102],lift:[70,91,71],lever:[9,103,104],pulley:[12,105,106],collision:[14,110,6],energy:[13,18,107],work:[10,10,108],gravity:[70,109,149],slope:[11,94,10],impulse:[15,109,110],kinetic:[6,89,70],recoil:[111,69,112],press:[10,113,114],buoy:[19,12,20],float:[20,115,116],pascal:[21,117,21],air:[118,119,120],flow:[121,122,8],vessel:[123,24,121],reflect:[124,125,126],mirror:[36,36,33],tir:[35,129,127],rgb:[37,126,73],slit:[38,38,36],laser:[129,128,129],hole:[130,131,132],concave:[33,133,129],
     therm:[22,22,134],melt:[119,23,100],boil:[24,135,136],evap:[25,27,137],engine:[28,138,20],diffuse:[30,122,30],gap:[98,27,27],tension:[27,139,38],cap:[140,141,142],oil:[143,143,27],solid:[40,73,63],first:[28,134,153],static:[25,144,145],coulomb:[67,146,144],electron:[154,79,67],parallel:[48,52,147],home:[48,52,49],lamp:[48,147,48],potential:[64,67,64],coil:[150,149,150],motor:[151,152,12],generator:[55,147,153],induct:[72,82,73],rod:[121,153,51],self:[150,148,148],em:[62,73,155],photo:[156,67,45],decay:[156,157,78],mass:[158,158,159],relativity:[46,67,46]
   })
   const captions='机械摆钟 减振弹簧 跨河大桥 音叉 超声探头 海浪 高速列车 小提琴 客机 跷跷板 轮胎 缆车 滑轮 斜面 台球 篮球 游标卡尺 天平 水坝 潜水员 轮船 液压装置 温度计 融冰 沸水 晾晒 霜晶 叶面水滴 活塞发动机 锅具 悬浮颗粒 热气球 相机镜头 眼镜 彩虹 光纤 镜面 色光像素 肥皂泡 光盘 偏光镜 手电筒 棱镜 水波叠加 太阳能板 空间望远镜 地球 彗星 白炽灯 万用表 电阻器 导线 配电柜 电池 发热丝 风电机组 磁铁 电动机 扬声器 输电塔 变压器 磁悬浮列车 天线 电路板 电容器 太阳能计算器 霓虹灯 加速器 落叶 帆船 电梯 航天员 电吉他 手机屏幕 洒水器 直升机 喷泉 测速仪 秒表 显微镜 机械秤 洗衣机 话筒 机房 裁衣软尺 轴承 螺旋测微器 纸张 薄板 短跑 传送带 跳楼机 竖井 跳远 公路弯道 离心机 骑行编队 自动步道 金属样品 机械键轴 冰鞋 跑鞋 游泳 扳手 钓竿 旗杆滑轮 健身滑轮 过山车 抛光机 赛车 防震泡沫 水火箭 气球 滑雪板 背包 潜艇 密度计 制动盘 气压计 吸管 水泵 管道 喷雾器 船闸 潜望镜 后视镜 舞台灯 双筒望远镜 条码扫描器 光纤耦合 针孔相机 树荫光斑 日食 门镜 冷藏车 压力锅 冷凝器 除湿机 燃气轮机 水黾 纸巾 灯芯 土壤 油膜 净化器 激光打印机 喷涂 车灯 电感线圈 电磁起重机 继电器 电扇 遥控车 发电机 示波器 射电望远镜 辐射探测器 考古陶器 太阳 核电站'.split(' ')
   const idx=map[l.id]?.[level]??l.img,ex=info.uses[level],str=l.apps[level],reason=info.links[level]
   const o=l.controls[pair.i]
   const relation=level===0?[o.label,controlText(o,pair.ref[pair.i]),pair.a.label,pair.read(pair.a)]:[o.label,controlText(o,pair.ref[pair.i])+' → '+controlText(o,pair.test[pair.i]),pair.a.label,pair.read(pair.a)+' → '+pair.read(pair.b)]
   const references={
    fall:['','','示意用秒表记录落地时间，月面重力须另行设定。'],work:['','图中的轮胎滑动时也会因摩擦生热，和搓手取暖原理相同。',''],
    laser:['示意光束瞄准光纤端面。利用方向稳定、发散角小的特性，也能瞄准测距目标。','',''],
    photo:['图为信号探测设备。这里讨论的是光电子逸出，实际探测器的工作原理因型号而异。','图示高能物理实验设施，测光电子能量需要配备专门的分析器。','天文仪器要接收弱光，具体探测材料与结构因任务而异。'],
    mirror:['','图中倒影和舞蹈室镜像都与物体关于镜面对称。',''],
    slit:['','图示薄膜的干涉色。测位移时也利用光程差的变化，但观察的是条纹移动。',''],
    self:['断开图中继电器线圈时，电流会快速变化。','',''],
    clock:['','','可以计数旋翼转过的圈数，再除以总时长求转动频率。'],
    gravity:['','','观察起重机支撑位置和重物悬挂位置的关系。'],
    recoil:['水火箭向后喷水，航天器向后喷气，两者都靠反冲前进。','',''],
    wave:['海浪和绳波都能传递能量。','图示海面波纹，地震波与海浪的传播机制不同，但都可用波速和时间估算路程。',''],
    waterwave:['耳机里的小扬声器可以发出与噪声相反相位的声波。','',''],
    noise:['','弯道上的车流是交通噪声的来源之一。',''],diffuse:['','喷雾先将液滴送入空气，气味分子还会因热运动扩散。',''],
    solid:['图为偏光镜，分辨两束光的偏振方向可以用到偏振片。','',''],scatter:['图示粒子加速器，可提供研究散射的入射粒子。','通过分析粒子被材料散射的方向来研究其结构。','加速器提供粒子，仍要用探测器记录散射结果。'],
    rod:['图示管道，导电液体流过垂直磁场时可产生电势差。','','在磁场中运动的导线可以产生感应电动势。']
   }
   const caption=references[l.id]?.[level]||''
   const diagram='<div class="useDiagram"><div><small>'+relation[0]+'</small><strong>'+relation[1]+'</strong></div><i>→</i><div><small>'+relation[2]+'</small><strong>'+relation[3]+'</strong></div></div>'
   use.innerHTML=`<div class="appPhoto"><img alt="${captions[idx]}示意图" src="${photos[floor(idx/16)].src}" style="left:${-101.5*(idx%4)-.75}%;top:${-101.5*floor(idx%16/4)-.75}%"><span>AI 示意 · ${captions[idx]}</span></div>
    <div><b>现实应用 · ${names[level]}</b><h2 id="topicTitle">${ex}</h2><p>${str}。${reason}。${caption}</p><small>实验台关联示意 · ${level?'两组对比':'基础条件'}　${pair.when}</small>${diagram}
    <button class="soft" id="topicTry">${ic('ArrowLeftRight',16)}对照原理模型</button>
    <p id="topicFinding" hidden></p></div>`
   let toggle=false
   $('topicTry').onclick=()=>{
    toggle=!toggle
    $('topicFinding').hidden=false
    $('topicFinding').textContent=pair.text+'。'+pair.summary
    if(toggle)verify(pair.ref,pair.test,pair.a,pair.b)
    else verify(pair.test,pair.ref,pair.b,pair.a)
    $('topicTry').textContent='交换两组条件'
   }
 }
 function jump(id){$(id).scrollIntoView({behavior:'smooth',block:'start'})}
 return {setup,current,state,go,respond,onParam,onPrepare,jump}
})()
