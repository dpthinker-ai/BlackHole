import * as T from 'three'
import {human} from './actors.js'
const V=T.Vector3
export function walker(parent,env,type=0){
 const a=human(false,'dead')
 parent.add(a.body)
 const {box,ball,light}=env
 const c=light([0xff512d,0xffc54b,0xbf74ff,0x64ffac][type])
 for(let s of [-1,1]){
 ball(a.head,c,s*.038,.18,.109,.028,.015,.034)
 if(type===2)box(a.arms[s>0?1:0],0x333344,0,-.088,0,.21,.22,.25,.04)
 }
 if(type===2)box(a.body,0x352644,0,1.28,0,.51,.35,.39,.06)
 if(type===3)for(let j=0;j<6;j++)ball(a.body,c,.15*Math.sin(j*8),1+j*.09,.143,.097)
 a.body.material=a.body.material.clone()
 a.body.material.color.set([0xb0cebc,0xfec3a8,0xd2cefa,0x95ffc5][type])
 a.root=parent
 return a
}
export function shamble(a,t,pose){
 pose(a,t,.98)
 a.head.rotation.z=Math.sin(t*.41)*.21
 a.arms.forEach((b,i)=>{b.rotation.x=-1.24+Math.sin(t*.55+i*2)*.32;b.rotation.z=i?.27:-.27})
}
const levels=['断电广场','疾行者','回收信标','屋顶撤离','铁甲围城','逆向救援','三座警报塔','暴风眼','变异巨像','最后一班车','无光街巷','零号病人']
export function outbreak(env,ctx){
 const {root,pos,memory,actors,reset,save,close,menu,team,rig}=ctx
 const {group,box,light,pose,burst,beamFrom,say,tone,panel}=env
 let expiry=0,active=false,infected=false,awaiting=false,stage=0,horde=[],t=0,remain=0,next=0,elapsed=0,objective=0,goal=0,humans=[],last=0,shots=0,combo=0,infectedCount=0
 const pool=[],red=light(0xff4933),gold=light(0xffc254)
 const storm=group(root)
 const stormColor=env.light(0xff4a2d)
 for(let i=0;i<3;i++)env.mesh(storm,new T.TorusGeometry(1+i*.04,.021,6,64),stormColor,0,0,0,1).rotation.x=1.57
 const rescue=env.person(0xfdaa19,'女',true)
 rescue.root.visible=storm.visible=false
 const marker=group(root)
 for(let i=0;i<3;i++)env.mesh(marker,new T.TorusGeometry(1.15,.04,6,40),gold,0,.16+i*.45,0,1).rotation.x=1.57
 box(marker,gold,0,2,0,.05,4,.05)
 marker.visible=false
 const field=new V()
 const ui=document.getElementById('danger')
 const type=()=>stage%4
 function clear(){
 for(const o of horde)o.visible=false
 for(const a of humans)a.root.visible=false
 horde=[];humans=[];active=infected=awaiting=marker.visible=false
 rescue.root.visible=storm.visible=false;env.scene.fog.density=.009;document.body.classList.remove('infected','assault','eclipse')
 ui.hidden=true
 }
 function exit(){clear();close();reset(field);say('已返回自由探索区')}
 function choose(){
 if(active||infected){
 return menu('第 '+(stage+1)+' 关  ·  '+levels[stage%12],infected?'感染状态下只能追逐并咬食人类。':'暂停挑战，随时可以继续。',[
 ['重新开始本关',()=>start(stage)],['返回自由探索',exit]])
 }
 menu('感染区  /  无限挑战','12 个主题循环升级。接触即感染，先完成关卡目标再清场。每关奖励云茧和能量。',[
 ['挑战第 '+(memory.best+1)+' 关',()=>start(memory.best)],
 ['重玩第一关',()=>start(0)],
 ['直接挑战噩梦难度',()=>start(Math.max(memory.best,8))]])
 }
 function waypoint(){
 const [x,z]=[[6,3],[-6,3],[0,-10],[-6,-3],[6,-4]][objective%5]
 marker.position.copy(field).add(new V(x,0,z))
 }
 function start(n){
 clear();close();stage=n;active=true;elapsed=0;objective=0;shots=0;combo=0
 remain=6+Math.min(n*2,40)+Math.floor(n/12)*4;next=0
 goal=[0,0,3,1][type()]
 if(n%12===5)goal=2
 if(n%12===9)goal=1
 expiry=n%12===9?42:0
 rescue.root.visible=n%12===5
 if(n%12===10)document.body.classList.add('eclipse')

 field.copy(ctx.center());reset(field)
 marker.visible=goal>=2;waypoint()
 rescue.root.position.copy(marker.position)
 if(n%12===9){marker.visible=false}
 ui.hidden=false;document.body.classList.add('assault')
 const rule=({5:'前往金环救人，再护送到另一侧',7:'远离红色风暴环，冲入中心避险',9:'42 秒内清场并到达撤离点',10:'迷雾遮挡视线，注意雷达',11:'清场并击退零号病人'})[n%12]
 say('第 '+(stage+1)+' 关 · '+levels[n%12]+'　'+(rule||['清除所有丧尸','小心疾行者从背后接近','依次触碰三个金色信标','清场后冲向撤离点'][type()]),4)
 tone(107,1.2,32)
 }
 function infect(retry=()=>start(stage),reason='你被感染了'){
 awaiting=true;active=false;marker.visible=false
 document.body.classList.add('infected')
 tone(100,1,24)
 panel(reason,'选择重试，或保留丧尸形态。变成丧尸后，只能近身咬食人类，无法再使用装备。',[
 ['重新开始本关',retry],['以丧尸身份继续',undead],['回到自由探索',exit]])
 }
 const prey=[]
 function undead(){
 clear();close();infected=true;infectedCount=0;field.copy(ctx.center());reset(field)
 document.body.classList.add('infected');ui.hidden=false
 for(let i=0;i<9;i++){
 if(!prey[i])prey[i]=env.person(0x3f9acd,i%2?'女':'男',i%3===0)
 const a=prey[i];a.root.visible=true
 a.root.position.copy(pos).add(new V(i===0?0:Math.sin(i*5)*6,0,i===0?-2.1:Math.cos(i*5)*6))
 humans.push(a)
 }
 }
 function spawn(){
 const i=remain--,kind=i===0&&stage>=2?2:i%4===1&&stage>=1?1:i%5===0&&stage>=4?3:0
 let o=pool.find(m=>!m.visible&&m.kind===kind)
 if(!o){
 o=group(root);pool.push(o);o.kind=kind
 o.rig=walker(o,env,kind)
 o.bar=box(o,red,0,2.14,0,.88,.059,.04)
 }
 o.visible=true
 const boss=i===0&&stage>=2
 o.scale.setScalar(boss?(stage%12===11?2.13:1.65):kind===1?.94:1.04)
 o.hp=o.max=(boss?18+stage:kind===1?3:5)+Math.floor(stage/3)
 o.speed=(kind===1?3.65:boss?1.83:2.12)+Math.min(stage*.152,4)
 const a=(i%3===0&&stage>0?Math.PI:0)+Math.sin(i*4.3)*.63
 o.position.copy(pos).add(new V(Math.sin(a)*11,0,-Math.cos(a)*(11+i%4)))
 o.position.x=T.MathUtils.clamp(o.position.x,field.x-9,field.x+9)
 o.position.z=T.MathUtils.clamp(o.position.z,field.z-12,field.z+9)
 if(o.position.distanceTo(pos)<6)o.position.z=field.z+(pos.z>=field.z?-12:9)
 horde.push(o)
 }
 function hit(o,dmg,origin,c){
 if(!o||!o.visible)return
 const p=o.position.clone().add(new V(0,1.24*o.scale.y,0))
 beamFrom(origin,p,c);o.hp-=dmg
 o.bar.scale.x=.88*Math.max(0,o.hp/o.max)
 if(o.hp<=0){
 o.visible=false;burst(p,0xd0f6ff);horde.splice(horde.indexOf(o),1);combo++
 }
 }
 function fire(cam,mouse){
 if(awaiting||t-last<.17)return
 if(infected){
 last=t
 const a=humans.find(a=>a.root.position.distanceTo(pos)<2.75)
 if(!a)return say('靠近人类至 2 米以内',.8)
 infectedCount++;burst(a.root.position,0xb33973);tone(131,.2,42)
 a.root.position.copy(pos).add(new V(Math.sin(t)*7,0,-8))
 return
 }
 if(!active)return
 const ray=new T.Raycaster();ray.setFromCamera(mouse,cam)
 const target=horde.map(o=>({o,p:o.position.clone().add(new V(0,1.2*o.scale.y,0))})).filter(({p,o})=>ray.ray.distanceToPoint(p)<1.03*o.scale.y).sort((a,b)=>a.p.distanceTo(pos)-b.p.distanceTo(pos))[0]
 last=t;shots++
 const start=rig.localToWorld(new V(0,0,-.8))
 if(target)hit(target.o,3+(memory.forge>=4?3:0),start,env.cyan)
 else beamFrom(start,ray.ray.at(25,new V()),env.cyan)
 tone(561,.17,66)
 }
 function win(){
 active=false;awaiting=true;marker.visible=false
 memory.best=Math.max(memory.best,stage+1);memory.silk+=2;memory.energy+=6;save()
 panel('第 '+(stage+1)+' 关通过','击退 '+combo+' 名感染者，获得云茧 × 2、能量 × 6。',[
 ['下一关 · '+levels[(stage+1)%12],()=>start(stage+1)],['返回自由探索',exit]])
 }
 function tick(dt,now){
 t=now
 if(awaiting||!document.getElementById('panel').hidden)return
 if(infected){
 for(const [i,a] of humans.entries()){
 const v=a.root.position
 if(v.distanceTo(pos)>16)v.copy(pos).add(new V(Math.sin(t+i)*8,0,-7))
 a.root.rotation.y=Math.atan2(v.x-pos.x,v.z-pos.z)+Math.sin(t+i)
 v.x+=Math.sin(a.root.rotation.y)*dt*1.7;v.z+=Math.cos(a.root.rotation.y)*dt*1.7
 pose(a,t*10+i,.9)
 }
 ui.textContent='感染者　·　已咬食 '+infectedCount+' 人　　J 重新开始'
 return
 }
 if(!active)return
 elapsed+=dt
 if(expiry&&elapsed>expiry){infect(undefined,'错过列车，感染区已封闭');return}
 if(rescue.root.visible){
 const target=objective===0?marker.position:pos
 const d=target.clone().sub(rescue.root.position)
 rescue.root.rotation.y=Math.atan2(d.x,d.z)
 if(d.length()>.84)rescue.root.position.addScaledVector(d.normalize(),dt*6.5)
 pose(rescue,t*8,d.length()>.1?.72:0)
 }
 if(stage%12===10)env.scene.fog.density=.123
 if(stage%12===7){
 const r=16-(elapsed*2.1)%16
 storm.visible=r>1.5;storm.position.copy(field);storm.position.y=.14
 storm.scale.setScalar(r)
 if(r>1.5&&Math.abs(pos.distanceTo(field)-r)<.41&&pos.distanceTo(field)>2){infect(undefined,'风暴侵入了防护服');return}
 }

 if(elapsed>=next&&remain>0&&horde.length<13){
 spawn();next=elapsed+Math.max(.36,1.22-stage*.087)
 }
 for(const o of horde){
 const v=pos.clone().sub(o.position);v.y=0
 if(v.length()<.9*o.scale.y){infect();return}
 o.position.addScaledVector(v.normalize(),dt*o.speed)
 o.rotation.y=Math.atan2(v.x,v.z);shamble(o.rig,t*(4+o.speed*1.35)+o.id,pose)
 }
 const allies=team()
 for(let [j,a] of allies.entries()){
 if(!a||!a.visible||!horde.length||t<(a.userData.nextHit||0))continue
 let o=horde.reduce((a,b)=>a.position.distanceTo(pos)<b.position.distanceTo(pos)?a:b)
 if(o.position.distanceTo(a.position)>20)continue
 a.userData.nextHit=t+2.18+Math.random()*.77;a.userData.support=t+.68
 a.rotation.y=Math.atan2(o.position.x-a.position.x,o.position.z-a.position.z)
 hit(o,1,a.position.clone().add(new V(0,1.28,0)),j%2?gold:env.cyan)
 }
 if(!remain&&!horde.length&&goal===1&&objective===0)marker.visible=true
 if(marker.visible&&pos.distanceTo(marker.position)<1.6&&(!rescue.root.visible||rescue.root.position.distanceTo(marker.position)<2.3)){
 objective++;tone(490);if(objective===goal)marker.visible=false;else waypoint()
 }
 if(!remain&&!horde.length&&objective>=goal){win();return}
 const back=horde.some(o=>o.position.z>pos.z+1)
 let dir=''
 if(marker.visible){
 const d=marker.position.clone().sub(pos)
 const angle=Math.atan2(-d.x,-d.z)-ctx.heading()
 dir='　'+['前','左','后','右'][(Math.round(angle/(Math.PI/2))+8*1000)%4]+'方 '+Math.ceil(d.length())+'m'
 }
 ui.textContent='第 '+(stage+1)+' 关　剩余 '+(remain+horde.length)+(expiry?' · '+Math.ceil(expiry-elapsed)+'s':'')+(back?'　南侧有敌人':'')+(goal?'　信标 '+objective+'/'+goal+dir:'')
 }
 return {tick,fire,choose,infect,undead,start,exit,get active(){return active},get locked(){return active||infected||awaiting},get infected(){return infected},get forced(){return awaiting},get horde(){return horde},get humans(){return humans},get last(){return last}}
}
