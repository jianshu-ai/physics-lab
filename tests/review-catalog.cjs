// Check the sign, category, or numerical magnitude of the public contrast for each lab.
// No import of the app's question, challenge or expected-answer code.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {labs,byId,trials,trialInfo,conceptual}=new Function(['catalog.js','coach.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\nreturn {labs,byId,trials,trialInfo,conceptual}')()
const {sqrt,PI,sin,cos,asin,atan,log10,hypot}=Math,d=PI/180
const pairs={
 pend:[2.04693,2.04693*sqrt(2)],spring:[2*PI/5,2*PI*sqrt(2)/5],res:'-',tone:[1e3/440,1e3/220],sound:[343,1480],wave:[3,1.5],waterwave:[14/8,14/13],doppler:[343*440/273,343*440/413],standing:[150,50],noise:[70-20*log10(8),55-20*log10(8)],
 ruler:[21.6,32.5],micro:[1.36,1.41],clock:[1.01,1.1],speed:[2.5,2.05],acc:[6,-2],fall:[sqrt(10/9.8),sqrt(20/9.8)],project:[6*sqrt(6/9.8),9*sqrt(6/9.8)],throw:[100/9.8,50*sqrt(3)/9.8],circle:[2,8],orbit:[7.91/sqrt(2),7.91/2],relative:[3,7],balance:[0,20],density:[94.5,135],
 hook:[6,3],vector:[70,140].map(a=>sqrt(61+60*cos(a*d))),friction:'-',inertia:[0,sqrt(2*9.8*.7)],newton:[2,1],pair:[-2,-4],balanceforce:[0,2],lift:[55*11.8,0],lever:[0,-.196],pulley:[600/7,1e3/11],collision:[0,1.5],energy:[11.76,19.6],work:[12,24],gravity:['可平衡','将倾倒'],slope:'+',impulse:[3/.16,3/.32],kinetic:[81,0],recoil:[3,sqrt(2)],
 press:[10,5],hydro:[.65*9.8,.9*9.8],buoy:[.255*9.8,.3*9.8],float:['漂浮','沉底'],pascal:[120,240],air:[101000/(13600*9.8),101/9.8],flow:[6,0],vessel:[45,110/3],
 reflect:[42,70],mirror:[46,70],refract:[48,65].map(a=>asin(sin(a*d)/1.5)/d),tir:[54,30],lens:[18,-36],eye:[0,1e3/66-1e3/60],prism:[55,35].map(a=>2*asin(1.51*sin(a*d/2))/d-a),rgb:[85,0],slit:[2.8,1.4],diff:[1.18/.15,1.18/.3],polar:[50,0],laser:[36,351],hole:[16/24,28/24],concave:[12/37,20/45],
 therm:'-',melt:[233.8,467.6],frost:[60,40],boil:[112,224],evap:'-',conduct:[7.5,15],heat:[20+750/630,20+750/135],engine:[384,504],diffuse:[21,29.4],gap:['引力','斥力'],tension:[10.08,17.28],cap:[25,125].map(a=>2*.072*cos(a*d)/(9.8*.5)*1e3),oil:[2/3,1/3],solid:'-',gas:[100/.6,60],first:[50,200],expand:[14.4,27.6],
 static:[-5,0],coulomb:[1.35,5.4],field:[0,5400/hypot(10,9)],electron:[4.690667,-4.690667],rc:[2.5,5],ohm:[.5,.25],resist:[.07,.035],series:[2.4,96/28],parallel:[1.25,.75],fault:[.3,0],joule:[200,800],home:[1.5,0],battery:[27/7,27/8],sensor:['灭','亮'],solar:[320,160],lamp:'-',capacitor:[41.31867,20.65933],potential:[26,-26],slider:[6/36,6/50],
 magnet:[-1/sqrt(8),1/sqrt(8)],wire:[16,8],coil:[1.507964,3.015929],amp:[.9,-.9],motor:[.6,1.2],generator:[2.4*PI,4.8*PI],lorentz:[11.3712,5.6856],induct:'-',rod:[.5,-.5],self:[.2,.4],eddy:'+',transform:[6,24],lc:[PI*sqrt(2),PI*2],em:'-',
 spectra:[4,3].map(n=>1240/(13.6*(.25-1/n**2))),scatter:[1,3].map(x=>2*atan(1/(1.5*x))/d),photo:[1240/410-2.2,0],decay:[100,100*sqrt(2)],mass:[.03*931.5,.1*931.5],quantum:[.14548,.07274],relativity:[4.8,8*sqrt(.91)]
}
function audit(){
 assert.equal(Object.keys(pairs).length,120)
 let bad=[]
 for(const l of labs){
  const {ref,test,at}=trialInfo(l),t=trials[l.id]
  const m=l.calc(...ref),n=l.calc(...test),time=n.duration*at
  const read=(model,elapsed)=>t.j?model.value(elapsed):model.at(elapsed)
  const a=read(m,conceptual.has(l.id)?m.duration*at:time),b=read(n,time)
  const expected=pairs[l.id]
  const pass=typeof expected==='string'?(expected==='+'?b>a:b<a):expected.every((v,i)=>typeof v==='string'?[a,b][i]===v:Math.abs([a,b][i]-v)<.0006)
  if(!pass)bad.push([l.id,expected,a,b])
 }
 console.log('catalog trials',labs.length,'numerical',Object.values(pairs).filter(p=>typeof p[0]==='number').length,'unexpected',bad)
 assert.equal(bad.length,0)
}
if(require.main===module)audit()
module.exports=pairs
