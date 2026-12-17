// Each pair starts with a textbook problem and changes a condition in the second.
const practiceBook={
 pend:[
 [
  {name:'从一端摆到另一端',fig:['端点 A','最低点 B','端点 C'],q:'摆球从左端 A 静止释放，经过最低点 B，第一次到达右端 C 用了 0.90 s。这个单摆的周期是多少？',a:['0.45 s','0.90 s','1.80 s'],key:2,
   hint:'从 C 回到 A 还得走多久？把一个完整往返的路线写出来。',
   steps:['找起点和终点｜一个周期的路线是 A → B → C → B → A。回到 A 时，速度也再次为零。','比较去程和回程｜忽略阻力，两段用时相同。已知的 0.90 s 只占半个周期。','求周期｜T = 2 × 0.90 s = 1.80 s。'],
   trap:'A 和 C 处速度都为零，但位置不同。到达 C 时还没完成一次往返。'},
  {name:'数过最低点的次数',fig:['A','向右经过 B','C'],q:'第一次向右经过 B 时开始计时，第 11 次向右经过 B 时停表，读数为 16.0 s。摆球的周期是多少？',a:['1.60 s','约 1.45 s','3.20 s'],key:0,
   hint:'在纸上标出第 1、2、3 次向右经过 B 的时刻。它们之间有几个间隔？',
   steps:['看方向｜从向右经过 B 到下一次向右经过 B，中间还会向左经过一次 B。两次同向经过相隔一个周期。','数间隔｜第 1 次是计时起点，第 11 次是终点，中间有 11 − 1 = 10 个周期。','求平均值｜T = 16.0 s ÷ 10 = 1.60 s。'],
   trap:'用秒表累计测量时，第一次按表记为 0 个周期。'}
 ],
 [
  {name:'摆长改变，周期怎么变？',fig:['0.36 m','0.81 m',2.25],q:'同一地点，两只单摆都做小角度摆动。短摆长 0.36 m，周期为 1.20 s。长摆长 0.81 m，周期约为多少？',a:['1.80 s','2.70 s','0.80 s'],key:0,
   hint:'先求摆长之比。小角度下，周期与摆长的平方根成正比。',
   steps:['控制条件｜地点相同，重力加速度 g 相同。小角度下 T ≈ 2π√(L/g)。','求周期比｜T长 / T短 ≈ √(0.81 / 0.36) = √2.25 = 1.5。','代入已知周期｜T长 ≈ 1.20 × 1.5 s = 1.80 s。'],
   trap:'摆长变成 2.25 倍，周期只变成 1.5 倍。可在实验台分别设置这两个摆长核对。'},
  {name:'给走慢的摆钟调速',fig:['调整前','调整后',0.9],q:'摆钟的周期为 2.20 s，要把它调到 2.00 s。地点不变，摆角很小，调节后的摆长约为原来的多少？',a:['91%','121%','83%'],key:2,
   hint:'先判断摆长应该增加还是减小。要从周期比反求摆长比，试着把关系式两边平方。',
   steps:['判断方向｜周期要缩短，应把摆锤上移，减小摆长。','反求摆长比｜由 T ≈ 2π√(L/g) 得 L新 / L原 ≈ (T新 / T原)²。','计算比例｜(2.00 / 2.20)² = 100 / 121 ≈ 0.826，取整约为 83%。'],
   trap:'调到原来的 83%，相当于缩短约 17%。'}
 ],
 [
  {name:'设计两只摆的同步节拍',fig:['短摆 0.40 m','长摆 ？',2],q:'两摆在同一地点从相同的小角度同时释放。短摆长 0.40 m。短摆完成两次往返时，长摆恰好完成一次。长摆应有多长？',a:['0.80 m','1.60 m','0.10 m'],key:1,
   hint:'两摆经过的总时间相同。把各自的往返次数乘以各自的周期。',
   steps:['列同步条件｜同一段时间内，2T短 = T长，所以长摆周期是短摆的 2 倍。','从周期比求长度比｜同一地点做小角度摆动，L长 / L短 ≈ (T长 / T短)² = 4。','算摆长｜L长 ≈ 4 × 0.40 m = 1.60 m。'],
   trap:'同样长的时间里，往返次数越多，单次往返的时间越短。'},
  {name:'从两摆的次数反推摆长',fig:['甲摆 0.64 m','乙摆 ？',1.5],q:'同一地点，两摆均做小角度摆动。在同一段时间内，甲恰好往返 30 次，乙恰好往返 20 次。甲长 0.64 m，乙长约多少？',a:['1.44 m','0.96 m','0.28 m'],key:0,
   hint:'先判断哪只摆的周期更长。用 30T甲 = 20T乙 求出周期比。',
   steps:['比周期｜T乙 / T甲 = 30 / 20 = 1.5。乙摆得更慢，应更长。','比摆长｜同一地点、小角度下，摆长比约等于周期比的平方，即 1.5² = 2.25。','求乙的摆长｜L乙 ≈ 0.64 × 2.25 m = 1.44 m。'],
   trap:'用次数之比求周期之比时要取倒数。算完后可以再检查乙摆是否更长。'}
 ]],
 project:[
 [
  {name:'谁先落地？',fig:['同时释放','同一高度','双球'],q:'在同一高度，甲球水平抛出，乙球同时由静止释放。两球均可视为质点，忽略空气阻力。哪一个先到达水平地面？',a:['甲先落地','同时落地','乙先落地'],key:1,
   hint:'只看竖直方向。两球开始时的竖直速度、下落高度和加速度有什么差别？',
   steps:['分解运动｜甲球的初速度沿水平方向，所以甲、乙两球的初始竖直速度都为零。','比较下落距离｜经过相同时间 t，两球都下落了 gt² / 2。','判断落地时刻｜两球离地高度相同，达到地面时的 t 都是 √(2h/g)，因此同时落地。'],
   trap:'甲球飞过的路径更长。决定落地时间的是竖直方向的运动。'},
  {name:'飞行时间过半时在哪里？',fig:['时间过半','总落差 4 m','中点'],q:'小球从 4 m 高处水平飞出，忽略空气阻力。经过总飞行时间的一半时，小球离地还有多高？',a:['1 m','2 m','3 m'],key:2,
   hint:'竖直下落距离与时间的平方成正比。先求已经下落多少，再求离地高度。',
   steps:['设总时间为 t｜竖直方向做自由落体运动，总落差 h = gt² / 2。','计算前半程落差｜时间变为 t / 2，下落距离是总落差的 (1/2)² = 1/4，即 1 m。','求剩余高度｜离地高度 = 4 m − 1 m = 3 m。'],
   trap:'水平位移走了一半，竖直落差只走了四分之一。题目问剩余高度。'}
 ],
 [
  {name:'同一平台，两种初速度',fig:['3 或 6 m/s','h = 5 m','双速'],q:'从 5 m 高的平台先后以 3 m/s、6 m/s 水平抛出小球。忽略空气阻力，取 g = 10 m/s²。两次的水平射程分别为多少？',a:['3 m、12 m','3 m、3 m','3 m、6 m'],key:2,
   hint:'两次的落差相同。先求共同的飞行时间，再分别乘以水平速度。',
   steps:['求时间｜由 h = gt² / 2，得 t = √(2h/g) = √(2 × 5 / 10) s = 1 s。','求第一次射程｜水平方向速度不变，x₁ = v₁t = 3 × 1 m = 3 m。','求第二次射程｜x₂ = v₂t = 6 × 1 m = 6 m。'],
   trap:'同一高度水平抛出，初速度加倍，飞行时间不变，射程加倍。'},
  {name:'提高平台，射程怎样变？',fig:['速度不变','h → 4h','加高'],q:'保持水平初速度不变，把抛出点到地面的高度从 h 增大到 4h。忽略空气阻力，水平射程变为原来的几倍？',a:['2 倍','4 倍','16 倍'],key:0,
   hint:'下落时间随高度的平方根变化。水平方向有 x = v₀t。',
   steps:['比较时间｜由 t = √(2h/g)，得 t新 / t原 = √(4h/h) = 2。','比较射程｜水平初速度相同，射程与飞行时间成正比。','得到结果｜x新 / x原 = t新 / t原 = 2。'],
   trap:'落差变大后，增加的是飞行时间，水平速度仍保持原值。'}
 ],
 [
  {name:'把小球送入目标筐',fig:['v₀ = ？','h = 1.25 m','x = 3 m'],q:'水平抛出点比筐口高 1.25 m，距筐口中心的水平距离为 3.0 m。忽略空气阻力和球的大小，取 g = 10 m/s²。要命中中心，初速度应为多少？',a:['6 m/s','3 m/s','1.5 m/s'],key:0,
   hint:'把筐口所在的水平面当作终点。落差决定飞行时间，水平距离决定所需速度。',
   steps:['由竖直方向求时间｜t = √(2h/g) = √(2 × 1.25 / 10) s = 0.50 s。','由水平方向求速度｜v₀ = x / t = 3.0 / 0.50 m/s = 6.0 m/s。','验算｜0.50 s 内，水平前进 3.0 m，同时下落 1.25 m，恰好到达筐口中心。'],
   trap:'计算时间要用抛出点到筐口的竖直落差，而非抛出点到地面的高度。'},
  {name:'给落点留出误差范围',fig:['v₀ = ？','h = 1.8 m','2.7 至 3.3 m'],q:'小球从 1.8 m 高处水平抛出，落点距平台底端 2.7～3.3 m 均算命中，含边界。忽略空气阻力，取 g = 10 m/s²。初速度的完整范围是多少？',a:['2.7～3.3 m/s','4.5～5.5 m/s','5.4～6.6 m/s'],key:1,
   hint:'射程有两个边界。分别计算刚好落在近端和远端的水平速度。',
   steps:['求共同的飞行时间｜t = √(2 × 1.8 / 10) s = 0.60 s。','计算两个边界｜近端需要 2.7 / 0.60 = 4.5 m/s，远端需要 3.3 / 0.60 = 5.5 m/s。','写出完整范围｜射程随初速度增大而增大，故 4.5 m/s ≤ v₀ ≤ 5.5 m/s。'],
   trap:'只算靶心会得到 5 m/s。题目还要求找出允许的最小值和最大值。'}
 ]],
 lens:[
 [
  {name:'从光具座上读出焦距',fig:['30 cm','42 cm','平行光'],q:'一束平行于主光轴的光从左侧射入凸透镜。光心 O 在 30 cm 刻度，光屏在 42 cm 刻度时出现最小光斑。焦距是多少？',a:['42 cm','12 cm','30 cm'],key:1,
   hint:'光屏上的最小光斑标出了焦点。找出光心和焦点在刻度尺上的位置。',
   steps:['定位焦点｜平行于主光轴的光经凸透镜折射后会聚于焦点 F。最小光斑处就是 F。','确定两个端点｜光心 O 对应 30 cm，右侧焦点 F 对应 42 cm。','读出距离｜焦距 f = OF = 42 cm − 30 cm = 12 cm。'],
   trap:'刻度尺上的 42 cm 表示位置，焦距要取两处刻度之差。'},
  {name:'怎样得到一束平行光？',fig:['点光源','f = 10 cm','可逆'],q:'焦距为 10 cm 的凸透镜左侧有一个可移动的点光源，光源始终在主光轴上。要让出射光平行于主光轴，光源应离光心多远？',a:['5 cm','20 cm','10 cm'],key:2,
   hint:'把平行光经凸透镜会聚的光路倒过来看。',
   steps:['从目标出发｜如果让平行光从右侧沿主光轴射入，折射光会在左侧焦点相交。','利用光路可逆｜把点光源放在这个焦点，光线反向通过透镜后就会平行于主光轴。','求距离｜左侧焦点到光心的距离等于焦距，即 10 cm。'],
   trap:'两倍焦距处可得到等大的实像。要得到平行光，应把点光源放在一倍焦距处。'}
 ],
 [
  {name:'物体移近，光屏该往哪边移？',fig:['36 → 24 cm','光屏原距 18 cm','移屏'],q:'凸透镜焦距为 12 cm。蜡烛距透镜 36 cm 时，另一侧距透镜 18 cm 的光屏上有清晰的像。现把物距调到 24 cm，光屏应怎样移动才能重新成清晰像？',a:['靠近透镜 6 cm','远离透镜 6 cm','远离透镜 12 cm'],key:1,
   hint:'新物距恰好是两倍焦距。此时清晰的实像在另一侧的什么位置？',
   steps:['找特殊位置｜新物距 u = 24 cm = 2f。物体在两倍焦距处时，成倒立、等大的实像。','确定像距｜像也在另一侧两倍焦距处，故新像距 v = 24 cm。','计算移动量｜光屏距透镜由 18 cm 变为 24 cm，应远离透镜 6 cm。'],
   trap:'蜡烛移动了 12 cm，光屏只需移动 6 cm。物距和像距的变化量通常不同。'},
  {name:'光屏为什么接不到像？',fig:['物距 8 cm','f = 12 cm','虚像'],q:'蜡烛距焦距为 12 cm 的凸透镜只有 8 cm。在另一侧来回移动光屏，始终接不到清晰像。从光屏一侧透过透镜看蜡烛，会看见什么？',a:['正立放大的虚像','倒立放大的实像','完全看不到像'],key:0,
   hint:'比较物距与一倍焦距。想想使用放大镜时，眼睛和物体分别在哪一侧。',
   steps:['确定物体位置｜物距 8 cm 小于焦距 12 cm，蜡烛位于光心与左焦点之间。','追踪光线｜从烛焰同一点发出的光经透镜后发散。反向延长这些出射光线，它们会在蜡烛一侧相交。','判断像的性质｜眼睛看到正立、放大的虚像。光线没有在像的位置实际会聚，所以光屏接不到它。'],
   trap:'光屏只能接住实像。光屏上没有清晰像，仍可能透过镜片看到虚像。'}
 ],
 [
  {name:'设计两倍放大的投影',fig:['物距 18 cm','像距 ？','两倍'],q:'投影镜头可看作焦距为 12 cm 的凸透镜。画片在镜头前 18 cm，要在银幕上得到清晰的实像，银幕应距镜头多远？像高是画片高度的几倍？',a:['36 cm，0.5 倍','24 cm，2 倍','36 cm，2 倍'],key:2,
   hint:'可用薄透镜公式 1/f = 1/u + 1/v 求像距 v，再用 v/u 求像高与物高之比。',
   steps:['判断像的大小｜12 cm < 18 cm < 24 cm，画片在一倍与两倍焦距之间，应成放大的倒立实像。','求像距｜1/v = 1/f − 1/u = (1/12 − 1/18) cm⁻¹ = 1/36 cm⁻¹，所以 v = 36 cm。','求高度之比｜由过光心的光线形成的相似三角形，像高 / 物高 = v/u = 36/18 = 2。'],
   trap:'银幕到镜头的距离是像距。画片到银幕的总距离还要加上物距。'},
  {name:'用总距离反推镜头位置',fig:['画片','银幕','总距'],q:'画片和银幕相距 90 cm。在两者之间放一块凸透镜，恰好得到清晰的倒立实像，像高为画片高度的 2 倍。镜头应距画片多远？所需焦距是多少？',a:['60 cm，20 cm','30 cm，20 cm','30 cm，15 cm'],key:1,
   hint:'画片到银幕的总距离是 u + v。先用放大倍数把总距离分成两段。',
   steps:['分配距离｜实像的高度比 v/u = 2，即 v = 2u。已知 u + v = 90 cm，所以 3u = 90 cm。','定位镜头｜u = 30 cm，v = 60 cm。镜头距离画片 30 cm。','求焦距｜1/f = 1/30 + 1/60 = 1/20（单位为 cm⁻¹），所以 f = 20 cm。'],
   trap:'交换物距和像距仍能成清晰像，但得到的是缩小的像，不能满足两倍放大的要求。'}
 ]]
}

// Schematic drawings use only the information in the question.
function problemFigure(id,stage,[a,b,k]){
 const gold='#ae610e',blue='#2853c6',ink='#354d6a',teal='#087f74'
 const path=(d,col=ink,dash='')=>'<path d="'+d+'" stroke="'+col+'" stroke-width="1.8" fill="none" stroke-dasharray="'+dash+'"/>'
 const label=(x,y,t,col=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" text-anchor="middle" font-size="13" font-weight="550">'+t+'</text>'
 const ball=(x,y,col=gold,r=7)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>'
 let out=''
 if(id==='pend'){
  if(!stage){
   out=path('M120 18H200 M70 78L160 18L250 78 M160 18V126',ink,'4 3')+path('M160 18L70 78')+path('M70 78A108 108 0 0 0 250 78',blue)+ball(160,18,ink,4)+ball(70,78)+ball(160,126,teal)+ball(250,78,blue)+label(53,104,a)+label(160,151,b)+label(267,104,k)
  }else{
   const z=k===.9?96:112,y=k===.9?112:18+94/(k*k)
   out=path('M42 18H278 M86 18V'+y+' M234 18V'+z)+ball(86,18,ink,4)+ball(234,18,ink,4)+ball(86,y,teal,10)+ball(234,z,gold,10)+label(86,143,a,teal)+label(234,143,b,gold)
  }
 }else if(id==='project'){
  out=path('M15 47H73V132H300 M73 132H15')+path('M73 38H155L148 33M155 38L148 43',gold)+ball(73,38)+label(117,23,a,gold)+label(127,94,b,blue)
  if(k==='双球')out+=ball(46,38,teal)+label(34,24,'乙',teal)+label(66,24,'甲',gold)+path('M46 46V118',teal,'3 5')
  if(k==='双速')out+=path('M73 38H237L230 33M237 38L230 43',blue,'4 2')
  if(k==='中点')out+=label(239,76,'t = T / 2',teal)+label(239,98,'离地 ？',teal)
  if(stage===2)out+=path('M231 130H287 M231 124V135M287 124V135',teal)+path('M73 146H259 M73 140V152M259 140V152',blue)+label(252,114,k,teal)
  else out+=label(265,151,'地面')
 }else{
  out=path('M14 78H306',ink,'5 4')
  if(k!=='总距')out+='<path d="M160 20Q136 78 160 136Q184 78 160 20Z" fill="#ccedfc" stroke="'+blue+'" stroke-width="1.6"/>'+label(140,96,'O',blue)
  if(k==='平行光'){
   for(const y of [48,78,108])out+=path('M22 '+y+'H160L271 78',gold)+path('M82 '+(y-4)+'l6 4 -6 4',gold)
   out+=path('M271 34V122')+ball(271,78,gold,4)+label(271,26,'光屏')+label(160,153,a)+label(271,153,b)
  }else if(k==='可逆'){
   out+=path('M36 78H112 M36 73L30 78L36 83M106 73L112 78L106 83',blue)+ball(69,78,gold,6)+label(69,51,a)+label(160,153,b)+label(242,126,'目标光路',teal)
   for(const y of [46,78,110])out+=path('M175 '+y+'h111l-6 -4m6 4l-6 4',teal)
  }else if(k==='总距'){
   out+=path('M43 78V39L37 46M43 39L49 46 M277 22V135')+label(43,24,a)+label(277,16,b)+path('M43 126H277M43 120V132M277 120V132',blue)+label(160,149,'90 cm',blue)+label(160,60,'镜头位置 ？',blue)
  }else{
   const x=k==='虚像'?109:44
   out+=path('M'+x+' 78V42l-5 6m5 -6l5 6',gold)+label(74,26,a,gold)+label(239,149,b,blue)
   if(k==='移屏')out+=path('M54 52H83l-5 -4m5 4l-5 4',gold)+path('M218 25V127')
   if(k==='虚像')out+=ball(84,78,blue,3)+label(84,99,'F',blue)+label(251,57,'观察侧')
   if(k==='两倍')out+=label(251,42,'银幕位置 ？',blue)
  }
 }
 return '<svg class="problemFig" viewBox="0 0 320 164" aria-hidden="true">'+out+'</svg>'
}
function createPractice(root){
 const letters='ABC',state=new Map()
 function render(id,level){
  const pair=practiceBook[id][level],slot=id+level
  if(!state.has(slot))state.set(slot,{i:0,chosen:[]})
  const entry=state.get(slot),i=entry.i,p=pair[i]
  root.innerHTML='<div class="problemTop"><span class="kicker">典型题 · '+['基础','进阶','挑战'][level]+'</span><button id="swapProblem">'+(i?'返回例题':'再做一道变式')+' <span>'+(i+1)+' / 2</span></button></div>'+
   '<div class="problemBody"><div><h2>'+p.name+'</h2><p>'+p.q+'</p></div>'+problemFigure(id,level,p.fig)+'</div>'+
   '<div class="problemChoices" role="group" aria-label="选择答案">'+p.a.map((ans,j)=>'<button data-choice="'+j+'"><span>'+letters[j]+'</span>'+ans+'</button>').join('')+'</div>'+
   '<div class="problemReply" role="status"></div>'+
   '<details class="problemHint"><summary>给我一点提示</summary><p>'+p.hint+'</p></details>'+
   '<details class="problemSolution"><summary><span>查看解法与答案</span><span>收起解法与答案</span></summary><ol>'+p.steps.map(step=>{const [label,copy]=step.split('｜');return '<li><strong>'+label+'</strong><p>'+copy+'</p></li>'}).join('')+'</ol><div class="resultLine">答案　'+letters[p.key]+'　'+p.a[p.key]+'</div><p class="pitfall"><strong>易错点</strong>　'+p.trap+'</p></details>'
  if(id==='pend'){
   const trial=document.createElement('button');trial.id='tryExample';trial.textContent='在实验台验证  →'
   trial.onclick=()=>parent.postMessage({lesson:'observe',kind:'example',exercise:2*level+i},'*')
   root.querySelector('.problemSolution').append(trial)
  }
  const buttons=root.querySelectorAll('[data-choice]'),reply=root.querySelector('.problemReply')
  function select(j){
   entry.chosen[i]=j
   const correct=j===p.key
   buttons.forEach((btn,n)=>{
    btn.setAttribute('aria-pressed',String(n===j))
    btn.className=n===j?(correct?'right':'retry'):''
   })
   reply.className='problemReply '+(j==null?'':correct?'right':'retry')
   reply.textContent=j==null?'':correct?'答对了！试着说说理由，再展开解法核对。':'再想一想。可以先看提示，再选一次。'
  }
  buttons.forEach((button,j)=>button.onclick=()=>select(j));select(entry.chosen[i])
  root.querySelector('#swapProblem').onclick=()=>{entry.i=1-i;render(id,level);root.querySelector('#swapProblem').focus({preventScroll:true})}
 }
 return render
}
