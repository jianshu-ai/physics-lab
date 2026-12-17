'use strict'
const fs=require('fs')
const {labs,trials,topics,lessonPair,lessonMission,groups}=new Function(
 ['catalog.js','coach.js','topics.js','syllabus.js'].map(name=>fs.readFileSync(name,'utf8').split('const syllabus=')[0]).join('\n')+
 '\nreturn {labs,trials,topics,lessonPair,lessonMission,groups}')()
const issues=[],cases=[],styles={},skipped=['pend','project','lens'],easiest=[]
for(const l of labs){
 if(skipped.includes(l.id))continue
 const record={id:l.id,name:l.name,group:groups[l.group],tasks:[]}
 try{
  const pair=lessonPair(l)
  const {ref,test,read}=pair
  if(pair.read(pair.a)===pair.read(pair.b))issues.push([l.id,'相同读数'])
  const start=lessonMission(l,pair,0)
  const different=new Set()
  const sampleN=Math.min(12,start.changes)
  const param=l.controls[start.i]
  record.changes=start.changes
  record.style=start.style
  record.titles=topics[l.id].uses
  record.explanations=topics[l.id].links
  styles[start.style]=(styles[start.style]||0)+1
  if(!topics[l.id].links||topics[l.id].links.length!==3||new Set(record.titles).size!==3)issues.push([l.id,'应用不足'])
  for(let k=0;k<sampleN;k++){
   const m=lessonMission(l,pair,k),{value,initial,goal,inspect,base,tol,i}=m
   const v=[...base];v[i]=value
   const result=inspect(v),before=inspect(initial)
   const accepts=r=>typeof goal==='number'?Math.abs(r.value-goal)<=tol+1e-10:r.value===goal
   if(value<param.lo-1e-7||value>param.hi+1e-7||Math.abs(Math.round((value-param.lo)/param.step)-(value-param.lo)/param.step)>1e-6)issues.push([l.id,k,'off-step',value])
   if(result.at<0||result.at>1.00000001||!accepts(result)||accepts(before)||read(before)===read(result))issues.push([l.id,k,'unplayable',read(before),read(result)])
   if(new Set([read(result),read(before)]).size!==2)issues.push([l.id,k,'identical'])
   if(k===0&&read(result)===param.unit+value)easiest.push(l.id)
   different.add(read(result))
   record.tasks.push([m.title,param.label,param.options?.[value]??value,read(before),read(result),result.label])
  }
  if(different.size!==sampleN)issues.push([l.id,'duplicate',different.size,sampleN])
 }catch(e){issues.push([l.id,e.message])}
 cases.push(record)
}
fs.writeFileSync('tests/full-review/missions.json',JSON.stringify({issues,styles,cases},null,1))
console.log('tasks',cases.length,'rounds',cases.flatMap(x=>x.tasks).length,'styles',styles,'binary',cases.filter(l=>l.changes===2).length)
console.log('issues',issues.length,issues.slice(0,10))
if(issues.length||cases.length!==117)process.exitCode=1
