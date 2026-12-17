// 独立验收。参考值由能量积分数值求得，不用演示代码里的小角度或周期修正式。
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
function truePeriod(length,gravity,degrees){
 const k=Math.sin(degrees*Math.PI/360)
 const n=512,h=Math.PI/(2*n)
 let sum=0
 for(let i=0;i<n;i++){
  const s=k*Math.sin((i+.5)*h)
  sum+=1/Math.sqrt(1-s*s)
 }
 return 4*Math.sqrt(length/gravity)*sum*h
}
function modelTest(){
 const {byId}=new Function(fs.readFileSync('catalog.js','utf8')+'; return {byId}')()
 const controls=byId.pend.controls
 let runs=0,maxError=0,zeroError=0
 for(const length of [.2,.45,.8,1,1.35,1.8,2]){
  for(const degrees of [3,5,8,10,20,32,45,50]){
   for(const g of [1.62,3.71,9.8,controls[2].lo,controls[2].hi]){
    const expected=truePeriod(length,g,degrees)
    const model=byId.pend.calc(length,degrees,g)
    const period=model.value(0)
    const err=Math.abs(period/expected-1)
    maxError=Math.max(maxError,err)
    assert(err<.0002,JSON.stringify({length,degrees,g,period,expected}))
    for(let j=0;j<5;j++){
     const delta=Math.abs(model.at(j*expected/4)-degrees*Math.cos(Math.PI*j/2))
     zeroError=Math.max(zeroError,delta)
     assert(delta<.05,'关键时刻角度偏差 '+delta)
    }
    runs++
   }
  }
 }
 console.log({runs,maxRelativePeriodError:maxError,maxAngleDeviationDegrees:zeroError})
}
if(require.main===module)modelTest()
module.exports={truePeriod}
