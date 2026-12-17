'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {labs,byId,makeState,trials,trialInfo}=new Function(['catalog.js','coach.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\nreturn {labs,byId,makeState,trials,trialInfo}')()
let samples=0,count=0
function near(x,y,tolerance=1e-8){
 assert.ok(Math.abs(x-y)<=tolerance*Math.max(1,Math.abs(y)),String(x)+' vs '+y)
 count++
}
function calc(id,...values){return byId[id].calc(...values)}
function last(id,...values){let m=calc(id,...values);return m.at(m.duration)}
assert.equal(labs.length,120)
for(let l of labs){
 assert(l.img>=0&&l.img<80)
 assert.equal(l.steps.length,3)
 assert.equal(l.apps.length,3)
 let trial=trialInfo(l),q=trials[l.id],o=l.controls[q.i]
 assert(q.v>=o.lo&&q.v<=o.hi&&q.v!==o.value,l.id)
 let index=(q.v-o.lo)/o.step
 near(index,Math.round(index))
 assert.equal(trial.test.filter((v,i)=>v!==trial.ref[i]).length,1)
 assert(!/NaN|undefined|Infinity/.test(trial.summary),l.id+trial.summary)
 let params=[[]]
 for(let c of l.controls) {
    assert(c.value>=c.lo&&c.value<=c.hi)
    const vals=c.options?c.options.map((_,i)=>i):[c.lo,c.value,c.hi,...(c.lo<0&&c.hi>0?[0]:[])]
    params=params.flatMap(p=>[...new Set(vals)].map(x=>p.concat(x)))
 }
 for(let p of params.concat([trial.test]))for(let t of [0,.125,.25,.49,.5,.78125,.95,1]){
   let {y,z,m}=makeState(l,p,t)
   assert.ok(Number.isFinite(y)&&(Number.isFinite(z)||typeof z==='string'&&z.length>0)&&Number.isFinite(m.duration)&&m.duration>0,l.id+': '+p+' @ '+t+' '+[y,z,m.duration])
   samples++
 }
}
near(calc('pend',2,5,9.8).ex/calc('pend',1,5,9.8).ex,Math.SQRT2)
near(calc('pend',1,3,9.8).ex,2*Math.PI/Math.sqrt(9.8),.0002)
near(calc('fall',4.9,9.8).duration,1)
near(calc('project',8,4,9.8).duration,calc('project',3,4,9.8).duration)
near(calc('project',8,4,9.8).duration,calc('fall',4,9.8).duration)
near(calc('throw',10,30).ex,calc('throw',10,60).ex)
near(calc('lever',200,30,300,20).ex,0)
near(calc('newton',4,2).ex,2)
near(last('friction',4,.2,2),0)
near(calc('lift',-9.8,55).ex,0)
near(last('energy',1.2,2),2*9.8*1.2)
for(let [a,b,e] of [[3,1,6],[4,2,8],[2,2,1]]){
 const recoil=calc('recoil',a,b,e)
 near(a*recoil.at(.1)+b*recoil.ex,0)
 near((a*recoil.at(.1)**2+b*recoil.ex**2)/2,e)
 const elastic=calc('collision',a,b,3,1),u=elastic.at(1.1),v=(elastic.ex-a*u)/b
 near(a*u*u+b*v*v,a*9)
}
near(last('buoy',100,100,1000),.98)
near(last('float',800,1000),80)
near(last('refract',30,1.5),Math.asin(1/3)*180/Math.PI)
near(calc('lens',36,12,18).ex,18)
near(calc('lens',9,12,18).ex,-36)
assert.equal(calc('lens',12,12,18).ex,'∞')
near(last('polar',90,100),0)
near(last('polar',45,100),50)
near(last('gas',0,.6,100)*.6,100)
near(last('boil',300,200,100),100)
near(calc('boil',300,200,100).ex,224)
near(last('ohm',6,12,1),.5)
near(last('ohm',6,12,0),0)
near(last('parallel',6,8,12,1),6/8+6/12)
near(last('home',6,5,2),0)
near(calc('rc',6,10,100,0).at(1),6*(1-Math.exp(-1)))
near(calc('transform',120,60,12).ex,6)
near(calc('decay',3,200).at(3),100)
near(calc('wave',2,6,1).ex,3)
near(calc('photo',620,2.5,1).at(0),0)
near(calc('relativity',.8,8).at(8),4.8)
console.log('通过',samples,'次模型取样，',count-120,'项物理数值断言，',labs.length,'组单变量对照。')
