'use strict'
// The chart and both canvases share one timeline, even for two different echo delays.
function echoSpan(a,b){
 if(!b)return a.duration
 return max(typeof a.ex==='number'?a.duration:0,typeof b.ex==='number'?b.duration:0)||1
}
function echoModel(v,peer){
 const a=byId.sound.calc(...v),b=peer?byId.sound.calc(...peer):null
 return {...a,duration:echoSpan(a,b),at:t=>a.at(min(t,a.duration))}
}
// Complex amplitude at a probe in the ripple tank, in the same units as the field rendering.
function rippleProbe([lambda,width,slit],pos){
 let x=(pos.x-(slit?356:443))/9,y=(pos.y-330)/9
 let re=0,im=0,n=slit?9:2
 if(slit&&x<0)return 1
 for(let i=0;i<n;i++){
   const phase=tau*hypot(x,y+width*(i/(n-1)-.5))/lambda
   re+=cos(phase);im+=sin(phase)
 }
 return hypot(re,im)/n
}
const labAudio=(()=>{
 const ids=new Set(['sound','tone','noise','standing','doppler','res','wave','waterwave'])
 const mapped=new Set(['res','wave','waterwave'])
 const choices={sound:['真实间隔','跟随慢放'],doppler:['听接收点','听声源'],standing:['听波腹','听波节']}
 let ctx,bus,node,pulse,noise,mode=0,ref=false,enabled=false,volume=35,beforeMute=35
 let prior=-1,pulseKey='',hold=0,pending=0,current='',sceneId='',mappingOn=false
 const probe={x:729,y:330}
 const heard=()=>enabled&&(!mapped.has(active.id)||mappingOn)
 const inputs=()=>ref&&compare?compare:params
 const playing=()=>running&&!view&&!document.hidden&&!$('modal').open&&heard()&&volume>0
 const menu=()=>choices[active.id]||[]
 const setText=(id,s)=>{let el=$(id);if(el.textContent!==s)el.textContent=s}
 function rampParam(p,v,time=.014){
   if(p===undefined)return
   const t=ctx.currentTime
   p.cancelScheduledValues(t);p.setTargetAtTime(v,t,time)
 }
 function gain(){if(bus)rampParam(bus.gain,volume*.003*(voice ? .18 : 1),.018)}
 function kill(){
   if(!node)return
   const old=node;node=null
   rampParam(old.amp.gain,0,.006)
   for(let s of old.sources){try{s.stop(ctx.currentTime+.04)}catch{}}
 }
 function resetPing(){prior=-1;pulseKey='';hold=0;kill()}
 function stop(){resetPing()}
 function displayVolume(){
   setRange($('volume'),volume);setText('volumeText',volume+'%')
   $('mute').innerHTML=ic(volume?'Volume2':'VolumeX',17)
   $('mute').title=volume?'静音':'恢复音量';$('mute').setAttribute('aria-label',$('mute').title);gain()
 }
 function makeBuffer(seconds,make){
   const n=round(ctx.sampleRate*seconds),buffer=ctx.createBuffer(1,n,ctx.sampleRate),out=buffer.getChannelData(0)
   for(let i=0;i<n;i++)out[i]=make(i/ctx.sampleRate,i/n)
   return buffer
 }
 // Short broadband tap with a decaying, pitched body. Reuse exactly the same sample for its echo.
 function tap(){
   if(!pulse)pulse=makeBuffer(.105,(t,p)=>{
     let body=.76*cycle(855*t+1.8*(1-exp(-t*48)))+.21*cycle(t*1320)+.11*cycle(t*2290)
     return (1-exp(-t*1900))*exp(-t*36)*body*(1-smooth((p-.8)*5))
   })
   return pulse
 }
 function noiseBuffer(){
   if(noise)return noise
   let seed=2987,lo=0,hi=0
   noise=makeBuffer(3,(t,p)=>{
     seed=(Math.imul(1664525,seed)+1013904223)>>>0
     const r=seed/2147483648-1
     hi+=.34*(r-hi);lo+=.024*(r-lo)
     return (hi-lo+.11*cycle(140*t)+.055*cycle(280*t))*min(1,p*240,(1-p)*240)
   })
   return noise
 }
 function fresh(key){
   kill()
   const amp=ctx.createGain();amp.gain.value=0;amp.connect(bus)
   node={key,amp,sources:[]}
   return node
 }
 function connect(n,s){
    s.connect(n.amp);n.sources.push(s)
    s.onended=()=>{s.disconnect();n.sources=n.sources.filter(k=>k!==s);if(!n.sources.length)n.amp.disconnect()}
 }
 function ping(delay,level){
   const n=fresh('ping'),at=ctx.currentTime+.055
   n.amp.gain.value=level
   const play=(when,strength)=>{
     let src=ctx.createBufferSource(),g=ctx.createGain()
     src.buffer=tap();g.gain.value=strength;g.connect(n.amp)
     src.connect(g);n.sources.push(src)
     src.onended=()=>{src.disconnect();g.disconnect();n.sources=n.sources.filter(s=>s!==src);if(!n.sources.length)n.amp.disconnect()}
     src.start(when)
   }
   play(at,1)
   if(delay>0)play(at+delay,.55)
 }
 function continuous(wave,f,level){
   if(!level||f<20&&wave!=='noise'){kill();return}
   if(node?.key!==wave){
     const n=fresh(wave)
     if(wave==='noise'){
       let src=ctx.createBufferSource();src.buffer=noiseBuffer();src.loop=true;connect(n,src);src.start()
     }else{
       const src=ctx.createOscillator()
       if(wave==='string'||wave==='pipe'){
         const h=wave==='string'?[0,1,.48,.25,0,0]:[0,1,0,.28,0,.18]
         src.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(6),Float32Array.from(h,x=>x/(wave==='string'?1.6:1.32)),{disableNormalization:true}))
       }
       src.frequency.value=f;n.freq=src.frequency;connect(n,src);src.start()
     }
   }
   if(node.hz!==f){rampParam(node.freq,f);node.hz=f}
   if(node.level!==level){rampParam(node.amp.gain,level,.015);node.level=level}
 }
 function controls(){
   const id=active.id
   $('ear').hidden=!ids.has(id)
   if(!compare)ref=false
   const on=heard()
   for(let [key,isRef,caption] of [['first',false,'当前组'],['second',true,'对照组']]){
      const el=$(key),selected=!$('ear').hidden&&compare&&on&&isRef===ref
      el.classList.toggle('hearing',!!selected)
      el.querySelector('.compTag').innerHTML=(selected?ic('Volume2',14):'')+caption
   }
   if($('ear').hidden)return
   $('listen').innerHTML=ic(on?'Volume2':'VolumeX',17)+(on?'关闭音效':mapped.has(id)?'开启映射音':'开启音效')
   $('listen').setAttribute('aria-pressed',on)
   $('audioChoices').innerHTML=menu().map((s,i)=>'<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'">'+s+'</button>').join('')
   $('audioRef').hidden=!compare
   $('audioRef').setAttribute('aria-pressed',ref)
   $('audioRef').innerHTML=ic('ArrowLeftRight',14)+(ref?'听当前组':'听对照组')
   $('audioRef').title=ref?'切换到当前组':'切换到对照组'
   displayVolume()
 }
 function configure(){
   ++pending;stop()
   sceneId=active.id;mode=0;ref=false;current=''
   probe.x=729;probe.y=330;mappingOn=false
   controls()
 }
 function onPrepare(){
   if(!ids.has(active.id))return
   const key=[active.id,!!compare,ref,inputs().join(','),mode].join('/')
   if(key!==current){
     if(active.id==='sound'){
       resetPing()
       if(heard()&&running)progress=0
     }
     current=key
   }
   if(!compare&&ref||$('audioRef').hidden===!!compare)controls()
 }
 function frame(){
   const id=active.id
   if(!ids.has(id)||sceneId!==id)return
   const v=inputs(),[a,b,d]=v,m=active.calc(...v)
   let f=0,w='sine',level=.51,title='',note=''
   if(id==='sound'){
     const vacuum=b===0
     let span=echoSpan(m,compare?active.calc(...(ref?params:compare)):null),p=clip(progress*span/m.duration)
     title=vacuum?'真空 · 无声波':'往返 '+fmt(m.duration*1000,1)+' ms'
     note=vacuum?'没有传播介质，听不到直达声和回声':mode?'发声和回声跟随动画，倍速改变间隔':'听真实时差，画面慢放'+(m.duration<.07?' · 两声可能重叠':'')
     if(playing()&&!vacuum&&ctx){
       let key=v.join(',')+':'+mode
       if(prior<0||p<prior-.00001||key!==pulseKey){
         if(prior>=0||p<.09||!mode)ping(mode?0:m.duration,.78)
         pulseKey=key
       }
       if(mode&&p>=1&&prior>=0&&prior<1)ping(0,.43)
       prior=p
     }else if(node){stop()}
   }else{
     if(id==='tone'){
       f=a;level=.64*b/100;w=['sine','string','pipe'][d]
       title=['纯音','弦音','管音'][d]+' · '+a+' Hz'
       note='振幅 '+b+'% · 调音色听谐波变化'
     }else if(id==='doppler'){
       f=mode?b:m.ex;title=(mode?'声源':'接收点')+' · '+fmt(f,1)+' Hz'
       note=a>0?'声源靠近，接收音调升高':a<0?'声源远离，接收音调降低':'声源静止，音调相同'
     }else if(id==='standing'){
       f=m.ex;level=mode?0:.54
       title=(mode?'波节':'波腹')+' · '+fmt(f,1)+' Hz'
       note=mode?'波节不振动，此处信号为零':f<20?'低于 20 Hz，调高阶数试听':'听局部振动 · 画面慢放，音高保持'
     }else if(id==='noise'){
       const db=m.at(m.duration*progress)
       level=.88*pow(2,(min(db,80)-80)/10)*(db>80?1+(db-80)*.021:1)
       title='接收点 · '+fmt(db,1)+' dB'
       note='响度差经压缩，设备音量不代表实测分贝';w='noise'
     }else if(id==='res'){
       f=200*a;level=.83*m.ex/(m.ex+2.2)
       title='共振映射 · '+fmt(f)+' Hz';note='频率放大 200 倍，振幅越大听起来越响'
     }else if(id==='wave'){
       f=220*a;level=.62*d/10
       title='振动映射 · '+fmt(f)+' Hz';note='频率放大 220 倍，听亮点的振动'
     }else if(id==='waterwave'){
       const strength=rippleProbe(v,probe)
       f=330;level=.62*strength
       title='探针振幅 · '+fmt(strength*100,1)+'%'
       note='拖动探针听强弱 · 用 330 Hz 映射水波'
     }
     if(ctx&&playing())continuous(w,f,level)
     else if(node)kill()
   }
   setText('audReading',(compare?(ref?'对照组 · ':'当前组 · '):'')+title)
   setText('audNote',heard()&&!running?'已暂停 · 播放后继续听':note)
 }
 function selected(){
   if(!volume){volume=beforeMute||35;displayVolume()}
   if(active.id==='sound'){progress=0;resetPing()}
   if(!running)run(true)
   controls();paint()
 }
 async function enable(){
   let id=++pending
   try{
     if(!ctx){
       ctx=new (window.AudioContext||window.webkitAudioContext)()
       bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
     }
     if(ctx.state!=='running')await ctx.resume()
     if(pending!==id)return
     enabled=true;mappingOn=mapped.has(active.id);selected()
   }catch{
     if(pending===id){enabled=false;stop();controls();toast('无法启用实验音效，请检查浏览器的声音权限')}
   }
 }
 function init(){
   $('listen').onclick=()=>{
     if(!heard())return enable()
     ++pending;enabled=false;stop();controls();frame()
   }
   $('audioChoices').onclick=e=>{
     let el=e.target.closest('button');if(!el)return
     mode=+el.dataset.mode
     if(!heard())enable();else selected()
   }
   $('audioRef').onclick=()=>{ref=!ref;if(!heard())enable();else selected()}
   $('volume').oninput=e=>{
     if(volume)beforeMute=volume
     volume=+e.target.value;displayVolume()
     if(volume&&!heard())enable();else frame()
   }
   $('mute').onclick=()=>{
     if(volume){beforeMute=volume;volume=0}else volume=beforeMute||35
     displayVolume();if(volume&&!heard())enable();else frame()
   }
   document.addEventListener('visibilitychange',()=>{last=0;frame()})
   window.addEventListener('pagehide',stop)
   $('modal').addEventListener('close',()=>{last=0;frame()})
 }
 function advance(dt){
   if(active.id!=='sound'||!heard())return false
   if(progress>=1){
      hold+=dt
      if(hold>=.85){
         hold=0
         if(loop)progress=0;else run(false)
      }
   }else{hold=0;progress=min(1,progress+dt*rate/clocktime)}
   return true
 }
 return {init,configure,onPrepare,frame,stop,gain,advance,probe,
   get atNode(){return mode===1},

   replay(){if(active.id==='sound')resetPing()}
 }
})()
