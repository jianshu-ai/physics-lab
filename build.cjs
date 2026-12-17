const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const embed=p=>'data:image/png;base64,'+fs.readFileSync(p).toString('base64')
const html=read('index.html').replace('<link rel="stylesheet" href="observatory.css">',()=>'<style>'+read('observatory.css')+'</style>').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,url)=>{
 let content=read(url)
 if(url==='observatory.js')content=content.replace(/'assets\/(moon|mars|lunarDisk|jovianDisk|ringPlanet)\.jpg'/g,(_,key)=>JSON.stringify('data:image/jpeg;base64,'+fs.readFileSync('assets/'+key+'.jpg').toString('base64')))
 if(url==='scene.js')content=content.replace("'assets/lab.png'",()=>JSON.stringify(embed('assets/lab.png'))).replace("'assets/app'+i+(i<5?'.png':'.jpg')",()=>JSON.stringify(Array.from({length:10},(_,i)=>i<5?embed('assets/app'+i+'.png'):'data:image/jpeg;base64,'+fs.readFileSync('assets/app'+i+'.jpg').toString('base64')))+'[i]')
 if(url==='assets/icons.js')content='/*'+read('assets/lucide-license.txt')+'*/\n'+content
 return '<script>'+content+'</script>'
})

const snippet=read('app.js').match(/const initialJ=[\s\S]+?const codeName=.*?\n/)[0]
const {groups,labs,initialJ,initialG,trials}=new Function(read('catalog.js')+'\n'+read('coach.js')+'\n'+snippet+'return {groups,labs,initialJ,initialG,trials}')()
let list='# 实验与概念索引\n\n每个名称都链接到离线版的对应演示。按术语找场景时可打开[概念索引](概念索引.md)。\n\n'
for (let [j,g] of groups.entries()){
 let items=labs.filter(x=>x.group===j);list+='## '+g+'（'+items.length+'）\n\n'
 for (let l of items) list+='- ['+l.name+'](物理实验室.html#'+l.id+')　'+l.q+'\n'
 list+='\n'
}
list+='# 实验教学活动对照\n\n依据[中小学实验教学基本目录（2023年版）](https://www.ncet.edu.cn/u/cms/www/202311/241430136xjv.pdf)物理部分整理，活动名采用简写。下表列出关联的模型入口。实际动手设计、装配、操作和测量需另行实践。\n\n'
for (let [k,x] of [['J',initialJ],['G',initialG]]){
 list+='## '+(k==='J'?'初中':'高中')+'\n\n| 编号 | 主题 | 关联场景 |\n|---|---|---|\n'
 x.forEach((g,i)=>{let key=k+(i+1);let items=labs.filter(l=>l.codes.includes(key));if(!items.length)throw Error(key)
 list+='| '+key+' | '+g+' | '+items.map(l=>'['+l.name+'](物理实验室.html#'+l.id+')').join('、')+' |\n'})
 list+='\n'
}
const concepts=new Map()
for(let l of labs)for(let n of trials[l.id].names){
 if(!concepts.has(n))concepts.set(n,[])
 concepts.get(n).push('['+l.name+'](物理实验室.html#'+l.id+')')
}
let names=[...concepts.keys()].sort(new Intl.Collator('zh-Hans-CN-u-co-pinyin').compare)
let dict='# 概念与应用检索\n\n按拼音顺序列出 '+names.length+' 个关联词。部分词是相关应用、仪器名称或同义词。点击场景可观察对应模型，或在实验室左侧搜索框输入关键词。\n\n| 关联词 | 对应实验 |\n|---|---|\n'
for(let n of names)dict+='| '+n+' | '+concepts.get(n).join('、')+' |\n'
fs.writeFileSync('概念索引.md',dict)
fs.writeFileSync('场景索引.md',list);console.log(labs.length,initialJ.length+initialG.length,html.length)
const sceneData={}
for(const topic of ['pend','project','lens']){
 sceneData[topic]=[0,1,2].map(n=>'data:image/jpeg;base64,'+fs.readFileSync('assets/'+topic+n+'.jpg').toString('base64'))
}
const challenges=read('challenge.html').replace('<link rel="stylesheet" href="challenge.css">',()=>'<style>'+read('challenge.css')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,url)=>{
 const content=url==='assets/icons.js'?'/*'+read('assets/lucide-license.txt')+'*/\n'+read(url):read(url).replace("'assets/lab.png'","'__labImage__'")
 if(url==='cases.js')return '<script>'+content.replace("const sceneSource=(id,n)=>'assets/'+id+n+'.jpg'",()=> 'const sceneSource=(id,n)=>["__photo0__","__photo1__","__photo2__"][n]')+'</script>'
 return '<script>'+content+'</script>'
})


const integrated=html.replace('const lessonSource=null',()=> 'const lessonImages='+JSON.stringify(sceneData)+';const lessonSource='+JSON.stringify(challenges).replaceAll('<','\\u003c'))
fs.writeFileSync('物理实验室.html',integrated)

fs.writeFileSync('三大实验.html',integrated.replace('<body>','<body data-trio>'))
