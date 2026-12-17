// Export the independent inventory after running review-all, review-loop, review-exercises,
// review-missions, review-field, review-screening, and the separate three lab regression tests.
const fs=require('fs'),assert=require('assert/strict')
const dir='tests/full-review/',get=name=>JSON.parse(fs.readFileSync(dir+name+'.json','utf8'))
const {log,failures}=get('all'),m=get('missions'),ex=get('exercises'),loop=get('loop'),mobile=get('loop-mobile')
const sheet=[['主题','实验','入口锚点','基础问题','进阶实验','挑战任务','基础应用','进阶应用','挑战应用','桌面分级检查','手机分级检查','题目数','题目核验方式','挑战目标抽验数','额外体验']]
const trio={pend:['双摆同步挑战','摆波剧场与未知星球'],project:['定点投送','海上救援'],lens:['投影放大','天文观测']}
assert.equal(log.length,720)
assert.equal(m.cases.length,117)
assert.equal(ex.rows.length,702)
assert(![...ex.errors,...ex.rows.flatMap(x=>x.issues),...m.issues,...failures,...loop.bugs,...mobile.bugs,...loop.errors,...mobile.errors].length)
for(const z of [get('cinema'),get('mobile-cinema')]){
 assert.equal(z.log.length,117)
 assert(!z.errors.length&&!z.issues.length)
 assert(z.log.every(r=>r.pixelDelta>0))
}
for(const z of [get('field'),get('mobile-field')])assert.equal(z.length,6)
const labs=log.filter(r=>r.width===1366&&r.level===0)
for(const {id,name,group,guide} of labs){
 const rows=log.filter(x=>x.id===id)
 const [a,b,c]=rows
 const item=m.cases.find(x=>x.id===id),special=trio[id]
 const pass=w=>rows.filter(r=>r.width===w&&!r.issues.length).length+'/3 项通过'
 if(!special){
  assert.equal(ex.rows.filter(x=>x.id===id).length,6)
  for(const result of [loop,mobile])assert.equal(result.log.find(x=>x.id===id).attempts.length,2)
 }
 sheet.push([group,name,'#'+id,guide.split(' ')[0],b.guide.split(' ')[special?1:0],special?.[0]??item.tasks[0][0],a.title,b.title,c.title,pass(1366),pass(390),6,special?'三项专门测试':'题设载入、判分与提示分离',special?'专题实操':item.tasks.length,special?.[1]??'双画面对照'])
}
assert.equal(sheet.length,121)
const csv=sheet.map(row=>row.map(cell=>'"'+String(cell).replace(/"/g,'""')+'"').join(',')).join('\r\n')
fs.writeFileSync(dir+'分项验收.csv','\ufeff'+csv+'\r\n')
console.log('rows',labs.length, 'groups',new Set(labs.map(r=>r.group)).size,'applications',new Set(log.map(r=>r.title)).size,'stages',log.length/2)
