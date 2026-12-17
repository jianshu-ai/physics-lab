'use strict';
const studio=new Image();studio.src='assets/lab.png';
const W=1200,H=675,cold='#59dbff',gold='#ffbe66',white='#f6faff',mint='#62ebba',red='#ff7360',blue='#538cff';
function rand(i){return part(sin(i*123.485+52.473)*43750.129)}
const metal=['#182436','#768ba2','#ebf8ff','#a8bfd2','#56677e','#26384c','#91a4ba','#36465c']
const brass=['#502109','#b36a28','#ffeab5','#e8ad55','#aa5a19','#57230e','#dc8635','#653214']
function pendSize(a,other){
 // shared camera scale for comparison; reserve room for the clamp and brass weight
 return other?Math.max(66,a*428/Math.max(1.3,a,other[0])):229+100*a
}
function render(canvas,l,v,p,help=true,peer=null){
 const c=canvas.getContext('2d',{alpha:false});c.save();c.scale(canvas.width/W,canvas.height/H);c.lineCap='round';c.lineJoin='round';c.imageSmoothingQuality='high'
 const {m,t,y,z}=makeState(l,v,p),[a,b,d,k]=v,id=l.id,is=(...keys)=>keys.includes(id),val=(x,u='')=>fmt(x)+' '+u
 function photo(i,x,Y,w,h){let img=photos[floor(i/16)],sw=img.width/4,sh=img.height/4;c.drawImage(img,(i%4+.02)*sw,(floor(i%16/4)+.02)*sh,.96*sw,.96*sh,x,Y,w,h)}
 function grad(x,y,X,Y,...s){const f=c.createLinearGradient(x,y,X,Y);s.forEach((q,i)=>f.addColorStop(i/(s.length-1),q));return f}
 function radial(x,y,r,...s){let f=c.createRadialGradient(x,y,0,x,y,r);s.forEach((q,i)=>f.addColorStop(i/(s.length-1),q));return f}
 function place(x,y,rot,fn){c.save();c.translate(x,y);c.rotate(rot);fn();c.restore()}
 function alpha(a,fn){c.save();c.globalAlpha*=clip(a);fn();c.restore()}
 function path(fill,edge,w){if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
 function box(x,y,w,h,r,f,s,bw=1.6){c.beginPath();c.roundRect(x,y,w,h,r);path(f,s,bw)}
 function oval(x,y,r,f,r2=r,s,w=2){c.beginPath();c.ellipse(x,y,abs(r),abs(r2),0,0,tau);path(f,s,w)}
 function glow(x,y,r,col,h=r){place(x,y,0,()=>{c.scale(1,h/r);oval(0,0,r,radial(0,0,r,col,col.slice(0,7)+'00'))})}
 function arc(x,y,r,a,b,col,w=2){c.beginPath();c.arc(x,y,abs(r),a,b);path(null,col,w)}
 function poly(a,s=white,w=2,fill){c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill)c.closePath();path(fill,s,w)}
 function line(x,y,X,Y,s='#bfdef3',w=2,dash=0){if(dash)c.setLineDash([dash,dash]);poly([[x,y],[X,Y]],s,w);if(dash)c.setLineDash([])}
 function arrow(x,y,X,Y,s=cold,w=4){let n=hypot(X-x,Y-y);if(n<2)return;let h=min(17,.4*n);place(x,y,atan2(Y-y,X-x),()=>{line(0,0,n-h*.5,0,s,w);poly([[n,0],[n-h,-h*.44],[n-h,h*.44]],null,0,s)})}
 function txt(str,x,y,s=white,size=26,align='center',weight=550){c.save();c.shadowColor='#001125';c.shadowBlur=6;c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';c.fillStyle=s;c.fillText(str,x,y);c.restore()}
 function tag(str,x,y,col=cold,size=24){if(!help)return;c.font='550 '+size+'px "PingFang SC",sans-serif';let w=c.measureText(str).width+35;if(c.getTransform().e===0&&c.getTransform().f===0){x=clip(x,w/2+12,W-w/2-12);y=clip(y,44,626)}box(x-w/2,y-24,w,48,12,'#061222ce',col+'45');txt(str,x,y+1,col,size)}
 function rod(x,y,w,h,g=metal,r=4){let q=w<h?grad(x,y,x+w,y,...g):grad(x,y,x,y+h,...g);box(x,y,w,h,r,q,'#15283fa8',1.1)}
 function shadow(x,y,w,h=22){glow(x,y,w,'#00050eea',h)}
 function foot(x,y,w){shadow(x,y+13,w*.79,24);box(x-w/2,y-4,w,19,6,grad(x,y,x,y+16,'#526175','#1b2838','#101929','#344459'),'#8292a7',1);box(x-w/2+3,y-11,w-6,10,4,grad(x-w/2,y,x+w/2,y,'#72869e','#293544','#495869'))}
 function stand(x,top=76,end=552){foot(x,end,185);rod(x-33,end-43,66,35);rod(x-10,top,20,end-top-31);rod(x-15,top-8,30,13);rod(x-22,top+23,44,65);rod(x-18,top+17,36,11,brass);rod(x-18,top+76,36,9,brass);bolt(x,top+50,14)}
 function bolt(x,y,r){oval(x,y,r+1,'#07111b');oval(x,y,r,grad(x-r,y-r,x+r,y+r,...metal));line(x-r*.5,y+r*.32,x+r*.5,y-r*.32,'#141f2b',max(1.7,r*.19))}
 function ball(x,y,r,col=gold){
   c.save();c.shadowColor='#0009';c.shadowBlur=12;c.shadowOffsetY=6
   let bg=radial(x-r*.32,y-r*.38,r*1.44,'#ffffef',col,col,'#171c2a','#020c17',col)
   oval(x,y,r,bg,r,'#ffe6bd8c',1.1);c.restore()
   c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip()
   c.globalCompositeOperation='screen'
   oval(x-r*.32,y-r*.52,r*.24,'#fff8dfba',r*.075)
   arc(x,y,r*.91,PI*1.06,PI*1.58,'#e6faff90',r*.05);arc(x,y,r*.91,.1,1.97,col+'94',r*.07)
   oval(x+r*.61,y-r*.21,r*.05,'#f7fcffc6',r*.23)
   glow(x-r*.28,y+r*.74,r*.71,'#90d7ff77',r*.21)
   c.restore()
 }
 function candle(x,y,scale=1,blur=0){
   place(x,y,0,()=>{
     c.scale(scale,scale)
     if(blur>.25)c.filter='blur('+blur*canvas.width/W+'px)'
     glow(0,-56,37,'#ff993fca',42)
     box(-10,-40,20,40,3,grad(-10,0,10,0,'#b83722','#fe7355','#ffb491','#e3402a','#8a2419'))
     oval(0,-40,10,'#fff2cf',3)
     line(0,-40,0,-51,'#5e3418',2.5)
     c.beginPath();c.moveTo(0,-76);c.bezierCurveTo(-2,-65,-19,-50,0,-45);c.bezierCurveTo(11,-47,5,-65,0,-76)
     path(grad(0,-74,0,-45,'#ea6413','#ffbf3a','#ffffba','#ff8e03'))
     oval(-1,-52,3,'#ffffdc',6.5)
   })
 }
 function steel(x,y,w,h,col='#647e9a'){box(x,y,w,h,9,grad(x,y,x,y+h,'#dbe9f3',col,'#203045','#101e2e'),'#90afc9');box(x+7,y+7,w-14,h-16,6,grad(x,y,x+w,y+h,col,'#233f5d',col),'#142135');bolt(x+17,y+17,5);bolt(x+w-17,y+17,5)}
 function track(x=80,Y=506,w=1040){foot(x+80,Y+46,132);foot(x+w-80,Y+46,132);rod(x,Y,w,40);line(x,Y+3,x+w,Y+3,'#ffffffa0',2);for(let i=0;i<=80;i++)line(x+14+(w-28)*i/80,Y+22,x+14+(w-28)*i/80,Y+(i%10?28:34),'#152332',2)}
 function cart(x,Y=506,col='#507bc3',ang=x/22){
    shadow(x,Y+1,116,15);steel(x-74,Y-78,148,52,col);rod(x-80,Y-35,160,12)
    for(let j of [-45,45]){oval(x+j,Y-22,22,'#0e1420',22,'#728198');bolt(x+j,Y-22,15);oval(x+j+10*cos(ang),Y-22+10*sin(ang),3.5,white)}
 }
 function spring(x,y,X,Y,N=14,r=19){place(x,y,atan2(Y-y,X-x),()=>{let len=hypot(X-x,Y-y);for(let i=0;i<N;i++){
   let l=len/N,q=i*l;c.beginPath();c.moveTo(q,0);c.bezierCurveTo(q+17,-r*1.85,q+l-17,r*1.85,q+l,0);path(null,grad(q,-r,q,r,...metal),7)
 }})}
 function grid(){box(0,0,W,H,0,'#010e20a3');for(let i=0;i<25;i++)line(i*50,60,i*50,620,'#90d1ff12',1);for(let i=1;i<13;i++)line(0,i*50,W,i*50,'#90d1ff12',1)}
 function curve(fn,start,end,col=cold,w=4,N=160){poly(Array.from({length:N+1},(_,i)=>fn(mix(start,end,i/N))),col,w)}
 function ray(x,y,X,Y,s,progress=1){let xx=mix(x,X,clip(progress)),yy=mix(y,Y,clip(progress));c.save();c.shadowColor=s;c.shadowBlur=14;line(x,y,xx,yy,s,5);line(x,y,xx,yy,'#ffffffa8',1.5);c.restore();if(help)arrow(mix(x,xx,.41),mix(y,yy,.41),mix(x,xx,.55),mix(y,yy,.55),s,3)}
 function scale(x,y,L,n,step=10,vertical=false){for(let i=0;i<=n;i++){let q=L*i/n,h=i%step?i%5?9:15:25;if(vertical)line(x,y+q,x+h,y+q,'#dbeeffaa',2);else line(x+q,y,x+q,y+h,'#dbeeffaa',2)}}
 function liquid(x,y,w,h,f,color='#28b5fb'){
  let level=y+h-h*clip(f,.001,1)
  if(f>0){box(x,level,w,y+h-level,4,grad(x,level,x+w,level,color+'37',color+'b0',color+'5b',color+'81',color+'36'))
  oval(x+w/2,level,w/2,color+'60',12,'#b9efffa1');oval(x+w/2,y+h,w/2,color+'7f',12)}
 }
 function glass(x,y,w,h){shadow(x+w/2,y+h+20,w*.77,27)
  box(x,y,w,h,13,grad(x,y,x+w,y,'#cbffff70','#d5fdff06','#ffffff22','#ffffff00','#b5eefc11','#b9eef848'),'#c9eaf6ae',3)
  oval(x+w/2,y,w/2+4,'#ccf5ff0c',13,'#e4faffcc',4);oval(x+w/2,y+h-1,w/2,'#a1e5ff22',14,'#d7fbff8f',3)
  line(x+12,y+17,x+12,y+h-22,'#fbffff7a',4);line(x+w-23,y+20,x+w-23,y+h-42,'#ffffff3b',8)
  if(w>150)scale(x+w-42,y+35,h-71,30,5,true)
 }
 function vectors(x,y,r,s){for(let i=0;i<8;i++){let a=tau*i/8;arrow(x+cos(a)*(r+42),y+sin(a)*(r+42),x+cos(a)*r,y+sin(a)*r,s,3)}}
 if(studio.naturalWidth)c.drawImage(studio,0,0,W,H);else box(0,0,W,H,0,'#071627')
 if(is('pend')){
   observatory.terrain(c,d)
   const X=605,Y=111,L=pendSize(a,peer),theta=y*rad,x=X+L*sin(theta),h=Y+L*cos(theta)
   shadow(401,562,325,43);stand(275,52,560);rod(198,92,487,17);rod(252,74,47,54);bolt(276,100,17);rod(672,86,19,29,brass)
   for(let i=0;i<3;i++)rod(570+i*26,85,14,31,metal)
   if(help){
    arc(X,Y,L,PI/2-b*rad,PI/2+b*rad,'#91e0ff94',2)
    for(let j=-b;j<=b;j+=3)oval(X+L*sin(j*rad),Y+L*cos(j*rad),2.8,'#b7eeffae')
    line(X,Y,X,Y+L+66,'#bed3fba1',2,9)
    for(let j=-50;j<=50;j+=2){let q=rad*j;line(X+sin(q)*116,Y+cos(q)*116,X+sin(q)*(j%10?121:129),Y+cos(q)*(j%10?121:129),'#dfedff92',2)}
    arc(X,Y,110,PI/2-max(theta,0),PI/2-min(theta,0),gold,5)
    txt(fmt(y,1)+'°',X+149,Y+87,gold)
    for(let j of [-1,1]){let i=X+L*sin(j*b*rad),k=Y+L*cos(b*rad);line(X,Y,i,k,'#d1e8ff59',1.6,8);oval(i,k,39,'#dff2ff0d',39,'#ddecff60',1.6)}
    line(959,Y,959,Y+L,'#98dfffaa',1.8);for(let i of [Y,Y+L]){line(946,i,973,i,cold,2);line(870,i,944,i,'#7dcbfc65',1.6,6)}
    tag('L = '+a.toFixed(2)+' m',984,Y+L/2,cold)
   }
   for(let j=12;j>0;j--){let q=pendAt(a,d,b,t-j*.007*m.duration/4);alpha((13-j)*.017,()=>oval(X+L*sin(q),Y+L*cos(q),38,gold))}
   shadow(x+5,556,150-(541-h)*.2,21)
   glow(x,555,95,'#ffb45e53',14)
   place(X,Y,-theta,()=>{rod(-1.9,0,3.8,L-39,['#c0b693','#fff6cd','#e8faff']);rod(-7,L-50,14,23,brass);rod(-14,L-42,28,12,brass)})
   if(help){
    const f=clip((1-cos(theta))/(1-cos(b*rad)))
    const small=canvas.clientWidth<550,sz=small?34:23,end=small?414:350
    box(18,563,end,91,12,'#051124d9','#92cafa50')
    txt('动能 '+round((1-f)*100)+'%',36,598,mint,sz,'left')
    txt('势能 '+round(f*100)+'%',end,598,gold,sz,'right')
    line(36,632,end,632,gold,10)
    if(f<.9999)line(36,632,36+(end-36)*(1-f),632,mint,10)
   }
   ball(x,h,41,'#f7a640');bolt(X,Y,16);oval(X,Y,7,'#f6be5e')
 }else if(is('spring','res')){
    let start=id==='spring'?600:624, X=start+y*(id==='spring'?17:30)
    track();steel(102,347,46,154)
    let moving=id==='res'?sin(t*tau*a)*24:0
    rod(143,441,70+moving,14,brass);spring(213+moving,448,X-73,448,17,39)
    line(start,241,start,410,'#faffff70',2,7);cart(X);arrow(start,317,X,317,gold);tag('平衡位置',start,214)
    if(id==='res')tag('驱动 '+a+' Hz',222,299,gold)
    else tag(a+' kg',X,386,white)
 }else if(id==='lc'){
   const ph=tau*4*p,q=cos(ph),i=sin(ph)
   steel(114,114,476,437)
   poly([[200,315],[200,183],[499,183],[499,276]],metal[2],9)
   poly([[499,398],[499,478],[200,478],[200,353]],metal[2],9)
   alpha(abs(q),()=>glow(200,335,83,'#7fe1ffc4',31))
   alpha(abs(i),()=>glow(499,332,80,'#ffab5db5',98))
   spring(499,275,499,398,10,51)
   for(let s of [-1,1]){
     rod(137,329+24*s,126,12,brass)
     for(let j=0;j<round(abs(q)*4);j++)txt(q*s<0?'+':'−',158+j*28,335+s*49,q*s<0?red:cold,23)
     for(let j=0;j<8;j++)oval(218+part(j/8+s*q*.49)*266,s<0?183:478,5,mint)
   }
   arrow(350-63*i,219,350+63*i,219,cold,6)
   tag('电场能 '+round(100*q*q)+'%',254,591,gold);tag('磁场能 '+round(100*i*i)+'%',520,591)
   line(677,338,1116,338,'#aaddff88')
   curve(x=>[677+430*x,338-130*cos(tau*2*x)],0,1,gold,4)
   curve(x=>[677+430*x,338-130*sin(tau*2*x)],0,1,cold,4)
   let x=677+430*part(p*2)
   line(x,188,x,489,white,2,8);oval(x,338-q*130,9,gold);oval(x,338-i*130,9,cold)
   tag('电容电压 '+val(d*q,'V'),895,128,gold);tag('回路电流 '+val(y,'A'),895,552)
 }else if(is('tone','sound','standing','wave','doppler','em','waterwave')){
    grid()
    if(id==='waterwave'){
      const res=6,w=166,h=74,L=a*9,D=b*9
      c.save();box(99,107,w*res+2,h*res+1,12,'#061323','#659aab');c.clip()
      const cx=d?356:443
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
       let x=100+i*res-cx,q=108+j*res-330,field=0
       if(!d){field=(cycle(t-hypot(x,q+D/2)/L)+cycle(t-hypot(x,q-D/2)/L))/2}
       else if(x<0)field=cycle(t-x/L)
       else for(let u=-4;u<=4;u++)field+=cycle(t-hypot(x,q+u*D/8)/L)/9
       c.fillStyle='hsl('+(199-field*10)+' 80% '+(33+field*24)+'%)';c.fillRect(x+cx,q+330,res+.2,res+.2)
      }
      if(d){rod(cx-8,100,16,230-D/2);rod(cx-8,330+D/2,16,230-D/2)}
      for(let j of [-1,1])oval(cx,330+j*D/2,8,gold)
      c.restore();tag(d?'缝宽 '+b+' cm':'同相双波源',600,596)
      if(help){
        let {x,y}=labAudio.probe
        oval(x,y,17,'#06102480',17,white,3);oval(x,y,5,gold)
        line(x-27,y,x-11,y,white,2);line(x+11,y,x+27,y,white,2);line(x,y-27,x,y-11,white,2);line(x,y+11,x,y+27,white,2)
        tag('振幅 '+fmt(100*rippleProbe(v,labAudio.probe),1)+'%',x,y>195?y-54:y+54,gold)
      }
    }else if(id==='doppler'){
      let x=435+a*t*2.1
      for(let i=-16;i<=25;i++){let tt=i/(16*b/440),r=(t-tt)*720;if(r>0&&r<1300)arc(435+a*tt*2.1,349,r,0,tau,'#6adeff73',2.6)}
      ball(x,349,31);tag('声源',x,251,gold);ball(968,349,25,cold);tag('接收点',968,251)
    }else if(id==='sound'){
      steel(1017,127,37,420)
      const motion=b&&p<1?6*exp(-sq(min(p,1-p)*19))*cycle(23*p):0
      foot(119,469,115);rod(112,383,14,80)
      rod(67,290,61,99);rod(105,272,25,135,brass)
      poly([[127,286],[178+motion,231],[178+motion,446],[127,391]],'#95b8d4',2,grad(125,0,178,0,'#607388','#12283e','#071322','#617b99'))
      oval(178+motion,338,12,'#172a40',109,'#94bcd2',4)
      oval(180+motion,338,6,'#0b1b31',67,'#73c9ee',2)
      if(help){txt('声源',125,521,white,22);txt('反射面',1036,576,white,22)}
      for(let j=0;j<36;j++)for(let i=0;i<6;i++){
        let x=204+22*j,g=(x-204)/804,dist=abs(g-y/a)
        if(b)oval(x+12*cos(dist*45)*exp(-45*dist*dist),264+31*i,4,dist<.13?gold:'#7aa4bccc')
      }
      if(b)line(198+810*y/a,225,198+810*y/a,460,gold,4)
      tag(b?(p<.5?'声脉冲 · 去程':p<1?'反射 · 回程':'回声到达'):'真空中没有声波',568,158)
      if(b){
        const u=clip(1-p*9)+clip((p-.89)/.11)
        if(u)alpha(u,()=>glow(179,336,100,p<.5?'#ffbf55c8':'#4ee5ffda'))
        if(abs(.5-p)<.06)alpha(1-abs(.5-p)/.06,()=>glow(1009,337,133,'#ffbc6ac4'))
        if(help){line(198,499,1017,499,'#adcfee9e',2);line(198,488,198,511,white,2);line(1017,488,1017,511,white,2)
        tag('单程 '+a+' m   ·   往返 '+fmt(m.duration*1000,1)+' ms',600,502,cold)}
      }
    }else if(id==='tone'){
      let dx=14*voiceWave(a*t,d)*b/100
      foot(234,547,200);rod(220,372,28,170)
      for(let j of [-1,1])line(234+j*66,350,234+j*(66+dx),148,grad(167,0,300,0,...metal),28)
      arc(234,346,66,0,PI,metal[3],28)
      line(405,330,1093,330,'#9acbdd88')
      curve(q=>[405+q*688,330-154*b/100*voiceWave(a*(t-q*.01),d)],0,1,cold,4,450);tag('10 ms 波形窗口',755,553)
    }else{
      const one=id==='standing',E=id==='em'
      if(one){for(let x of [122,1078])rod(x-10,220,20,240)}
      line(110,335,1090,335,'#93cce65f',2,7)
      const disp=q=>one?sin(PI*d*q)*y:E?cycle(a*(t/1000-q*.01)):cycle(a*(t-q*6/b))*d/10
      if(E)curve(q=>[120+q*960+58*disp(q),335+83*disp(q)],0,1,gold,4)
      curve(q=>[120+q*960,335-disp(q)*144],0,1,cold,5,400)
      if(one){
        for(let i=0;i<=d;i++)ball(120+960*i/d,335,9,gold)
        if(help){let pos=(labAudio.atNode?1:.5)/d
         oval(120+960*pos,335-disp(pos)*144,17,'#0b1d3766',17,white,3)
         tag(labAudio.atNode?'取样 · 波节':'取样 · 波腹',120+960*pos,127)}
      }
      if(!one&&!E){for(let i=0;i<=40;i++)oval(120+i*24,335-disp(i/40)*144,i===20?13:5,i===20?gold:white)}
      if(E){tag('电场 E',345,115);tag('磁场 B',848,115,gold);tag('接收相对振幅 '+fmt(1/sqrt(1+sq((b-a)/18))),600,566)}
      else tag(one?'波节数 '+(d+1):'亮点只沿竖直方向振动',600,558,gold)
    }

 }else if(id==='noise'){
    let X=433+24*mix(1,b,ramp(p))
    steel(129,186,129,277);for(let j=0;j<2;j++)oval(194,265+j*123,48,'#0a1a2e',48,metal[2],5)
    for(let i=0;i<21;i++){let r=(i+part(p*8))*46;alpha(clip((1-r/1200)*a/85)*(r>166?1-.023*d:1),()=>arc(229,331,r,-.34,.34,cold,5))}
    if(d)rod(388,164,7+d,363);rod(X,315,16,222);ball(X+8,302,24,gold);tag(val(y,'dB'),X+7,184)
 }else if(is('gravity','slope')){
    let stat=id==='gravity',ang=stat?b*ramp(p):a,turn=ang*rad,dist=stat?0:y>0?218-436*p*p:218
    let X=600+dist*cos(turn),Y=341-dist*sin(turn)
    place(600,341,-turn,()=>{rod(-366,0,732,28);if(!stat)steel(dist-64,-89,128,88,'#bc713a')})
    if(stat){
       let h=6*d
       place(X,Y,-turn,()=>{steel(-54,-h-44,108,h+44);ball(0,-h,12,gold)})
       let x=X-h*sin(turn),h0=Y-h*cos(turn)
       line(x,h0,x,552,white,2,8);arrow(x,h0,x,h0+48+33*a,gold,5)
       tag(z,929,304,z==='将倾倒'?red:mint);tag('θ = '+fmt(ang)+'°',238,202)
    }else{
       let x=X-45*sin(turn),h=Y-45*cos(turn)
       let force=105/(d*g0),N=105*cos(turn)*smooth((p-.16)/.3),f=z*force*smooth((p-.37)/.34)
       arrow(x,h,x,h+105*smooth(p/.32),gold,5)
       arrow(x,h,x-N*sin(turn),h-N*cos(turn),mint,5)
       arrow(x,h,x+f*cos(turn),h-f*sin(turn),cold,5)
       if(help){txt('重力',437,550,gold);txt('支持力',595,550,mint);txt('摩擦力',768,550,cold)}
       tag(y>0?'沿斜面下滑':sin(turn)<=b*cos(turn)?'静摩擦平衡':'即将滑动',272,178,cold)
    }
 }else if(is('impulse','kinetic','recoil')){
    track()
    if(id==='recoil'){
      let s=90*t
      cart(512+y*s);cart(688+z*s,506,'#bf7137');arrow(512+y*s,344,512+y*s+32*y,344,gold);arrow(688+z*s,344,688+z*s+32*z,344,cold);tag('总动量 0',600,187)
    }else if(id==='impulse'){
      let x=373+438*(2*p-p*p)*b/10*d/500;steel(979,243,68,262);spring(x+43,463,998,463,20,54);ball(x,462,42);arrow(x,351,x+138*(1-p),351,gold);tag(val(z,'N'),895,143)
    }else{
      let X=178+809*(a*t+.5*b*t*t/d)/max(.1,a*m.duration+.5*b*sq(m.duration)/d)
      cart(X);arrow(X,342,X+20*b,342,gold);tag(val(y,'J'),X,269)
    }
 }else if(id==='vessel'){
    for(let i=0;i<2;i++){
      let w=i?124*sqrt(d):124,x=i?824:372,H=409*([y,z][i])/90
      liquid(x-w/2,111,w,421,H/421);glass(x-w/2,111,w,421);tag(val(i?z:y,'cm'),x,94)
    }
    box(372,493,452,40,8,'#1884c9b0','#8ee5ffad');line(300,532-409*y/90,966,532-409*y/90,white,2,7)
 }else if(id==='expand'){
    foot(190,548,181);rod(174,223,37,315)
    rod(210,307,587+1.28*y,68,d===0?metal:brass);line(797,210,797,480,white,2,7)
    scale(600,415,474,50,5);arrow(797+1.28*y,388,797+1.28*y,414,red);tag('ΔL = '+val(y,'mm'),786,145,gold)
 }else if(id==='concave'){
    grid();let X=607,Y=348,u=a*9,im=z*9,F=b*9,h=105
    line(62,Y,1138,Y,white,1,9);arrow(X-u,Y,X-u,Y-h,gold,7)
    for(let j of [-1,1]){oval(X+j*F,Y,5,cold);txt('F',X+j*F,Y+34)}
    for(let j=0;j<2;j++){
      let y0=j?-h:0,sl=j?-h/F:h/u,L=min(466,169/abs(sl))
      ray(X-u,Y-h,X,Y+y0,j?gold:cold,2*p);ray(X,Y+y0,X+L,Y+y0+L*sl,j?gold:cold,2*p-1)
      line(X,Y+y0,X+im,Y+y0+im*sl,white,2,8)
    }
    c.beginPath();c.moveTo(X-36,138);c.quadraticCurveTo(X+17,Y,X-36,558);c.lineTo(X+36,558);c.quadraticCurveTo(X-17,Y,X+36,138);c.closePath();path('#b7ecff55',white,3)
    arrow(X+im,Y,X+im,Y-h*y,mint,7);tag('正立虚像',X+im,471,mint)
 }else if(id==='capacitor'||id==='potential'){
    let cap=id==='capacitor',L=cap?521-b*17:215,R=W-L,w=cap?135+2.6*a:379
    for(let i of [L,R])rod(i-15,330-w/2,30,w,brass)
    if(cap){
      box(L+15,330-w/2,(R-L-30)*ramp(p),w,5,'#62bbff63')
      for(let i=0;i<7;i++){let h=330-w*.38+w*i/8;txt('+',L-38,h,red);txt('−',R+38,h,cold);arrow(L+19,h,R-22,h,cold)}
      tag('C = '+val(y,'pF'),600,578)
    }else{
      for(let i=0;i<6;i++)if(a!==b)arrow(a>b?L+31:R-31,184+i*57,a>b?R-31:L+31,184+i*57,'#58d5ff78',3)
      let x=260+680*p;ball(x,330,31,d>=0?red:cold);txt(d>0?'+':d===0?'0':'−',x,330);tag(a+' V',L,100);tag(b+' V',R,100)
    }
 }else if(is('lamp','slider')){
    steel(108,109,984,441)
    let lamp=id==='lamp',power=lamp?z/d:y/0.6,hue=clip(power)
    poly([[420,457],[213,457],[213,284],[830,284],[830,457],[646,457]],'#96b8cc',10)
    rod(414,419,243,76,brass);txt(lamp?val(a*ramp(p),'V'):'6 V',534,457)
    if(!lamp){
       let x=303+337*a*ramp(p)/100
       box(312,264,356,39,4,'#122038');spring(303,284,651,284,32,35);line(x,188,675,188,gold,6);line(675,188,675,284,gold,6);arrow(x,177,x,267,gold,6);tag(val(z,'Ω'),x,138)
    }else{tag(abs(a*ramp(p)-b)<.04?'额定电压':a*ramp(p)>b?'高于额定电压':'低于额定电压',432,206);tag(val(y,'A'),415,339)}
    rod(794,314,72,71)
    alpha(hue,()=>glow(830,253,170,'#ffb830ed'));oval(830,255,83,'#f1d5922f',93,'#fff1bd',3)
    poly([[810,324],[800,244],[814,253],[826,235],[841,252],[861,242],[849,324]],power>0?'#fff5c5':metal[3],5)
    alpha(hue,()=>glow(831,246,100,'#fff1a8ef'));tag(val(lamp?z:y*y*d,'W'),944,134,gold)
 }else if(is('ruler','micro','clock','density','balance')){
    if(id==='clock'){
      let ang=tau*y/a-PI/2;foot(600,547,323);oval(600,324,221,grad(400,124,800,534,...metal));oval(600,324,201,'#0b2033')
      for(let j=0;j<60;j++)place(600,324,j*PI/30,()=>line(0,-191,0,j%5?-181:-168,j%5?'#a0bad1':white,3))
      arrow(600,324,600+162*cos(ang),324+162*sin(ang),gold,6);bolt(600,324,12);txt(fmt(y)+' s',600,415,white,35);tag('完成 '+floor(t/a+1e-6)+' 圈',965,299)
    }else if(id==='balance'){
      foot(600,548,246);rod(569,240,62,298,brass)
      const ang=clip(-y*.008,-.22,.22)
      place(600,236,ang,()=>{rod(-350,-9,700,18,brass);arrow(0,0,0,-131,gold,6);rod(-6+b*0+250*d/10,-16,26,34);scale(0,2,250,10,1)})
      line(600,92,600,171,white,3,7);bolt(600,236,28)
      for(let j of [-1,1]){
       let x=600+337*j*cos(ang),h=236+337*j*sin(ang)
       poly([[x-114,h+178],[x,h],[x+114,h+178]],metal[2],2)
       oval(x,h+178,133,grad(x,h+160,x,h+197,...brass),19)
       let weight=j<0?a:b*ramp(p),w=55+weight*.4
       if(weight){rod(x-w/2,h+168-weight*.51,w,weight*.51+5,j===1?brass:metal);rod(x-15,h+155-weight*.51,30,15)}
       tag(j<0?'样品 '+a+' g':'砝码 '+fmt(weight,0)+' g',x,h+228)
      }
    }else if(id==='density'){
      let X=747
      foot(X,555,333);liquid(X-85,108,170,418,y/100);glass(X-85,108,170,418)
      if(!d){let h=5.85*b
       let Y=526-30*4.18+(h-4.18*b)*ramp(p)+(100-1.67*b)*.65*smooth((p-.85)/.15);line(X,45,X,Y-h,white,2);steel(X-58,Y-h,116,h)}
      steel(183,404,309,113);rod(208,379,259,23);txt(val(z,'g'),336,468,mint,37);tag(val(y,'mL'),974,526-y*4.18)
    }else if(id==='ruler'){
       let X=150+18*y
       rod(100,221,990,111);box(136,227,930,85,3,'#cedae4')
       for(let i=0;i<=50;i++){let x=150+18*i;line(x,312,x,i%5?292:274,'#0d1a27',2);if(i%5===0)txt(i,x,251,'#17222b',22)}
       rod(114,311,36,211);rod(X,311,39,211)
       if(b){box(X-11,314,193,76,5,'#d8e1e9');for(let i=0;i<=10;i++)line(X+i*16.2,315,X+i*16.2,i%5?346:365,abs(part(y+.000001)*10-i)<.01?red:'#142538',3)}
       rod(150,414,18*a,64,brass);tag(val(y,'mm'),600,156);tag(b?'看游标与主尺的重合线':'毫米刻度',623,567)
    }else{
       rod(107,277,985,121);rod(87,180,61,335);rod(146,209,120,62,brass)
       let x=258+141*y;rod(x,208,1100-x,63);rod(258,216,a*141,47,brass)
       for(let i=0;i<10;i++){const X=258+i*70.5;line(X,337,X,337+(i%2?23:-23),'#141e2d',3)}
       line(188,337,1033,337,'#172738',2);rod(x,183,208,310)
       for(let i=-5;i<=5;i++){let r=337+i*24;line(x,r,x+36,r,'#172738',2);txt((round(y*100)+i+500)%50,x+73,r,i===0?gold:white,21)}
       tag('固定尺 + 转筒',595,565)
    }
 }else if(is('speed','acc','newton','friction','balanceforce','work','relative','pair','collision')){
    if(id==='relative'){
      for(let j=0;j<2;j++){
       let pos=598+5.6*t*((j?b:a)-d*b),Y=295+j*249;track(74,Y,1052)
       for(let i=-7;i<16;i++){let x=600+i*89-5.6*t*d*b;if(x>94&&x<1110)line(x,Y+6,x,Y+27,gold,4)}
       cart(pos,Y,j?blue:'#c57026');tag(j?'乙':'甲',pos,Y-123)
      }
    }else{
     track()
     if(id==='collision'||id==='pair'){
       let col=id==='collision',e=k,u=col?d*(a-e*b)/(a+b):0,w=col?d*(1+e)*a/(a+b):0
       let x=col?560+min(0,t-1)*244+max(0,t-1)*u/d*244:510-43*a*t*t/b
       let X=col?640+max(0,t-1)*w/d*244:690+43*a*t*t/d
       if(col){ball(x,465,40);ball(X,465,40,cold);if(abs(t-1)<.08)glow(600,460,110,'#fffbc1b0')
         tag(val(y,'m/s'),x-33,347,gold);tag(val(t<1?0:w,'m/s'),X+33,266)}
       else{cart(x);cart(X,506,'#b37435');arrow(x,343,x-26*a,343,gold);arrow(X,343,X+26*a,343,cold);tag(a+' N',x,253);tag(a+' N',X,253)}
     }else{
       let pos=t=>is('acc','speed')?a*t+b*t*t/2:id==='newton'?a*t*t/(2*b):id==='friction'?a*t-.5*b*g0*t*t:id==='work'?a*0+b*t:d*t+(b-a)*t*t/4
       if(id==='friction'&&b>0){let f=pos;pos=t=>f(min(t,a/(b*g0)))}
       let n=Array.from({length:41},(_,i)=>pos(m.duration*i/40))
       if(peer){
         const [u,w,r]=peer,span=l.calc(...peer).duration
         for(let j=0;j<=40;j++){
           let s=span*j/40
           if(id==='friction'&&w>0)s=min(s,u/(w*g0))
           n.push(is('acc','speed')?u*s+w*s*s/2:id==='newton'?u*s*s/(2*w):id==='friction'?u*s-.5*w*g0*s*s:id==='work'?w*s:r*s+(w-u)*s*s/4)
         }
       }
       const left=min(id==='balanceforce'?-12:0,...n),right=max(id==='balanceforce'?12:id==='friction'?6:id==='speed'?4:12,...n),xx=t=>160+880*(pos(t)-left)/(right-left),x=xx(t)
       if(help){line(160,191,1040,191,'#9ed8ff88');let n=id==="acc"?8:10;for(let i=0;i<=p*n;i++)oval(xx(i*m.duration/n),191,7,gold);tag('等时间隔标记',330,128)}
       if(is('friction','work')){steel(x-68,408,136,96,'#c58644');if(id==='work')glow(x,500,124,'#ff6611b0',25)}else cart(x)
       if(id==='balanceforce'){arrow(x-6,379,x-a*13-6,379,red);arrow(x+6,379,x+b*13+6,379,cold)}
       else if(id==='friction'){if(y>0)arrow(x,367,x-b*140,367,red)}
       else if(id==='work')arrow(x,367,x+99,367,cold)
       else arrow(x,367,x+clip(y*17,-110,110),367,cold)
       tag(val(pos(t),'m'),x,283,white)
     }
    }
 }else if(is('fall','throw','project','energy')){
    const dual=id==='project',h0=dual?b:a,curveball=id==='throw',x0=dual?248:curveball?126:487
    track(73,554,1054);rod(131,94,20,424);scale(155,132,390,40,5,true)
    let other=peer?l.calc(...peer):m
    let range=curveball?z:dual?a*m.duration:0
    let scaleXY=curveball?min(900/max(10,z,other.ex),397/max(.01,m.at(m.duration/2),other.at(other.duration/2))):dual?792/max(10,range,peer?peer[0]*other.duration:0):0
    let X=q=>x0+scaleXY*range*q
    let Y=q=>curveball?523-scaleXY*m.at(m.duration*q):523-386*(1-q*q)*h0/(dual?8:id==='fall'?15:2)
    if(dual||curveball)rod(126,Y(0)+30,136,22)
    if(help){for(let i=0;i<=p*12;i++){
      let q=i/12;oval(X(q),Y(q),8,'#ffd08fa8');if(dual)oval(x0,Y(q),7,cold)
    }}
    if(dual){line(x0,Y(p),X(p),Y(p),cold,2,7);ball(x0,Y(p),29,cold);tag('自由落体',x0,98)}
    shadow(X(p),552,105,17);ball(X(p),Y(p),30)
    if(!curveball&&!dual){arrow(x0+81,Y(p),x0+81,Y(p)+92,gold)
      if(id==='energy'){for(let j=0;j<2;j++){let r=j?p*p:1-p*p;rod(769+148*j,513-300*r,59,max(1,r*300),j?brass:metal);tag((j?'动能 ':'势能 ')+fmt(z*r)+' J',803+j*148,151,j?gold:cold)}}
      else tag('v = '+val(b*t,'m/s'),833,304)
    }else if(help&&dual){
      const unit=7.5
      arrow(X(p),Y(p),X(p)+a*unit,Y(p),cold)
      arrow(X(p),Y(p),X(p),Y(p)+d*t*unit,gold)
      tag('vₓ = '+fmt(a)+' m/s',590,104,cold)
      tag('vᵧ ↓ '+fmt(d*t)+' m/s',930,104,gold)
    }else if(help){arrow(X(p),Y(p),X(p)+107,Y(p),cold);arrow(X(p),Y(p),X(p),Y(p)+(2*p-1)*103,gold)}
 }else if(is('circle','orbit','clock')){
   const earth=id==='orbit',r=earth?255*a/max(a,peer?.[0]||a):75+72*a,A=earth?-tau*p:-b*t,x=600+r*cos(A),Y=336+r*sin(A)
   if(earth){box(0,0,W,H,0,'#020817');for(let i=0;i<410;i++)oval(W*rand(i),H*rand(i+2),rand(i+900)*1.66,'#c2d9f8a9')
    let R=r/a;glow(600,336,R*1.45,'#4298ff89')
    if(photos[2].naturalWidth){c.save();oval(600,336,R,blue);c.clip();photo(46,600-R*1.24,336-R*1.26,R*2.48,R*2.48);c.restore()}else ball(600,336,R,blue)
   }else{grid();line(600,336,x,Y,white,3);bolt(600,336,14)}
   arc(600,336,r,0,tau,'#b3dfff86');ball(x,Y,earth?13:29,gold)
   if(help){
     const force=id==='circle'&&peer?130*z/max(z,l.calc(...peer).ex):min(99,r*.76)
     const speed=earth&&peer?124*z/max(z,l.calc(...peer).ex):94
     arrow(x,Y,x-force*cos(A),Y-force*sin(A),gold,6);arrow(x,Y,x+speed*sin(A),Y-speed*cos(A),cold,5)
     tag('速度沿切线',1038,172);tag('合力指向圆心',1038,499,gold)
     if(id==='circle'&&peer)tag('金箭头 · 向心力',211,514,gold)
   }
 }else if(is('hook','vector','lift','inertia','lever','pulley')){
   if(id==='hook'){
     stand(368);rod(349,119,377,22);let h=247+y*8.6;spring(611,140,611,h,16,48);rod(596,h,30,11,brass);arrow(611,h+11,611,h+16+69*ramp(p),gold,6)
     rod(724,190,43,354);scale(730,248,258,30,5,true);line(650,h,800,h,gold,2,6);tag(val(y,'cm'),901,h)
   }else if(id==='vector'){
     grid();let X=375,Y=464,q=z*rad,dx=b*33*cos(q),dy=-b*33*sin(q)
     arrow(X,Y,X+33*a,Y,cold,6);arrow(X,Y,X+dx,Y+dy,gold,6)
     if(help){line(X+dx,Y+dy,X+dx+33*a,Y+dy,white,2,7);line(X+33*a,Y,X+33*a+dx,Y+dy,white,2,7)}
     arrow(X,Y,X+33*a+dx,Y+dy,mint,6);tag('合力 '+fmt(y)+' N',912,173,mint)
   }else if(id==='inertia'){
     let len=245*b,base=514,xx=390,v=sqrt(2*g0*b),t0=v/(g0*sin(35*rad)),w=a?v/(g0*sin(a*rad)):3
     let scaleX=min(245,680/(a?b/tan(a*rad):v*w)),end=a?b/tan(a*rad):v*w
     poly([[xx-len/tan(35*rad),base-len],[xx,base],[xx+end*scaleX,base-(a?len:0)]],metal[3],13)
     let m=t/t0,u=clip((t-t0)/w),r=a?1-sq(1-u):u
     ball(t<t0?xx-len/tan(35*rad)*(1-m*m):xx+end*scaleX*r,base-27-(t<t0?len*(1-m*m):a?r*len:0),23)
     if(help)line(58,base-len,1110,base-len,cold,2,9)
   }else if(id==='lever'){
     foot(600,552,246);poly([[511,538],[600,265],[689,538]],'#c2d8ec',2,grad(511,0,689,0,...metal))
     place(600,265,y*rad,()=>{rod(-459,-16,918,32,brass);scale(-440,-11,880,80,5);for(let [x,g] of [[-b*11,a],[k*11,d]])place(x,0,-y*rad,()=>{bolt(0,0,10);line(0,10,0,74,white);rod(-27,74,54,26+g*.13);tag(g+' g',0,-49,gold)})});bolt(600,265,21)
     for(let s of [-1,1]){
       let moment=(s<0?a*b:d*k)*.000098,frac=smooth((p-(s<0?.03:.26))/.45),h=s<0?cold:gold
       let len=235*moment/1.57*frac
       box(s<0?585-len:615,583,max(.5,len),12,5,h)
       tag((s<0?'左':'右')+'力矩 '+fmt(moment,3)+' N·m',600+s*290,546,h)
     }
   }else if(id==='pulley'){
     let q=p*d*81,Y=345-q
     stand(275);rod(248,105,650,22);poly([[447,125],[447,Y],[551,Y],[551,188],[655,188],[655,188+2*q]],gold,5)
     for(let [x,h] of [[499,Y],[603,188]]){oval(x,h,52,grad(x-56,h-55,x+55,h+51,...metal),52,gold,5);bolt(x,h,15)}
     rod(490,Y+49,18,32);steel(443,Y+80,112,74);txt(a+' N',499,Y+121)
     arrow(655,190+q*2,655,264+q*2,cold,6);tag('拉力 '+val((a+b)/2,'N'),831,232+2*q)
   }else{
     let Y=335-a*p*p*10
     for(let i of [-180,180])rod(600+i,74,11,510)
     steel(457,Y-150,288,294);ball(600,Y+40,48);rod(489,Y+92,219,28);txt(val(z,'N'),600,Y-79,mint,33)
     arrow(833,321,833,321-a*17,gold);tag(val(y,'m/s'),974,322)
   }

 }else if(l.group===3){
   if(id==='press'){
     let w=67+3.8*b,h=340+97*sqrt(y/100)
     shadow(600,557,434);poly([[165,340],[572-w/2,340],[600-w/2,h],[600+w/2,h],[628+w/2,340],[1035,340],[1035,557],[165,557]],'#96a8bb',2,grad(0,383,0,557,'#58bcb6','#144554'));steel(600-w/2,h-66,w,66)
     arrow(600,238-y*.99,600,h-69,gold,7);tag(val(a*ramp(p),'N'),741,186,gold)
   }else if(is('pascal','air')){
     const piston=id==='pascal',L=piston?196+264*p:400,R=piston?407-264*p*a/b:400-282*y/11,w=piston?62+b*4:94
     liquid(330,95,91,447,(542-L)/447);liquid(783-w/2,90,w,452,(542-R)/452);box(375,508,410,37,7,'#39c3efae','#ecffff88')
     glass(330,95,91,447);glass(783-w/2,90,w,452)
     if(piston){rod(329,L-20,93,23);rod(783-w/2,R-20,w,23);arrow(375,L-111,375,L-26,gold,5);arrow(783,R-26,783,R-119,cold,5);tag(val(z,'N'),1012,239)}
     else{rod(724,86,119,14);tag('近似真空',970,122);line(453,L,645,L,white,2,9);line(647,L,647,R,cold,3);tag(val(y,'m'),641,(R+L)/2)}
   }else if(id==='flow'){
     let w=x=>114*mix(1,1/b,smooth((x-270)/230)-smooth((x-700)/230))
     for(let j of [-1,1])curve(x=>[x,341+j*w(x)],103,1097,metal[2],9)
     for(let i=0;i<134;i++){let r=part(rand(i)+t*a*.05);let X=102+995*(r-(1-1/b)*sin(tau*r)/tau),dx=(114/w(X))*8;line(X,341+w(X)*(rand(i+400)-.5)*1.8,X+dx,341+w(X)*(rand(i+400)-.5)*1.8,cold,3)}
     tag(a+' m/s',219,173);tag(val(a*b,'m/s'),596,173,gold)
   }else{
     const wet=id==='hydro';liquid(277,121,654,435,.79);glass(277,121,654,435)
     if(wet){
       let h=212+3.25*z
       line(595,62,595,h,metal[3],7);place(595,h,d*rad,()=>{oval(0,0,31,grad(-30,0,30,0,...metal));rod(-16,-40,32,11,brass)});vectors(595,h,49,gold)
       for(let j=0;j<4;j++)arrow(918,245+80*j,945+14*j*b/1000,245+80*j,cold)
       tag(val(y,'kPa'),388,h);line(753,212,753,h,cold,2,7)
     }else{
       let u=id==='buoy',size=u?88+Math.cbrt(b)*10:142,frac=u?z/b:y/100
       let B=212+size*frac+(u&&a===100?max(0,p-2/3)*340:!u&&a>b?200*smooth(p):!u?97*(1-smooth(1.45*p)):0)
       let h=B-size;steel(597-size*.5,h,size,size,'#bc8549')
       if(u)line(597,50,597,h,white,3)
       box(597-size/2,max(212,h),size,max(0,B-max(212,h)),2,'#23bcf426')
       if(help){arrow(475,B,475,B-103*frac,cold,5);arrow(718,h,718,h+max(0,h-212)*.55+8,gold);tag(u?val(y,'N'):z,394,161);tag('浸没 '+fmt(frac*100,0)+'%',797,160,white)}
     }
   }
 }else if(l.group===4){
    const ang=a*rad,sn=sin(ang),co=cos(ang),q=clip(p*1.54),T=clip(p*2),U=clip(2*p-1)
    grid()
    if(is('reflect','tir','refract')){
      const R=id==='reflect',tIR=id==='tir',n=tIR?b:1,N=tIR?1:(R?1:b),e=sn*n/N,ref=asin(min(1,e)),A=R?b*rad:0
      place(600,338,A,()=>{
        if(R)rod(-474,0,948,17)
        else{box(-543,tIR?-249:0,1086,249,4,grad(0,0,0,tIR?-250:250,'#51daff49','#50bfff14'),'#80dcff70');line(-545,0,545,0,cold)}
        if(help){line(0,-275,0,271,white,2,8);txt('法线',51,-230,white,22);arc(0,0,84,-PI/2-ang,-PI/2,gold,3)}
        let R1=min(440,251/max(.01,co))
        ray(-sn*R1,-co*R1,0,0,gold,T)
        if(R||e>=1)ray(0,0,sn*R1,-co*R1,red,U)
        else if(n!==N)alpha(.33,()=>ray(0,0,sn*R1,-co*R1,red,U))
        if(!R&&e<=1){let L=min(458,248/max(.01,cos(ref)));ray(0,0,L*sin(ref),L*cos(ref),mint,U);if(help)arc(0,0,84,PI/2-ref,PI/2,mint,3)}
      })
      tag('入射 '+a+'°',206,100,gold);tag(R?'反射 '+a+'°':e>1?'全反射':'折射 '+fmt(ref/rad,1)+'°',962,R||e>1?114:549,R||e>1?red:mint)
      if(!R){txt(tIR?'玻璃':'空气',167,294);txt(tIR?'空气':'透明介质',181,395,cold)}
    }else if(id==='mirror'){
       let L=10*a,h=b*9
       rod(593,78,14,508);arrow(600-L,469,600-L,469-h,gold,10);alpha(.56,()=>arrow(600+L,469,600+L,469-h,cold,10))
       for(let i of [-1,1]){
        let Y=469-h+i*60
        ray(600-L,469-h,600,Y,gold,T);ray(600,Y,600-L,Y+i*60,mint,U);if(help)line(600,Y,600+L,469-h,cold,2,8)
       }
       tag('物体',600-L,531,gold);tag('虚像',600+L,531)
    }else if(is('lens','eye','hole')){
       const eye=id==='eye',pin=id==='hole',Y=341
       let x=eye?401:596
       line(56,Y,1141,Y,'#a8c7dbaa',2,10)
       if(eye){
         oval(686,Y,324,'#4dadd729',256,'#a5c8dd',9);arc(685,Y,320,-.19,.19,gold,11)
         let V=x+y*36.24
         for(let j=-2;j<=2;j++){let h=j*73;ray(78,Y+h,x,Y+h,gold,T);ray(x,Y+h,1136,Y+h*(1-735/(V-x)),mint,U)}
         tag( abs(a+b-60)<.01?'聚焦在视网膜':z<0?'焦点在视网膜前':'焦点在视网膜后',790,552)
         if(b)oval(271,Y,b>0?21:8,'#99edff62',187,white,2)
       }else{
         let f=pin?0:b,u=a,V=pin?b:imageAt(u,f)
         let sc=8,ox=x-u*sc,ix=x+V*sc,ih=pin?65:72
         if(pin){rod(x-8,112,16,222);rod(x-8,347,16,217)}
         else for(let j of [-2,-1,1,2]){let X=x+j*f*sc;oval(X,Y,5,white);txt((abs(j)===2?'2':'')+'F',X,Y+32,white,22)}
         if(pin||V>0){let sx=pin?ix:x+d*sc;rod(sx-4,136,9,402);foot(sx,545,86);tag(pin?'光屏':isFinite(V)?'光屏 '+d+' cm':'无有限像距',sx,590)}
         if(pin)arrow(ox,Y,ox,Y-ih,gold,7)
         else{rod(ox-4,Y,8,158);rod(ox-25,Y,50,9,brass);foot(ox,505,94);candle(ox,Y)}
         tag(pin?'物':'物距 '+a+' cm',min(ox,457),185,gold)
         const beam=(yy,slope,color)=>{
           let end=min(1130-x,210/max(.01,abs(slope)))
           ray(ox,Y-ih,x,Y+yy,color,T)
           if(V>0&&isFinite(V)){
              let L=pin?V*sc:d*sc
              if(L<end&&help)alpha(.32,()=>line(x+L,Y+yy+slope*L,x+end,Y+yy+slope*end,color,2,8))
              end=min(end,L)
           }
           ray(x,Y+yy,x+end,Y+yy+slope*end,color,U)
           if(V<0&&help){let de=min(527,-V*sc,(yy+310)/abs(slope));line(x,Y+yy,x-de,Y+yy-slope*de,color,2,8)}
         }
         beam(0,ih/(u*sc),cold)
         if(!pin)beam(-ih,ih/(f*sc),gold)
         if(isFinite(V)&&ix>57&&ix<1146&&abs(ih*V/u)<(V<0?300:230)){
            if(pin)alpha(U,()=>arrow(ix,Y,ix,Y+ih*V/u,mint,7))
            else alpha(U*(V<0?.68:abs(V-d)<.35?.95:.42),()=>candle(ix,Y,-V/u))
            tag(V>0?'倒立实像':'正立虚像',ix,V>0?min(504,max(459,Y+ih*V/u+35)):438,mint)
         }else tag(!isFinite(V)?'平行出射，像在无穷远':V>0?'实像在画外':'虚像在画外',911,487)
         if(!pin){
           let focus=abs(V-d)<.35,real=V>0&&isFinite(V)
           box(838,85,298,141,15,'#061425f5',focus?mint:'#758b9e',2)
           box(849,96,106,119,8,grad(850,94,960,196,'#687a8a','#253346'))
           if(real){
             let blur=min(19,abs(1-d/V)*35)
             c.save();c.beginPath();c.rect(849,96,106,119);c.clip()
             let len=clip(d/u*1.64,.27,1.41)
             alpha(.36+.64*U,()=>candle(902,156-len*36,-len,blur));c.restore()
           }
           txt('光屏正面',1044,126,white,24);txt(real?focus?'已对焦':'离焦':V<0?'虚像不上屏':'无法对焦',1044,177,focus?mint:gold,24)
         }
       }
       if(id==='lens'&&help){oval(x,Y,5,white);txt('O',x+8,Y-23,white,21)}
       if(!pin)oval(x,Y,32,grad(x-35,0,x+35,0,'#d3fbff9a','#81fafb37','#338dff56','#e7ffffcc'),194,'#cffbffdc',3)
    }else if(id==='prism'){
        let half=365*tan(ang/2),h=504
        poly([[564-half,h],[564,h-365],[564+half,h]],'#caeeff',4,grad(401,400,670,220,'#adffff0d','#ffffff46','#4083bf4a'))
        const x=564-half*.6
        ray(80,343,x,358,white,p*3)
        const colors=['#ff4939','#ff9652','#ffed40','#52ff83','#47dbfb','#4672ff','#ad5eff']
        colors.forEach((s,i)=>{let X=564+.63*half,Y=371+i*2;ray(x,358,X,Y,s,p*3-1);ray(X,Y,1096,295+3.2*y+i*25,s,p*3-2)})
        tag('红光偏折较小',889,152,red)
    }else if(id==='rgb'){
      c.save();c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){let x=600+cos(i*tau/3-PI/2)*122,h=345+sin(i*tau/3-PI/2)*122;alpha(v[i]/100*ramp(p),()=>oval(x,h,171,['#f00000','#00e500','#0000e8'][i]))}c.restore()
    }else if(is('slit','diff')){
      const duo=id==='slit',lens=duo?20:36,cr='hsl('+clip((700-a)*.91,0,275)+' 97% 61%)'
      const sl=duo?[320-b*46,320+b*46]:[320]
      ray(81,320,264,320,cr)
      rod(260,108,12,424)
      for(let h of sl){line(253,h,277,h,cr,duo?6:4+b*32)
        for(let i=0;i<14;i++){let r=(i+part(5*p))*41;if(r<475)arc(272,h,r,-.38,.38,cr,1.6)}}
      box(738,94,280,466,12,'#010510',metal[3])
      for(let j=0;j<454;j++){
        let I=m.at(m.duration*j/454);alpha(pow(I*.01,.58),()=>line(748,100+j,1007,100+j,cr,1.6))
      }
      line(728,100+p*454,1049,100+p*454,white,2);tag('扫描范围 '+lens+' mm',882,598)
    }else if(id==='polar'){
      ray(80,336,577,336,gold);for(let [X,r] of [[353,0],[614,ang*ramp(p)]]){
        oval(X,336,102,'#298ba59e',161,'#bbf4ff',5)
        for(let i=-8;i<=8;i++){let x=i*10,h=1.4*sqrt(9100-x*x)
          line(X+x*cos(r)-h*sin(r)*.64,336+x*sin(r)*1.54+h*cos(r),X+x*cos(r)+h*sin(r)*.64,336+x*sin(r)*1.54-h*cos(r),white,2)}
       }
       alpha(y/100,()=>{ray(614,336,1031,336,gold);glow(1031,336,110,'#fff7a8ff')});tag('透射 '+val(y,'%'),897,160,gold)
    }else{
      const x=244+815*p;rod(106,300,134,71);rod(x,147,22,378);ray(230,336,x,336,red)
      for(let j of [-1,1])line(230,336,x,336+j*y*.1,red)
      glow(x,336,24+sqrt(y)*1.7,'#ff4638eb',20+sqrt(y)*3);tag('光斑半径 '+val(y,'mm'),789,150)
    }

 }else if(l.group===5){
   if(is('therm','melt','boil','heat')){
     let phase=id==='melt'?(d?1-p:p):1,ice=id==='melt'?clip(1-(phase*460-42)/334):0
     foot(515,570,509)
     if(!is('therm')&&!(id==='melt'&&d)){
       const powr=id==='boil'?a/1000:id==='heat'?d/50:b/200
       for(let i=0;i<3;i++)oval(516,540,110+49*i,'#ff4e1748',24+4*i,gold,3)
       glow(521,527,223,'#ff6611c3',49*powr+20)
     }
     let L=id==='boil'?0.65-max(0,p-.69)*.11:.65
     liquid(290,170,461,341,L)
     if(ice>0)for(let i=0;i<6;i++)place(384+i%3*126,283+floor(i/3)*98,rand(i)*.27,()=>{
       let v=107*Math.cbrt(ice);box(-v/2,-v/2,v,v,13,grad(0,-47,28,65,'#ebfbff','#80c8ffd4','#def8ffe8'),'#edfdff',3)
     })
     if(id==='boil'){
       const level=clip((y-50)/(d-50)),n=(y>=d?76:19)*level
       for(let j=0;j<n;j++){let u=part(p*(4+rand(j)*5)+rand(j+19)),x=327+rand(j+6)*380+sin(11*u+j)*9
         oval(x,486-187*u,3+u*9,'#e3f9ff20',4+u*9,'#cefbffaf',1.4)}
       for(let i=0;i<n/1.8;i++){let u=part(p*3+rand(i));alpha(.19*(1-u),()=>glow(362+296*rand(i+8)+sin(5*u+i)*42,260-210*u,34+42*u,'#f3ffff9f'))}
     }
     glass(290,170,461,341)
     const start=id==='melt'?-20:id==='therm'?-10:0,span=id==='melt'?40:110
     rod(829,107,94,430);box(838,115,76,413,8,'#dae3ec')
     scale(871,142,343,50,5,true)
     let h=326*clip((y-start)/span)
     oval(857,485,15,'#e44335');line(857,485,857,485-h,'#e44335',10)
     tag(val(y,'°C'),1019,485-h,white)
   }else if(id==='conduct'){
     for(let i=0;i<2;i++){steel(i?849:171,281,174,222,i?'#1483c3':'#b64525');txt(i?'20 °C':a+' °C',i?934:258,410)}
     rod(331,334,533,75);box(332,335,531,73,6,grad(332,0,863,0,'#ff4105b9','#edcd8422','#208cff99'))
     for(let j=0;j<12;j++)oval(336+515*part(p*3+j/12),372,3+6*b/400,gold)
     tag('热流 '+val(z,'W'),600,214,gold)
   }else if(is('engine','gas','first')){
     const engine=id==='engine',first=id==='first',w=engine?y/100:first?.45+.4*p*b/200:(a===2?1:mix(1,b,p))/2
     const h=engine?310+138*w:514-w*289
     glass(403,114,390,436)
     if(engine){
       let A=4*PI*p,X=597+69*sin(A),Y=155+69*cos(A)
       oval(597,155,84,'#182635',84,'#b0cde7',9);line(X,Y,597,h,metal[3],21);bolt(X,Y,16);bolt(597,155,19)
       tag(['吸气','压缩','做功','排气'][min(3,floor(p*4))],246,315,gold)
       if(p>.5&&p<.75)glow(598,501,195,'#ff7c1eee',548-h)
       if(peer){
         const ratio=z/max(z,l.calc(...peer).ex)
         tag('净功率对比',989,459,mint)
         box(951,164,76,228,10,'#091627','#678f9f')
         box(961,382-208*ratio,56,208*ratio,8,grad(0,165,0,382,mint,'#1083bb'))
       }
     }else{rod(582,91,31,h-83);tag(engine?'':first?'ΔU '+val(y,'J'):val(y,'kPa'),965,231)}
     rod(410,h-18,376,40)
     for(let i=0;i<84;i++){
       let x=421+354*abs(2*part(rand(i)+p*(2+rand(i+67)))-1)
       let H=h+35+(501-h)*abs(2*part(rand(i+98)+p*(1.1+rand(i+73)*2))-1)
       if(engine&&i>84*(1-w)*1.7&&(p<.25||p>.75))continue
       oval(x,H,4.3,engine&&p>.5?gold:mint)
     }
   }else if(is('evap','frost')){
     let frost=id==='frost',h=499-y*2.18
     if(!frost){liquid(246,229,707,307,clip((536-h)/307));glass(246,229,707,307)}
     else{rod(238,519,731,37);for(let j=0;j<96;j++){
       let Y=512-rand(j)*y*.88,X=258+rand(j+123)*688
       place(X,Y,rand(j+88)*2,()=>{for(let i=0;i<3;i++){let q=i*PI/3;line(-cos(q)*y*.19,-sin(q)*y*.19,cos(q)*y*.19,sin(q)*y*.19,'#e2faffcd',3)}})
     }}
     for(let j=0;j<(frost?a/1.5:5+0.12*a*d*b);j++){
       let r=part(rand(j)+p*(rand(j+78)+2)),h0=frost?499-y*.7:h
       oval(285+rand(j+12)*600+sin(8*r+j)*24,mix(h0,101,frost&&b?1-r:r),3+rand(j+9)*3,cold)
     }
   }else if(id==='cap'){
     let base=357
     liquid(210,272,764,278,(550-base)/278);glass(210,272,764,278)
     let w=45+38*a,h=base-3*y,X=595
     box(X-w/2,81,w,410,12,'#d8ffff19','#e9fbff',3);box(X-w/2+4,h,w-8,489-h,5,'#36bdffe3')
     c.beginPath();c.moveTo(X-w/2+3,h);c.quadraticCurveTo(X,h+32*cos(b*rad),X+w/2-3,h);path(null,white,4)
     line(687,h,751,h,gold,2,6);line(721,h,721,base,gold,2);tag(val(y,'mm'),862,h,gold)
   }else if(id==='tension'){
     let w=128+b*39,X=600-w/2,Y=489-225*p
     rod(X,128,w,16);rod(X,128,14,422);rod(X+w,128,14,422)
     box(X+14,144,w-14,Y-144,1,grad(X,144,600,Y,'#35b3ff50','#bd83ed89','#a2f9f485','#f9dbab73'));rod(X,Y,w+14,19,brass)
     arrow(600,Y-5,600,Y-65,gold);tag(val(y,'mN'),970,383,gold)
   }else if(id==='oil'){
     oval(600,332,488,'#14739d82',238,'#e3f5ffaf',8)
     for(let j=-9;j<=9;j++){let X=448*sqrt(1-sq(j/10));line(600-X,332+j*22,600+X,332+j*22,'#b5edfe55',1.2);line(600+j*44,332-X*.49,600+j*44,332+X*.49,'#b5edfe55',1.2)}
     if(y>0)oval(600,332,14*sqrt(y),'#e0d5737c',7*sqrt(y),gold,3)
     tag(val(y,'cm²'),600,602,gold)
   }else{
     grid()
     if(id==='gap'){
       let r=mix(3,a,ramp(p)),D=134*r
       for(let j of [-1,1]){let x=600+j*D/2;ball(x,327,62,j>0?gold:cold);arrow(x,445,x-96*j*Math.sign(r-1),445,j>0?gold:cold)}
       tag(val(r,'r₀'),600,152)
     }else if(id==='solid'){
       for(let i=0;i<96;i++)ball(268+i%12*62+(b?rand(i)*55:0),119+floor(i/12)*52+(b?rand(i+8)*41:0),12,cold)
       arrow(600,311,600+200*cos(a*rad*ramp(p)),311-200*sin(a*rad*ramp(p)),gold,8);tag('响应 '+fmt(y),600,591)
     }else{
       for(let i=0;i<232;i++){
         let h=rand(i+78),u=rand(i),q=rand(i+921)
         let X=part(u*(d?1:.5)+(!d&&i%2?.5:0)+p*(q-.5)*a/95),Y=part(h+p*(u-.5)*a/117)
         oval(105+X*990,108+Y*448,d?3:6,d||i%2?cold:gold)
       }
       if(d){
         let X=600,Y=314,ps=[[X,Y]]
         for(let j=0;j<floor(152*p);j++){X=clip(X+24*(rand(j)-.5)*sqrt(a/(80*b)),155,1060);Y=clip(Y+24*(rand(j+65)-.5)*sqrt(a/(80*b)),144,516);ps.push([X,Y])}
         poly(ps,gold,3);ball(X,Y,15+b*3,gold)
       }
     }
   }

 }else if(is('field','magnet','coil','wire','static','coulomb')){
   grid()
   if(id==='wire'){
     const R=mix(12,b,ramp(p))*18
     if(a)for(let j=1;j<=6;j++){let r=j*39;arc(600,335,r,0,tau,cold+'a5',2);let h=-Math.sign(a)*(p*5+j);arrow(600+r*cos(h),335+r*sin(h),600+r*cos(h)+sin(h)*22*Math.sign(a),335+r*sin(h)-cos(h)*22*Math.sign(a),cold,4)}
     oval(600,335,37,grad(561,310,630,370,...brass));txt(a>0?'⊙':a<0?'⊗':'0',600,336,white,41)
     line(600,335,600+R,335,gold,2,6);tag(val(y,'μT'),600+R+97,335,gold)
   }else if(is('static','coulomb')){
     let gap=id==='static'?574-269*ramp(p):mix(50,d,ramp(p))*15
     for(let j=0;j<2;j++){
       let x=600+(j-.5)*gap,charge=id==='coulomb'?(j?b:a):j?y:-y,r=min(91,gap*.38)
       if(id==='static'&&b&&j){steel(x-94,234,188,212);for(let k of [-1,1])for(let i=0;i<5;i++)txt(k*a>0?'+':k*a<0?'−':'·',x+63*k*ramp(p),257+41*i,k*a>0?red:cold,31)}
       else{ball(x,337,r,(id==='static'&&b?a:charge)>0?red:cold);txt(id==='static'&&b?(a>0?'+':a<0?'−':'0'):charge>0?'+':charge<0?'−':'0',x,337,white,r)}
       if(id==='coulomb'){let h=(j?1:-1)*Math.sign(a*b);arrow(x,213,x+h*min(156,sqrt(y)*28),213,mint,6)}
     }
     tag(id==='static'?(b?'电荷分离':'电子转移'):'间距 '+val(gap/15,'cm'),600,534)
   }else{
     let field=id==='field',sol=id==='coil',s=field?a:sol?-Math.sign(a):b?a:-a,h=field?b:-s
     let R=field?221:sol?158+3.4*d:186,X=600-R,Z=600+R,Y=338
     function vec(x,y){let A=hypot(x-X,y-Y),B=hypot(x-Z,y-Y)
        if(min(A,B)<10)return [0,0]
        let f=s/(A**3),g=h/(B**3);return [(x-X)*f+(x-Z)*g,(y-Y)*(f+g)]
     }
     if(s||h){
       if(field&&help){
         for(let x=60;x<1135;x+=6)for(let yy=85;yy<576;yy+=6){
           let l=hypot(x-X,yy-Y),r=hypot(x-Z,yy-Y);if(min(l,r)<42)continue
           let q=100*(s/l+h/r),e=hypot(...vec(x,yy))*340
           if(abs(q-round(q))<e)oval(x,yy,1.4,'#ffcb7da8')
         }
       }
       for(let j=0;j<2;j++)if(j?h:s)for(let n=0;n<16;n++){
         let x=(j?Z:X)+cos(n*PI/8)*31,r=Y+sin(n*PI/8)*31,ps=[],sign=Math.sign(j?h:s)
         
         for(let i=0;i<257;i++){
            const [dx,dy]=vec(x,r),L=hypot(dx,dy)
            if(!L||x<52||x>1148||r<75||r>593)break
            ps.push([x,r])
            if((i+floor(p*80))%63===0)arrow(x,r,x+15*dx/L,r+15*dy/L,cold,2.8)
            x+=sign*4*dx/L;r+=sign*4*dy/L
         }
         poly(ps,'#60cef383',2)
       }
     }
     if(field){for(let [x,q] of [[X,s],[Z,h]]){ball(x,Y,35,q>0?red:cold);txt(q>0?'+':q<0?'−':'0',x,Y,white,34)}
       let H=Y-10*d*ramp(p);oval(600,H,7,gold);tag(val(y,'V'),600,H-43,gold)
     }else{
       if(sol){
         rod(X,Y-34,2*R,68);for(let i=0;i<round(b/10);i++)oval(X+2*R*i/round(b/10),Y,18,null,64,brass[3],5)
       }else{box(X,Y-47,R,94,5,grad(0,Y-45,0,Y+48,s>0?'#ff8464':'#499df2',s>0?'#b93527':'#174ca7'));box(600,Y-47,R,94,5,s>0?'#2854a4':'#c03b34')}
       if(s){txt(s>0?'N':'S',X+38,Y);txt(s>0?'S':'N',Z-38,Y)}
       let q=sol?174:60+9*mix(20,d,ramp(p))
       if(s)place(600,338-q,s<0?PI:0,()=>{poly([[0,-10],[50,0],[0,10]],null,0,red);poly([[0,-10],[-50,0],[0,10]],null,0,white);bolt(0,0,6)})
       tag(sol?val(y,'mT'):'磁针红端为 N 极',600,577)
     }
   }
 }else if(is('electron','lorentz','scatter','spectra','photo','mass','quantum','decay','relativity')){
    grid()
    if(id==='electron'){
       let h=d*33,Y=334
       for(let j of [-1,1]){rod(226,Y+j*h-8,750,16,j*a<0?brass:metal);txt(j*a<0?'+':j*a>0?'−':'0',183,Y+j*h)}
       if(a)for(let x=286;x<988;x+=93)arrow(x,Y-55*Math.sign(a),x,Y+55*Math.sign(a),'#81c2e86e',2.6)
       let pos=q=>[226+q*750,Y-m.at(q*m.duration)*6.6]
       curve(pos,0,p,cold);ball(...pos(p),13);tag('电子束',337,102)
    }else if(id==='lorentz'){
       if(b)for(let j=0;j<66;j++)txt(b>0?'⊗':'⊙',165+j%11*86,120+floor(j/11)*81,'#81aacf78',24)
       let r=b?min(214,63+8*z):0,s=(d?1:-1)*Math.sign(b)
       const particlePath=(q)=>{return b?[600+r*cycle(q),337+s*r*cos(q*tau)]:[146+897*q,335]}
       curve(particlePath,0,p,gold,4);ball(...particlePath(p),16,d?red:cold);tag(val(z,'mm'),986,573)
    }else if(id==='scatter'){
       glow(600,338,134,'#ff6f2fb9');ball(600,338,37,red);txt('+',600,339)
       const x=478+83*abs(a)/6,H=338-a*33,theta=-z*rad*(a<0?-1:1)
       function pos(q){let s=(q-.5)*662;return s<0?[x+s,H]:[x+s*cos(theta),H+s*sin(theta)]}
       curve(pos,0,p,cold);ball(...pos(p),14,gold);tag('偏转角 '+fmt(z,1)+'°',875,135,gold)
    }else if(id==='spectra'){
       const levels=[0,547,383,256,187,145,116],A=levels[a],B=levels[b]
       for(let i=1;i<=6;i++){line(145,levels[i],515,levels[i],i===a||i===b?gold:metal[3],3);txt('n='+i,95,levels[i],white,20)}
       arrow(313,A,313,B,cold);ball(313,p<.4?A:B,12,cold)
       box(711,207,355,229,13,'#030409','#5e7294')
       if(p>=.4){let color=z<380?'#9873ff':z>600?red:z>460?cold:'#8d7aff'
         let X=z<380?777:786+(z-380)*.71
         curve(q=>[333+336*q,B+14*cycle(6*q)],0,clip((p-.4)*4),color)
         glow(X,321,44,color+'a0',218);line(X,238,X,409,color,6)
       }
       tag((z<380?'紫外 ':'可见光 ')+fmt(z,1)+' nm',876,505)
    }else if(id==='photo'){
       rod(305,499,640,55);rod(913,138,40,355,brass)
       for(let i=0;i<d/5;i++){let q=part(p*2+rand(i)),X=364+rand(i+99)*395;line(X-210*q,499-q*340,X-210*q-27,456-q*340,a>575?red:a>480?mint:'#8c82ff',5)
         if(y>0){let u=part(p*sqrt(y)+rand(i+55));ball(X+(904-X)*u,485-u*246,7,cold)}
       }
       tag(y?'电子逸出':'未达到逸出功',808,129,gold)
    }else if(id==='mass'){
       const count=(p<.5)!==!!b?2:1
       for(let i=0;i<count;i++){let X=600+(count===2?(i?1:-1)*592*abs(.5-p):0)
        for(let j=0;j<27/count;j++)ball(X+102*sqrt(rand(j))*cos(j*8),340+99*sqrt(rand(j))*sin(j*8),23,j%2?red:cold)}
       if(p>.5)alpha(2-2*p,()=>glow(600,333,453,'#ffdf9bf3'))
       tag(val(y,'MeV'),600,562,gold)
    }else if(id==='decay'){
       let N=Math.ceil(sqrt(b*2)),step=min(52,845/N)
       for(let j=0;j<b;j++){let X=600+((j%N)-N/2)*step,Y=131+floor(j/N)*step
         oval(X,Y,step*.31,(j*401)%b<y?gold:'#5e748d')}
       tag('亮点表示未衰变的核',600,592,gold)
    }else if(id==='quantum'){
       for(let j=0;j<y;j++){let x=600+452*(rand(j)-.5)*2
         let q=(x-600)/(.7274/a*138/b)
         if(rand(j+922)<sq(cos(PI*q)))oval(x,136+rand(88+j)*374,4,cold)}
       tag('电子逐次到达屏幕',596,582)
    }else{
       for(let j=0;j<2;j++){let X=354+490*j,Q=j?y:t
         oval(X,325,155,'#142338',155,metal[3],7)
         for(let i=0;i<60;i++)place(X,325,i*PI/30,()=>line(0,-138,0,i%5?-129:-115,white,2))
         arrow(X,325,X+100*sin(Q*PI/6),325-100*cos(Q*PI/6),j?gold:cold,6)
         tag((j?'飞船 ':'地面 ')+val(Q,'s'),X,547,j?gold:cold)}
    }
 }else if(id==='motor'){
    // End view along the rotor shaft. With B pointing right, inward current gives downward force.
    const angle=t*2*a*b,phase=sin(angle),x=414,Y=329
    grid()
    tag('电机截面 · 沿轴看',x,80,white,25)
    for(let sign of [-1,1]){
      const u=x+sign*238
      steel(u-48,148,96,364,sign<0?'#ce4842':'#2060af')
      txt(sign<0?'N':'S',u,Y,white,46)
    }
    if(b&&help)for(let i=-2;i<=2;i++)alpha(.46,()=>arrow(x-184,Y+72*i,x+184,Y+72*i,cold,2))
    oval(x,Y,151,'#07101ca9',151,'#8daac5',3)
    arc(x,Y,141,0,tau,'#344659',3)
    const dx=phase*113,dy=-cos(angle)*113
    line(x+dx,Y+dy,x-dx,Y-dy,'#83512d',24)
    line(x+dx,Y+dy,x-dx,Y-dy,'#ffc27a',11)
    for(let sign of [-1,1]){
      let X=x+sign*dx,h=Y+sign*dy,dir=Math.sign(a*(abs(phase)<1e-7?1:phase))*sign
      oval(X,h,25,'#101b27',25,gold,4)
      txt(!a?'':dir>0?'×':'•',X,h,white,35)
      if(help&&a*b)arrow(X,h+dir*27,X,h+dir*(44+min(49,abs(a*b)*22)),gold,5)
    }
    bolt(x,Y,29)
    line(x+25,Y+3,758,318,'#c8d6e2a8',2,8)
    tag('转轴',744,287,white,23)
    const fx=967,fy=322
    oval(fx,fy,158,'#05111dbb',158,'#6e8fa7',6);arc(fx,fy,150,0,tau,'#becde0',2)
    for(let k=0;k<5;k++)place(fx,fy,angle+tau*k/5,()=>{
      c.beginPath();c.moveTo(-9,6);c.bezierCurveTo(-84,-66,-66,-135,-18,-140);c.bezierCurveTo(83,-142,21,-60,12,2)
      path(grad(0,-146,0,-12,...(k===0?brass:metal)),'#b0c3cf',1.8)
    })
    bolt(fx,fy,28)
    tag(!a||!b?'无驱动力矩':a>0?'扇叶顺时针转':'扇叶逆时针转',fx,107,mint,24)
    if(help){
     txt('磁场 N → S     × 电流向里     • 电流向外',392,549,cold,23)
     txt('金色箭头表示磁场对导线的力',392,594,gold,24)
     if(peer){
      const r=z/max(1e-8,z,l.calc(...peer).ex)
      txt('峰值力矩',833,549,white,24)
      box(905,537,248,24,7,'#0c162c','#537591')
      if(r>0)box(908,540,242*r,18,6,gold)
     }else txt('线圈带动转轴',950,549,white,24)
     txt('转轴带动扇叶送风',950,593,mint,24)
    }
 }else if(l.group===7&&id!=='self'){
    if(is('generator','amp','rod')){
       let amp=id==='amp',rodMode=id==='rod',gen=id==='generator',ang=gen?tau*a*t:t*2*a*b,dir=amp?y:rodMode?d:1
       if(amp||rodMode){
         let h=(amp?b:a)
         if(h)for(let j=0;j<45;j++)txt(h>0?'⊗':'⊙',261+j%9*82,139+floor(j/9)*89,'#79dbffc3',29)
         if(amp){let Y=337-29*y;rod(239,Y-13,718,26,brass)
           arrow(598,Y-30,598+39*a*ramp(p),Y-30,gold);arrow(600,Y,600,Y-40*y,cold,7);tag('安培力 '+val(y,'N'),806,119)}
         else{rod(251,162,693,22);rod(251,481,693,22);rod(248,168,21,324);let X=580+(p-.5)*d*143;rod(X,129,25,419,brass)
          arrow(X,316,X+42*d,316,gold);tag(val(z,'A'),357,303)}
       }else{
         foot(600,562,771);for(let j of [-1,1]){steel(516+342*j,187,168,342,j<0?'#c64135':'#1958b6');txt(j>0?'S':'N',600+j*342,333,white,53)}
         rod(589,99,22,444)
         let w=194*cos(ang),h=54*sin(ang)
         for(let i=0;i<9;i++){let n=207+i*3
           poly([[600-w,n-h],[600+w,n+h],[600+w,n+208+h],[600-w,n+208-h],[600-w,n-h]],i%2?brass[3]:brass[1],4)}
         if(help){let k=gen?Math.sign(y):Math.sign(a*cos(ang)*b);arrow(600-w,325-h,600-w,325-h-95*k,cold);arrow(600+w,325+h,600+w,325+h+95*k,gold)}
         tag(gen?val(y,'V'):'线圈转动',596,99)
       }
    }else if(id==='induct'){
      let X=137+924*p
      foot(597,551,387)
      for(let j=0;j<11;j++)arc(490+j*21,301,126,PI/2,1.5*PI,brass[1],12)
      box(X-124,245,124,112,5,b>0?blue:red);box(X,245,124,112,5,b>0?red:blue);txt(b===0?'':b>0?'N':'S',X+66,301,white,41);txt(b===0?'':b>0?'S':'N',X-66,301,white,41)
      for(let j=0;j<11;j++){place(489+j*21,301,0,()=>{c.scale(.26,1);arc(0,0,126,-PI/2,PI/2,grad(0,-126,0,126,...brass),19)})}
      box(472,441,246,96,14,'#ffebc1','#384964',6)
      for(let i=-6;i<=6;i++)place(595,527,i*.167,()=>line(0,-70,0,-58,'#27364a',2))
      arrow(595,527,595+65*sin(atan(z*.08)),527-65*cos(atan(z*.08)),red,4);tag(k?'闭合回路':'开路',605,116)
    }else if(id==='eddy'){
       rod(374,161,472,24);for(let i of [-1,1])steel(524+i*262,339,152,194,i<0?'#d73b2f':'#28569f')
       place(600,170,-y*.56,()=>{rod(-9,0,18,213);rod(-83,190,166,137,brass);if(b)for(let i=-3;i<=3;i++)line(19*i,222,19*i,328,'#08192e',7)})
       bolt(600,168,22);tag(d?'交变驱动':'自由衰减',592,580)
    }else if(id==='transform'){
       for(let j of [184,474])rod(272,j,655,61)
       for(let j of [-1,1]){let x=556+j*279;rod(x,184,95,327)
         let n=round((j<0?a:b)/10)
         for(let i=0;i<n;i++)rod(x-31,235+i*228/n,153,min(23,212/n),brass)
         tag((j<0?a:b)+' 匝',x+46,104)}
       for(let i=0;i<24;i++){let q=part(i/24+.12*sin(tau*p*3))*2*PI;oval(601+279*clip(3*cos(q),-1,1),358+146*clip(3*sin(q),-1,1),5,cold)}
       tag('有效值 '+val(z,'V'),596,355,gold)
    }

 }else{
   const solar=id==='solar',branch=is('parallel','home'),two=is('series','fault')
   let current=id==='joule'?a:id==='fault'?z:id==='sensor'?+(z==='亮'):id==='rc'?a/b*exp(-p*5)*(k?-1:1):id==='battery'?m.value(t):id==='resist'?1:y
   function cable(points,flow=current){for(let j=1;j<points.length;j++){
     let [x,y]=points[j-1],[X,Y]=points[j]
     line(x,y,X,Y,'#0a0f18',15);line(x,y,X,Y,'#657989',10);line(x,y-2,X,Y-2,'#c0ced689',2)
     if(flow)for(let i=0;i<1;i+=56/hypot(X-x,Y-y)){let u=part(i+p*(1+Math.log1p(abs(flow))*1.4)*Math.sign(flow));oval(mix(x,X,u),mix(y,Y,u),5,mint)}
   }}
   function lamp(x,y,q){
     let A=clip(q);glow(x,y,105,'#ff9a2e'+Math.round(210*A).toString(16).padStart(2,'0'))
     oval(x,y,41,radial(x-21,y-24,80,'#edfbff91','#fbb06229','#dcf6fe3d'),48,'#ced7dd',3)
     poly([[x-10,y+37],[x-16,y],[x-9,y-11],[x,y],[x+9,y-11],[x+16,y],[x+10,y+37]],q>0?'#ffeba9':'#bcbcbc',4)
     alpha(A,()=>glow(x,y,58,'#fffad2'));rod(x-23,y+38,46,26)
   }
   const resistor=(x,y,r,bad=false)=>{
     rod(x-76,y-22,152,44,brass)
     for(let i=0;i<4;i++)box(x-49+i*27,y-22,9,44,1,[red,'#423938','#593bc6','#e2b728'][i])
     if(bad){box(x-11,y-22,22,44,1,'#051421');txt('断',x,y-58,red)}
     if(help)txt(r+' Ω',x,y+57,white,24)
   }
   if(solar){
     for(let j=0;j<6;j++)for(let i=0;i<9;i++){let x=216+j*49+i*6,H=404-28*i
       box(x,H,47,26,2,grad(x,H,x+44,H+26,'#31589a','#062c66'),'#5498de')
       line(x+21,H,x+21,H+23,'#b6dfff58')}
     alpha(a/1000,()=>{glow(384,113,275,'#ffe58ac3');for(let j=0;j<7;j++)arrow(221+j*46,85,264+j*46,234,gold)})
     cable([[400,431],[400,498],[886,498],[886,380]],z)
       cable([[915,382],[915,540],[308,540],[308,431]],z);lamp(900,321,z/750);tag(val(z,'W'),900,169)
   }else{
     steel(105,116,995,435,'#28435c')
     const L=194,R=1000,H=455,Y=212
     for(let j=0;j<22;j++)for(let i=0;i<8;i++)oval(161+j*41,162+i*48,3,'#03162495')
     if(id==='home'){
       cable([[485,H],[L,H],[L,167],[R,167]])
       cable([[276,371],[R,371],[R,H],[707,H]])
     }else if(id==='parallel'){
       cable([[485,H],[L,H],[L,Y+128]]);cable([[L,Y+128],[L,Y],[R,Y],[R,Y+128]],a/b)
       cable([[R,Y+128],[R,H],[707,H]])
     }else cable([[485,H],[L,H],[L,Y],[R,Y],[R,H],[707,H]])
     if(branch){
       let n=id==='parallel'?2:b
       for(let j=0;j<n;j++){
         let x=269+668*(j+.5)/n
         let on=id==='parallel'?(j?k:1):!!y
         if(j>0&&id==='parallel')cable([[L,Y+128*j],[R,Y+128*j]],on?a/d:0)
         let h=Y+128*j/max(1,n-1)
         if(id==='parallel'){
           resistor(529,h,j?d:b);lamp(798,h-23,on*a/(j?d:b));if(j&&!on){box(287,h-9,101,21,0,'#253a50');line(284,h,371,h-49,gold,7)}
         }else{
           cable([[x,167],[x,219]],current/n);cable([[x,326],[x,371]],current/n)
           lamp(x,265,on*a/10)
           for(let H of [167,371])bolt(x,H,9)
         }
       }
       if(id==='home')tag(!current?'过载已断开':b+' 个并联负载',610,108,current?mint:red)
     }else if(id==='rc'){
       for(let j of [-1,1]){rod(598+j*41,Y-64,15,131);for(let i=0;i<round(5*y/a);i++)txt(j>0?'−':'+',607+j*72,Y-44+22*i,j>0?cold:red,21)}
       box(573,Y-16,57,32,0,'#22394c');tag(val(y,'V'),602,326);resistor(335,Y,b*1000)
     }else if(id==='resist'){
       let X=251+ramp(p)*650
       const radius=26*sqrt(b)
       rod(247,Y-radius,648,2*radius,d===0?brass:metal)
       if(peer){oval(361,321,radius*1.6,grad(290,284,405,357,...(d===0?brass:metal)));tag('截面',361,404,mint)}
       line(X,132,X,186,gold,7);arrow(X,139,X,189,gold);tag('已接入 '+val(a*ramp(p),'m'),599,331)
     }else if(is('joule','self')){
       spring(292,Y,891,Y,28,61);if(id==='joule'){alpha(clip(a*a*b/55)*ramp(p),()=>glow(603,Y,378,'#ff5518ee',114));tag('放热 '+fmt(y)+' J',584,323,gold)}
       else{
         alpha(clip(y*b/6),()=>{glow(600,Y,290,'#54e6ff63',89)
           if(help)for(let j=1;j<=3;j++)oval(600,Y,323+j*20,null,46+j*17,'#65d9ff77',2)})
         tag((d?'断源续流  ':'接通电源  ')+val(y,'A'),599,360)
       }
     }else if(id==='sensor'){
       alpha(y/600,()=>{glow(356,140,168,'#ffe29bcc')
         for(let j=-1;j<=1;j++)arrow(340+j*33,99,355+j*23,172,gold)})
       ball(355,Y,31,y<b?gold:blue);lamp(784,Y+24,current)
       tag(val(y,'lx'),696,331,gold)
       tag(y<b?'低于阈值':'达到或高于阈值',412,322)
     }else{
       if(two){
         resistor(386,Y,id==='fault'?10:b);resistor(798,Y,id==='fault'?10:d,id==='fault'&&b===1)
         if(id==='fault'&&b===2)cable([[667,Y],[667,147],[901,147],[901,Y]])
         if(id==='fault')tag('表笔测量处',d?798:386,337)
         else tag(val(y*b,'V')+'   +   '+val(y*d,'V'),598,339)
       }else{
         resistor(650,Y,id==='ohm'?b:p===0?'∞':fmt(d/ramp(p)))
         if(id==='ohm'){
           if(!d){box(257,Y-12,108,24,0,'#203753');line(252,Y,354,160,gold,8)}
           cable([[541,Y],[541,344],[759,344],[759,Y]],0)
           for(let [x,y,s] of [[420,Y,'A'],[647,344,'V']]){oval(x,y,38,'#d6e0db',38,'#192736',8);txt(s,x,y,'#0e3041',28)}
         }else tag('电源内阻 '+val(b,'Ω'),604,335)
       }
     }
     if(id==='self'&&d||id==='rc'&&k)rod(458,438,284,32)
     else{
       box(454,403,286,107,14,grad(0,403,0,510,'#748491','#28313a','#0d1423','#465665'),'#a3b4cc');rod(454,403,72,107,brass)
       txt('+',490,457,white,32);txt('−',711,457)
       txt(id==='home'?'12 V':id==='self'?'6 V':id==='sensor'?'控制器':id==='joule'?val(a*b,'V'):id==='resist'?'测量仪':id==='ohm'?val(z,'V'):val(a,'V'),611,458)
     }
   }
 }
 c.restore()
}
const photos=Array.from({length:10},(_,i)=>{let im=new Image();im.src='assets/app'+i+(i<5?'.png':'.jpg');return im})

