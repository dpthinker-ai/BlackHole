import * as T from 'three'
import {windows,paneling,alloy} from './material.js'

const V=T.Vector3,clamp=T.MathUtils.clamp
import {atlas,metropolis,current,city} from './metropolis.js'
import {outbreak} from './outbreak.js'
const hubs=[atlas[1],atlas[0],atlas[2]]
const shop=h=>new V(h.x-22,0,h.z-14)
const jobs=['跟随','采集','巡检','自由行动','待命','培育光树']
const arms=['标准手臂','采集臂','工程臂']
const gearNames=['未装备','星尘脉冲炮','引力弓']
const $=id=>document.getElementById(id)
const posOf=h=>new V(h.x,0,h.z)
const railPoint=h=>new V(h.x,0,h.z+10)
const terminal=h=>new V(h.x,0,h.z-22)

export function earthWorld(env){
 const {scene,box,ball,mesh,light,mat,cyan,white,dark,group,glow,lettering,person,pose,batch,clones,squad,hero,robot,tag,burst,tone,say,panel,hint,sky,playerName,gender,resetLook}=env
 const root=group(scene),fixed=group(root),pos=new V(),actors=[],birds=[],cars=[],sources=[],gates=[],walls=[]
 const gold=light(0xffb355),teal=light(0x5ef4ff),night=0x0b1932
 const hoop=new T.TorusGeometry(1,.024,8,60),crystal=new T.OctahedronGeometry(1)
 const train=group(root),beacon=group(root)
 const memory={energy:12,silk:2,best:0,forge:0,charges:2,gear:0,blueprints:[],human:false,bio:false,upgrade:[0,0,0],jobs:[0,0,0],gates:[],repair:0,boost:false,trees:[]}
 const saveKey='earth7:'+JSON.stringify([playerName,gender])
 try{Object.assign(memory,JSON.parse(localStorage.getItem(saveKey)||'{}'))}catch{}
 memory.jobs=memory.jobs.map(j=>j>=4?0:j)
 const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify(memory))}catch{}}
 let now=0,aboard=false,from=hubs[1],to=null,travel=0,observed=null,hover=false,taps=[],prompt=null,waypoint=null,lock=0,cabin=0,aimYaw=0,lastPulse=0,drawTime=0
 const holograms=[]
 const panelOpen=()=>!$('panel').hidden
 const close=()=>{$('panel').hidden=true;save()}
 function menu(title,desc,items){
 panel(title,desc,[...items,['关闭',close]])
 }
 function result(text){close();say(text,3);tone(390,.42,860)}
 function pay(cost){
 if(memory.energy<cost){say('能量不足，请收集发光晶体或派遣克隆体。');close();return false}
 memory.energy-=cost;return true
 }
 function ring(p,c,x,y,z,r){return mesh(p,hoop,c,x,y,z,r)}
 function obstacle(x,y,z,w,h,d,c=paneling){
 box(fixed,c,x,y,z,w,h,d)
 walls.push({x,z,w:w/2+.27,d:d/2+.27,low:y-h/2,high:y+h/2})
 }
 function district(h){
 const X=h.x,c=light(h.color)
 for(let s of [-1,1]){
 for(let i=-3;i<=3;i++){
 const p=X+s*8.8,z=5*i
 box(fixed,alloy,p,.26,z,1.5,.5,4.94)
 box(fixed,c,p,.51,z,1.45,.06,4.77)
 if(i%2==0){
 box(fixed,night,p,2.08,z,.16,3.2,.17)
 box(fixed,c,p,3.83,z,.17,1.4,.18)
 glow(root,p,3.86,z,h.color,1.8)
 }
 }
 // Public entrance, large open hall and interactive workbench
 obstacle(X+s*9,3,-22,.5,6,16)
 obstacle(X+s*6.1,3,-14,5.8,6,.5,windows)
 box(fixed,c,X+s*3.13,2.8,-13.71,.13,5.6,.15)
 for(let j=0;j<5;j++){
 box(fixed,alloy,X+s*8.5,3,-15-3*j,.6,6,.64)
 box(fixed,c,X+s*8.17,3,-15-3*j,.04,5,.12)
 }
 for(let j=0;j<3;j++){
 const xx=X+s*5.7,zz=-18-4*j
 box(fixed,alloy,xx,.56,zz,2,1.12,2)
 box(fixed,c,xx,1.14,zz,1.91,.08,1.91)
 const gem=mesh(root,h.x===0?crystal:hoop,c,xx,2.08,zz,.58)
 holograms.push(gem)
 }
 }
 obstacle(X,3,-30,18,6,.5)
 obstacle(X,6.4,-22,19,.8,17,alloy)
 for(let i=-6;i<=6;i++)box(fixed,c,X+1.36*i,5.96,-22,.11,.05,16)
 box(fixed,windows,X,10.7,-22,16,8,14)
 walls.push({x:X,z:-22,w:8.2,d:7.2,low:6.7,high:14.7})
 for(let k=0;k<3;k++){
 const circle=ring(root,c,X,15.6+.74*k,-22,6-k*1.27)
 circle.rotation.x=1.57;holograms.push(circle)
 }
 for(let s of [-1,1]){
 box(fixed,alloy,X+s*4.1,2.82,-13.62,.11,5.8,.19)
 for(let i=0;i<8;i++)box(fixed,i===4?gold:c,X+s*4.39,1+i*.28,-13.52,.36,.068,.05)
 box(fixed,night,X+s*5.93,1.85,-13.52,2.37,2.31,.24)
 lettering(root,'0'+(hubs.indexOf(h)+1),X+s*5.93,2,-13.37,1.66,1.18,'#'+h.color.toString(16))
 }
 for(let i=0;i<5;i++){
 const y=.02,k=-4.2-i*2
 for(let s of [-1,1])box(fixed,c,X+.31*s,y,k,.08,.024,.8).rotation.y=.93*s
 }
 for(let i=0;i<4;i++)box(fixed,c,X,7+i*2.5,-22,16.42,.09,14.4)
 for(const [label,y,z,w] of [[h.name,10.6,-14.92,9],[h.lab,4.7,-13.5,6.2],['E   '+h.lab,2.96,-24,4.6]]){
 lettering(root,label,X,y,z,w,w*.205,'#'+h.color.toString(16))
 }
 box(fixed,night,X,.47,-24,3.7,.94,1.31)
 box(fixed,c,X,.97,-24,3.6,.06,1.24)
 ring(root,c,X,1.88,-24,.64)
 glow(root,X,1.88,-24,h.color,2.2)
 // Hover rail platform
 for(let s of [-1,1]){
 box(fixed,alloy,X+s*8,3.3,11,.48,6.6,.48)
 box(fixed,c,X+s*8,3.5,10.73,.12,5.8,.06)
 }
 box(fixed,night,X,6.7,13.5,19,.45,8)
 box(fixed,c,X,6.45,10,19,.1,.18)
 lettering(root,'悬浮列车  /  '+h.name,X,4.85,9.76,8,1.26).rotation.y=Math.PI
 box(fixed,c,X,.03,10,16,.05,.16)
 for(let i=0;i<8;i++){
 const a=group(root,X+(i%2?1:-1)*(3+i*.42),1.02,-10+i*3)
 mesh(a,crystal,i%2?teal:gold,0,0,0,.21,.42,.21)
 ring(a,c,0,0,0,.32).rotation.x=1.34
 glow(a,0,0,0,h.color,1.4)
 sources.push({a,ready:0})
 }
 for(let i=0;i<3;i++){
 const a=person(0x269fbd,i%2?'男':'女',i==1)
 root.add(a.root);actors.push({a,X,i})
 }
 }
 for(const h of hubs)district(h)
 batch(fixed)
 const cityscape=metropolis({...env,root})
 let deployIndex=0,bioTime=0
 function wagon(i){
 const p=group(train,i*15.6,0,0)
 for(let y of [.62,3.8]){
 box(p,alloy,0,y,0,15.48,.37,3.73,.16)
 box(p,teal,0,y+.06,0,15.52,.063,3.78)
 }
 for(let s of [-1,1]){
 box(p,night,0,1.23,s*1.76,15.2,.99,.26)
 box(p,cyan,0,1.76,s*1.76,15.2,.036,.25)
 for(let j=-3;j<=3;j++){
 if(j)box(p,alloy,j*2.37,2.58,s*1.76,.18,2.21,.2)
 if(j&&Math.abs(j)<3){
 box(p,0x184563,j*2.37,1.05,s*1.21,2,.5,.78,.17)
 box(p,dark,j*2.37,1.5,s*1.53,2,.98,.26,.12)
 }
 }
 box(p,teal,0,3.55,s*.85,14,.093,.12)
 box(p,alloy,7.5*s,2.16,0,.26,2.96,3.64)
 }
 if(i===0){
 for(let s of [-1,1]){
 box(p,dark,0,3.024,s*1.67,3.11,.25,.11)
 lettering(p,'曙光  01     天穹  02     云海  03',0,3.024,s*1.60,2.41,.19).rotation.y=s<0?0:Math.PI
 for(const k of [-1,1]){
 box(p,alloy,k*1.46,2.14,s*.89,.061,2.86,.061)
 box(p,gold,k*1.46,2.17,s*.89,.073,.12,.073)
 }
 }
 for(let s of [-1,1])lettering(p,'环城快线   /   07',s*7.341,2.6,0,2.7,.56).rotation.y=-s*Math.PI/2
 }
 }
 for(let i=-1;i<=1;i++)wagon(i)
 train.position.set(0,0,14)
 for(let i=0;i<22;i++){
 const o=group(root)
 box(o,i%2?alloy:white,0,0,0,3.93,.62,1.54,.3)
 box(o,night,0,.39,0,2.58,.61,1.36,.28)
 box(o,teal,0,-.34,0,3.8,.065,1.4)
 for(let s of [-1,1])for(let k of [-1,1])ring(o,cyan,s*1.24,-.42,k*.51,.29).rotation.x=1.57
 cars.push(o)
 }
 for(let i=0;i<27;i++){
 const bird=group(root)
 ball(bird,white,0,0,0,.18,.14,.45)
 for(let s of [-1,1]){
 const wing=group(bird)
 mesh(wing,crystal,i%2?gold:teal,s*.32,0,0,.38,.04,.18)
 }
 birds.push(bird)
 }
 ring(beacon,gold,0,.08,0,1.46).rotation.x=1.57
 box(beacon,mat(0xffb35c,true,.21),0,5,0,.17,10,.17)
 beacon.visible=false
 const synth=person(0x1afaff,gender,true)
 root.add(synth.root);synth.root.visible=memory.bio
 if(robot)robot.visible=!memory.human
 const humanBot=person(0x89d1ff,gender==='女'?'男':'女')
 root.add(humanBot.root);humanBot.root.visible=memory.human
 const companion=person(0x48ecec,'男')
 root.add(companion.root);companion.root.visible=memory.human
 for(let [i,a] of clones.entries()){
 a.root.scale.setScalar(1);a.bat.visible=false;a.root.visible=true
 a.root.position.set(1.9+i*.74,0,-2.4-i)
 a.target=new V();a.progress=0;a.batch=0
 a.mod=group(a.elbows[1],0,-.245,0)
 box(a.mod,alloy,0,0,0,.148,.32,.163,.046)
 a.tool=ball(a.mod,teal,0,-.183,0,.117)
 for(let k of [-1,1])box(a.mod,night,k*.062,-.195,0,.036,.14,.046)
 tag(a.root,a.title,'#8bfff0',2.03)
 }
 squad.forEach((a,i)=>a.root.position.set(-2-i,0,2+i))
 const groves=[]
 function grow(point,age=0){
 const tree=group(root,...point),wood=0x345568
 const pole=new T.CylinderGeometry(.082,.23,3.4,8)
 mesh(tree,pole,wood,0,1.7,0,1)
 const high=point[0]>46,leaf=high?light(0xcd98ff):teal
 for(let k=0;k<9;k++){
 const twig=group(tree,0,1.33+k*.19,0)
 twig.rotation.y=k*2.4
 mesh(twig,pole,wood,.67,.66,0,.51,.58,.51).rotation.z=-.78
 const shrub=group(twig,1.34,1.34,0)
 mesh(shrub,crystal,high?0x58518d:0x237480,0,0,0,1.16,.69,1.06)
 for(let j=0;j<6;j++)mesh(shrub,crystal,leaf,Math.cos(j)*.74,.32,Math.sin(j)*.69,.08,.18,.085)
 }
 ring(tree,leaf,0,.044,0,1.2).rotation.x=Math.PI/2
 glow(tree,0,3.4,0,high?0xed87ff:0x5ffff8,5,.55)
 groves.push({tree,start:now-age})
 }
 memory.trees.forEach(v=>grow(v,6))
 function plant(a,i){
 if(aboard||hover||observed){result('请回到主角并降落到室外地面。');return}
 const point=pos.clone().add(new V(-4*Math.sin(aimYaw),0,-4*Math.cos(aimYaw)))
 if(collide(point)||Math.abs(point.z-14)<3||hubs.some(h=>Math.abs(h.x-point.x)<10&&Math.abs(point.z+22)<9)||groves.some(g=>g.tree.position.distanceTo(point)<3)){
 result('请在空旷的室外场地培育。');return
 }
 if(memory.trees.length>=24){result('本次实验已完成 24 棵树的培育。');return}
 if(!pay(1))return
 memory.jobs[i]=5;a.called=0;a.target.copy(point)
 result(a.title+' 正在前方培育光树。')
 }
 function moveTo(a,target,dt,speed=5){
 const v=a.root.position,d=target.clone().sub(v),dist=d.length()
 if(dist>30&&(!a.number||memory.jobs[+a.number-1]===0))v.copy(target)
 else if(dist>.16){
 v.addScaledVector(d,Math.min(1,dt*speed/dist))
 a.root.rotation.y=Math.atan2(d.x,d.z)
 }
 pose(a,now*9+a.root.id,dist>.2?.78:0)
 return dist
 }
 function cloneTick(a,i,dt){
 const job=memory.jobs[i],mod=memory.upgrade[i]
 a.mod.visible=!!mod;a.tool.material=mod===1?cyan:gold
 if(job===0){
 const stride=i===0?-3:4+i*1.7,lateral=i===0?1.36:1.46*(i===1?1:-1)
 a.target.set(pos.x+Math.sin(aimYaw)*stride+Math.cos(aimYaw)*lateral,pos.y,pos.z+Math.cos(aimYaw)*stride-Math.sin(aimYaw)*lateral)
 }else if(job===1){
 if(!a.source||a.source.ready>now){
 a.source=sources.filter(s=>s.ready<=now).sort((p,q)=>p.a.position.distanceTo(a.root.position)-q.a.position.distanceTo(a.root.position))[0]
 }
 if(a.source)a.target.copy(a.source.a.position).setY(0)
 }else if(job===2){
 const h=current(pos)
 a.target.set(h.x+(a.batch%2?8:-8),0,h.z-8)
 }else if(job===3){
 const h=current(pos)
 a.target.set(h.x+Math.sin(now*.31+i)*6,0,h.z+Math.cos(now*.31+i)*9)
 }
 if(a.called>now){
 const side=[1.62,-1.62,2.46][i]
 a.target.copy(pos).add(new V(-Math.sin(aimYaw)*3+side*Math.cos(aimYaw),0,-Math.cos(aimYaw)*3-side*Math.sin(aimYaw)))
 }
 const dist=moveTo(a,a.target,dt,job===3?2.4:6)
 if(job===5&&dist<.52){
 const v=a.target.toArray()
 if(memory.trees.length<24){
 memory.trees.push(v);grow(v);burst(a.target,0x44ffff);say(a.title+' 完成栽种 · 光树正在生长')
 }
 memory.jobs[i]=0;save()
 }
 if(dist<.65&&job===1&&a.source&&a.source.ready<=now){
 collect(a.source,mod===1?4:2);a.source=null
 }
 if(dist<.7&&job===2){
 a.progress+=dt; a.arms[0].rotation.x=-1.5
 if(a.progress>2.7){
 a.progress=0;a.batch++;memory.repair++;memory.energy+=mod===2?5:2
 burst(a.root.position.clone().add(new V(0,1,0)),0xffba53);save()
 }
 }
 if(dist<.22&&(job===0||job===4))a.root.rotation.y=Math.atan2(pos.x-a.root.position.x,pos.z-a.root.position.z)
 }
 function collect(s,n){
 memory.energy+=n;s.ready=now+16;s.a.visible=false;burst(s.a.position,0x6dfaff);tone(610,.15);save()
 }
 function cloneMenu(i){
 const a=clones[i]
 const assign=j=>{
 memory.jobs[i]=j;a.called=0;a.source=null;a.target.copy(a.root.position)
 if(j===4)a.target.copy(pos).add(new V(-3*Math.sin(aimYaw),0,-3*Math.cos(aimYaw)))
 result(a.title+'  ·  '+jobs[j])
 }
 menu(a.title+'  /  '+arms[memory.upgrade[i]],'当前指令 · '+jobs[memory.jobs[i]],[
 ...jobs.slice(0,5).map((label,j)=>[label,()=>assign(j)]),
 ['实验 · 培育光树  /  1 能量',()=>plant(a,i)],
 ['观察 '+a.number+' 的视角',()=>{observed=a;close()}],
 ['返回队伍',orders]])
 }
 function orders(){
 if(aboard)return station()
 menu('克隆小队','采集晶体和巡检设施可获得能量。选择一名队员下达指令。',[
 ...clones.map((a,i)=>[a.number+'   '+jobs[memory.jobs[i]]+'  ·  '+arms[memory.upgrade[i]],()=>cloneMenu(i)]),
 ['全部回到身边',()=>{memory.jobs=[0,0,0];result('三名克隆体正在归队')} ]])
 }
 function upgrade(i){
 menu('机械臂  /  00'+(i+1),'拆装不消耗能量。采集臂加倍收集晶体，工程臂提高巡检收益。',arms.map((name,j)=>[name,()=>{memory.upgrade[i]=j;memory.jobs[i]=j;clones[i].called=0;result('00'+(i+1)+' · 已装配'+name)}]))
 }
 function research(h){
 if(h.n%3===0){
 menu(h.lab,'可为克隆体安装备用机械臂，也可以让 K-7 和自制机器人切换外形。',[
 ...clones.map((a,i)=>[a.number+'  ·  '+arms[memory.upgrade[i]],()=>upgrade(i)]),
 [memory.bio?'停用仿真助手':'召唤仿真助手  ·  H',()=>{
 
 if(!memory.bio)return callSynth();memory.bio=false;synth.root.position.copy(pos).add(new V(-1,0,-1));result(memory.bio?'仿真助手上线，自动收集附近晶体':'仿真助手已返回实验室')
 }],
 [memory.human?'恢复机械外形':'实验 · 切换人类外形',()=>{memory.human=!memory.human;result('机器人外形已更新')} ]])
 }else if(h.n%3===1){
 menu(h.lab,'制造科幻装备，在户外点击发射。脉冲采集单个远处晶体，引力场可同时吸收多个。',[
 ['极光 · 四阶段研究 '+memory.forge+'/4',forge],...[1,2].map(j=>[gearNames[j]+(memory.blueprints.includes(j)?' · 装备':' · 制造 3 能量'),()=>{
 if(!memory.blueprints.includes(j)){
 if(!pay(3))return
 memory.blueprints.push(j)
 }
 memory.gear=j;result('已装备'+gearNames[j]+' · 点击晶体试用')
 }]),['收起装备',()=>{memory.gear=0;result('装备已收起')} ]])
 }else{
 menu(h.lab,'P 在当前位置前方创建传送门。设置两端后，走入光环即可穿越。',[
 ['合成一对门芯  ·  2 能量',()=>{if(pay(2)){memory.charges+=2;result('获得两枚门芯')}}],
 [memory.boost?'关闭飞行增幅':'实验 · 飞行增幅',()=>{memory.boost=!memory.boost;result(memory.boost?'高速飞行已启用':'恢复标准速度')}],
 ['重置传送门',clearGates]])
 }
 }
 function station(){
 if(aboard){
 if(to){say('列车正在运行中');return}
 }
 menu('环城悬浮列车',from.name+'站 · '+(aboard?'已在车厢内，可继续乘车或下车。':'选择目的地，登车后可环顾车厢。'),[
 ...atlas.filter(h=>h.n!==from.n).map(h=>['前往 '+h.name+' · '+h.lab,()=>{to=h;travel=0;aboard=true;cabin=0;hover=false;observed=null;resetLook();close();say('列车出发 · 下一站 '+h.name)}]),
 ...(aboard?[['下车',()=>{aboard=false;pos.copy(railPoint(from)).setZ(from.z+8);resetLook();result('已到达 '+from.name)}]]:[])])
 }
 function navigate(target,label){
 waypoint={p:target,label};beacon.position.copy(target);beacon.visible=true
 result('跟随金色标记前往 '+label)
 }
 function mapMenu(){
 if(aboard)return station()
 const local=current(pos)
 menu('未来地球  /  导航','在地图上标记地点。按 F 掉头，A+F 或 D+F 转向。连按三次空格起飞，Q 降落。',[
 ['星际超市 · 云茧、门芯',()=>navigate(shop(local),'星际超市')],
 ['25 城星图',()=>destinations()],
 ['任意传送',portalMenu],
 ...hubs.map(h=>[h.name+' · '+h.lab+'   '+Math.round(pos.distanceTo(terminal(h)))+' m',()=>navigate(terminal(h),h.lab)]),
 ['最近车站 · '+local.name,()=>navigate(railPoint(local),local.name+'站')],
 ...gates.map((o,i)=>['传送门 '+(i?'B':'A'),()=>navigate(o.position.clone(),'传送门')]),
 ['回到天穹广场',()=>{pos.set(0,0,0);hover=false;resetLook();observed=null;waypoint=null;beacon.visible=false;result('已返回广场')} ]])
 }
 function clearGates(){
 memory.charges+=gates.length
 for(let a of gates)root.remove(a)
 gates.length=0;memory.gates=[];result('传送门已回收')
 }
 function addGate(v){
 const a=group(root,...v),c=gates.length?gold:teal
 for(let j=0;j<3;j++)ring(a,c,0,1.48,j*.08,1.35+j*.057)
 glow(a,0,1.5,0,gates.length?0xffb963:0x45cdff,4,.71)
 gates.push(a)
 }
 memory.gates.forEach(addGate)
 function place(){
 if(aboard||observed){say('请先下车或返回主角视角。');return}
 if(gates.length===2)return menu('传送门网络','已建立 A ↔ B 双向通道。回收后可重新放置。',[['回收两端',clearGates]])
 if(!memory.charges){say('门芯不足，前往云海城时空实验室合成。');return}
 const q=pos.clone().add(new V(-Math.sin(aimYaw)*3,0,-Math.cos(aimYaw)*3))
 if(q.y<4&&Math.abs(q.z-current(q).z-14)<2.1||collide(q)||gates.some(g=>g.position.distanceTo(q)<6)){say('此处空间不足，请换一个位置。');return}
 memory.charges--;memory.gates.push(q.toArray());addGate(q.toArray())
 result(gates.length===1?'A 门就绪 · 换个地方按 P 建立 B 门':'通道已连接，走入任一光环穿越。')
 }
 function collide(p){
 return [walls,cityscape.solids].some(arr=>arr.some(w=>Math.abs(p.x-w.x)<w.w&&Math.abs(p.z-w.z)<w.d&&p.y<w.high&&p.y+1.9>w.low))
 }
 function walk(dt,keys,dx,dz){
 if(keys.KeyF)dx=0
 const speed=(hover?(memory.boost?48:21):7.6)*(keys.ShiftLeft?2:1)*dt/Math.max(Math.hypot(dx,dz),1)
 const side=Math.cos(aimYaw),front=Math.sin(aimYaw)
 const target=pos.clone()
 target.x+=(dx*side-dz*front)*speed
 if(!collide(target))pos.x=target.x
 target.copy(pos);target.z-=(dx*front+dz*side)*speed
 if(!collide(target))pos.z=target.z
 target.copy(pos)
 target.y=Math.max(0,pos.y+((keys.Space&&hover?1:0)-(keys.KeyQ?1:0))*dt*(keys.ShiftLeft?54:17))
 if(!collide(target))pos.y=target.y
 if(!pos.y&&keys.KeyQ){hover=false;taps=[]}
 if(raid.locked)return
 for(let i=0;i<2&&gates.length===2;i++){
 const g=gates[i],b=gates[1-i]
 if(lock===0&&g.position.distanceTo(pos)<1.27){
 pos.copy(b.position);hover=pos.y>0;lock=now+1.4;tone(160,.8,730);say('已抵达 '+(i?'A':'B')+' 门')
 }
 }
 if(gates.every(g=>g.position.distanceTo(pos)>1.6))lock=0
 else if(lock>0)lock=now+1
 }
 function interaction(){
 const h=current(pos)
 if(aboard)return to?null:['选择下车或换乘',station]
 const room=cityscape.room(pos)
 if(room)return [room.name+' · '+(pos.y>4?'搭乘电梯':room.market?'购物':'进入大厅'),()=>visit(room)]
 if(Math.abs(pos.x-h.x)<8.7&&pos.z-h.z<-14&&pos.z-h.z>-29.8&&pos.y<4)return ['进入'+h.lab,()=>research(h)]
 if(Math.abs(pos.x-h.x)<8.7&&pos.z-h.z>=6&&pos.z-h.z<=17&&pos.y<5)return ['乘坐悬浮列车',()=>{from=h;train.position.set(h.x,0,h.z+14);station()}]
 return null
 }
 const compass=$('radar'),ctx=compass.getContext('2d')
 function radar(){
 ctx.clearRect(0,0,260,260)
 ctx.save();ctx.translate(130,130)
 ctx.strokeStyle='#82deff77';ctx.fillStyle='#10233bc9'
 ctx.beginPath();ctx.arc(0,0,122,0,2*Math.PI);ctx.fill();ctx.stroke();ctx.clip()
 ctx.beginPath();ctx.arc(0,0,61,0,2*Math.PI);ctx.stroke()
 ctx.rotate(aimYaw)
 function dot(x,z,c,r,text=''){
 ctx.save()
 let dx=(x-pos.x)*3,dz=(z-pos.z)*3
 const scale=Math.min(1,103/Math.hypot(dx,dz))
 ctx.translate(dx*scale,dz*scale);ctx.rotate(-aimYaw)
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.fill()
 if(text){ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText(text,0,-10)}
 ctx.restore()
 }
 for(const s of sources)if(s.a.visible&&s.a.position.distanceTo(pos)<32)dot(s.a.position.x,s.a.position.z,'#65fff4',2)
 for(let i=0;i<3;i++){
 const local=current(pos),h=city(local.i+i-1,local.j)
 dot(h.x,h.z-21,'#fff',6,h.name)
 if(h.n===current(pos).n)dot(h.x,h.z+11,'#82dfff',5,'站')
 const v=clones[i].root.position;dot(v.x,v.z,'#9af498',4)
 }
 for(const m of raid.horde)dot(m.position.x,m.position.z,'#ff354a',6)
 const store=shop(current(pos));dot(store.x,store.z,'#ffda61',5,'超市')
 if(waypoint)dot(waypoint.p.x,waypoint.p.z,'#ffaf46',8)
 ctx.restore()
 ctx.fillStyle='#ffae46';ctx.beginPath();ctx.moveTo(130,114);ctx.lineTo(119,139);ctx.lineTo(130,135);ctx.lineTo(141,139);ctx.fill()
 }
  function market(){
 const buy=(what,n,cost)=>{if(!pay(cost))return;memory[what]+=n;result('购买成功 · '+(what==='silk'?'云茧':'门芯')+' × '+n)}
 menu('星际超市','能量 '+memory.energy+' · 云茧 '+memory.silk+' · 门芯 '+memory.charges+'。广场收集晶体可补充能量。',[
 ['云茧 × 2　/　2 能量',()=>buy('silk',2,2)],
 ['门芯 × 2　/　2 能量',()=>buy('charges',2,2)],
 ['免费领取旅行补给',()=>{if(memory.energy>=6)return result('能量充足，低于 6 时可再领取');memory.energy+=6;result('已补充 6 能量')}],
 ['查看星能工坊',()=>navigate(terminal(hubs[0]),'曙光城 · 星能工坊')]])
 }
 function visit(r){
 if(r.market&&pos.y<4)return market()
 menu(r.name,'可使用电梯前往屋顶，在城市上空起飞。',[
 [pos.y>4?'返回大厅':'登上屋顶',()=>{pos.set(r.x,pos.y>4?0:r.top+.18,r.z+3);hover=pos.y>0;result('电梯已抵达')}],
 ['前往街道',()=>{pos.set(r.x,0,r.z+r.b+2);hover=false;close()}]])
 }
 function portalMenu(){
 if(aboard||observed||raid.locked)return say('请在自由探索时使用传送门')
 menu('星门 · 任意坐标','快速传送不消耗材料。按 P 可放置永久双向门，门芯和云茧都能在每座城的超市购买。',[
 ['选择城市与地点',()=>destinations(0,true)],
 ['输入任意坐标',coordinates],
 ['直达最近超市',()=>warp(shop(current(pos)))],['直达仿生研究所',()=>warp(new V(0,0,-18))],
 ['直达云海城 · 合成门芯',()=>warp(terminal(hubs[2]).setZ(-18))],
 ['直达曙光城 · 星能工坊',()=>warp(new V(-96,0,-18))],
 [gates.length===2?'回收双向门':'在前方放置传送门',place]])
 }
 function coordinates(){
 menu('输入传送坐标','X 东西，Z 南北，Y 高度。可输入负数，目的地落在墙里时优先移到屋顶。',[
 ['开启星门',()=>{
 const vals=[...$('panel').querySelectorAll('input')].map(e=>Number(e.value))
 if(vals.some(v=>!Number.isFinite(v)||Math.abs(v)>1e7))return result('请输入绝对值不超过一千万的有限坐标')
 warp(new V(vals[0],Math.max(0,vals[2]),vals[1]))
 }]])
 const row=document.createElement('div');row.className='coords'
 for(const k of ['x','z','y']){
 const lab=document.createElement('label'),i=document.createElement('input')
 lab.textContent=k.toUpperCase();i.type='number';i.value=Math.round(pos[k]);lab.append(i);row.append(lab)
 }
 $('panel').children[2].before(row)
 }
 function warp(v){
 if(raid.locked||aboard)return
 cityscape.generate(v)
 pos.copy(v);observed=null;resetLook()
 for(let n=0;n<120&&collide(pos);n++)pos.y+=1
 hover=pos.y>0;waypoint=null;beacon.visible=false;lock=1
 result('已抵达 '+current(pos).name+'　·　'+Math.round(pos.x)+' / '+Math.round(pos.z))
 burst(pos.clone().add(new V(0,1.4,-1)),0x86faff)
 }
 function destinations(page=0,instant=false){
 const all=[...atlas]
 menu('城市星图　'+(page+1)+' / 5','首批 25 座城市，任意方向继续探索会生成更多。',[
 ...all.slice(page*5,page*5+5).map(h=>[h.name+' · '+h.lab,()=>instant?warp(posOf(h)):navigate(terminal(h),h.name)]),
 ['下一页',()=>destinations((page+1)%5,instant)],
 ['输入世界坐标',coordinates]])
 }
 function dispatch(){
 if(aboard||raid.infected||raid.forced)return
 close();observed=null
 const i=deployIndex++%3,a=clones[i]
 memory.jobs[i]=0;a.source=null;a.called=now+6
 a.root.position.copy(pos).add(new V(-Math.sin(aimYaw)*3+Math.cos(aimYaw),0,-Math.cos(aimYaw)*3-Math.sin(aimYaw)))
 a.root.rotation.y=aimYaw;a.root.visible=true
 burst(a.root.position.clone().add(new V(0,1,0)),0x73eeff)
 result('已派出 '+a.number+' · '+(raid.active?'自动支援':'B 分配任务，V 观察'))
 }
 function callSynth(){
 if(raid.infected||aboard)return
 memory.bio=true;bioTime=now+7
 synth.root.visible=true;synth.root.position.copy(pos).add(new V(-Math.sin(aimYaw)*3.3-Math.cos(aimYaw),0,-Math.cos(aimYaw)*3.3+Math.sin(aimYaw)))
 synth.root.rotation.y=aimYaw
 burst(synth.root.position,0x31f9ed);result('仿真机器人 S-9 已抵达 · 自动采集与支援')
 }
 function forge(){
 const steps=['云茧编织','共鸣配色','矩阵校准','星核唤醒'],n=memory.forge
 if(n>=4){memory.gear=3;return result('已装备「极光」长脉冲器')}
 const patterns=['蓝 金 蓝','金 紫 金 蓝','紫 蓝 金 金 紫','蓝 紫 金 紫 金 蓝']
 const seq=patterns[n].split(' ');let cursor=0
 function redraw(){
 menu('极光研究　'+(n+1)+'/4　'+steps[n], '云茧 '+memory.silk+'　门芯 '+memory.charges+'　能量 '+memory.energy+'。本阶段需要 '+(n%2?'1 门芯':'1 云茧')+' 和 2 能量。按顺序激活光谱，失误重来。\n'+seq.map((v,i)=>i<cursor?'✓':v).join('  '),['蓝','金','紫'].map(v=>['激活 · '+v,()=>{
 if(v!==seq[cursor]){cursor=0;tone(94);return redraw()}
 if(++cursor<seq.length)return redraw()
 const item=n%2?'charges':'silk'
 if(!memory[item])return result('缺少材料，按 G 直达超市')
 if(!pay(2))return
 memory[item]--;memory.forge++;save();forge()
 }]))
 }
 redraw()
 }
 tag(synth.root,'仿真机器人 S-9','#69ffca',2.27)
 box(synth.head,cyan,0,.179,.139,.23,.043,.045,.02)
 const rig=group(env.hands,.237,-.233,-.44)
 box(rig,night,0,0,-.16,.128,.155,.92,.025)
 box(rig,alloy,0,.067,-.26,.156,.085,.67,.025)
 box(rig,0x903e24,0,-.054,-.45,.143,.086,.41,.027)
 for(let i=0;i<7;i++)box(rig,i%2?gold:cyan,0,.115,-.23-i*.052,.092,.012,.021)
 for(let s of [-1,1]){
 box(rig,0xb35d32,s*.068,0,.081,.031,.096,.311,.012)
 box(rig,teal,s*.081,.013,.081,.01,.018,.22)
 }
 for(let i=0;i<3;i++)ring(rig,i===1?cyan:gold,0,.166,-.17-i*.045,.057)
 box(rig,cyan,0,.008,-.657,.056,.065,.09)
 const squadRoots=()=>[...squad.map(a=>a.root),robot,synth.root,humanBot.root,companion.root,...clones.filter(a=>a.called>now).map(a=>a.root),...actors.map(d=>d.a.root)]
 for(let i=0;i<6;i++){
 const band=ring(rig,i%2?gold:teal,0,.011,-.64-.029*i,.059)
 band.scale.y=.083
 }
 for(let j=0;j<4;j++)box(rig,alloy,0,-.13-j*.052,.021-.018*j,.106,.067,.135,.014)
 const raid=outbreak(env,{root,pos,memory,actors,reset:v=>{pos.copy(v);hover=aboard=false;observed=null;resetLook();waypoint=null;beacon.visible=false},save,close,menu,team:squadRoots,rig,center:()=>posOf(current(pos)),heading:()=>aimYaw})
 const pulse=group(env.hands,.255,-.246,-.49)
 mesh(pulse,new T.IcosahedronGeometry(.1,1),alloy,0,0,0,1)
 const spark=ball(pulse,teal,0,.065,-.16,.157)
 const bows=[]
 for(let i=0;i<3;i++){
 const b=ring(pulse,teal,0,.063,-.17,.124+i*.016);bows.push(b)
 }
 function fire(cam,mouse){
 if(raid.locked){if(!panelOpen())raid.fire(cam,mouse);return}
 if(!memory.gear||aboard||panelOpen()||observed||now-lastPulse<.28)return
 lastPulse=now
 const ray=new T.Raycaster();ray.setFromCamera(mouse,cam)
 const candidates=sources.filter(s=>s.a.visible&&s.a.position.distanceTo(pos)<46&&ray.ray.distanceToPoint(s.a.position)<(memory.gear===1?1.5:6))
 candidates.sort((a,b)=>ray.ray.distanceToPoint(a.a.position)-ray.ray.distanceToPoint(b.a.position))
 const points=candidates.slice(0,memory.gear===1?1:5)
 if(!points.length)env.beamFrom(spark.getWorldPosition(new V()),ray.ray.at(27,new V()),cyan)
 for(const s of points){
 env.beamFrom(spark.getWorldPosition(new V()),s.a.position,memory.gear===1?cyan:gold)
 collect(s,1)
 }
 tone(370,.26,70)
 }
 function tick(dt,t,yaw,keys,dx,dz){
 now=t;aimYaw=yaw
 cityscape.tick(pos,t)
 const h=current(pos)
 if(raid.locked){
 dx=keys.KeyF?0:dx
 if(raid.forced||panelOpen())dx=dz=0
 }

 if(aboard){
 if(to){
 travel=Math.min(1,travel+dt/(5+Math.hypot(from.x-to.x,from.z-to.z)/42))
 train.position.lerpVectors(railPoint(from),railPoint(to),travel*travel*(3-2*travel))
 train.position.z+=4
 if(from.z!==to.z)train.position.y=Math.min(1,travel*8,(1-travel)*8)*92
 if(travel>=1){from=to;to=null;station();tone()}
 }
 if(!panelOpen()&&!keys.KeyF)cabin=clamp(cabin+(dx*Math.cos(yaw)-dz*Math.sin(yaw))*dt*4,-6.7,6.7)
 pos.copy(train.position);pos.y+=.82;pos.x+=cabin
 }else if(!panelOpen()&&!observed)walk(dt,keys,dx,dz)
 if(raid.locked){
 pos.x=clamp(pos.x,h.x-9,h.x+9);pos.z=clamp(pos.z,h.z-12,h.z+9);pos.y=0
 }
 if(waypoint&&pos.distanceTo(waypoint.p)<3.6){say('已抵达 '+waypoint.label);waypoint=null;beacon.visible=false}
 for(const [i,b] of birds.entries()){
 const a=t*.29+i*4,range=9+i%7
 b.position.set(h.x+(i%3-1)*96+Math.sin(a)*range,4.7+i%6+Math.sin(t+i),h.z+Math.cos(a)*range)
 b.rotation.y=a+Math.PI/2
 b.children[1].rotation.z=Math.sin(t*6+i)*.6;b.children[2].rotation.z=-b.children[1].rotation.z
 }
 cars.forEach((o,i)=>{
 o.position.set(h.x+((t*(12+i%4)+i*34)%290-145)*(i%2?1:-1),8+(i%7)*3.6,h.z-8+(i%4)*11)
 o.rotation.y=i%2?0:Math.PI
 })
 actors.forEach(({a,X,i})=>{
 const k=t*.34+i*2.09
 a.root.position.set(h.x+X+Math.sin(k)*6.7,0,h.z+Math.cos(k)*5.6-2)
 a.root.rotation.y=k+Math.PI/2;pose(a,t*6+i,.8)
 a.root.visible=a.root.position.distanceTo(pos)<53
 })
 for(const {tree,start} of groves)tree.scale.setScalar(.04+.96*T.MathUtils.smoothstep(t-start,0,4))
 for(const o of holograms){if(o.position.y>14){o.rotation.x=1.57+.24*Math.sin(t*.44+o.position.y);o.rotation.z=t*.44}else{o.rotation.y=t;o.rotation.z=t*.33}}
 for(const [index,s] of sources.entries()){
 s.a.position.x=h.x+(Math.floor(index/8)-1)*96+(index%2?1:-1)*(3+index%8*.42)
 s.a.position.z=h.z-10+index%8*3
 s.a.rotation.y=t*1.44;s.a.position.y=1+.18*Math.sin(s.a.position.x*7+t*2)
 s.a.visible=s.ready<=t
 if(s.a.visible&&Math.hypot(pos.x-s.a.position.x,pos.y+1-s.a.position.y,pos.z-s.a.position.z)<1)collect(s,1)
 }
 for(const g of gates)g.rotation.y=Math.atan2(pos.x-g.position.x,pos.z-g.position.z)
 hero.occluded=false;hero.root.position.copy(pos);hero.root.rotation.y=Math.PI+yaw;pose(hero,t*9,dx||dz?.83:0)
 for(let i=0;i<3;i++){
 const a=squad[i]
 const q=pos.clone().add(new V(Math.sin(yaw)*(4+i*1.6)+.73*Math.sin(t+i),0,Math.cos(yaw)*(4+i*1.6)))
 const dist=moveTo(a,q,dt,10)
 if(a===squad[2]){
 a.root.visible=!memory.human
 companion.root.visible=memory.human
 if(memory.human)moveTo(companion,q,dt,10)
 }
 if(dist<.24)a.root.rotation.y=yaw+Math.PI
 cloneTick(clones[i],i,dt)
 }
 if(robot){
 robot.visible=!memory.human
 robot.position.copy(pos).add(new V(Math.sin(yaw)*10,.22*Math.sin(t*2),Math.cos(yaw)*10))
 robot.rotation.y=Math.PI+yaw
 }
 humanBot.root.visible=memory.human
 if(memory.human)moveTo(humanBot,pos.clone().add(new V(Math.sin(yaw)*9,0,Math.cos(yaw)*9)),dt,10)
 synth.root.visible=memory.bio
 if(memory.bio&&bioTime>t){
 synth.root.position.copy(pos).add(new V(-Math.sin(yaw)*3.3-Math.cos(yaw),0,-Math.cos(yaw)*3.3+Math.sin(yaw)))
 synth.root.rotation.y=yaw;pose(synth,t,0)
 }else if(memory.bio){
 const best=sources.filter(s=>s.a.visible&&s.a.position.distanceTo(pos)<16).sort((a,b)=>a.a.position.distanceTo(synth.root.position)-b.a.position.distanceTo(synth.root.position))[0]
 const d=moveTo(synth,best?best.a.position.clone().setY(0):pos.clone().add(new V(-2,0,2)),dt,5)
 if(best&&d<.5)collect(best,2)
 }
 // Keep the first person camera clear when several companions converge.
 const eye=observed||hero
 for(const a of [...squad,...clones,hero,humanBot,synth,companion,...actors.map(d=>d.a)]){
 if(a===eye)continue
 const near=eye.root.position.distanceTo(a.root.position)<1.19
 if(a.number||a===hero||actors.some(d=>d.a===a))a.occluded=near
 if(near)a.root.visible=false
 else if(squad.includes(a))a.root.visible=a!==squad[2]||!memory.human
 }
 if(aboard){
 for(const a of [...squad,...clones,companion,humanBot,synth])a.root.visible=false
 if(robot)robot.visible=false
 }
 
 rig.visible=raid.active||memory.gear===3&&!raid.locked&&!aboard&&!observed
 rig.position.z=-.44+Math.max(0,.12-(now-raid.last))*.34
 pulse.visible=!!memory.gear&&memory.gear!==3&&!aboard&&!observed&&!raid.locked
 raid.tick(dt,t)
 for(const a of [...squad,...clones,humanBot,companion,synth,...actors.map(d=>d.a)]){
 const firing=raid.active&&a.root.userData.support>t
 a.gear.visible=!!firing
 if(firing)pose(a,t,.18,true)
 if(raid.infected||raid.forced)a.root.visible=false
 }
 if(raid.infected||raid.forced){if(robot)robot.visible=false;for(const a of clones)a.occluded=true}

 bows.forEach((b,i)=>{b.rotation.set(t+i,t*.6+i*2,t);b.scale.setScalar((memory.gear===1?.106:.157)+i*.019)})
 spark.material=memory.gear===1?cyan:gold
 pulse.position.z=-.49+Math.max(0,.18-(now-lastPulse))*.42
 prompt=interaction()
 let text=aboard&&to?'→ '+to.name+'　'+Math.floor(travel*100)+'%　·　A / D 车内走动':hover?'按住空格上升　Q 下降至地面':'空格连按三次起飞　A+F / D+F 转向'
 if(waypoint&&!aboard){
 const d=waypoint.p.clone().sub(pos)
 const a=Math.atan2(-d.x,-d.z)-yaw
 text=waypoint.label+'　'+Math.ceil(d.length())+' m　'+(Math.cos(a)>.95?'向前 ↑':Math.sin(a)>0?'左转 A+F':'右转 D+F')
 }
 if(raid.locked)hint(raid.infected?'靠近人类 · 点击或空格咬食':'点击或空格齐射 · C 派遣支援 · J 退出')
 else if(observed)hint('V　返回主角 · '+observed.title+' · '+jobs[+observed.number-1],switchView)
 else if(prompt)hint('E　'+prompt[0],prompt[1])
 else hint(text)
 const mission=raid.locked?(raid.infected?'丧尸模式':'感染区 · 挑战中'):'七维  ·  '+current(pos).name+'　'+(aboard?'列车':hover?'悬浮 '+Math.round(pos.y)+' m':'自由探索')
 if($('mission').textContent!==mission)$('mission').textContent=mission
 $('earthStats').textContent='能量 '+memory.energy+'　门芯 '+memory.charges+'　云茧 '+memory.silk
 if(t>drawTime){radar();drawTime=t+.08}
 return {pos,observed,hover,aboard}
 }
 function switchView(){
 if(aboard)return
 if(observed){observed=null;return}
 observed=clones[0];
 }
 function key(k){
 if(k==='Escape'&&panelOpen()){close();return true}
 if(panelOpen())return true
 if(k==='KeyJ'){if(!aboard)raid.choose();return true}
 if(raid.locked){
 if(k==='KeyC'&&raid.active)dispatch()
 if(k==='KeyH'&&raid.active)callSynth()
 if(k==='Space')fire(env.cam,env.mouse)
 return true
 }
 if(k==='KeyG'){portalMenu();return true}
 if(k==='KeyH'){if(!aboard)callSynth();return true}
 if(k==='KeyB'){orders();return true}
 if(k==='KeyC'){dispatch();return true}
 if(k==='KeyV'){switchView();return true}
 if(k==='KeyR'){observed=null;resetLook();return true}
 if(observed)return true
 if(k==='KeyE')interaction()?.[1]()

 if(k==='KeyM')mapMenu()
 if(k==='KeyP')place()
 if(k==='Space'&&!aboard){
 taps=taps.filter(v=>now-v<1);taps.push(now)
 if(!hover&&taps.length>=3&&!collide(pos.clone().setY(pos.y+1.2))){
 hover=true;pos.y+=1.2;taps=[];say('悬浮器已启动 · 按住空格继续升高')
 }
 }
 return true
 }
 say('这里是三亿年后的地球。欢迎回家，'+playerName+'。',6)
 return {tick,key,fire,switchView,orders,mapMenu,place,close,raid,reset:()=>{observed=null;resetLook()},get observer(){return observed},get onboard(){return aboard}}
}
