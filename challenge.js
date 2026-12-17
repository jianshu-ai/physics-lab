'use strict';
(()=>{
const $=s=>document.getElementById(s),all=s=>Array.from(document.querySelectorAll(s)),dialog=document.querySelector('dialog')
const icon=(name,w=18)=>'<svg viewBox="0 0 24 24" width="'+w+'" height="'+w+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'
all('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)))
const A='#61f4e5',B='#ffb558',F='#edfbff',M='#a5bbcf',ids=['pend','project','lens']
const lab=new Image();lab.src='assets/lab.png'
const isFile=location.pathname.endsWith('challenge.html'), text=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
let id,s,aux=true,sound=false,audio,stamp=0,now=0,drag='',lastY=0,dragL=0,slow=false,cache=null
let zoomStart=0,zoomValue=0,moved=false
let guided=false,current=0,target=0,saved
const course={
 pend:['力学  /  单摆的周期','摆长怎么调，才能同时回到起点？','双摆同步挑战','让青色摆往返两次，金色摆恰好往返一次。拖动金球调摆长，再同时释放。','Orbit',['调整摆长','同时释放','核对节拍']],
 project:['运动学  /  平抛运动','怎样把金球送到 6.26 米外？','定点投送','调节金球的水平初速度，再发射。让它落在青色标记内，误差小于 20 cm。青球只用来对照下落时间。','MoveRight',['预测','发射','分解运动']],
 lens:['光学  /  凸透镜成像','怎样投出两倍大的清晰火焰？','投影放大','蜡烛离透镜 18 cm。拖动右侧光屏，找到清晰的倒立实像。看像距是否刚好是物距的两倍。','ScanEye',['移动光屏','清晰成像','探索虚像']]
}
function preset(){return {zoom:false,p:0,run:false,end:false,short:.45,long:1.35,angle:32,v:7,h:3,guess:-1,collapse:0,side:false,u:36,d:32,f:12,hint:false,round:0,auto:0,won:false,hit:-10,mark:0}}
const T=l=>bobT(l,9.8,s.angle),modelP=()=>byId.project.calc(s.v,s.h,9.8),duration=()=>id==='pend'?2*T(s.short):id==='project'?modelP().duration:1,V=()=>imageAt(s.u,s.f),sharp=()=>Math.abs(V()-s.d)<=.25,reachable=()=>V()>0&&V()<=52,ok=()=>abs(s.long-4*s.short)<.0001
function beep(hz=500,span=.18,gain=.045,delay=0){
 if(!sound||!audio)return
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+span)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+span+.01)
}
function chime(){[523.25,659.25,784,1046.5].forEach((x,i)=>beep(x,.44,.04,i*.085))}
function soundUI(){$('sound').innerHTML=icon(sound?'Volume2':'VolumeX',20);$('sound').title=sound?'关闭提示音':'开启提示音';$('sound').setAttribute('aria-label',$('sound').title);$('sound').setAttribute('aria-pressed',sound);$('sound').style.color=sound?A:''}
$('sound').onclick=()=>{try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();sound=!sound;beep();soundUI()}catch{$('sound').hidden=true}}
soundUI()
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}}
document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'Minimize':'Maximize')}
function slider(k,label,lo,hi,step,unit,color){
 return '<div style="--accent:'+color+'"><label for="k'+k+'" class="dial">'+label+'<output id="o'+k+'"></output><small>'+unit+'</small></label><input type="range" id="k'+k+'" data-key="'+k+'" min="'+lo+'" max="'+hi+'" step="'+step+'"><div class="vals"><span>'+lo+'</span><span>'+hi+'</span></div></div>'
}
function range(el,val){el.value=val;el.style.setProperty('--p',(el.value-el.min)*100/(el.max-el.min)+'%')}
function build(){
 const [k,h,m,p,ico,steps]=course[id]
 document.title=m+' · 物理实验室'
 text('kicker',k);text('headline',h);$('mission').innerHTML=icon(ico,23)+m;text('instruction',p)
 $('steps').innerHTML=steps.map((v,i)=>'<span><i>0'+(i+1)+'</i>'+v+'</span>').join('<b></b>')
 $('free').href=(isFile?'index.html':'物理实验室.html')+'#'+id
 all('nav button').forEach(b=>{b.classList.toggle('on',b.dataset.page===id);b.setAttribute('aria-pressed',b.dataset.page===id)})
 $('knobs').innerHTML=id==='pend'?slider('long','金色摆长',.6,2,.05,'m',B)+'<div class="dial">青色摆长 · 固定<output style="color:'+A+'">'+s.short.toFixed(2)+'</output><small style="color:'+A+'">m</small></div>':id==='project'?slider('v','水平初速度',1,10,.5,'m/s',B):slider('u','蜡烛到透镜',8,48,.5,'cm',B)+slider('d','光屏到透镜',12,52,.1,'cm',A)
 $('data').innerHTML=(id==='pend'?['青色摆 · 周期','金色摆 · 周期']:id==='project'?['下落距离','水平位移']:['焦距','像距']).map((x,i)=>'<div><small>'+x+'</small><div class="n"><span id="read'+i+'"></span><em>'+(id==='pend'?'s':id==='project'?'m':'cm')+'</em></div></div>').join('')
 $('stage').setAttribute('aria-label',p);$('plot').setAttribute('aria-label',id==='pend'?'摆角随时间变化':id==='project'?'两球的下落距离随时间变化':'像距随物距变化')
 $('aux').classList.toggle('on',aux);sync()
}
function sync(){
 all('[data-key]').forEach(el=>{let k=el.dataset.key;range(el,s[k]);text('o'+k,s[k].toFixed(k==='long'?2:1))})
 all('[data-guess]').forEach((el,i)=>{el.classList.toggle('on',s.guess===i);el.setAttribute('aria-pressed',s.guess===i)})
 const pen=id==='pend',pro=id==='project',lens=id==='lens',done=lens?sharp():s.end
 const step=pen?(s.end?2:s.p>0||s.run?1:0):pro?(s.end?2:s.guess>=0||s.run||s.p>0?1:0):V()<0?2:sharp()?1:0
 all('.steps span').forEach((e,i)=>e.classList.toggle('on',i===step))
 let status=s.run?'实验进行中':s.end?'落地定格':s.p?'已暂停':'等待释放'
 if(pen&&done)status=ok()?'同步归位':'已定格'
 if(pro&&s.side)status='竖直投影'
 if(lens)status=sharp()?'合焦':V()<0?'正立虚像':!isFinite(V())?'平行出射':'待对焦'
 if(guided&&!s.run&&!s.end&&id!=='lens')status='关键帧定格'
 $('aux').hidden=guided||s.zoom; text('state',status);$('state').classList.toggle('on',done||s.run||V()<0)
 const toggle=(el,ico,txt)=>{$(el).innerHTML=icon(ico)+txt}
 toggle('go',s.run?'Pause':lens?'ScanEye':done?'RotateCcw':'Play',s.run?'暂停':lens?(s.auto?'停止移动':sharp()?'换个物距再试':!reachable()?'回到可对焦范围':'自动对焦'):done?(pen?'再摆一次':'再次发射'):s.p?'继续':pen?'同时释放':'同时发射')
 if(pen)toggle('special',done&&ok()?'Repeat2':'Lightbulb',done&&ok()?'换一组摆长':s.hint?'收起提示':'给我一点提示')
 if(pro)toggle('special','Layers',s.side?'还原完整轨迹':'只看竖直运动')
 if(lens)toggle('special','Eye',s.u<s.f?'切回实像':'切换到放大镜')
 $('special').hidden=false
 $('play').innerHTML=icon(lens?'ScanEye':s.run?'Pause':done?'RotateCcw':'Play',17)
 $('play').title=lens?'自动对焦':s.run?'暂停':'播放';$('play').setAttribute('aria-label',$('play').title)
 text('total',lens?'52 cm':duration().toFixed(2)+' s')
 text('slow',lens?(s.zoom?'返回光路':'放大光屏'):slow?'0.25×':pro?'0.5×':'1×')
 $('time').setAttribute('aria-label',lens?'光屏位置':'实验进度')
 let msg,why,win=false
 if(pen){
   let delta=T(s.long)-2*T(s.short)
   if(s.end){
     win=ok();msg=win?'同步成功！两摆刚好归位':(delta<0?'金色摆提前归位 ':'金色摆还差 ')+abs(delta).toFixed(3)+' 秒'
     why=win?'相同摆角下，摆长变为 4 倍，周期才变为 2 倍。看下方曲线，两个波峰在终点重合。':delta<0?'把金色摆绳拉长一些，让它慢下来。青色摆往返两次的时间就是你的目标。':'试着缩短金色摆绳。比较两个周期，金色摆需要用青色摆两倍的时间。'
   }else{msg=s.run?'观察两个摆的节拍':'怎样算一次往返？';why=s.run?'每次回到出发点，圆环就会亮起。注意哪一只摆先完成一个周期。':'从右侧松手，经过最低点摆到左侧，再回到右侧起点，才算往返一次。'}
   if(s.hint&&!win){msg='周期和摆长的平方根成正比';why='同一地点、相同初始摆角下，周期要变为 2 倍，摆长就要变为 2² 倍。'}
 }else if(pro){
    win=done&&s.guess===1
    msg=s.end?(win?'猜对了！':s.guess<0?'同时落地':'结果和预测不同')+' · '+duration().toFixed(3)+' 秒':s.side?'沿水平方向观察':'只改变水平速度'
    why=s.end?(s.side?'每一对同一时刻的光点都重合了。两球竖直初速都为零，向下的加速度也相同。':'试试「只看竖直运动」。金球飞得更远，两球的下落高度却始终相同。'):s.side?'沿水平方向把金球投影到青球轨迹上。观察每一对光点。':'拖动金色箭头改变速度。两球同时从 3 米处出发，运动过程会慢放。'
 }else{
    win=sharp()
    msg=win?'合焦成功 · 倒立实像':V()<0?'光屏接不到虚像':!isFinite(V())?'物体正好在焦点上':!reachable()?'像在导轨之外':s.d<V()?'光屏离透镜太近':'光屏离透镜太远'
    why=win?'光线在光屏上相交。把蜡烛向透镜移近一点，试试要往哪边移动光屏。':V()<0?'折射光线向外发散。沿虚线反向看，正立放大的像就在蜡烛这一侧。':!isFinite(V())?'来自同一点的光线经透镜后平行射出，无法在有限距离的光屏上会聚。':!reachable()?'把蜡烛往左移远一些，让会聚点回到导轨范围内。':'看右上角的取景框。把光屏往'+(s.d<V()?'右':'左')+'移，直到光线刚好在屏上会聚。'
 }
 if(pro&&!guided){
   const delta=s.v*duration()-6.26
   win=s.end&&abs(delta)<.2
   msg=s.end?(win?'投送成功':(delta<0?'还差 ':'超过目标 ')+abs(delta).toFixed(2)+' 米'):'落点由什么决定？'
   why=s.end?(win?'高度不变，飞行时间不变。用目标距离除以飞行时间，就能算出所需的水平速度。':delta<0?'增大水平初速度。下落时间固定，速度越大就飞得越远。':'把水平初速度调小一些，再试一次。'):'从 3 m 高处下落约需 0.78 s。试着用「水平速度 × 时间」估算落点。'
   toggle('special','Layers',s.side?'回到投送':'核对竖直运动')
   $('special').hidden=!done&&!s.side
 }else if(lens&&!guided){
   const ratio=abs(V()/s.u)
   win=sharp()&&abs(ratio-2)<.001
   if(win){msg='成功！倒立、放大两倍';why='物距 18 cm，像距 36 cm。像的高度是物体的 36 ÷ 18 = 2 倍。'}
   else if(sharp()){msg='清晰了，但还没有放大两倍';why='放大率为像距除以物距。试着把物距调回 18 cm，再移动光屏。'}
   toggle('go','ScanEye',win?'再试一次':s.zoom?'返回光路':'放大光屏，手动调焦')
   toggle('special','Eye',s.u<s.f?'回到投影任务':'试试放大镜')
 }else if(!pro)$('special').hidden=false
 if(win&&!guided&&level===2)complete(2)
 $('finishLesson').hidden=!win||guided||level!==2
 if(!$('finishLesson').hidden){
   text('finishLesson','下一站 · '+({pend:'探测未知星球',project:'无人机救援',lens:'天文观测'})[id]+'  →')
 }
 text('msg',msg);text('why',why);$('insight').classList.toggle('win',win)
 $('sign').innerHTML=icon(win?'CircleCheck':'Lightbulb',20)
 values()
}
function values(){
 let a,b,t=s.p*duration()
 if(id==='pend'){a=T(s.short);b=T(s.long)}
 else if(id==='project'){a=modelP().at(t);b=s.v*t}
 else{a=s.f;b=V()}
 text('read0',a.toFixed(id==='pend'?3:id==='project'?2:1));text('read1',isFinite(b)?b.toFixed(id==='pend'?3:id==='project'?2:1):'∞')
 text('elapsed',id==='lens'?s.d.toFixed(1)+' cm':t.toFixed(2)+' s')
 range($('time'),1000*(id==='lens'?(s.d-12)/40:s.p))
}
function openLab(key){
 if(guided)leaveGuide()
 id=ids.includes(key)?key:'pend';s=preset();slow=false;aux=true;drag='';cache=null
 if(!embedded)try{history.replaceState(null,'','#'+id)}catch{}
 window.scrollTo(0,0);build();initLevel(0)
}
function set(k,v,auto=false){
 if(k==='v'){s.side=false;s.collapse=0}
 const el=$('k'+k),prev=sharp()
 if(!auto)s.auto=0
 s[k]=+clip(round(v/el.step)*el.step,+el.min,+el.max).toFixed(3)
 s.end=false;s.run=false;s.p=0;s.hit=-10
 if(id==='lens'&&!prev&&sharp()){chime();s.hit=now}
 sync()
}
$('knobs').oninput=e=>set(e.target.dataset.key,+e.target.value)
$('knobs').onclick=e=>{let o=e.target.closest('[data-guess]');if(o){if(s.end||s.run||s.p){s.end=false;s.run=false;s.p=0;s.hit=-10}s.guess=+o.dataset.guess;sync()}}
all('nav button').forEach(b=>b.onclick=()=>openLab(b.dataset.page))
$('reset').onclick=()=>initLevel(level)
$('next').onclick=()=>{const key=ids[(ids.indexOf(id)+1)%3];if(embedded)parent.postMessage({lesson:'choose',id:key},'*');else openLab(key)}
$('aux').onclick=()=>{aux=!aux;$('aux').classList.toggle('on',aux);$('aux').setAttribute('aria-pressed',aux)}
$('slow').onclick=()=>{if(id==='lens'){s.zoom=!s.zoom;sync()}else{slow=!slow;sync()}}
function go(){
 if(!level)return
 if(level<2){if(learn.phase<2)playLearning();return}
 if(guided)return chapter(current)
 if(id==='lens'){
  if(s.auto)s.auto=0
  else if(sharp()||!reachable()){s.round++;set('u',[36,24,18,30][s.round%4]);if(sharp())set('d',40)}
  else{s.auto=now||.01;s.from=s.d}
 }else{
  if(s.end){s.p=0;s.end=false;s.hit=-10}
  s.run=!s.run;if(s.run){beep(350,.09);s.hint=false}
 }
 sync()
}
$('play').onclick=go
$('go').onclick=()=>{if(id!=='lens')return go();if(sharp()&&s.u===18)return initLevel(2);s.zoom=!s.zoom;sync()}
$('special').onclick=()=>{
 if(id==='pend'){
  if(s.end&&ok()){let n=(s.round+1)%3;s=preset();s.round=n;s.short=[.45,.35,.5][n];build()}
  else s.hint=!s.hint
 }else if(id==='project'){s.side=!s.side;if(!s.p&&!s.run&&s.side){s.p=1;s.end=true}}
 else{s.zoom=false;set('u',s.u<s.f?18:9);aux=true;$('aux').classList.add('on')}
 sync()
}
function seek(x){
 if(id==='lens')return set('d',12+40*x)
 s.p=clip(x);s.run=false;s.end=s.p===1;s.hit=-10;sync()
}
$('time').oninput=e=>seek(+e.target.value/1000)
const stage=$('stage'),plot=$('plot')
function pointer(e){
 let r=stage.getBoundingClientRect();return [(e.clientX-r.left)*1200/r.width,(e.clientY-r.top)*700/r.height]
}
stage.onpointerdown=e=>{
 if(e.button!==0)return
 if(guided||level<2)return
 const [x,y]=pointer(e);stage.setPointerCapture(e.pointerId)
 if(id==='pend'){if(x<570)return;drag='long';lastY=y;dragL=s.long}
 if(id==='project'){drag='v';s.side=false;s.collapse=0}
 if(id==='lens'){
  if(s.zoom){drag='zoom';zoomStart=x;zoomValue=s.d;moved=false;return}
  if(x>808&&y>78&&y<230){s.zoom=true;sync();return}
  drag=x<600?'u':'d'
 }
 if(id!=='pend')stage.onpointermove(e)
}
stage.onpointermove=e=>{
 if(!drag)return
 const [x,y]=pointer(e)
 if(drag==='zoom'&&abs(x-zoomStart)>4){moved=true;set('d',zoomValue+(x-zoomStart)/24)}
 if(drag==='long')set(drag,dragL+(y-lastY)/172)
 if(drag==='v')set(drag,(x-210)/73)
 if(drag==='u'||drag==='d')set(drag,abs(x-600)/10)
}
stage.onlostpointercapture=stage.onpointercancel=()=>drag=''
stage.onpointerup=()=>{if(drag==='zoom'&&!moved){s.zoom=false;sync()}drag=''}
plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);plot.onpointermove(e)}
plot.onpointermove=e=>{if(guided||!plot.hasPointerCapture(e.pointerId))return;let r=plot.getBoundingClientRect(),q=clip(((e.clientX-r.left)/r.width*900-58)/792);if(id==='lens')set('u',8+40*q);else seek(q)}
document.onkeydown=e=>{
 if(!dialog.open&&e.key==='Escape'){if(guided)leaveGuide();else if(s.zoom){s.zoom=false;sync()}}
 if(!level||dialog.open||e.target.closest('input,button,a,summary,#practice'))return
 if(e.code==='Space'){e.preventDefault();go()}
 if(e.key==='r'||e.key==='R')initLevel(level)
}
window.onhashchange=()=>openLab(location.hash.slice(1))
// Optical bench. All moving objects are drawn at the current model time.
let c=stage.getContext('2d')
function layer(op,fn){c.save();c.globalAlpha*=clip(op);fn();c.restore()}
function transform(x,y,rot,fn){c.save();c.translate(x,y);c.rotate(rot);fn();c.restore()}
function stops(g,v){v.forEach((x,i)=>g.addColorStop(i/(v.length-1),x));return g}
function grad(x,y,X,Y,...v){return stops(c.createLinearGradient(x,y,X,Y),v)}
function radg(x,y,r,...v){return stops(c.createRadialGradient(x,y,0,x,y,r),v)}
function path(f,s,w=1){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function box(x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);path(f,s,l)}
function dot(x,y,r,f,ry=r,s,l){c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);path(f,s,l)}
function haze(x,y,w,h,col){transform(x,y,0,()=>{c.scale(1,h/w);dot(0,0,w,radg(0,0,w,col,col.slice(0,7)+'00'))})}
function line(x,y,X,Y,col,w=2,dash=[]){c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(X,Y);path(null,col,w);c.setLineDash([])}
function arc(x,y,r,a,b,col,w=2){c.beginPath();c.arc(x,y,r,a,b);path(null,col,w)}
function arrow(x,y,X,Y,col,w=4){
 let n=hypot(x-X,y-Y);if(n<2)return
 transform(x,y,atan2(Y-y,X-x),()=>{let h=min(19,.45*n);line(0,0,n-h*.7,0,col,w);c.beginPath();c.moveTo(n,0);c.lineTo(n-h,-h*.5);c.lineTo(n-h,h*.5);path(col)})
}
function label(t,x,y,col=F,size=24,weight=550,align='center'){
 c.save();c.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';c.textAlign=align;c.textBaseline='middle';c.shadowColor='#020911';c.shadowBlur=6;c.fillStyle=col;c.fillText(t,x,y);c.restore()
}
function pulse(x,y,r,col,phase=part(now*.67)){
 arc(x,y,r+phase*26,0,tau,col+hex(.6*(1-phase)),2)
}
const hex=n=>round(clip(n)*255).toString(16).padStart(2,'0')
const steel=['#293847','#8296ab','#f6feff','#9db3c7','#52637a','#253347','#0c1421','#24354b','#889eb4']
const copper=['#653111','#bc7329','#ffebc5','#ffcb7a','#bb6926','#6d3619','#3c1e11','#824114','#ffba5d']
function bar(x,y,w,h,r=4,g=steel){
 const fill=w>h?grad(x,y,x,y+h,...g):grad(x,y,x+w,y,...g)
 box(x,y,w,h,r,fill,'#000910aa',1.5)
}
function screw(x,y,r=10){
 dot(x,y,r+3,'#06121f');dot(x,y,r,grad(x-r,y-r,x+r,y+r,...steel));line(x-r*.54,y+r*.31,x+r*.54,y-r*.31,'#0c1520',r*.27)
}
function mount(x,y,w,col){
 haze(x,y+19,w*.98,31,'#00040be0')
 box(x-w/2,y-3,w,26,7,grad(x,y-4,x,y+23,'#8196a9','#142539','#020915','#293b4c'),'#52677d')
 bar(x-w/2+6,y-12,w-12,15,4)
 line(x-w*.36,y+11,x+w*.36,y+11,col,2)
 haze(x,y+15,w*.51,16,col+'44')
}
function orb(x,y,r,col){
 const amber=col===B
 haze(x,y,r*1.95,r*1.95,col+'42')
 c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip()
 dot(x,y,r,radg(x-.32*r,y-.49*r,1.55*r,'#ffffed',amber?'#ffda8e':'#91fff9',amber?'#dc7313':'#12acae',amber?'#63300c':'#024761','#020816',col))
 transform(x,y,0,()=>{
  c.scale(r/50,r/50)
  c.beginPath();c.moveTo(-51,-9);c.bezierCurveTo(-19,20,11,28,51,-18);c.lineTo(51,56);c.lineTo(-51,56);path(grad(0,-10,0,52,'#05091433','#050913df','#071020',col))
  arc(0,0,46.5,.04,2.8,col+'b0',2)
  arc(0,0,48,3.4,4.61,'#ffffffa0',2)
  for(let i=0;i<3;i++)transform(-23+i*10,-28-i*2,-.4,()=>box(-4,-6,8,11,2,'#fffdf7e8'))
  transform(34,-13,.26,()=>{dot(0,0,3,'#fffdfabd',14);dot(6,1,1,'#fffafa88',11)})
  haze(-20,-28,30,18,'#fffffe99');haze(-8,37,32,8,col+'a3')
 })
 c.restore();arc(x,y,r,0,tau,'#ffffffa8',1.4)
}
function sparkle(x,y,color){
 haze(x,y,84,6,color+'9c');haze(x,y,6,51,color+'80');haze(x,y,19,19,color);dot(x,y,3,F)
}
function backdrop(){
 if(!cache){
  const old=c;cache=document.createElement('canvas');cache.width=stage.width;cache.height=stage.height;c=cache.getContext('2d');c.scale(1.5,1.5)
  box(0,0,1200,700,0,'#031324')
  if(lab.naturalWidth)c.drawImage(lab,0,0,1200,700)
  box(0,0,1200,700,0,grad(0,0,0,700,'#0108179e','#03122492','#03152844','#040b15bc'))
  haze(350,260,510,485,'#075c6b54');haze(896,340,390,435,'#94532331')
  for(let i=0;i<27;i++)line(i*48,0,i*48,532,'#91d3f30a',1)
  for(let i=1;i<=11;i++)line(0,i*48,1200,i*48,'#91d3f30a',1)
  for(let j=0;j<26;j++)line(600+(j-12)*62,535,600+(j-12)*135,700,'#cee8ff12',1)
  for(let j=0;j<9;j++)line(0,535+j*j*3,1200,535+j*j*3,'#cee8ff10',1)
  box(0,0,1200,700,0,grad(0,0,1200,0,'#01061166','#00000000','#00000000','#00000000','#01061166'))
  if(id==='pend'){
   for(let x of [98,1102]){
    mount(x,584,170,'#6e94bc');bar(x-29,520,58,51);bar(x-15,87,30,474);bar(x-22,89,44,17);bar(x-21,503,42,13)
   }
   bar(65,108,1070,31,7)
   for(let i=0;i<100;i++){let x=105+i*10;line(x,110,x,i%5?114:120,'#151d2a99',1.4)}
   for(let x of (level<2?[98,1102,600]:[98,1102,346,816])){
    bar(x-36,92,72,63,9);bar(x-37,96,74,8,3,copper);bar(x-36,142,72,7,3,copper)
    screw(x,122,17)
   }
  }
  c=old
 }
 c.drawImage(cache,0,0,1200,700)
 for(let j=1;j<50;j++){
  let x=part(j*.6189)*1200+6*sin(now*.51+j),y=part(j*.3387-now*.009)*480+55
  dot(x,y,1+part(j*.11)*1.45,'#e7faff'+hex(.18+.13*sin(now+j)))
 }
}
lab.onload=()=>cache=null
function pendulum(){
 const Y=158,scale=203,angle=s.angle*rad,t=s.p*duration()
 for(let [x,L,col,k] of [[346,s.short,A,0],[816,s.long,B,1]]){
  const l=L*scale,theta=pendAt(L,9.8,s.angle,t),bx=x+sin(theta)*l,by=Y+l*cos(theta),r=k?44:36
  const start=x+sin(angle)*l,sy=Y+cos(angle)*l,f=t/T(L),cycles=floor(f+1e-8)
  if(aux){
   line(x,Y,x,Y+l+53,'#e2faff65',1.6,[6,7])
   for(let i=-s.angle;i<=s.angle;i+=2){
    const a=i*rad,h=l+9+(i%10===0?15:5)
    line(x+sin(a)*(l+8),Y+cos(a)*(l+8),x+sin(a)*h,Y+cos(a)*h,col+'91',1.7)
   }
   arc(x,Y,l,PI/2-angle,PI/2+angle,col+'a8',2.7)
   for(let j of [-1,1]){
    line(x,Y,x+j*sin(angle)*l,sy,col+'63',1.8,[6,7])
    dot(x+j*sin(angle)*l,sy,r,'#d5fdff0a',r,col+'48',2)
   }
   const xx=x-(k?238:163)
   line(xx,Y,xx,Y+l,col+'80',1.5)
   for(let y of [Y,Y+l]){line(xx-10,y,xx+10,y,col,2);line(xx+13,y,x-4,y,col+'46',1,[5,6])}
   label(L.toFixed(2)+' m',xx,Y+l+30,col,24)
  }
  if(s.p>0){
   for(let j=32;j>0;j--){
    let tt=t-j*.005*T(L);if(tt<=0)continue
    let q=pendAt(L,9.8,s.angle,tt)
    dot(x+l*sin(q),Y+l*cos(q),r*(1-j/45),col+hex(.11*(1-j/34)))
   }
  }
  haze(bx,562,150,22,col+'4c')
  transform(x,Y,-theta,()=>{
   bar(-2.4,-4,4.8,l-r+4,1,['#708899','#ffffff','#b4d7ed'])
   bar(-8,l-r-12,16,17,3,copper);bar(-13,l-r-3,26,11,2)
  })
  screw(x,Y,13);dot(x,Y,6,col)
  orb(bx,by,r,col)
  if(guided&&!k&&current===0&&!s.run){
   arrow(bx,by,bx-145,by,A,6)
   label('速度最大',bx-82,by+65,A,24)
  }
  if(!s.p&&!s.run&&k&&!guided){
   pulse(bx,by,r+6,col)
   const xx=min(1072,bx+57)
   for(let sign of [-1,1])arrow(xx,by+sign*4,xx,by+sign*34,col,3)
   label('拖动调长短',min(941,bx),by+r+53,B,24)
  }
  if(cycles&&f-cycles<.24)pulse(start,sy,r+2,col,(f-cycles)/.24)
  if(ok()&&s.end)sparkle(bx-r*.36,by-r*.63,col)
  const z=x-135
  box(z,598,270,66,15,'#071525db',col+'54',1.5)
  arc(z+36,631,17,0,tau,col+'33',5)
  arc(z+36,631,17,-PI/2,-PI/2+tau*(s.end&&ok()?1:part(f)),col,5)
  label((k?'金色摆':'青色摆')+'   '+cycles+' / '+(k?1:2)+' 次',z+157,632,col,24,600)
 }
}
function rail(y){
 mount(136,y+51,148,A);mount(1064,y+51,148,B)
 bar(37,y,1126,43,7)
 box(46,y+13,1108,19,2,'#0d1c2b')
 for(let i=0;i<=108;i++)line(60+i*10,y+14,60+i*10,y+(i%5?20:28),'#c6dfebca',1.5)
}
function projectile(){
 const t=s.p*duration(),scale=102,x=210,y=207,ground=y+s.h*scale,R=34
 const span=s.v*duration()*scale,offset=span*(1-s.collapse),xx=x+s.p*offset,yy=y+scale*modelP().at(t)
 rail(ground+R)
 bar(102,130,27,410);bar(78,y+R,s.p?76:174,17);bar(86,117,58,39);screw(116,134,12)
 if(aux){
  for(let i=0;i<=30;i++){let h=y+i*scale/10;line(128,h,i%10?140:153,h,'#bde4fa',2);if(i%10===0)label(i/10+' m',58,h,F,21)}
  for(let i=0;i<4;i++)line(x,y+i*scale,1110,y+i*scale,'#cee9ff27',1.6,[6,10])
 }
 label('落差  3.0 m',206,633,F,24)
 label('水平位移  '+(s.v*t).toFixed(2)+' m',591,633,B,24)
 label('下落  '+modelP().at(t).toFixed(2)+' m',972,633,A,24)
 if(level===2&&!guided&&s.collapse<.2){
   const tx=x+6.26*scale
   haze(tx,ground+R,98,31,A+'99')
   for(let j of [-1,1])line(tx+j*26,ground+R-23,tx+j*26,ground+R+9,A,4)
   label('目标 6.26 m',tx,ground-88,A,26)
 }
 if(s.collapse>.05&&s.p>0){
  layer(.48*s.collapse,()=>{
   for(let i=0;i<=s.p*10+.00001;i++){
    let q=i/10,X=x+span*q,Y=y+q*q*306
    line(x,Y,X,Y,'#ffca738f',1.8,[5,8]);dot(X,Y,7,B)
   }
   dot(x+span*s.p,yy,R-4,'#ffb55825',R-4,B,2)
  })
 }
 if(!s.p&&!s.run){
  const to=x+s.v*73
  arrow(x,y,to,y,B,7);haze(to,y,50,50,B+'70');pulse(to,y,17,B)
  label(s.v.toFixed(1)+' m/s',to+23,y-49,B,29,650)
  if(level===2&&!s.side)label('左右拖动箭头',max(to,426),y+57,B,24)
  label('两球从这里出发',318,128,F,26)
  if(aux){arrow(x,y+55,x,y+155,A,4);label('自由下落',x+93,y+133,A,23)}
  orb(x,y,R,A);layer(1,()=>{c.beginPath();c.rect(x,y-R-1,R+1,R*2+2);c.clip();orb(x,y,R,B)})
  return
 }
 for(let i=0;i<=s.p*10+.00001;i++){
  const q=i/10,X=x+offset*q,Y=y+q*q*306
  if(aux||s.side)line(x,Y,X,Y,'#afedff36',1.7,[7,6])
  dot(x,Y,8,A);dot(X,Y,5+6*s.collapse,B,5+6*s.collapse,s.collapse>.8?A:B+'66',2)
 }
 if(aux||s.side){
  line(x,yy,xx,yy,A+'ad',2,[8,7])
  layer(.64,()=>{for(let i=1;i<=75;i++){
    let q=s.p*i/75,r=s.p*(i-1)/75
    line(x+offset*r,y+306*r*r,x+offset*q,y+306*q*q,B,2.4)
  }})
 }
 haze(x,ground+R,93,12,A+'8a');haze(xx,ground+R,95,12,B+'99')
 orb(x,yy,R,A);orb(xx,yy,R,B)
 if(s.collapse>.8)arc(x,yy,R+3,0,tau,A,6)
 if(s.end&&now-s.hit<1){
   for(let [X,Q] of [[x,A],[xx,B]])layer(1-(now-s.hit),()=>{sparkle(X,ground+R,Q);dot(X,ground+R,35+120*(now-s.hit),null,8+15*(now-s.hit),Q,2)})
 }
 if(aux&&s.collapse<.1&&s.p>0){
  const k=13
  arrow(xx,yy,xx+s.v*k,yy,B,4);arrow(xx,yy,xx,yy+9.8*t*k,A,4)
  label('vₓ = '+s.v.toFixed(1)+' m/s',868,119,B,24)
  label('vᵧ ↓ '+(9.8*t).toFixed(2)+' m/s',868,161,A,24)
 }
 if(s.side)label('同一时刻，竖直位置重合',634,119,A,30,650)
 else if(s.end)label('同时落地  ·  '+t.toFixed(3)+' s',552,116,F,30,650)
}
function flame(x,y,scale,blur=0){
 transform(x,y,0,()=>{
  c.scale(scale,scale)
  if(blur)c.filter='blur('+blur+'px)'
  box(-13,-56,26,56,3,grad(-13,0,13,0,'#8f220f','#e25027','#ffad74','#ce3822','#7b210f'))
  dot(0,-56,13,'#ffbb93',3);line(0,-56,0,-69,'#37221e',3)
  haze(0,-76,49,58,'#ff8127c0');haze(0,-76,27,35,'#ffda5ac9')
  c.beginPath();c.moveTo(2*sin(now*5),-100);c.bezierCurveTo(-3,-90,-23,-62,0,-62);c.bezierCurveTo(15,-64,7,-85,2*sin(now*5),-100);path(grad(0,-100,0,-62,'#ff7c22','#ffda44','#ffffef','#ffb143'))
  dot(0,-72,4.5,'#ffffef',10)
 })
}
function beam(x,y,X,Y,col,phase){
 const p=part(now*.4+phase)
 line(x,y,X,Y,col+'23',12);line(x,y,X,Y,col+'b8',4);line(x,y,X,Y,F,1.25)
 let a=mix(x,X,p),b=mix(y,Y,p)
 haze(a,b,16,16,col);dot(a,b,3,F)
 arrow(mix(x,X,.45),mix(y,Y,.45),mix(x,X,.6),mix(y,Y,.6),col,3)
}
function optics(){
 const x=600,y=350,a=x-10*s.u,b=x+10*s.d,v=V(),ix=x+10*v,mag=-v/s.u,H=60
 rail(564)
 line(41,y,1158,y,'#cee4fa88',2,[11,10])
 for(let j of [-2,-1,1,2]){
  let X=x+j*s.f*10;dot(X,y,5,F)
  label((abs(j)===2?'2':'')+'F',X,y+35,F,23)
 }
 bar(x-10,510,20,47);mount(x,548,84,A)
 bar(a-8,y,16,205);mount(a,548,72,B);bar(a-35,y,70,13,3,copper)
 haze(a,y-H,115,145,'#ff872356')
 flame(a,y,H/100)
 label('物距 '+s.u+' cm',min(a,486),191,B,25)
 bar(b-8,243,16,310);mount(b,548,90,A)
 box(b-12,226,24,287,5,grad(b-12,0,b+12,0,'#8d9daf','#f9ffff','#8594a7','#35435a'),F)
 if(aux){
  layer(1,()=>{
   c.beginPath();c.rect(35,79,1130,459);c.clip()
   for(let [k,col] of [[-H,B],[0,A],[H*.62,'#99abff']]){
    let slope=(k+H)/(10*s.u)-k/(10*s.f)
    let end=min(b-x,750)
    beam(a,y-H,x,y+k,col,k*.003)
    beam(x,y+k,x+end,y+k+end*slope,col,.5+k*.003)
    if(v<0)line(x,y+k,ix,y-H*mag,col+'bf',2.6,[10,8])
    else if(ix>b&&isFinite(ix))line(b,y+k+end*slope,ix,y-H*mag,col+'7c',2,[7,8])
   }
   if(v<0&&ix>35&&-H*mag>-290){layer(.6,()=>flame(ix,y,H/100*mag));label('正立虚像',ix,y+114,B,23)}else if(v<0)label('← 虚像在画面外',195,439,B,24)
  })
 }
 c.beginPath();c.moveTo(x,139);c.bezierCurveTo(x+58,199,x+58,470,x,531);c.bezierCurveTo(x-58,470,x-58,199,x,139);path(grad(x-43,0,x+43,0,'#caffffdb','#54ddd862','#81edff26','#2381a558','#8beffeaa'),'#c7ffff',3)
 c.beginPath();c.moveTo(x-5,161);c.bezierCurveTo(x-49,233,x-41,412,x-26,462);path(null,'#afffffbd',4)
 haze(x-23,209,21,78,'#ffffff8e')
 label('f = 12 cm',x,106,A,25)
 const focus=sharp(),blur=clip(38*abs(1-s.d/v),0,19),real=v>0&&isFinite(v)
 if(real&&H*s.d/s.u<185)haze(b,y+H*s.d/s.u,43,33+blur,B+'ad')
 if(focus&&H*abs(mag)<185)sparkle(b,y-H*mag,A)
 if(!focus&&!guided)pulse(b,463,20,A)
 label('蜡烛',a,644,B,25);label('凸透镜',x,644,F,24);label('光屏',b,644,A,25)
 // Front view of the movable screen, with a defocus blur on an offscreen buffer.
 box(824,90,338,126,15,'#081623f5',focus?A:'#425a74',2)
 box(837,101,117,104,9,radg(895,152,79,'#637387','#19293b'))
 if(real){
  layer(1,()=>{
   c.beginPath();c.rect(837,101,117,104);c.clip()
   const h=min(96,95*s.d/s.u)
   flame(895,153-h/2,-h/100,focus?0:blur)
  })
 }
 label(guided?'光屏正面':'光屏正面 ↗',1057,131,M,21);label(!real?'无法成像':focus?'已合焦':'未合焦',1057,173,focus?A:B,26)
}
// The same image plane can be examined at a larger scale while the rail moves.
function screenView(){
 const real=V()>0&&isFinite(V()),focused=sharp(),blur=clip(112*abs(1-s.d/V()),0,52)
 box(0,0,1200,700,0,'#020b17d9')
 box(176,92,848,540,23,radg(600,352,466,'#515e71','#253143','#101c2b'),focused?A:'#8293a7',2.5)
 layer(1,()=>{
  c.beginPath();c.rect(179,97,842,529);c.clip()
  for(let j=0;j<=20;j++){let x=190+j*41;line(x,98,x,630,'#ffffff0a',1.5)}
  for(let j=0;j<=12;j++){let y=116+j*41;line(177,y,1021,y,'#ffffff0a',1.5)}
  if(real){
   const h=min(475,157*s.d/s.u)
   flame(600,356-h/2,-h/100,focused?0:blur)
  }else label('没有清晰的实像',600,350,M,32)
 })
 for(let j of [-1,1])for(let k of [-1,1]){
  let x=600+j*188,y=356+k*185,C=focused?A:'#ffffff80'
  line(x,y,x-44*j,y,C,4);line(x,y,x,y-44*k,C,4)
 }
 label('光屏正面',284,142,F,29)
 label(s.d.toFixed(1)+' cm',914,142,A,28)
 label(!real?'光线未会聚':focused?'合焦 · 倒立实像':'左右拖动调焦',600,583,focused?A:B,29)
 if(focused)label('放大率  '+abs(V()/s.u).toFixed(2)+'×',881,583,M,24)
 label('点击返回光路',600,665,M,23)
}

function graph(){
 c=plot.getContext('2d');c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,900,160)
 const X=q=>58+q*792,lens=id==='lens',pen=id==='pend',end=lens?(s.u-8)/40:s.p,limit=lens?'48 cm':duration().toFixed(2)+' s'
 for(let i=0;i<11;i++)line(X(i/10),25,X(i/10),121,'#cee9ff1b',1.5)
 for(let y of [25,73,121])line(58,y,850,y,'#cee9ff31',1.5)
 label(lens?'像距':pen?'摆角':'落差',25,24,M,20);label(lens?'物距':pen?'时间':'时间',450,144,M,19)
 label(lens?'8 cm':'0',58,143,M,19);label(limit,836,143,M,19)
 if(!pen&&!lens)label('3 m',25,119,M,18)
 layer(1,()=>{
  c.beginPath();c.rect(55,8,802,121);c.clip()
  for(let j=0;j<(lens?1:2);j++){
   const col=j?B:A
   const y=q=>pen?73-47*pendAt(j?s.long:s.short,9.8,s.angle,duration()*q)/(s.angle*rad):lens?83-imageAt(8+q*40,s.f)*1.24:25+96*q*q
   function trace(n,op){
    c.beginPath()
    for(let i=0;i<=400;i++){
     let q=n*i/400
     if(!i||lens&&q>=.1&&(i-1)*n/400<=.1)c.moveTo(X(q),clip(y(q),-20,180))
     else c.lineTo(X(q),clip(y(q),-20,180))
    }
    path(null,col+hex(op),!pen&&!lens&&!j?8:3)
   }
   trace(1,lens?.95:.28);if(!lens)trace(end,1)
   dot(X(end),y(end),6,col)
  }
  if(lens)line(58,83-s.d*1.24,850,83-s.d*1.24,B,2,[6,5])
  line(X(end),10,X(end),128,'#e5f7ffad',2)
 })
 c=stage.getContext('2d')
}
function frame(t){
 const dt=stamp?min(.065,(t-stamp)/1000):0
 if(t-stamp<(learn.busy||s.run||s.auto||abs(+s.side-s.collapse)>.002?14:40)){requestAnimationFrame(frame);return}
 stamp=t;now+=dt
 if(!dialog.open&&!document.hidden){
  showApplication(dt)
  if(!level){requestAnimationFrame(frame);return}
  if(level<2){
   c.setTransform(1.5,0,0,1.5,0,0);c.lineJoin=c.lineCap='round';backdrop();teachTick(dt)
   requestAnimationFrame(frame);return
  }
  if(s.run){
   let before=s.p
   s.p=min(1,s.p+dt*(slow?.25:id==='project'?.5:1)/duration())
   if(guided&&s.p>=target){s.p=target;s.run=false;sync()}
   if(id==='pend')for(let [l,hz] of [[s.short,880],[s.long,523]]){let a=duration()/T(l);if(floor(before*a+1e-8)!==floor(s.p*a+1e-8))beep(hz,.28)}
   if(s.p===1){s.end=true;s.run=false;s.hit=now;if(id==='project')beep(126,.2,.1);else if(ok())chime();sync()}
   else values()
  }
  if(s.auto){
   let q=clip((now-s.auto)/1.25)
   if(q===1)s.auto=0
   set('d',mix(s.from,V(),smooth(q)),true)
  }
  s.collapse=mix(s.collapse,+s.side,1-exp(-dt*7))
  if(abs(s.collapse-Number(s.side))<.001)s.collapse=+s.side
  c.setTransform(1.5,0,0,1.5,0,0);c.lineJoin=c.lineCap='round'
  backdrop()
  if(id==='pend')pendulum();else if(id==='project')projectile();else{optics();if(s.zoom)screenView()}
  graph()
 }
 requestAnimationFrame(frame)
}
$('more').onclick=()=>{
 const data={
  pend:['为什么摆长要变成四倍？','T ≈ 2π √(L / g)','摆越长，走过相同角度所需的时间越久。小摆角时可用上式。这里两球同从 32° 释放，模型对周期作了大摆角修正。修正倍数相同，周期之比依然等于摆长之比的平方根。','青色摆往返两次需要 '+duration().toFixed(3)+' 秒，金色摆一次需要 '+T(s.long).toFixed(3)+' 秒。下方两条线是摆角，最高点代表回到出发处。','老摆钟走快了，稍微调长摆杆，钟就会走慢些。','摆长增到原来的 9 倍，周期变成几倍？',['3 倍','4.5 倍','9 倍'],0,'相同重力和初始摆角下，√9 = 3。'],
  project:['为什么两球同时落地？','x = v₀t　　y = ½gt²','把运动拆成两个方向。水平方向上，金球匀速前进。竖直方向上，两球起始速度都为零，每秒都向下增加 9.8 m/s 的速度。','落差 3 m，落地时间为 √(2 × 3 / 9.8) ≈ '+duration().toFixed(3)+' 秒。金球飞出 '+(s.v*duration()).toFixed(2)+' m。下方两条落差曲线完全重合。','从同高水平管口喷出的两股水，流速越大的一股落得越远。忽略空气阻力，它们在空中停留的时间相同。','保持初速，把发射高度变成 4 倍，飞行时间呢？',['保持不变','变成 2 倍','变成 4 倍'],1,'时间随高度的平方根变化，√4 = 2。'],
  lens:['为什么越靠近，像反而越远？','1/f = 1/u + 1/v','薄透镜近轴模型中，f 是焦距，u 是物距，v 是像距。物体从远处向焦点靠近，折射光线会聚得越来越远。物距小于焦距时，只有反向延长线相交，形成虚像。','当前物距 '+s.u+' cm，'+(isFinite(V())?'像距 '+V().toFixed(2)+' cm。':'折射光平行。')+'下方青线代表像距，金色虚线是光屏距离。相交处合焦。亮点示意光线方向，虚化程度仅作定性示意。','相机拍近物时，需要改变镜组位置，让像重新落在感光面上。放大镜则让物体处于一倍焦距以内。','焦距 12 cm，蜡烛距镜 24 cm，光屏放在哪里？',['12 cm','18 cm','24 cm'],2,'物体在两倍焦距处，像在另一侧的两倍焦距处，倒立、等大。']
 }[id]
 $('notes').innerHTML='<h2>'+data[0]+'</h2><div id="formula">'+data[1]+'</div><p>'+data[2]+'</p><h3>回到刚才的实验</h3><p>'+data[3]+'</p><h3>生活里也能看到</h3><p>'+data[4]+'</p><h3>'+data[5]+'</h3>'+data[6].map((x,i)=>'<button data-ans="'+i+'">'+x+'</button>').join('')+'<p id="answer" role="status"></p>'
 all('[data-ans]').forEach(b=>b.onclick=()=>{const win=+b.dataset.ans===data[7];all('[data-ans]').forEach(x=>x.classList.toggle('on',x===b));text('answer',(win?'答对了！':'再想一想。')+data[8]);if(win)chime()})
 dialog.showModal()
}
$('close').onclick=()=>dialog.close()
const lessons={
 pend:[
  ['经过最低点','势能变成动能','两摆同时从右端静止释放。青色摆先到最低点，这时它的重力势能最小，速度最大。'],
  ['第一次归位','一个完整周期','青色摆回到右端，完成一次往返。观察金色摆的位置。若它的周期恰好是两倍，此刻它应该刚到左端。'],
  ['四倍摆长','同一时刻，两种节拍','现在把金色摆长设为青色的四倍，再从头看。相同初始摆角下，长摆一次往返的时间正好等于短摆两次。']
 ],
 project:[
  ['半程时间','一半时间，落下多远？','计时过半，金球水平走了一半路程。竖直距离和时间的平方成正比，两球都只下落了 0.75 米，也就是全高的四分之一。'],
  ['同时落地','只看相同的时刻','每对光点取自同一个时刻。金色光点的水平间距相同，竖直间距却越来越大。两球在同一时刻到达地面。'],
  ['竖直投影','把水平位移折叠起来','每一对等时刻的光点都重合了。水平速度决定飞多远，竖直运动决定飞多久。返回挑战，换个速度再试。']
 ],
 lens:[
  ['缩小实像','蜡烛在两倍焦距之外','物距 36 cm，焦距 12 cm。看光屏正面，像倒立，大小为蜡烛的一半。经过光心的青色光线传播方向保持不变。'],
  ['等大实像','移到两倍焦距处','物距缩到 24 cm，像距增大到 24 cm。光屏向右移，才能接到倒立、等大的实像。'],
  ['放大虚像','移到焦点以内','物距仅 9 cm，折射光发散。沿虚线反向延长，交点就在蜡烛这一侧。透过镜片会看到正立、放大四倍的虚像，光屏接不到它。']
 ]
}
function guideView(on){
 guided=on
 $('frames').hidden=!on;$('controls').hidden=on;$('timeline').hidden=on
 $('explain').classList.toggle('on',on)
 $('steps').style.visibility=on?'hidden':'visible'
 $('aux').hidden=on;stage.style.cursor=on?'default':'grab'
}
function chapter(n){
 current=n
 let row=lessons[id][n]
 all('[data-chapter]').forEach((b,i)=>b.classList.toggle('on',i===n))
 $('narration').innerHTML='<h3>'+row[1]+'</h3><p>'+row[2]+'</p>'
 $('continue').innerHTML=(n===2?'返回挑战':'下一帧')+icon('ArrowRight')
 s={...saved.state,zoom:false,run:false,auto:0,p:0,end:false,side:false,collapse:0,hint:false,hit:-10}
 if(id==='lens'){
  s.u=[36,24,9][n];s.d=[18,24,24][n]
 }else if(id==='pend'){
  if(n===2)s.long=+(4*s.short).toFixed(2)
  s.p=n===1?.125:0;target=[.125,.5,1][n];s.run=true;slow=n===0
 }else{
  s.side=n===2;s.p=[0,.5,1][n];s.end=n===2;target=n===0?.5:1;s.run=n!==2;slow=true
 }
 sync()
}
function leaveGuide(){
 guideView(false);s=saved.state;aux=saved.aux;slow=saved.slow
 $('aux').classList.toggle('on',aux);sync()
}
$('explain').onclick=()=>{
 if(guided)return leaveGuide()
 saved={state:{...s,auto:0,run:false},aux,slow};aux=true;guideView(true)
 $('chapters').innerHTML=lessons[id].map((v,i)=>'<button data-chapter="'+i+'"><i>0'+(i+1)+'</i>'+v[0]+'</button>').join('')
 all('[data-chapter]').forEach(b=>b.onclick=()=>chapter(+b.dataset.chapter))
 chapter(0)
}
$('continue').onclick=()=>current===2?leaveGuide():chapter(current+1)
$('back').onclick=leaveGuide

// Level 1 identifies one concept, level 2 changes one variable, level 3 uses it.
const embedded=window!==window.parent
document.body.classList.toggle('embedded',embedded)
const lessonsByTopic={
 pend:[
  ['认识周期','摆球摆到另一边，算一次吗？','认清一次完整的往返','把小球看成一个点，用轻绳悬在固定点下，就得到了<b>单摆</b>。从悬点到球心的距离叫<b>摆长</b>。完整往返一次所用的时间叫<b>周期 T</b>。','从右端松手，留意小球第一次停在哪里。','松手，看它摆到左端','只走了半个周期','小球在左端短暂停下，还没有回到出发点。再看它往回摆。','继续，回到右端','回到右端，完成一次往返','如果摆球从右端出发，只摆到了左端，经过了多久？',['半个周期','一个周期'],0,'从右端到左端只走了一半。','从右端出发，再回到右端，才是一个周期。'],
  ['比较摆长','摆长加倍，周期也加倍吗？','测两次，找出摆长的影响','保持起始摆角为 10°，地点不变。每次从右端松手，记录<b>完整往返一次</b>所用的时间，只改变摆长。','先测 0.50 米的摆，计时器会自动停表。','测量 0.50 m 的摆','短摆测量完成','换成 1.00 米长的摆，比较两次计时。','换成长摆再测一次','比较两次计时','摆长变成 2 倍，周期约变成几倍？',['2 倍','1.41 倍'],1,'用第二次的时间除以第一次的时间。','小角度下 T ≈ 2π√(L/g)。同一地点，摆长加倍，周期约变成 √2 倍。想让周期翻倍，摆长就要变成 4 倍。'],
  ['双摆同步']
 ],
 project:[
  ['认识平抛','水平飞出去的小球，为什么往下弯？','分清两个方向的运动','小球带着<b>水平方向的初速度</b>飞出，此后只受重力作用，这叫<b>平抛运动</b>。它一边向前，一边从零开始向下加速。','观察小球每隔相同时间留下的光点。','水平抛出小球','飞行时间过了一半','看金色的水平距离和青色的下落距离。猜猜后半程哪个方向走得更多。','继续看到落地','对比前后两段','两个半程时间相同，小球在哪个方向越走越快？',['水平方向','竖直方向'],1,'观察相邻光点的水平间隔和竖直间隔。','忽略空气阻力，水平方向匀速，竖直方向做自由落体运动。后半段下落的距离是前半段的 3 倍。'],
  ['比较落地时间','水平抛得更快，会更晚落地吗？','检验初速度是否影响下落时间','两球从 3 米高处同时出发，青球自由下落，金球水平抛出。<b>只改变金球初速度</b>，比较两次落地时间和射程。','沿水平虚线观察，两球在同一时刻是否等高。','用 4 m/s 发射','第一次，两球同时落地','把金球初速度加倍。青球和出发高度保持不变。','用 8 m/s 再发射','比较两次落点','如果再把水平速度加倍，飞行时间怎么变？',['保持不变','也加倍'],0,'两次下落高度相同，竖直初速度也相同。','竖直方向决定时间 t = √(2h/g)，水平方向决定射程 x = v₀t。忽略空气阻力时，同高平抛，速度加倍，射程加倍。'],
  ['定点投送']
 ],
 lens:[
  ['认识焦点','平行的光穿过凸透镜，会去哪里？','找到焦点和焦距','中间厚、边缘薄的透镜叫<b>凸透镜</b>。镜片中央的点是<b>光心 O</b>，通过光心的对称轴叫<b>主光轴</b>。先看三束沿主光轴方向射来的光。','观察光线穿过镜片后，在哪里相交。','打开平行光源','相交的这一点叫焦点 F','沿主光轴方向入射的平行光，经凸透镜折射后会聚。接下来量一量光心 O 到焦点 F 的距离。','测量焦距','从光心到焦点是 12 cm','焦距指的是哪一段距离？',['光源到透镜','光心到焦点'],1,'找到图中的 O 和 F。','光心 O 到焦点 F 的距离叫焦距 f。把光源放远或移近，都不会改变这块透镜本身的焦距。'],
  ['寻找清晰像','蜡烛靠近透镜，光屏要往哪边移？','比较物距和像距','蜡烛到透镜的距离叫<b>物距 u</b>。清晰实像到透镜的距离叫<b>像距 v</b>。固定焦距 12 cm，移动光屏找到清晰的倒立实像。','从物距 36 cm 开始，跟随光屏找到光线会聚的位置。','移动光屏，找到清晰像','第一次，像距 18 cm','把蜡烛移到距镜 24 cm 处，先看像变模糊，再看光屏向哪边移动。','移近蜡烛，重新对焦','比较两次对焦','蜡烛从 36 cm 移到 24 cm，光屏怎样移动才清晰？',['远离透镜','靠近透镜'],0,'第二次的像距比第一次更大。','物距大于焦距时，物体越靠近焦点，实像就越远、越大。成像关系为 1/f = 1/u + 1/v。移到一倍焦距以内，光屏上就接不到清晰的像了。'],
  ['投影放大']
 ]
}
let level=0,learn={},useAlt=false,useTime=0,expanded=false,projection=0
const states={}
const showPractice=createPractice($('practice'))
function complete(n){parent.postMessage({lesson:'completed',n},'*')}
function switchLevel(n){
 if(n===level)return
 if(guided)leaveGuide()
 states[level]={s:{...s,run:false,auto:0},learn:{...learn,busy:false},slow,aux}
 initLevel(n)
 if(states[n]&&n>0){
  ;({s,learn,slow,aux}=states[n])
  if(n===1)updateLearning();else build()
 }
}
function initLevel(n){
 if(guided)leaveGuide()
 useTime=0;projection=0;useAlt=false;$('examples').open=false
 document.body.classList.toggle('onlyUse',n===0)
 level=n;learn={phase:0,p:0,busy:false,wrong:false};cache=null;drag='';slow=false;aux=true;s=preset()
 expanded=false;document.body.classList.remove('advancedTools')
 document.body.classList.toggle('teaching',n<2)
 $('controls').hidden=n!==2;$('study').hidden=n===2
 $('stage').style.cursor=n===2?'grab':'default'
 if(embedded){$('sound').hidden=n<2;document.querySelector('.hud>div').prepend($('sound'))}
 $('timeline').hidden=false
 text('expand',id==='lens'?'光路拆解、曲线与原理':'慢放、曲线与原理')
 showPractice(id,level)
 $('scenePhoto').src=sceneSource(id,level)
 $('scenePhoto').alt=sceneCaptions[id][level]+'（AI 生成示意）'
 useCopy();setScene(true)
 if(n===0)return
 if(n===1){
  const row=lessonsByTopic[id][n]
  text('headline',row[1]);text('kicker',course[id][0])
  $('stage').setAttribute('aria-label',row[2]);document.title=row[1]+' · 物理实验室'
  updateLearning()
 }else{
  if(id==='lens'){s.u=18;s.d=23}
  if(id==='project')s.v=5
  build()
 }
 window.scrollTo(0,0)
 if(embedded)parent.postMessage({lesson:'top'},'*')
}
function button(action,title,cls='primary'){return '<button class="'+cls+'" data-do="'+action+'">'+title+'</button>'}
function updateLearning(){
 const row=lessonsByTopic[id][level],j=learn.phase
 let table=''
 if(j){
  const data=id==='pend'?[['摆长','周期'],...([.5,1].map(l=>[l.toFixed(2)+' m',bobT(l,9.8,10).toFixed(3)+' s']))]:id==='project'?[['初速度','落地时间','射程'],...[4,8].map(v=>[v+' m/s',duration().toFixed(3)+' s',(duration()*v).toFixed(2)+' m'])]:[['物距','像距','像的大小'],['36 cm','18 cm','缩小一半'],['24 cm','24 cm','等大']]
  table='<table>'+data.slice(0,j>1?3:2).map((cells,i)=>'<tr>'+cells.map(v=>i?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table>'
 }
 const title=j===0?row[2]:j===1?row[6]:row[9]
 $('studyCopy').innerHTML='<div class="kicker">'+(j===0?(level?'实验目的':'基础概念'):j===1?'观察结果':'实验小结')+'</div><h2>'+title+'</h2><p>'+(j===0?row[3]:j===1?row[7]:j===3?row[14]:row[10])+'</p>'+table
 let a=''
 if(learn.busy)a='<strong>正在演示</strong><p>'+row[j?7:4]+'</p>'+button('pause','暂停')
 else if(j<2)a=(j===0?'<p><b>怎么做</b>　'+row[4]+'</p>':'')+button('run',icon('Play')+(learn.p?'继续演示':row[j?8:5]))
 else if(j===2)a='<div class="answers">'+row[11].map((v,i)=>button('answer'+i,v,learn.wrong&&i!==row[12]?'wrong':'')).join('')+'</div>'+(learn.wrong?'<p>再看一眼。'+row[13]+'</p>':'')
 else a='<strong>'+icon('CircleCheck',16)+' 回答正确</strong>'+button('advance','进入 03 挑战 · '+lessonsByTopic[id][2][0]+icon('ArrowRight'))
 if(!learn.busy&&(j>0||learn.p))a+=button('again','从头再看','quiet')
 if(id==='pend'&&j===3)a=button('waves','看看多只摆如何重聚','quiet')+a
 $('studyActions').innerHTML=a
 text('state',learn.busy?'慢放观察':learn.p?'已暂停':j===0?'准备开始':j===1?'第一步完成':'观察完成')
 $('state').classList.toggle('on',learn.busy||j>0)
}
$('finishLesson').onclick=()=>parent.postMessage({lesson:'observe',kind:({pend:'probe',project:'rescue',lens:'stars'})[id]},'*')
function playLearning(){
 learn.busy=!learn.busy;beep(470,.06);updateLearning()
}
$('studyActions').onclick=e=>{
 const a=e.target.closest('[data-do]')?.dataset.do
 if(!a)return
 if(a==='waves')return parent.postMessage({lesson:'observe',kind:'wave'},'*')
 if(a==='again')return initLevel(level)
 if(a==='advance')return parent.postMessage({lesson:'advance'},'*')
 if(a.startsWith('answer')){
   if(+a.slice(-1)===lessonsByTopic[id][level][12]){learn.phase=3;complete(1);chime()}else learn.wrong=true
   updateLearning()
 }else playLearning()
}
$('expand').onclick=()=>{if(guided)leaveGuide();expanded=!expanded;document.body.classList.toggle('advancedTools',expanded);text('expand',expanded?'收起辅助工具':id==='lens'?'光路拆解、曲线与原理':'慢放、曲线与原理')}
function useCopy(){
 dirtyUse=true
 const a=caseBook[id][level]
 text('useTitle',a[0]);text('useIntro',a[1]);text('tryUse',a[useAlt?3:2]);text('useResult',a[useAlt?5:4])
 $('exampleText').innerHTML=a[6].map(([k,v])=>'<p><b>'+k+'</b>　'+v+'</p>').join('')
 $('useView').setAttribute('aria-label',a[0]+a[useAlt?5:4])
}
function setScene(showPhoto){
 $('scenePhoto').hidden=$('aiCredit').hidden=!showPhoto
 $('useView').hidden=showPhoto
 text('switchView',showPhoto?'看原理动画':'返回场景图')
 const a=caseBook[id][level]
 text('useIntro',showPhoto?sceneCaptions[id][level]:a[1])
 text('useResult',showPhoto?sceneNotes[id][level]:a[useAlt?5:4])
 dirtyUse=true
}
$('switchView').onclick=()=>setScene($('scenePhoto').hidden)
$('tryUse').onclick=()=>{useAlt=!useAlt;useTime=0;useCopy();setScene(false)}
function teachTick(dt){
 if(learn.busy){
  const seconds=id==='pend'?bobT(learn.phase?1:.5,9.8,10):id==='project'?duration():1.15
  const time=id==='pend'?seconds*1.35:id==='project'?seconds*3:2.4
  learn.p=min(1,learn.p+dt/time)
  if(learn.p===1){learn.p=0;learn.phase++;learn.busy=false;beep(learn.phase===1?523:659,.21);updateLearning()}
 }
 const q=learn.p,j=learn.phase,finished=j>=2,second=j===1&&q>0||finished
 const p=finished?1:j===1&&!q?1:q
 if(id==='pend')teachPend(p,second)
 else if(id==='project'){
  s.v=second?8:4;s.p=p;s.run=learn.busy;s.end=p===1;projectile()
 }else{
  if(!second){s.u=36;s.d=mix(34,18,smooth(p))}
  else{s.u=36-12*smooth(p*2.5);s.d=18+6*smooth((p-.5)*2)}
  optics()
 }
}
function teachPend(p,second){
 const L=second?1:.5,angle=10,T0=bobT(L,9.8,angle),length=370*L,x=600,y=158,q=pendAt(L,9.8,angle,T0*p),bx=x+length*sin(q),by=y+length*cos(q)
 const R=43
 for(const side of [-1,1]){
  const X=x+side*length*sin(angle*rad),Y=y+length*cos(angle*rad)
  line(x,y,X,Y,'#ffffff65',2,[8,7]);dot(X,Y,R,'#8ae9ff0e',R,'#e7f3ff5e',2)
  
 }
 line(x,y,x,y+length+30,A+'83',2,[7,6])
 arc(x,y,length,PI/2-angle*rad,PI/2+angle*rad,A+'ad',3)
 for(let i=0;i<=40*p;i++){let a=pendAt(L,9.8,angle,T0*i/40);dot(x+length*sin(a),y+length*cos(a),4,B)}
 line(264,y,264,y+length*.48-33,A,2);line(264,y+length*.48+14,264,y+length,A,2)
 for(let Y of [y,y+length])line(249,Y,279,Y,A,3)
 label('摆长 '+L.toFixed(2)+' m',264,y+length*.48-10,A,30)

 transform(x,y,-q,()=>{bar(-2.5,0,5,length-R+3);bar(-9,length-R-8,18,13,3,copper)})
 screw(x,y,14);dot(x,y,6,A);orb(bx,by,R,B)
 line(622,y,715,y+46,'#bdcde2aa',2);label('悬点',756,y+48,F,29)
 label('起始摆角 10°',906,305,M,29)
 label(p===0?'静止释放':p===1?'一个周期':p===.5?'半个周期':'计时中',340,652,M,30)
 label((p*T0).toFixed(3)+' s',861,652,B,37,600)
}
function extraUse(dt){
 const rising=useAlt?1:0
 const starfield=()=>{for(let n=1;n<80;n++)dot((n*37)%793,(n*n*17)%327,1+n%3*.4,'#d5efff88')}
 if(id==='pend'){
  const moon=level===2,alt=moon&&useAlt,T0=moon?tau*sqrt(1/(alt?1.62:9.8)):1+rising
  const L=moon?195:useAlt?208:52,x=267,y=68,q=.24*cos(tau*useTime/T0)
  if(moon){
   if(alt){box(0,0,800,344,0,'#081326');starfield();dot(704,59,36,'#378ad5');arc(704,59,33,1.3,3.3,'#e6f6ff',5)}
   dot(409,372,598,alt?'#838e9e':'#166757',86)
   for(let i=0;i<12;i++)dot(37+i*69,318+11*sin(i*23),13+i%4*4,alt?'#465161':'#165348',5)
  }else{
   box(88,20,358,302,24,'#0a1e37','#986f37',5)
   for(let i=-6;i<=6;i++){let a=i*.07
    line(x+sin(a)*218,y+cos(a)*218,x+sin(a)*229,y+cos(a)*229,B,2)}
  }
  bar(136,40,261,24);line(x,y,x,y+L,A+'66',2,[6,8])
  line(x,y,x+sin(q)*L,y+cos(q)*L,F,4);screw(x,y,12)
  orb(x+sin(q)*L,y+cos(q)*L,23,B)
  label(moon?(alt?'月球 · 模拟':'地球 · 对照'):'摆钟计时',608,106,F,28)
  label('周期 '+T0.toFixed(2)+' s',608,171,A,33)
  label(moon?'摆长 1.00 m':'已走 '+floor(useTime*2/T0)+' 拍',608,235,B,25)
 }else if(id==='project'){
  const sort=level===1,x=175,y=103,range=(sort?204:225)*(1+rising)
  if(sort){
   box(-14,114,206,34,12,'#7089a0')
   for(let i=0;i<5;i++){dot(i*40+10,131,11,'#07172a');screw(i*40+10,131,9)}
   box(x+range-59,254,118,64,7,'#188d91','#53e1cf',2);box(x+range-64,249,128,11,4,A)
   label((useAlt?'4':'2')+' m/s',99,64,B,26)
   label('落点 '+(useAlt?'2.02':'1.01')+' m',x+range,299,F,24)
  }else{
   bar(65,86,111,34);bar(68,119,32,166)
   box(0,266,800,78,0,'#107a98')
   for(let i=0;i<18;i++)line(i*45,278+4*sin(i+now*4),i*45+28,278+5*sin(i+1+now*4),A,2)
   label(useAlt?'出水速度加倍':'低速出水',444,56,F,26)
  }
  const path=q=>[x+range*q,y+(sort?130:164)*q*q]
  for(let i=0;i<=10;i++){const [X,Y]=path(i/10);dot(X,Y,5,B)}
  if(sort){
   const q=part(useTime/2)
   const [X,Y]=path(q)
   box(X-20,Y-20,40,36,4,'#db8e41','#ffdc8d',2);line(X,Y-19,X,Y-6,F,6)
  }else for(let i=0;i<38;i++){const [X,Y]=path(part(i/38+useTime*.69));dot(X,Y,5,'#95f6ff',4)}
 }else{
  projection=clip(projection+(useAlt?1:-1)*dt/1.25)
  const q=smooth(projection),star=level===0,x=star?340:407,y=164,u=3-q,v=u/(u-1),screen=star?515+125*q:x+110*v,src=x-110*u
  if(star){starfield();sparkle(58,70,B)}
  bar(48,266,700,21)
  const macroSubject=(X,Y,k)=>transform(X,Y,0,()=>{
   c.scale(k,k);line(0,0,0,-53,'#7cd588',6)
   for(let i=-2;i<=2;i++)dot(i*5,-50+Math.abs(i)*2,8,'#ff9eb8')
   line(-25,-72,12,-60,A,5)
   for(let side of [-1,1]){
    line(6,-63,6+side*8,-55,'#a4bcc8',1.6)
    transform(1,-64,side*.65,()=>dot(0,-11,5,'#d5fcffbe',14,'#76cabc',1))
   }
   dot(13,-60,5,B);dot(15,-62,2,'#152340')
  })
  line(45,y,766,y,'#ceebff6b',2,[7,7])
  if(!star)macroSubject(src,y,1)
  for(let i of [-1,0,1]){
   const h=i*64,endY=star?y+h*(1-(screen-x)/300):y+54*v/u
   beam(star?45:src,star?y+h:y-54,x,y+h,B,.1*i)
   beam(x,y+h,screen,endY,A,.1*i+.5)
  }
  dot(x,y,24,'#8dd9fb7a',96,'#91f4ea',3)
  bar(screen-5,77,10,181)
  label('感光面',screen,45,F,24)
  if(star){
   dot(640,y,6,B);label('F',650,y+40,B,26)
   haze(screen,y,21,9+52*(1-q),'#fcda78')
   label('平行星光',175,48,F,26);label('物镜',x,312,A,24)
  }else{
   macroSubject(screen,y,-v/u)
   label('物距 '+fmt(u,1)+' f',189,312,F,24)
   label('像距 '+fmt(v,1)+' f',590,312,A,24)
  }
 }
}

const useCanvas=$('useView')
let visibleUse=true,dirtyUse=true
new IntersectionObserver(entries=>visibleUse=entries[0].isIntersecting).observe(useCanvas)
function showApplication(dt){
 if(!visibleUse&&!dirtyUse)return
 dirtyUse=false;useTime+=dt
 const prev=c;c=useCanvas.getContext('2d');c.setTransform(1.35,0,0,1.35,0,0)
 c.lineJoin=c.lineCap='round'
 box(0,0,800,344,0,grad(0,0,0,344,'#071327','#133353','#197079'))
 haze(614,108,180,180,'#ffb25e5a')
 if((id==='pend'&&level!==1)||(id!=='pend'&&level!==2)){
   extraUse(dt)
 }else if(id==='pend'){
   const length=useAlt?212:53,T0=tau*sqrt((useAlt?16:4)/9.8),q=.21*cos(tau*useTime/T0),X=455+length*sin(q),Y=69+length*cos(q)
   for(let k=0;k<19;k++){let y=197+sin(k*242)*46;box(k*45,y,48,303-y,1,'#0b2435');for(let i=0;i<4;i++)box(k*45+i*11,y+9,5,7,1,'#ffdf975e')}
   box(0,305,800,39,0,'#021326')
   for(let x of [60,118])bar(x,17,15,299,2,copper)
   for(let i=0;i<7;i++)line(66,22+40*i,126,62+40*i,B,5)
   for(let y of [19,56])line(29,y,727,y,B,8)
   for(let i=0;i<15;i++)line(35+45*i,i%2?19:56,80+45*i,i%2?56:19,B,4)
   box(410,38,90,31,4,'#ffc05c');line(455,69,455,312,A+'88',2,[7,7])
   for(let i of [-1,1])line(455+i*14,69,X+i*31,Y-10,F,2)
   box(X-64,Y-19,128,43,4,'#dd6a35','#ffc78f',2)
   for(let i=-5;i<=5;i++)line(X+i*11,Y-14,X+i*11,Y+17,'#803917',3)
   label('钢缆 '+(useAlt?'16':'4')+' m',245,125,F,26)
   label('周期 '+T0.toFixed(1)+' s',643,125,A,26)
 }else if(id==='project'){
   const p=part(useTime/4.3),q=clip((p-.24)/.52),X=useAlt?264:450,Y=65,d=4*sqrt(10/9.8)*46
   const flown=(p-.24)/.52*d
   for(let i=0;i<6;i++)line(0,286+i*11,800,286+i*11,'#9fe6e761',2)
   line(450,41,450,285,A,2,[6,7]);label('目标',450,313,A,25)
   dot(450,289,53,'#0f3e55',10,A,2);dot(450,289,28,null,6,A,2)
   transform(X+flown,Y,0,()=>{
    for(let x of [-49,49]){line(0,0,x,-8,F,7);bar(x-5,-21,10,17);dot(x,-19,23+5*sin(now*52),'#e2faffca',3)}
    box(-28,-12,56,29,8,'#d5eeff');dot(0,1,9,'#0f2037');dot(0,0,4,A)
   })
   for(let i=0;i<=q*10;i++){let a=i/10;dot(X+d*a,86+200*a*a,4,B)}
   const cx=X+(p<.24?flown:d*q),cy=86+200*q*q
   dot(cx,cy,26,null,10,'#ff7539',10);line(cx-7,cy+10,cx+7,cy+10,F,7)
   label(useAlt?'提前约 4 m':'到正上方才松手',184,190,F,26)
   if(q===1)label(useAlt?'命中':'飞过目标',cx,243,useAlt?A:B,25)
 }else{
   box(0,0,800,344,0,'#061121')
   projection=clip(projection+(useAlt?1:-1)*dt/1.4)
   const q=smooth(projection),u=2-.5*q,v=u/(u-1),x=371,y=161,light=x-110*u,screen=x+110*v
   bar(40,272,720,19);box(light-60,y-79,90,155,12,'#25334c','#8199af',2)
   function slide(x,y,z){
    transform(x,y,0,()=>{c.scale(z,z);box(-39,-40,78,80,4,'#0c4e87',F,1.4);dot(16,-17,11,'#ffce76')
     c.beginPath();c.moveTo(-37,31);c.lineTo(-9,-19);c.lineTo(15,8);c.lineTo(37,-2);c.lineTo(37,37);c.lineTo(-37,37);path('#67ddc9')})
   }
   for(let sign of [-1,1]){
    c.beginPath();c.moveTo(light,y+sign*40);c.lineTo(x,y-61);c.lineTo(screen,y-sign*40*v/u);c.lineTo(x,y+61);c.closePath();path(sign>0?'#ffc46618':'#87fcff18',sign>0?B:A,1.8)
   }
   dot(x,y,17,'#81f6ff66',92,'#a3f6ff',2)
   slide(light,y,-1);slide(screen,y,v/u)
   label('输入画面',light,44,F,26);label('镜头',x,44,F,26);label('银幕',screen,44,F,26)
   label('物距 '+fmt(u,1)+' f',201,311,B,25);label('像距 '+fmt(v,1)+' f',572,311,A,25)
 }
 c=prev
}

if(!embedded){location.replace('index.html'+location.hash);return}
openLab(window.name.startsWith('physics:')?window.name.slice(8):location.hash.slice(1));requestAnimationFrame(frame)
if(embedded){
 const size=()=>parent.postMessage({lesson:'height',h:Math.ceil(document.querySelector('main').getBoundingClientRect().bottom+20)},'*')
 window.addEventListener('message',e=>{
  if(e.source!==parent||e.data?.lesson!=='section'||!['practice','use'].includes(e.data.section))return
  const target=$(e.data.section)
  parent.postMessage({lesson:'jump',offset:target.getBoundingClientRect().top},'*')
 })
 new ResizeObserver(size).observe(document.querySelector('main'));size();parent.postMessage({lesson:'ready'},'*')
 window.addEventListener('message',e=>{if(e.source===parent&&e.data?.lesson==='level'&&[0,1,2].includes(e.data.n)){switchLevel(e.data.n);size()}if(e.source===parent&&e.data?.lesson==='resize')size();if(e.source===parent&&e.data?.lesson==='pause'){learn.busy=false;s.run=false;if(level===2)sync();else if(level===1)updateLearning()}})
}

})()
