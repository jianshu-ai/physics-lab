'use strict'
const $=id=>document.getElementById(id),qa=(s,r=document)=>Array.from(r.querySelectorAll(s))
const ic=(s,w=18)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="'+w+'" height="'+w+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+(icons[s]||'')+'</svg>'
qa('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',ic(el.dataset.icon)))
const panels=['desk','atlas','marks'],cs=['#3464ee','#168b89','#ef8a32','#148fbb','#835ad5','#d76545','#cc8b24','#387bd3','#a163ce'],symbol=['AudioLines','Orbit','Settings2','Layers','ScanEye','FlaskRound','Lightbulb','Repeat2','Atom']
const gradeKeys=['','J','G']
const get=(key,other)=>{try{return JSON.parse(localStorage['wuli.lab.'+key])??other}catch{return other}}
function put(key,value){try{localStorage['wuli.lab.'+key]=JSON.stringify(value)}catch{toast('浏览器限制本地保存，本次操作在当前页面有效')}}
let active=byId[location.hash.slice(1).replace(/-free$/,'')]||byId.pend,params=[],progress=0,running=true,rate=1,loop=true,help=true,openGroups=new Set([active.group]),grade=0,tab=0,view=0,topic=-1,compare=null,applic=null
let marks=new Set(get('star',[])),notes=get('notes',{}),last=0,drawn=-1,plotCache=[],refPlot=[],minY,maxY,clocktime=0,stepIdx=-1,voice=null
const root=document.body
let toastClock
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastClock);toastClock=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function displayNum(q,u){return '<span>'+fmt(q,3)+'</span><em>'+u+'</em>'}
function stamp(t,unit){return fmt(t,t<1?3:2)+unit}
function setRange(e,v){e.value=v;e.style.setProperty('--progress',100*(+e.value-e.min)/(+e.max-e.min)+'%')}
function linkButton(el,fn){$(el).onclick=fn}
function changeUrl(id){try{history.replaceState(null,'','#'+id)}catch{}}
function updateMark(){let saved=marks.has(active.id);$('save').classList.toggle('on',saved);$('save').title=saved?'取消收藏':'收藏实验';$('save').setAttribute('aria-pressed',saved)}
function controls(){
 $('params').innerHTML=active.controls.map((o,i)=>{
  let base=' min="'+o.lo+'" max="'+o.hi+'" step="'+o.step+'" value="'+params[i]+'" data-i="'+i+'" aria-label="'+o.label+'"'
  return '<div class="param"><label for="in'+i+'">'+o.label+(o.options?'':'<output><input type="number" id="num'+i+'" '+base+'>'+o.unit+'</output>')+'</label>'+(o.options?'<div class="options">'+o.options.map((k,j)=>'<button data-set="'+i+'" data-v="'+j+'" class="'+(params[i]===j?'on':'')+'">'+k+'</button>').join('')+'</div>':'<input id="in'+i+'" type="range" '+base+'>')+'</div>'
 }).join('')
 active.controls.forEach((s,i)=>{if(!s.options)setRange($('in'+i),params[i])})
}
function update(i,v){
 journey.interrupt()
 const o=active.controls[i]
 v=clip(+v,o.lo,o.hi)
 params[i]=+(round((v-o.lo)/o.step)*o.step+o.lo).toFixed(7)
 if(o.options)qa('[data-set="'+i+'"]').forEach(b=>b.classList.toggle('on',+b.dataset.v===params[i]))
 else{$('num'+i).value=params[i];setRange($('in'+i),params[i])}
 syllabus.onParam(i);prepare();paint()
}
$('params').oninput=e=>{if(e.target.type==='range')update(+e.target.dataset.i,e.target.value)}
$('params').onchange=e=>{if(e.target.type==='number')update(+e.target.dataset.i,e.target.value||params[e.target.dataset.i])}
$('params').onclick=e=>{let o=e.target.closest('[data-set]');if(o)update(+o.dataset.set,+o.dataset.v)}
function paramsText(v,l=active){return l.controls.map((o,i)=>o.label+' '+(o.options?o.options[v[i]]:v[i]+o.unit)).join(' · ')}
function matches(q){return q.toLowerCase().replace(/[\s·()（）₀₁₂₃]/g,'')}
function list(){
 let key=matches($('query').value)
 return labs.filter(l=>(view!==2||marks.has(l.id))&&l.scope.includes(gradeKeys[grade])&&(!key||matches([l.name,l.q,l.form,...trials[l.id].names,groups[l.group],l.principle,...l.steps,...l.apps,...l.codes,...l.controls.map(o=>o.label),...l.codes.map(a=>codeName(a))].join(' ')).includes(key)))
}
function tree(){
 let filtered=list(),str=''
 $('count').textContent=filtered.length+' 个场景'
 groups.forEach((name,i)=>{
   let ls=filtered.filter(l=>l.group===i)
   if(!ls.length)return
   let expanded=openGroups.has(i)||$('query').value||view===2
   str+='<button class="group '+(expanded?'exp':'')+'" data-group="'+i+'"><span class="gi" style="color:'+cs[i]+'">'+ic(symbol[i],17)+'</span>'+name+'<span class="num">'+ls.length+'</span>'+ic('ChevronDown')+'</button>'
   if(expanded)str+='<div class="items">'+ls.map(l=>'<button class="leaf '+(l===active?'chosen':'')+'" data-lab="'+l.id+'">'+l.name+(l===active?ic('AudioLines',15):'')+'</button>').join('')+'</div>'
 })
 $('tree').innerHTML=str||'<p class="empty">没有匹配项<br>换个关键词试试</p>'
 if(view)gallery()
}
function ensureSelected(){let el=document.querySelector('.chosen');if(el)$('tree').scrollTop=max(0,el.offsetTop-$('tree').offsetTop-86)}
$('tree').onclick=e=>{
 const o=e.target.closest('button');if(!o)return
 if(o.dataset.group!==undefined){let i=+o.dataset.group;if(view){topic=topic===i?-1:i;gallery();root.classList.remove('open')}else{if(openGroups.has(i))openGroups.delete(i);else openGroups.add(i);tree()}}
 if(o.dataset.lab)choose(o.dataset.lab)
}
$('grade').onclick=e=>{if(e.target.tagName==='BUTTON'){grade=qa('button',$('grade')).indexOf(e.target);topic=-1;drawGrade();tree()}}
function drawGrade(){qa('button',$('grade')).forEach((b,i)=>b.classList.toggle('on',i===grade))}
$('query').oninput=()=>{topic=-1;tree()}
$('query').onkeydown=e=>{if(e.key==='Enter'&&list().length)choose(list()[0].id)}
function nav(i){
 if(i)$('courseSlot').firstChild?.contentWindow.postMessage({lesson:'pause'},'*')
 view=i;root.classList.remove('open');$('workspace').hidden=!!view;$('library').hidden=!view
 panels.forEach((id,j)=>$(id).classList.toggle('active',i===j));tree();window.scrollTo(0,0);stopSpeech()
 if(!view){ensureSelected();last=0;paint()}else labAudio.stop()
}
panels.forEach((id,i)=>linkButton(id,()=>{topic=-1;if(i===2){grade=0;drawGrade();$('query').value=''}nav(i)}))
linkButton('toAtlas',()=>nav(1))
const thumbs=new Map()
const tiles=new IntersectionObserver(es=>es.forEach(e=>{
 if(!e.isIntersecting)return
 let dest=e.target,l=byId[dest.dataset.preview]
 if(studio.naturalWidth){
   if(!thumbs.has(l.id)){let c=document.createElement('canvas');c.width=480;c.height=270;render(c,l,l.controls.map(p=>p.value),.53,false);thumbs.set(l.id,c)}
   dest.getContext('2d').drawImage(thumbs.get(l.id),0,0)
   tiles.unobserve(dest)
 }
}),{rootMargin:'200px'})
function gallery(){
 let filtered=list(),all=filtered.filter(l=>topic<0||topic===l.group);tiles.disconnect()
 $('library').innerHTML='<div class="heading"><div><h1>'+(view===2?'我的收藏':'实验图鉴')+'</h1><p class="quiet">共 '+all.length+' 个场景 · 选择一项进入实验台</p></div><button class="outline" data-back>返回实验台</button></div><div class="topics">'+['所有主题',...groups].map((g,i)=>'<button class="'+(topic===i-1?'on':'')+'" data-t="'+(i-1)+'">'+g+'</button>').join('')+'</div><div class="cards">'+all.map(l=>'<button class="card tile" data-id="'+l.id+'"><canvas data-preview="'+l.id+'" width="480" height="270"></canvas><section><small>'+scopeLabel(l)+' · '+groups[l.group]+'</small><h3>'+l.name+'</h3><p>'+l.q+'</p></section></button>').join('')+'</div>'+(!all.length?'<p class="empty">'+(view===2&&!marks.size?'点实验标题旁的书签，就能在这里找到它。':'当前条件下没有实验，试试清空筛选。')+'</p>':'')
 qa('[data-preview]').forEach(c=>tiles.observe(c))
}
$('library').onclick=e=>{let o=e.target.closest('button');if(!o)return;if(o.dataset.id)choose(o.dataset.id);else if(o.dataset.t){topic=+o.dataset.t;gallery()}else nav(0)}
const lessonSource=null
function choose(id){
 cinema.close(false)
 clearTimeout(toastClock);$('toast').classList.remove('show');$('toast').textContent=''
 if($('observatory').open)observatory.exit(false)
 if(id.endsWith('-free'))id=id.slice(0,-5)
 if(!byId[id])return
 active=byId[id];document.title=active.name+' · 物理实验室'
 if(!active.scope.includes(gradeKeys[grade])){grade=0;drawGrade()}
 if(!list().includes(active))$('query').value=''
 openGroups=new Set([active.group]);params=active.controls.map(o=>o.value);progress=0;compare=null;rate=1;$('speed').textContent='1×';$('viewer').classList.remove('compare');$('second').hidden=$('compareData').hidden=true;$('compare').classList.remove('on');$('compare').innerHTML=ic('ArrowLeftRight')+'同屏对比'
 $('title').textContent=active.name

 $('bread').innerHTML='<b>'+scopeLabel(active)+'</b><span>'+groups[active.group]+'</span><i> / </i><span>'+('0'+(labs.filter(l=>l.group===active.group).indexOf(active)+1)).slice(-2)+'</span>'
 $('question').innerHTML=ic('Lightbulb',19)+'<span>'+active.q+'</span><button id="why">查看原理 '+ic('ArrowRight',15)+'</button>'
 $('why').onclick=()=>{lesson(1);$('learn').scrollIntoView({block:'nearest',behavior:'smooth'})}
 $('hint').innerHTML=ic('MousePointerClick',14)+(id==='motor'?'把电流调到 −2 A，观察扇叶反转':id==='pend'?'拖动摆球，松手释放':id==='lens'?'拖蜡烛改物距，拖光屏找清晰像':id==='waterwave'?'拖动探针比较不同位置的振幅':'左右拖动画面回放')
 $('hint').style.opacity=1
 $('limits').textContent=(conceptual.has(id)?'教学示意 · 进度表示演示过程，非实时时长':'物理量按模型计算 · 播放时间可缩放')+' · '+(active.codes.length?active.codes.join(' / '):'拓展概念')
 labAudio.configure();updateMark();changeUrl(id);controls();prepare();lesson(0);nav(0);journey.setup()
}
function move(step){let ls=list();if(!ls.length)return;let j=ls.indexOf(active);choose(ls[(j+step+ls.length)%ls.length].id)}
linkButton('previous',()=>move(-1));linkButton('next',()=>move(1))
linkButton('save',()=>{let id=active.id;if(marks.has(id))marks.delete(id);else marks.add(id);put('star',[...marks]);updateMark();toast(marks.has(id)?'已加入我的收藏':'已取消收藏')})
const repeating=new Set('pend spring res circle orbit wave standing lc lorentz generator transform'.split(' '))
function refProgress(p,t,m){
 if(conceptual.has(active.id))return p
 let r=t/m.duration
 return repeating.has(active.id)&&r>1?part(r):min(1,r)
}
function timeline(v,peer){return active.id==='sound'?echoModel(v,peer):active.calc(...v)}
function prepare(){
 syllabus.onPrepare()
 labAudio.onPrepare()
 const m=timeline(params,compare)
 clocktime=active.id==='pend'?m.duration:clip(m.duration,4.5,15)
 if(active.id==='pend')observatory.syncWorld()
 if(['ms','ns','min','h'].includes(timeUnit(active.id)))clocktime=8
 if(conceptual.has(active.id))clocktime=7
 plotCache=Array.from({length:161},(_,i)=>m.at(i/160*m.duration))
 refPlot=[]
 if(compare){
   const other=timeline(compare,params)
   refPlot=plotCache.map((_,i)=>other.at(other.duration*refProgress(i/160,m.duration*i/160,other)))
 }
 minY=min(...plotCache,...refPlot);maxY=max(...plotCache,...refPlot)
 if(abs(minY-maxY)<1e-6){minY=min(0,minY-1);maxY=max(0,maxY+1)}
 $('yname').textContent=m.y;$('zname').textContent=m.extra
 $('total').textContent=conceptual.has(active.id)?'100%':stamp(m.duration,timeUnit(active.id))
 $('plot').title=m.y+' 随'+(conceptual.has(active.id)?'演示进度':'时间')+'的变化'
 if(compare)$('compareData').innerHTML='<span>橙色虚线 · 基准组　'+paramsText(compare)+'</span><b id="refValue"></b>'
}
function graph(p,y){
 let ctx=$('plot').getContext('2d'),w=600,h=146
 ctx.clearRect(0,0,w,h)
 const map=q=>h-16-(q-minY)/(maxY-minY)*(h-32),xp=i=>9+582*i
 ctx.lineWidth=1;ctx.strokeStyle='#d7e3f2';ctx.beginPath()
 for(let j=0;j<5;j++){let v=16+j*(h-32)/4;ctx.moveTo(8,v);ctx.lineTo(w-9,v)}
 for(let i=0;i<=8;i++){ctx.moveTo(xp(i/8),12);ctx.lineTo(xp(i/8),h-12)}ctx.stroke()
 ctx.lineJoin='round'
 function path(end,series=plotCache){ctx.beginPath();series.forEach((q,i)=>{if(i/160<=end)ctx.lineTo(xp(i/160),map(q))})}
 path(1);ctx.lineWidth=3;ctx.strokeStyle='#b7ccef';ctx.stroke()
 path(p);ctx.lineTo(xp(p),map(y));ctx.strokeStyle='#3867ed';ctx.lineWidth=4;ctx.stroke()
 ctx.lineTo(xp(p),h-6);ctx.lineTo(9,h-6);ctx.closePath();let gr=ctx.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#336eff39');gr.addColorStop(1,'#336eff02');ctx.fillStyle=gr;ctx.fill()
 if(compare){
    path(1,refPlot);ctx.setLineDash([10,8]);ctx.lineWidth=3.5;ctx.strokeStyle='#d87921';ctx.stroke();ctx.setLineDash([])
 }
 ctx.beginPath();ctx.strokeStyle='#315ee680';ctx.lineWidth=2;ctx.moveTo(xp(p),0);ctx.lineTo(xp(p),h);ctx.stroke()
 ctx.beginPath();ctx.arc(xp(p),map(y),7.5,0,tau);ctx.fillStyle='#315ee6';ctx.fill()
}
function paint(){
 const m=timeline(params,compare),t=progress*m.duration,y=m.at(t),z=m.value(t)
 const visual=(v,p)=>active.id==='sound'?clip(t/active.calc(...v).duration):p
 render($('scene'),active,params,visual(params,progress),help,compare)
 $('time').textContent=conceptual.has(active.id)?round(progress*100)+'%':stamp(t,timeUnit(active.id))
 setRange($('scrub'),progress)
 $('y').innerHTML=displayNum(y,m.unit);$('z').innerHTML=displayNum(z,m.eu);graph(progress,y)
 if(compare){
    const r=timeline(compare,params),q=refProgress(progress,t,r)
    render($('sceneB'),active,compare,visual(compare,q),help,params)
    $('refValue').textContent='对照组　'+r.y+' '+fmt(r.at(q*r.duration),3)+r.unit+'　'+r.extra+' '+fmt(r.value(q*r.duration),3)+r.eu+(q>=1&&!repeating.has(active.id)?' · 已结束':'')
 }
 const currentStep=active.id==='lens'?(params[0]<params[1]?2:params[0]>2*params[1]&&abs(params[2]-imageAt(...params))<.35?0:1)
  :active.id==='pend'?(progress>=.24999?2:progress>=.06249?1:0)
  :active.id==='motor'?(params[0]<0?2:params[0]===0?1:0)
  :active.id==='project'?(progress>=1?2:progress>0?1:0):floor(progress*2.99)
 if(tab===0&&stepIdx!==currentStep){stepIdx=currentStep;qa('.step').forEach((b,i)=>b.classList.toggle('on',i===stepIdx))}
 $('hint').style.opacity=progress<.21&&(active.id!=='motor'||params[0]>0)?'1':'0'
 labAudio.frame()
}
function run(v){
 running=v;if(v&&progress>=1)progress=0
 last=0;$('play').innerHTML=ic(v?'Pause':'Play',18);$('live').textContent=v?'演示中':'已暂停';$('viewer').classList.toggle('paused',!v);$('play').title=v?'暂停':'播放'
 journey.refresh()
 if(!v)labAudio.stop()
 labAudio.frame()
}
function tick(when){
 if(!last)last=when
 if(!view&&running&&!$('modal').open&&!document.hidden&&when-drawn>=1000/52){
    const dt=min(100,when-last)/1000
    if(!labAudio.advance(dt)){
      progress+=dt*rate/clocktime
      if(!journey.stopAtGoal()&&progress>=1){if(loop)progress%=1;else{progress=1;run(false)}}
    }
    paint();last=drawn=when
 }
 requestAnimationFrame(tick)
}
linkButton('play',()=>journey.play());linkButton('restart',()=>{journey.interrupt();progress=0;labAudio.replay();run(true);paint()})
linkButton('speed',()=>{let rates=[.25,.5,1,1.5,2];rate=rates[(rates.indexOf(rate)+1)%rates.length];$('speed').textContent=rate+'×'})
linkButton('loop',()=>{loop=!loop;$('loop').classList.toggle('selected',loop);toast(loop?'已开启循环播放':'播完后停在最后一帧')})
linkButton('guides',()=>{help=!help;$('guides').classList.toggle('selected',help);$('guides').innerHTML=ic('Layers')+(help?'辅助线':'显示标注');paint()})
$('guides').classList.add('selected')
$('scrub').oninput=e=>seek(+e.target.value)
function seek(q){journey.interrupt();run(false);progress=clip(q);paint()}
linkButton('reset',()=>{journey.interrupt();params=active.controls.map(o=>o.value);progress=0;labAudio.replay();controls();prepare();run(true);paint()})
linkButton('compare',()=>{
 compare=compare?null:[...params];$('second').hidden=$('compareData').hidden=!compare;$('viewer').classList.toggle('compare',!!compare);$('compare').classList.toggle('on',!!compare);$('compare').innerHTML=ic('ArrowLeftRight')+(compare?'结束对比':'同屏对比')
 if(compare)toast('已锁定对照组，请改变当前组的实验条件')
 prepare();paint()
})
for(let el of [$('scene'),$('plot')]){
 let mode='',origin
 const move=e=>{
   let rect=el.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
   if(mode==='probe'){
     labAudio.probe.x=clip(x*W,110,1080);labAudio.probe.y=clip(y*H,125,541);paint()
   }else if(mode==='pend'){let v=atan2(x*W-605,y*H-111)/rad;progress=v<0?.125:0;update(1,abs(v))}
   else if(mode==='object'){update(0,(596-x*W)/8)}
   else if(mode==='lens'){update(2,(x*W-596)/8)}
   else if(mode==='scrub')seek(x)
 }
 el.onpointerdown=e=>{
   if(e.button!==0)return
   let r=el.getBoundingClientRect(),x=e.offsetX*W/r.width,y=e.offsetY*H/r.height
   if(el===$('scene')&&active.id==='waterwave'){
     mode='probe';el.setPointerCapture(e.pointerId);move(e);return
   }
   mode='scrub'
   if(el===$('scene')&&active.id==='pend'){
    let l=pendSize(params[0],compare),q=pendAt(params[0],params[2],params[1],active.calc(...params).duration*progress)
    if(hypot(x-605-l*sin(q),y-111-l*cos(q))<95||y>200&&x>240&&x<942)mode='pend'
   }
   if(el===$('scene')&&active.id==='lens'){
     if(x>596)mode='lens'
     else if(abs(x-(596-params[0]*8))<80)mode='object'
   }
   origin=running;run(false);el.setPointerCapture(e.pointerId);move(e)
 }
 el.onpointermove=move;el.onpointercancel=el.onpointerup=()=>{if(mode==='pend'||(mode==='object'||mode==='lens')&&origin)run(true);mode=''}
}

const initialJ='温度计读数 晶体相变 升华与凝华 沸腾曲线 蒸发条件 弹性比较 磁现象 导电性 导热性 天平称量 质量体积关系 固体与液体密度 扩散 分子间隙 分子引力 刻度尺 计时 平均速度 形变 力改变运动 滑动摩擦 测力计 二力平衡 惯性 阻力 杠杆 压力效果 器壁压力 内部压强 液体压强因素 浮力成因 浮力因素 振动发声 声音传播 声音特征 光反射 光折射 平面镜成像 凸透镜规律 相机模型 视力矫正 色散 色光叠加 起电 磁场观察 电流磁效应 螺线管 磁场力 电动机模型 感应条件 发电机模型 热转机械能 摩擦生热 电动机能量 电流热效应 动势能转化 机械效率 物质吸热 热机循环 电流规律 电流测量 电压测量 串并联 伏安测阻 电路分配规律 焦耳定律 低压家庭电路 新能源模型'.split(' ')
const initialG='瞬时速度 匀变速运动 测加速度 落体规律 测重力加速度 弹簧弹力 合成力 伽利略斜面 加速度与力 牛顿第三定律 超重与失重 机械能守恒 曲线速度方向 曲线运动条件 平抛 分运动 向心力 静电感应 点电荷作用 电场分布 等势线 电场偏转 充放电 多用表测量 线路故障 长度量具 电阻因素 电阻率 全电路欧姆定律 电源参数 直导线磁场 感应电流 电磁波收发 碰撞不变量 动量守恒 碰撞类型 弹簧振子 位移图像 单摆周期 单摆测重力 受迫振动 共振 机械波 波形特征 水波干涉 水波衍射 多普勒 折射定律 玻璃折射率 全反射 光干涉 光衍射 偏振 双缝测波长 激光 安培力 电子束磁偏转 粒子磁场轨迹 感应方向 楞次定律 磁通变化率 自感 涡流 交流电 变压器 电磁振荡 赫兹实验 传感器 自动控制 油膜测尺度 布朗运动 晶体方向性 表面张力 毛细作用 等温变化 等压与等容 阴极射线与光谱 原子核散射 光电效应'.split(' ')
const codeName=c=>(c[0]==='J'?initialJ:initialG)[Number(c.slice(1))-1]
function lesson(i){
 stopSpeech();tab=i;stepIdx=-1
 qa('.tabs button').forEach((b,j)=>b.classList.toggle('active',i===j))
 const l=active,L=$('lesson')
 if(i===0){
  L.innerHTML='<div class="stepRow">'+l.steps.map((s,i)=>'<button class="step" data-step="'+i+'"><b><i>0'+(i+1)+'</i>'+['准备与设定','观察变化','对照与验证'][i]+ic('CirclePlay')+'</b>'+s+'</button>').join('')+'</div><div class="more"><span>关键关系</span><strong>'+l.form+'</strong><button data-trial>'+ic('ArrowLeftRight',15)+'一键对照</button><button data-page="1">为什么会这样？ '+ic('ArrowRight',15)+'</button></div>'
 }else if(i===1){
   let tr=topics[l.id]?lessonPair(l):trialInfo(l)
   L.innerHTML='<div class="formulaBox"><div class="formula">'+l.form+'</div><p class="explain">'+l.principle+'</p></div><div class="trial"><div><b>控制变量实验</b>　'+tr.text+'<p>'+tr.summary+'</p></div><div class="trialActions"><button class="soft" data-trial>'+ic('ArrowLeftRight')+'一键对照</button><button class="soft" data-trial="seek">'+ic('Pause',15)+'定格对照</button></div></div><div class="more"><span>'+trials[l.id].names.join(' · ')+'</span><button data-page="2">看看用在哪里 '+ic('ArrowRight',15)+'</button></div>'
 }else if(i===2){
   let n=l.img
   L.innerHTML='<div class="application"><div class="appPhoto"><img alt="应用主题配图" src="'+photos[floor(n/16)].src+'" style="left:'+(-101.5*(n%4)-.75)+'%;top:'+(-101.5*floor(n%16/4)-.75)+'%"></div><div class="examples">'+l.apps.map((s,j)=>'<div class="example"><b>0'+(j+1)+'</b>'+s+'</div>').join('')+'<p>'+l.principle.split('。')[0]+'。</p></div></div>'
 }else{
   let n=notes[l.id]||[]
   L.innerHTML=(n.length?'<div class="scroll"><table><thead><tr><th>序号</th>'+l.controls.map(o=>'<th>'+o.label+'</th>').join('')+'<th>进度</th><th>'+n[0].first+'</th><th>'+n[0].second+'</th><th>操作</th></tr></thead><tbody>'+n.map((r,j)=>'<tr><td>'+(j+1)+'</td>'+r.inputs.map((s,k)=>'<td>'+(l.controls[k].options?.[s]??(s+l.controls[k].unit))+'</td>').join('')+'<td>'+fmt(r.p*100,1)+'%</td><td>'+r.y+'</td><td>'+r.z+'</td><td><button data-restore="'+j+'">还原</button><button data-remove="'+j+'">删除</button></td></tr>').join('')+'</tbody></table></div>':'<p class="quiet">暂停在想研究的一刻，点「记录数据」保存参数和读数。改变一个条件后，再记录一组来比较。</p>')+'<div class="tools"><button class="soft" data-add>记录这一刻</button>'+(n.length?'<button class="outline" data-export>导出 CSV</button>':'')+'</div>'
 }
 if(i===0)paint()
}
qa('.tabs button').slice(0,4).forEach((b,i)=>b.onclick=()=>{
 if(i===2&&journey.has())journey.applications()
 else lesson(i)
})
function record(){
 const m=timeline(params,compare),y=m.at(progress*m.duration),z=m.value(progress*m.duration),list=notes[active.id]??=[]
 list.push({inputs:params.slice(),p:progress,first:m.y,second:m.extra,y:fmt(y,4)+m.unit,z:fmt(z,4)+m.eu})
 put('notes',notes);lesson(3);toast('已保存第 '+list.length+' 组数据')
}
linkButton('record',record)
$('lesson').onclick=e=>{
 let o=e.target.closest('button')?.dataset;if(!o)return
 if(syllabus.current()&&syllabus.state().level===2&&(o.restore!==undefined||o.trial!==undefined||o.step!==undefined&&active.id==='motor'))return toast('挑战中实验条件已锁定。请回到基础页再试。')
 if(o.step){
   const i=+o.step
   if(active.id==='pend')seek([0,.0625,.25][i])
   else if(active.id==='project')seek([0,.5,1][i])
   else if(active.id==='motor'){
     progress=0;params[0]=[2,0,-2][i];if(!params[1])params[1]=.6
     controls();prepare();run(i!==1);paint()
     $('viewer').scrollIntoView({block:'nearest',behavior:'smooth'})
   }
   else if(active.id==='lens'){
     params=[[36,12,18],[24,12,24],[9,12,24]][i]
     controls();prepare();seek(1)
   }else{progress=[0,.37,.72][i];run(true);paint()}
 }
 if(o.page==='2'&&journey.has())journey.applications()
 else if(o.page)lesson(+o.page)
 if(o.trial!==undefined){
   journey.interrupt()
   let tr=trialInfo(active)
   compare=null;params=tr.ref;progress=0;controls();$('compare').click()
   params=tr.test;controls();prepare();if(o.trial==='seek')seek(tr.at);else{run(true);paint()}
   $('viewer').scrollIntoView({block:'center',behavior:'smooth'})
   toast('只改变了'+active.controls[trials[active.id].i].label+'，对照组保留默认值')
 }
 if(o.add!==undefined)record()
 if(o.restore){let r=notes[active.id][+o.restore];params=r.inputs.slice();controls();prepare();seek(r.p);toast('已恢复记录中的参数和时刻')}
 if(o.remove){notes[active.id].splice(+o.remove,1);put('notes',notes);lesson(3)}
 if(o.export!==undefined){let csv=qa('tr',$('lesson')).map(tr=>qa('td,th',tr).slice(0,-1).map(td=>'"'+td.textContent+'"').join(',')).join('\r\n')
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download=active.name+'-数据.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)}
}
function stopSpeech(){if(voice&&window.speechSynthesis)speechSynthesis.cancel();voice=null;labAudio.gain();$('speak').classList.remove('on')}
linkButton('speak',()=>{
 if(voice)return stopSpeech()
 if(!window.speechSynthesis)return toast('当前浏览器未提供语音功能')
 let s=active.name+'。'+[active.steps.join('。')+'。'+active.principle,active.principle,active.apps.join('。'),'当前实验已记录'+(notes[active.id]||[]).length+'组数据。'][tab]
 let u=new SpeechSynthesisUtterance(s)
 u.lang='zh-CN';u.rate=.94
 let local=speechSynthesis.getVoices().find(v=>v.localService&&/^zh[-_]CN/i.test(v.lang))
 if(local)u.voice=local
 voice=u;labAudio.gain();$('speak').classList.add('on');u.onend=()=>{if(voice===u)stopSpeech()};u.onerror=()=>{if(voice===u){voice=null;labAudio.gain();$('speak').classList.remove('on');toast('系统语音不可用，请检查中文朗读设置')}}
 speechSynthesis.speak(u)
})
function showModal(title,html){$('mtitle').textContent=title;$('body').innerHTML=html;$('modal').showModal();labAudio.stop()}
linkButton('directory',()=>{
 const rows=(xs,key)=>xs.map((s,i)=>{let code=key+(i+1);return '<div class="mapitem"><span>'+code+'　'+s+'</span><div>'+labs.filter(l=>l.codes.includes(code)).map(l=>'<button data-lab="'+l.id+'">'+l.name+' ↗</button>').join('　')+'</div></div>'}).join('')
 showModal('实验教学目录对照','<p>按<a target="_blank" rel="noopener" href="https://www.ncet.edu.cn/u/cms/www/202311/241430136xjv.pdf">《中小学实验教学基本目录（2023年版）》</a>物理部分编号索引。这里使用简写，共用器材的活动可进入同一场景。设计、制作和操作活动仅模拟工作原理，仍需在课堂中动手实践。</p><h3>初中 · 68 项</h3>'+rows(initialJ,'J')+'<h3>高中 · 79 项</h3>'+rows(initialG,'G'))
})
$('body').onclick=e=>{let id=e.target.closest('[data-lab]')?.dataset.lab;if(id){$('modal').close();choose(id)}}
linkButton('guide',()=>showModal('怎样使用实验室','<h3>从基础开始</h3><p>单摆、平抛和凸透镜按 01 基础、02 进阶、03 挑战展开。基础页可以直接调参数、做对照和记录数据，也能点蓝色按钮分段观察。答题后点亮下个阶段。每个阶段下方都有对应的应用实验。</p><h3>先观察，再改一个条件</h3><p>拖动画面或曲线可以回放，拖动单摆的摆球后松手即可释放。在凸透镜场景中拖动左边的蜡烛改变物距，拖动右侧光屏观察焦点。数值可直接输入。速度按钮切换慢放与快放。连续播放会在末端重头开始。</p><h3>边看边听</h3><p>点实验画面下方的「开启音效」，再改参数。播放速度只改变画面，音高按原频率合成。回声可选择真实往返时差或跟随慢放。对比时点「当前组」切换听音组。噪声模式压缩了响度差，设备音量不代表实际声级。低频机械振动和水波提供单独开启的映射音。</p><h3>对比和记录</h3><p>在原理解析里点「一键对照」，程序会用默认条件和只改变一个条件的实验做比较。也可以点「同屏对比」锁定当前设置，再修改实验参数。蓝色是当前组，橙色虚线是基准组。物理过程按相同模型时间对齐，持续的周期运动会反复播放，其余对照组完成后停在末帧。示意过程只按相同进度对齐。点记录数据保存当前组，可在数据记录中还原、删除或导出。</p><h3>读图</h3><p>曲线横轴从头到尾对应时间或演示进度，纵轴是上方左项读数，范围随参数调整。动画时间与器材尺寸可缩放。示意图着重展示关系，图中读数以理想模型为准。应用配图为生成的主题插图。</p><h3>快捷键</h3><p>空格播放或暂停，左右箭头逐步移动，R 从头开始，/ 搜索，Esc 退出演示。朗读使用浏览器中文语音。收藏和实验记录由本浏览器在本地保存。</p>'))
linkButton('close',()=>$('modal').close())
linkButton('mobile',()=>root.classList.add('open'))
for(let key of ['closeSide','shade'])linkButton(key,()=>root.classList.remove('open'))
linkButton('present',()=>{nav(0);root.classList.add('showcase')})
linkButton('exit',()=>root.classList.remove('showcase'))
linkButton('full',async()=>{
 let el=$('viewer')
 if(document.fullscreenElement)return document.exitFullscreen()
 if(el.classList.contains('immersive'))return el.classList.remove('immersive')
 try{await el.requestFullscreen()}catch{el.classList.add('immersive')}
})
document.addEventListener('keydown',e=>{
 if($('observatory').open||$('cinema').open)return
 if(e.key==='Escape'){root.classList.remove('showcase','open');$('viewer').classList.remove('immersive');stopSpeech()}
 if(e.altKey||e.ctrlKey||e.metaKey||$('modal').open||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
 if(e.key==='/'){e.preventDefault();if(innerWidth<=1050)root.classList.add('open');$('query').focus();return}
 if(view||!journey.inBasic()||e.target.tagName==='BUTTON')return
 if(e.code==='Space'){e.preventDefault();journey.play()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(progress+(e.key==='ArrowLeft'?-.01:.01))}
 if(e.key==='r'||e.key==='R')$('restart').click()
})
window.addEventListener('hashchange',()=>choose(location.hash.slice(1)))
studio.onload=()=>{if(view)gallery();else if(params.length)paint()}


