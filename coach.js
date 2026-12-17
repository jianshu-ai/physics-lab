// Short search anchors and a reproducible controlled change for each scene.
// name, slider index, alternative value, metric (0 instantaneous, 1 second), concept aliases
const trials={}
for(let row of `
pend 0 2 1 简谐运动 等时性 单摆测重力加速度 回复力 周期与频率
spring 0 2 1 回复力 弹性势能 振幅 零势能面
res 0 0.7 1 共振峰 固有频率 阻尼 自由振动
tone 0 220 1 音叉 响度 音调 音色 超声波 次声波
sound 1 2 1 声速 真空不能传声 回声测距 超声波
wave 0 2 1 质点 横波 波长 频率与周期
waterwave 0 13 1 振动加强 相消 波程差 绕射
doppler 0 -70 1 频移 波源 声波
standing 2 1 1 波腹 波节 弦长 基频
ruler 0 32.5 1 分度值 刻度尺 估读 测量误差
micro 1 0.05 0 千分尺 螺距
clock 1 1 1 误差 秒表 累积法
speed 2 0.1 1 路程 位移 瞬时速率 光电门
acc 1 -1 0 速度时间图 打点计时器 纸带 逐差法 加速度
fall 0 10 1 重力加速度 落体运动
project 0 9 1 抛体运动 独立性 平抛规律 水平射程
throw 1 30 1 斜抛射程 合成运动
circle 1 4 1 向心加速度 离心运动 线速度 角速度
orbit 0 4 1 人造卫星 地球引力 宇宙速度 开普勒定律
relative 2 0 1 机械运动 运动与静止 相对速度
hook 1 100 0 弹力 弹簧秤 形变
vector 2 140 0 共点力 合力 分力 平行四边形定则 矢量 标量
friction 1 0.5 0 摩擦力 正压力 滑动摩擦
inertia 0 0 0 牛顿第一定律 理想实验 惯性定律
newton 1 4 1 牛顿运动定律 质量与加速度
pair 1 1 0 牛顿第三定律 相互作用力
balanceforce 1 7 1 匀速直线运动 受力分析 力的平衡
lift 0 -9.8 1 视重 支持力 自由落体
lever 1 40 1 支点 力矩 动力臂 阻力臂
pulley 0 100 1 动滑轮 定滑轮 有用功 额外功 简单机械
collision 3 0 0 弹性碰撞 完全非弹性碰撞 动量守恒
energy 0 2 1 势能 动能 重力势能 机械能转化
work 1 2 1 功率 内能 能量守恒
press 1 80 0 压强单位 受力面积
hydro 0 90 0 液体内部压强 U形管
buoy 0 100 0 排开体积 压力差 称重法
float 0 1200 1 浮力 浮沉条件 漂浮 悬浮 密度
pascal 1 48 1 液压机 液压千斤顶
air 1 1000 0 大气压强 托里拆利
flow 1 1 1 伯努利方程 升力 流体压强
reflect 0 70 0 镜面反射 漫反射 法线 反射角
mirror 0 35 0 虚像 光路可逆
refract 0 65 0 斯涅尔定律 光速 折射率
tir 0 30 0 临界角 光纤 光导纤维
lens 0 9 1 焦点 实像 虚像 照相机 放大镜 投影仪
eye 1 0 1 近视眼 远视眼 透镜 焦距
prism 0 35 0 光谱 彩虹 色散
rgb 1 0 1 三原色 色光混合
slit 1 0.6 1 双缝条纹 测量光波波长 干涉
diff 1 0.3 1 衍射现象 分辨率 光的波动性
polar 0 90 0 马吕斯定律 横波 偏振光
laser 0 10 0 激光的特性 相干性
hole 1 28 0 小孔成像 影子 日食 月食
therm 0 10 0 热传递 温标 摄氏度
melt 0 140 1 凝固点 熔点 熔化热 物态变化
frost 1 0 0 吸热 放热 霜
boil 0 300 1 沸点 汽化 沸腾
evap 1 5 0 汽化 液化 表面蒸发
conduct 1 400 1 导热性 热传递
heat 1 0.9 0 比热容 热量 水比热容
engine 1 42 1 热机效率 四冲程 热值 能量转换
diffuse 0 420 0 分子热运动 布朗运动 微观结构
gap 0 0.9 1 分子势能 引力和斥力 分子动理论
tension 1 12 0 分子引力 表面能
cap 1 125 0 浸润 不浸润
oil 1 900 1 分子大小 油酸薄膜
solid 1 1 0 单晶体 多晶体 非晶体 液晶
gas 0 2 0 玻意耳定律 查理定律 盖吕萨克定律 绝对温度
first 1 -100 0 热量 内能 能量守恒 热力学第二定律
static 1 1 0 电子转移 电荷守恒 导体
coulomb 2 10 0 点电荷 静电力
field 1 3 0 电势 电场强度 电场叠加
electron 0 -60 0 带电粒子 偏转电场 阴极射线
rc 1 10 1 电容 电荷量 充电 放电
ohm 1 24 0 电流表 电压表 电阻 伏安法
resist 1 1 0 电阻定律 导电性 电阻率
series 1 16 1 电压分配 等效电阻
parallel 3 0 0 电流分配 并联支路
fault 1 1 1 断路 短路 万用表
joule 0 2 0 电功 电能 电功率 焦耳热
home 1 5 0 过载 安全用电
battery 1 2 0 电动势 闭合电路欧姆定律 路端电压
sensor 0 40 1 光敏电阻 自动控制
solar 0 400 1 光伏 可再生能源 新能源
magnet 1 1 0 磁感线 地磁场 铁屑 小磁针
wire 1 10 0 安培定则 右手螺旋定则
coil 1 400 0 磁感应强度 通电螺线管
amp 0 -3 0 通电导体 受力方向
motor 2 100 1 换向器 电动机原理
generator 0 4 1 正弦交流电 峰值 发电机
lorentz 1 4 1 洛伦兹力 磁偏转 比荷
induct 0 2 0 电磁感应 磁通量 楞次定律 法拉第电磁感应定律
rod 2 -2 0 动生电动势 切割磁感线
self 0 2 1 自感系数 电感 断电自感
eddy 1 1 0 涡流阻尼 电磁驱动
transform 1 240 1 交流电 有效值 远距离输电
lc 1 100 1 电磁振荡 LC振荡电路
em 1 200 0 无线电波 麦克斯韦 光速 电磁波谱
spectra 0 3 1 玻尔模型 能量量子化 氢原子 光子
scatter 0 3 1 卢瑟福 核式结构 原子结构
photo 0 680 0 截止频率 普朗克常量 光量子 逸出功
decay 0 6 0 原子核 放射性 衰变规律
mass 0 0.1 0 结合能 质能方程 核聚变 核裂变
quantum 0 10 1 物质波 概率波 波粒二象性
relativity 0 0.3 0 狭义相对论 光速不变
balance 1 60 0 托盘天平 游码 砝码 测质量
density 1 50 1 密度测量 量筒 排水法
noise 2 25 0 噪声防治 声音等级
gravity 1 54 1 重力方向 重心 竖直向下
slope 0 40 0 静摩擦力 共点力平衡 斜面
impulse 2 320 1 牛顿第二定律 动量变化 缓冲
kinetic 1 -2 0 合外力的功 正功 负功
recoil 1 3 1 反冲运动 系统动量
vessel 2 2 0 水位 液体压强
concave 1 20 0 发散透镜 虚焦点
expand 2 1 0 膨胀系数 温差
lamp 0 1.5 1 伏安特性曲线 小灯泡电功率 额定功率 实际功率
capacitor 1 6 0 电容的决定因素 带电量 电介质
potential 2 -2 1 电势差 静电力做功 电势能
slider 0 100 0 变阻器 电流调节
`.trim().split('\n')){
 let [id,i,v,j,...names]=row.split(' ')
 trials[id]={i:+i,v:+v,j:+j,names}
}
function trialInfo(l){
 let ref=l.controls.map(o=>o.value),test=ref.slice(),{i,v,j}=trials[l.id],o=l.controls[i]
 test[i]=v
 function label(X){return o.options?o.options[X]:fmt(X)+o.unit}
 let n=l.calc(...ref),r=l.calc(...test)
 let x=j?n.extra:n.y,unit=j?n.eu:n.unit
 const target=id=>({friction:.5,decay:.2,induct:.375,em:.25,eddy:.46,diffuse:.7,collision:.8,tone:.77,quantum:.9,rc:.45,magnet:1}[id]||1)
 let p=target(l.id)
 const demo=conceptual.has(l.id),time=p*min(n.duration,r.duration)
 function read(m){let t=demo?m.duration*p:time;return fmt(j?m.value(t):m.at(t),3)+unit}
 let when=demo?'进度 '+fmt(100*p,1)+'%':'时间 '+fmt(time,3)+' '+timeUnit(l.id)
 let invariant=j?typeof n.ex!=='function':n.at(0)===n.at(n.duration*.34)&&n.at(0)===n.at(n.duration)
 let result=(invariant?'':when+' 时，')+x+'从 '+read(n)+' 变为 '+read(r)+'。'
 if(l.id==='pend')result+='摆长加倍，周期约为原来的 1.41 倍。'
 if(l.id==='project')result+='两球仍同时落地。'
 if(l.id==='tir')result+='光从全反射变为同时发生反射和折射。'
 if(l.id==='home')result+='总电流曾达到 2.5 A，保护装置已断开。'
 return {ref,test,text:o.label+'从「'+label(ref[i])+'」改为「'+label(test[i])+'」',summary:result,at:demo?p:time/r.duration}
}

