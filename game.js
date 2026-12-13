import {walker,shamble} from './outbreak.js'
let bitten=false,quickRaid=false
import {earthWorld} from './earth.js'
import {soil,trunk,deckMetal,alloy,windows,paneling} from './material.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id),show=(id,v=true)=>$(id).hidden=!v
let earth=null,direct=false,freeCam=null,combatStart=0,turnStart=null,turnUsed=0
let phase='home',muted=false,audio,paused=false,elapsed=0,gender='',name='',keys={},time=0
function tone(f=400,d=.25,end=f*1.4){
 if(muted)return
 audio??=new AudioContext()
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d)
 g.gain.value=.075;g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(audio.destination);o.start();o.stop(t+d)
}
$('audio').onclick=()=>{muted=!muted;$('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 9q3 3 0 6M19 5q6 7 0 14');tone()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function manual(){
 if(paused){$('manual').close();paused=false;return}
 paused=true;keys={};show('restart',phase!='home');$('closeHelp').textContent=phase=='home'?'知道了':'继续冒险';$('manual').showModal()
}
$('manual').oncancel=e=>{e.preventDefault();manual()}
$('pause').onclick=$('help').onclick=$('closeHelp').onclick=manual
$('restart').onclick=()=>location.reload()
const stars=$('stars'),ctx=stars.getContext('2d'),rand=Math.random,particles=Array.from({length:230},()=>[rand(),rand(),rand()*6])
let renderer,scene,cam,world,hero,squad=[],stage=0,x=0,z=0,climbing=false,lost=false,masked=false,city=false,walking=false
function resize(){
 stars.width=innerWidth;stars.height=innerHeight
 if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
}
onresize=resize;resize()
const V=T.Vector3,unit=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,24,16),rock=new T.DodecahedronGeometry(.5),edges=new T.EdgesGeometry(unit)
const halo=document.createElement('canvas')
halo.width=halo.height=128
const brush=halo.getContext('2d'),gradient=brush.createRadialGradient(64,64,0,64,64,64)
gradient.addColorStop(0,'#fff');gradient.addColorStop(.3,'#ffffff70');gradient.addColorStop(1,'#ffffff00')
brush.fillStyle=gradient;brush.fillRect(0,0,128,128)
const haloTexture=new T.CanvasTexture(halo)
function glow(p,X,Y,Z,color,size,opacity=.5){
 const s=add(p,new T.Sprite(new T.SpriteMaterial({map:haloTexture,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})),X,Y,Z)
 s.scale.setScalar(size)
}
const mats=new Map(),rounds=new Map()
function mat(c,lit=false,alpha=1){
 const k=[c,lit,alpha].join()
 if(!mats.has(k))mats.set(k,new (lit?T.MeshBasicMaterial:T.MeshStandardMaterial)({color:c,transparent:alpha<1,opacity:alpha}))
 return mats.get(k)
}
function add(parent,o,X=0,Y=0,Z=0){parent.add(o);o.position.set(X,Y,Z);return o}
const group=(p,...a)=>add(p,new T.Group(),...a)
function mesh(p,geo,c,X,Y,Z,w,h=w,d=w){
 let o=add(p,new T.Mesh(geo,c.isMaterial?c:mat(c)),X,Y,Z);o.scale.set(w,h,d);return o
}
function box(p,c,X,Y,Z,w,h,d,r=0){
 if(!r)return mesh(p,unit,c,X,Y,Z,w,h,d)
 const k=[w,h,d,r].join()
 if(!rounds.has(k))rounds.set(k,new RoundedBoxGeometry(w,h,d,2,r))
 return mesh(p,rounds.get(k),c,X,Y,Z,1)
}
const ball=(p,...a)=>mesh(p,sphere,...a),light=c=>mat(c,true),white=0xe2edff,dark=0x17243d,cyan=light(0x62ffff),orange=0xff6823
function suit(bot,color,style,friend=false){
 if(!bot)return person(color,style,friend)
 const root=group(world),body=group(root),head=group(body,0,1.72),arms=[],legs=[]
 const helmet=group(head),pack=group(body),face=group(head),mask=group(head)
 box(body,white,0,1,0,.79,.8,.53,.16)
 box(body,color,0,1.14,0,.82,.28,.56,.1)
 box(body,dark,0,.72,0,.81,.13,.55,.05)
 box(body,dark,0,1.16,.29,.4,.24,.06,.03);box(body,cyan,0,1.18,.327,.26,.05,.02)
 box(pack,dark,0,1,-.35,.66,.8,.32,.1);box(pack,color,0,1,-.51,.49,.58,.06,.03)
 for(let i=0;i<3;i++)box(pack,cyan,0,1.12-i*.11,-.55,.31,.035,.03)
 for(let s of [-1,1]){
  const a=group(body,s*.54,1.24),l=group(root,s*.22,.68)
  arms.push(a);legs.push(l)
  box(a,white,0,-.24,0,.29,.65,.39,.12);box(a,color,0,-.05,0,.33,.26,.43,.1)
  box(a,dark,0,-.6,.025,.3,.27,.37,.1)
  box(l,dark,0,-.28,0,.33,.58,.4,.08);box(l,white,0,-.26,.035,.35,.36,.44,.08)
  box(l,dark,0,-.56,.055,.39,.24,.54,.07)
  box(helmet,color,.55*s,0,0,.17,.4,.42,.08)
  box(helmet,cyan,.64*s,0,0,.035,.21,.2,.01)
 }
 box(helmet,white,0,.1,0,1.13,1,1,.34)
 const glass=new T.MeshStandardMaterial({color:0x11233b,roughness:.16,metalness:.38})
 box(helmet,glass,0,.08,.25,1.04,.74,.7,.3)
 if(bot){
  for(let s of [-1,1])box(helmet,cyan,.18*s,.08,.61,.089,.2,.04,.02)
  box(helmet,dark,0,.7,0,.05,.28,.05);ball(helmet,cyan,0,.86,0,.14)
 }else{
  box(helmet,mat(0x91eaff,true,.7),-.17,.28,.584,.38,.05,.04,.02)
  box(helmet,0x263b56,0,.06,-.47,.68,.25,.1,.05)
  box(helmet,cyan,0,.08,-.53,.38,.04,.02)
 }
 const hair=style=='女'?0x632f41:0x2b1d2e
 box(face,0xffbe90,0,0,0,.9,.86,.82,.28)
 box(face,hair,0,.32,-.05,1,.44,.93,.18)
 box(face,hair,0,.05,-.23,.96,.75,.55,.18)
 for(let s of [-1,1]){
  ball(face,dark,s*.17,0,.403,.073,.125,.05)
  box(face,hair,s*.42,.1,.15,.14,style=='女'?.62:.3,.32,.06)
  ball(face,0xfb877a,s*.27,-.1,.374,.13,.045,.04)
  ball(mask,dark,s*.25,-.2,.49,.23)
  ball(mask,cyan,s*.25,-.2,.58,.12)
 }
 box(face,hair,-.15,.27,.378,.51,.21,.14,.07).rotation.z=.27
 if(style=='女'){ball(face,hair,0,.31,-.54,.5);ball(face,hair,0,-.04,-.61,.42,.8,.41);box(face,color,0,.28,-.59,.45,.1,.45)}
 box(mask,0x36495a,0,-.2,.41,.43,.35,.27,.11)
 face.visible=mask.visible=false
 const shadow=mesh(root,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:haloTexture,color:0x00152d,transparent:true,opacity:.9,depthWrite:false}),0,.02,0,2.6,1.8,1)
 shadow.rotation.x=-Math.PI/2
 const gear=group(body,.58,1,.14)
 box(gear,dark,0,0,.42,.25,.26,1.65,.05);box(gear,white,0,.11,.47,.27,.16,1.05,.05)
 box(gear,cyan,.13,.02,.52,.02,.07,.78);box(gear,cyan,-.13,.02,.52,.02,.07,.78)
 box(gear,dark,0,0,1.37,.17,.16,.6);box(gear,cyan,0,0,1.68,.18,.17,.04)
 gear.visible=false
 return {root,head,body,arms,legs,gear,mask,remove(){if(!bot){pack.visible=helmet.visible=false;face.visible=true}}}
}
function init(){
 renderer=new T.WebGLRenderer({canvas:$('game'),alpha:true,antialias:true})
 scene=new T.Scene();world=group(scene);cam=new T.PerspectiveCamera(53,1,.05,150);resize()
 add(scene,new T.HemisphereLight(0xd3eeff,0x9285bf,1.8))
 add(scene,new T.DirectionalLight(0xffedcf,2.4),4,8,6)
 add(scene,new T.DirectionalLight(0x64cfff,3),-4,3,-5)
 hero=suit(false,orange,'男');cam.position.set(0,1.2,4.5)
}
$('start').onclick=()=>{
 show('home',false);show('foot',false);show('intro');tone(120,3,29);phase='flight';elapsed=0
 init()
}
function identity(){
 phase='identity';elapsed=0;show('intro',false);show('ship',false);show('create');$('username').focus()
 $('space').style.transform='scale(1.45)';$('shade').style.background='#020819ad'
}
$('skip').onclick=identity
$('free').onclick=()=>{
 direct=true;show('home',false);show('foot',false);init();identity();tone()
 $('next').dataset.free='1'
}

$('raidStart').onclick=()=>{quickRaid=true;$('free').click()}
$('create').onsubmit=e=>{
 e.preventDefault()
 if(!name){
 name=$('username').value.trim()
 if(!name){$('username').value='';return}
 show('username',false);show('gender');$('question').textContent=name+'，选择你的角色';$('next').textContent=quickRaid?'进入感染区 →':direct?'进入七维地球 →':'进入四维空间 →';$('next').disabled=true;return
 }
 if(gender){
 begin()
 if(direct){stage=11;squad=[...actors.values()];city=true;future();makeRobot();enterEarth()}
 }
}
for(const id of ['male','female'])$(id).onclick=()=>{
 gender=$(id).textContent;$('next').disabled=false
 for(const k of ['male','female'])$(k).classList.toggle('selected',id==k)
 world.remove(hero.root);hero=suit(false,orange,gender);hero.remove();tone()
}
function opening(t){
 ctx.clearRect(0,0,innerWidth,innerHeight)
 for(let [a,b,s] of particles){
 ctx.fillStyle='rgba(215,243,255,'+(.35+.33*Math.sin(t*2+s))+')'
 ctx.fillRect(a*innerWidth,b*innerHeight,s*.34,s*.34)
 }
 if(phase=='flight'){
 const u=Math.min(1,elapsed/3.8),v=u*u
 const portrait=innerWidth/innerHeight<.8
 $('ship').style.transform='translate('+v*20+'vw,'+(-v*(portrait?5:19))+'vh) scale('+(1-v)+') rotate('+(-9+v*65)+'deg)'
 $('space').style.transform='scale('+(1+v*1.6)+')'
 if(u>.53)$('intro').firstChild.textContent='无法逃逸！正在穿越事件视界…'
 if(u>=1)identity()
 }
 if(phase=='identity'){
 const mobile=innerWidth<=760
 hero.root.scale.setScalar((mobile?.74:1.96)*Math.min(1,.08+elapsed*1.2))
 hero.root.position.set(mobile?0:-.82*cam.aspect,mobile?1.43:-.68+.08*Math.sin(t*2),0)
 hero.root.rotation.set(0,.12+.18*Math.sin(t),Math.max(0,1-elapsed)*.22)
 pose(hero,time,0)
 renderer.render(scene,cam)
 }
}
const path=s=>s<31?0:s<130?3.7*Math.sin((s-31)*Math.PI/16):3.7*Math.sin(99*Math.PI/16)
const height=s=>s<60?0:s<65?(s-60)*1.2:s<80?6:Math.max(0,6-(s-80)*.5)
const ice=mat(0x4aadec,false,.44),edge=new T.LineBasicMaterial({color:0x8cfaff,transparent:true,opacity:.66})
function glass(p,X,Y,Z,w,h,d){
 const o=box(p,ice,X,Y,Z,w,h,d)
 add(o,new T.LineSegments(edges,edge))
}
function arrow(p,s){
 let a=group(p,path(s),height(s)+.09,-s)
 a.rotation.y=-Math.atan((path(s+1)-path(s-1))/2)
 a.rotation.x=Math.atan((height(s+1)-height(s-1))/2)
 for(let side of [-1,1])box(a,cyan,side*.32,0,0,.2,.045,.94).rotation.y=side*.86
}
function batch(parent){
 const byMat=new Map()
 parent.updateMatrixWorld(true)
 parent.traverse(o=>{
 if(!o.isMesh||o.material.transparent)return
 let k=o.geometry.id+'-'+o.material.id
 if(!byMat.has(k))byMat.set(k,[])
 byMat.get(k).push(o)
 })
 for(let list of byMat.values()){
 if(list.length<2)continue
 const b=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
 list.forEach((o,i)=>{b.setMatrixAt(i,o.matrixWorld);o.removeFromParent()})
 parent.add(b)
 }
}
let wall=[],forest,cityscape,fireflies
function terrain(){
 forest=group(world)
 for(let s=-6;s<30;s+=2){
 for(let j=-2;j<=2;j++)glass(forest,j*2,-.56,-s,1.96,1.08,1.96)
 for(let side of [-1,1]){
 for(let j=0;j<3;j++){
 let h=Math.floor(rand()*(j+1.2))+1
 for(let k=0;k<h;k++)glass(forest,side*(6+j*2),k*2-1,-s,1.95,1.96,1.95)
 }
 let o=group(forest,side*(6+rand()*12),4+rand()*9,-s)
 glass(o,0,0,0,2,2,2);o.rotation.set(rand(),rand(),rand())
 }
 }
 for(let side of [-1,1]){
 let door=group(world,0,0,-24);wall.push(door)
 for(let i=0;i<8;i++){
 let off=.37*Math.sin(i*4)
 box(door,paneling,side*6+off,i+ .5,0,11.92,.985,1)
 box(door,cyan,off+side*.065,i+.5,.52,.06,1,.05)
 if(i)box(door,cyan,(off+.37*Math.sin((i-1)*4))/2,i,.52,Math.abs(off-.37*Math.sin((i-1)*4)),.04,.05)
 }
 }
 for(let s=-2;s<134;s+=3)arrow(forest,s)
 for(let s=0;s<26;s+=4){
 for(let side of [-1,1]){
 glow(forest,side*4.85,1,-s,0x32e6ff,4,.7);box(forest,cyan,side*4.95,.05,-s,.045,.05,3.75)
 box(forest,light(0x62b3ff),side*4.93,1,-s,.035,2,.055)
 }
 }
 for(let s=29;s<=145;s++){
 const h=height(s),X=path(s)
 box(forest,0x143d43,X,h-3.17,-s,11,6,1.1)
 for(let j=0;j<4;j++){
 const offset=(rand()-.5)*7
 mesh(forest,rock,j%2?0x419181:0x2c736e,X+offset,h-.016,-s,.06+rand()*.09,.033,rand()*.15)
 }
 box(forest,soil,X,h-.12,-s,7.4,.2,1.08).rotation.x=Math.atan((height(s+.5)-height(s-.5)))
 for(let side of [-1,1]){
 const a=side*(4.8+rand()*2.4)+X
 for(let n=0;n<42;n++){
 const d=side*(2.24+rand()*2.7)
 const stem=mesh(forest,rock,n%2?0x35663d:0x378359,X+d,h+.045,-s+rand(),rand()*.12,.15+rand()*.56,.064)
 stem.rotation.z=rand()*1.6-.8;stem.rotation.x=rand()-.5
 }
 for(let j=0;j<4;j++){
 let b=X+side*(3.6+rand()*2),sz=rand()*.8
 mesh(forest,rock,0x228879,b,h,-s+rand(),sz,sz*1.6,sz).rotation.z=rand()
 ball(forest,j%2?cyan:light(0xffb951),b,h+sz*.8,-s,.095)
 }
 if(s%3==0){
 const tree=group(forest,a,h,-s),H=6+rand()*9
 for(let j=0;j<5;j++){
 let len=1+rand()*4.2
 box(tree,0x21856a,-side*1.5,6-len/2,j*.34,.04,len,.04)
 for(let k=0;k<len*2;k++)mesh(tree,rock,0x37996a,-side*1.5+.11*(k%2),6-k*.5,j*.34,.18,.37,.04).rotation.z=k%2?.4:-.4
 }
 for(let j=0;j<3;j++){
 let stem=group(tree,-side*(1.6+rand()),0,rand()),sz=.3+rand()*.6
 box(stem,0xebe0b6,0,sz/2,0,.07,sz,.07)
 if(j==0)glow(stem,0,sz,0,0xffb654,2.3,.65)
 mesh(stem,sphere,light(j%2?0x52ffdd:0xffaf5a),0,sz,0,sz*.6,sz*.37,sz*.6)
 }
 mesh(tree,new T.CylinderGeometry(.35,.9,H,12),trunk,0,H/2-1,0,1)
 for(let j=0;j<5;j++){
 let branch=group(tree,0,H*.49+rand()*2,0);branch.rotation.y=j*1.27
 mesh(branch,rock,0x493649,1,1,0,.49,3.7,.48).rotation.z=-.78
 mesh(branch,rock,j%2?0x146256:0x1e8a72,2.1,2.7,0,4+rand()*3,3,4)
 mesh(tree,rock,0x184542,side*(3+rand()*8),3,-1,6,16,7)
 }
 }
 }
 }
 for(let i=0;i<12;i++)mesh(forest,rock,0x395967,path(62)+(i-6)*1.3,1,-64,3,7+rand()*4,6)
 batch(forest)
 const coords=[]
 for(let i=0;i<3800;i++)coords.push(rand()*70-35,rand()*32-4,-rand()*125+25)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 fireflies=add(scene,new T.Points(g,new T.PointsMaterial({color:0xadffff,size:.036})))
}
import {human,lowerBody} from './actors.js'
function person(color,style,friend=false){
 const root=group(world),a=human(style=='女',friend)
 const strap=group(a.body)
 for(let side of [-1,1]){
 const rail=box(strap,0x202e3d,side*.132,1.33,.133,.048,.459,.059,.017)
 rail.rotation.z=-side*.108
 box(strap,0x718397,side*.13,1.377,.168,.063,.083,.016,.005)
 box(strap,cyan,side*.13,1.383,.179,.04,.014,.008)
 box(strap,dark,side*.117,1.29,-.155,.066,.48,.052,.02)
 }
 box(strap,dark,0,1.287,-.173,.344,.398,.17,.046)
 box(strap,0x596b84,0,1.3,-.268,.296,.31,.043,.02)
 for(let i=0;i<5;i++){
 box(strap,alloy,(i-2)*.058,1.055,.144,.053,.123,.071,.011)
 box(strap,dark,(i-2)*.058,1.085,.186,.041,.02,.018)
 }
 for(const s of [-1,1]){
 const arm=a.arms[s===-1?0:1]
 box(arm,alloy,s*.016,-.09,0,.148,.144,.186,.049)
 box(arm,color,s*.016,-.134,0,.151,.031,.19,.014)
 box(arm,dark,s*.017,-.213,0,.136,.058,.151,.026)
 box(a.head,dark,s*.105,.15,0,.052,.131,.11,.025)
 box(a.head,cyan,s*.13,.15,0,.012,.05,.018)
 }
 for(let i=0;i<4;i++)box(strap,i?cyan:color,0,1.36-i*.044,-.293,.208,.018,.009)
 box(strap,dark,0,1.222,.158,.3,.071,.042,.018)
 box(strap,color,0,1.225,.183,.128,.044,.012,.004)
 root.add(a.body)
 const gear=group(root,-.24,1.21,.15),mask=group(a.head,0,.11,.126)
 box(gear,dark,0,0,.3,.115,.13,.94,.035)
 box(gear,color,0,.015,.3,.12,.078,.52,.02)
 for(let side of [-1,1]){
 box(gear,cyan,.062*side,.01,.37,.012,.02,.35)
 ball(mask,dark,side*.055,0,.012,.075)
 ball(mask,cyan,side*.055,0,.044,.045)
 }
 box(gear,dark,0,.094,.28,.063,.066,.24,.022)
 box(gear,cyan,0,0,.78,.1,.12,.02)
 box(mask,0x455067,0,0,0,.11,.097,.085,.035)
 gear.visible=mask.visible=false
 const shadow=mesh(root,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:haloTexture,color:0x00152d,transparent:true,opacity:.8,depthWrite:false}),0,.035,0,1.35,.87,1)
 shadow.rotation.x=-Math.PI/2
 return {...a,root,gear,mask,shadow,remove(){}}
}
function pose(a,t,stride,fire=false){
 const v=Math.sin(t)*stride
 a.body.position.y=.016*Math.sin(time*2+a.body.id)+Math.abs(v)*.046
 if(a.knees)a.head.rotation.y=.17*Math.sin(time*1.4+a.body.id)
 for(let j=0;j<2;j++){
 const swing=j?v:-v
 a.legs[j].rotation.x=swing*.48
 a.arms[j].rotation.x=fire?-1.06:swing*-.28
 if(a.knees){
 a.knees[j].rotation.x=Math.max(0,Math.cos(t+Math.PI*j))*.68*stride
 a.elbows[j].rotation.x=fire?-.69:-.07-Math.max(0,swing)*.18
 }
 }
}
const lower=[]
let hands,held,boots,gloves=[],yaw=0,look=0,drag=null,view=0,kick=0,batView,visor
function firstPerson(){
 cam.fov=72;cam.updateProjectionMatrix();scene.add(cam)
 hands=group(cam);boots=group(scene)
 for(let [female,isFriend] of [[gender=='女',false],[true,true],[false,true]]){
 const a=lowerBody(female,isFriend)
 lower.push(a);scene.add(a.body)
 // Cover the cut plane below eye level with the suit waist seal.
 box(a.body,0x121e2d,0,1.16,0,.47,.25,.413,.082)
 box(a.body,0x324658,0,1.155,.174,.442,.136,.129,.039)
 for(let i=-2;i<=2;i++){
 box(a.body,i?alloy:dark,i*.085,1.144,.211,.078,.117,.067,.014)
 box(a.body,i?cyan:orange,i*.085,1.192,.23,.047,.018,.019)
 }
 }
 const rubber=0x14202d,metal=alloy
 for(let s of [-1,1]){
 const glove=group(hands,s*.33,-.29,-.46)
 gloves.push(glove)
 glove.rotation.set(.28,-s*.46,s*.22)
 const sleeve=mesh(glove,new T.CylinderGeometry(.063,.091,.44,16),rubber,0,-.086,.23,1)
 sleeve.rotation.x=-1.29
 for(let i=0;i<4;i++){
 let r=mesh(glove,new T.CylinderGeometry(.079,.079,.021,20),i==1?cyan:metal,0,-.034-i*.006,.066+i*.026,1)
 r.rotation.x=-1.29
 }
 box(glove,rubber,0,0,-.02,.157,.091,.18,.042)
 box(glove,metal,0,.04,-.02,.112,.027,.101,.013)
 box(glove,cyan,0,.056,-.017,.062,.004,.009)
 for(let k=0;k<4;k++)box(glove,0xff8b2e,(k-1.5)*.021,.056,.004,.015,.004,.008)
 for(let j=0;j<3;j++)box(glove,rubber,0,.056,.031+j*.014,.104,.016,.008,.004)
 for(let j=0;j<4;j++){
 const finger=group(glove,(j-1.5)*.036,0,-.09)
 finger.rotation.y=(1.5-j)*.13
 box(finger,rubber,0,0,-.043,.033,.049,.104,.015)
 box(finger,metal,0,.021,-.029,.026,.013,.045,.006)
 box(finger,rubber,0,-.023,-.107,.032,.04,.063,.014).rotation.x=-.72
 }
 box(glove,rubber,-s*.086,-.009,-.049,.052,.063,.121,.024).rotation.y=s*.55
 const leg=group(boots,s*.115,.94,0)
 mesh(leg,new T.CylinderGeometry(.105,.077,.84,16),dark,0,-.41,0,1)
 box(leg,metal,0,-.47,-.063,.153,.19,.085,.035)
 box(leg,rubber,0,-.831,-.058,.18,.19,.33,.065)
 box(leg,cyan,0,-.814,-.18,.119,.015,.07)
 }
 box(boots,dark,0,1.06,.014,.446,.34,.33,.08)
 box(boots,metal,0,1.145,-.136,.385,.12,.087,.025)
 held=group(hands,.235,-.205,-.47)
 box(held,dark,0,0,-.19,.132,.139,.64,.024)
 box(held,metal,0,0,-.43,.149,.115,.55,.029)
 for(let i=0;i<6;i++)box(held,cyan,0,.06,-.33-i*.055,.106,.015,.018)
 mesh(held,new T.TorusGeometry(.06,.014,10,36),rubber,0,.125,-.16,1)
 box(held,cyan,0,0,.137,.07,.024,.014)
 batView=group(hands,.26,-.27,-.59);batView.rotation.z=-.25
 bat(batView)
 visor=group(hands)
 for(let s of [-1,1])box(visor,metal,s*.23,-.205,-.29,.21,.048,.045,.02).rotation.z=s*.26
}
function bat(g){
 mesh(g,new T.CylinderGeometry(.056,.018,1.03,16),0xe5a861,0,.37,0,1)
 for(let j=0;j<6;j++)mesh(g,new T.CylinderGeometry(.027,.027,.03,12),dark,0,-.13+j*.033,0,1)
}
function resetLook(){yaw=look=view=0;drag=null}
function changeView(){
 const list=[hero,...squad]
 if(activeClone)list.push(activeClone)
 view=(view+1)%list.length;yaw=look=0
 say('第一人称 · '+(list[view].title||name),1.3)
}
function cameraTick(dt){
 show('aim',!!(armed&&!lost&&view!==4||earth?.raid.active)&&$('panel').hidden)
 const who=earth?.observer||[hero,...squad,activeClone][view]||hero
 if(who===hero)view=0
 if(earth){
 hero.root.visible=who!==hero&&!hero.occluded
 for(const a of clones)a.root.visible=!freeCam.aboard&&who!==a&&!a.occluded
 }else for(const a of [hero,...squad,...clones])a.root.visible=a!==who&&(!a.number||a===activeClone||chapter=='lab'&&+a.number<=created)
 const v=who.root.position
 const fly=earth?freeCam.hover:chapter=='six'
 const pitch=stage==4&&z>53?.36:chapter=='stairs'?.34:fly?.14:city?-.045:-.18
 cam.position.set(v.x,v.y+1.748+(walking?.027*Math.sin(time*12):.012*Math.sin(time*2)),v.z-.215)
 if(who===squad[2])cam.position.y-=.15
 cam.rotation.order='YXZ'
 if(earth){
 cam.position.set(v.x-.215*Math.sin(yaw),v.y+1.72+(walking?.021*Math.sin(time*10):0),v.z-.215*Math.cos(yaw))
 }
 cam.rotation.set(T.MathUtils.clamp(pitch+look,-1.46,1.43),yaw,0)
 if(earth?.observer){
 cam.rotation.y=who.root.rotation.y-Math.PI+yaw
 cam.position.x=v.x-.215*Math.sin(cam.rotation.y)
 cam.position.z=v.z-.215*Math.cos(cam.rotation.y)
 }
 if(who===activeClone&&enemies.length&&!drag){
 const p=closest(who.root.position).position
 cam.lookAt(p)
 }
 if(lost)cam.rotation.z=time*.25
 hands.visible=!lost
 boots.visible=!lost&&view===3
 lower.forEach((a,i)=>{
 a.body.visible=!lost&&focus<0&&(view===4?0:view)===i
 if(!a.body.visible)return
 pose(a,time*10,walking?.8:0)
 a.body.rotation.set(0,Math.PI+yaw,0)
 a.body.position.copy(v)
 if(fly)a.legs.forEach(b=>b.rotation.x-=.72)
 })
 visor.visible=stage<2||masked&&!city
 boots.position.copy(v);boots.rotation.y=yaw
 boots.children.slice(0,2).forEach((b,j)=>b.rotation.x=(fly?.47:0)+(walking?.36:.055)*Math.sin(time*(walking?10:2)+j*Math.PI))
 kick=Math.max(0,kick-dt*4)
 held.visible=armed&&who!==activeClone
 held.position.z=-.47+kick*.093
 held.rotation.set(mouse.y*.32+kick*.14,.21-mouse.x*.52,0)
 batView.visible=who===activeClone
 batView.rotation.x=-.34-Math.sin(Math.PI*strike)*1.34
 gloves.forEach((g,i)=>{
 const s=i?1:-1,step=Math.sin(time*(walking?10:2)+i*Math.PI)
 g.position.set(s*(armed?(i?.238:.039):Math.min(.38,cam.aspect*.27)),(armed?-.256:-.306)+step*(walking?.03:.009),armed&&!i?-.69:-.48)
 if(climbing)g.position.y+=.26+.13*Math.sin(time*6+i*Math.PI)
 })
 if(stage===11&&!city)core.position.set(-.29,-.098+Math.sin(time*3)*.022,-.53)
}
let chapter='gate',traffic=[],clones=[],activeClone=null,created=0,spent=0,strike=0,assembly,lab,device,hypercube,steps=[],portal,robot=null,studied=0,level=0,flight=0,rings=0,orbit=[],cityCenter=path(130)
const names={gate:'星城外环',study:'四维研究站',lab:'克隆实验室',trial:'裂隙防线',portal:'升维之门',five:'五维 · 云上城',build:'机器人实验室',trial5:'五维 · 守卫战',stairs:'升维天梯',six:'六维 · 无重力海'}
const modules=[['机械手','光束臂','能量刃'],['机械手','光束臂','能量刃'],['轻型机身','防弹装甲','修复核心'],['双足','磁悬浮','履带']]
let parts=[0,1,1,1],lastHeal=0
function setChapter(c){
 chapter=c;resetLook();keys={};tone(370,.4,720)
 $('panel').hidden=true
 if(c=='study'||c=='five'||c=='stairs')checkpoint()
}
function lettering(p,label,X,Y,Z,w,h,ink='#99ffff',bg='#091a33'){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=160
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,768,160)
 ctx.font='bold '+(label.length==3?138:101)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;ctx.fillText(label,384,84,730)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return mesh(p,new T.PlaneGeometry(),new T.MeshBasicMaterial({map,transparent:true}),X,Y,Z,w,h,1)
}
function tower(p,X,Y,Z,h,w,fifth){
 const t=group(p,X,Y,Z),trim=fifth?light(0xffd186):cyan
 box(t,windows,0,h/2,0,w,h,w)
 box(t,0x213758,0,h,0,w*.78,h*.11,w*.78)
 box(t,trim,0,h*1.09,0,.12,h*.19,.12)
 for(let i=0;i<h;i+=6){
 const c=i%6===0?trim:light(fifth?0xa096ff:0x4777ac)
 box(t,c,0,i,0,w+.08,.034,w+.08)
 }
 for(let s of [-1,1])box(t,trim,s*w*.43,h*.5,w*.51,.055,h,.08)
 if(fifth){
 mesh(t,new T.TorusGeometry(w*.92,.085,6,44),trim,0,h*.65,0,1).rotation.x=1.3
 mesh(t,new T.OctahedronGeometry(w*.4),cyan,0,-2,0,1)
 }
}
function future(){
 cityscape=group(world,cityCenter,0,0)
 const fixed=deck=group(world)
 for(let s=118;s<337;s+=6){
 const fifth=s>252
 box(fixed,deckMetal,cityCenter,-.22,-s,15,.4,5.98)
 for(let side of [-1,1]){
 for(let x0 of [2.9,6.7])box(fixed,x0==2.9?light(0x48758c):cyan,cityCenter+side*x0,.002,-s,.052,.022,5.85)
 for(let j=0;j<4;j++)box(fixed,light(0x7395b2),cityCenter+side*6.23,.01,-s+j*.56,.37,.02,.13)
 if(s%12==4){
 tower(fixed,cityCenter+side*(19+rand()*9),fifth?rand()*18-2:-9,-s,24+rand()*53,7+rand()*4,fifth)
 tower(fixed,cityCenter+side*(34+rand()*13),-12,-s,40+rand()*46,12,fifth)
 }
 if(s%24==22){
 box(fixed,dark,cityCenter+side*6.9,2,-s,.25,4,.3)
 box(fixed,cyan,cityCenter+side*6.9,4,-s,.28,.23,.37)
 }
 }
 }
 batch(fixed)
 for(let i=0;i<18;i++){
 const car=group(cityscape)
 box(car,i%2?alloy:0x25488a,0,0,0,3.6,.56,1.46,.26)
 box(car,0x102039,0,.34,0,2.19,.55,1.32,.23)
 box(car,0x041932,0,-.32,0,3.34,.1,1.35,.03)
 for(let s of [-1,1]){
 for(let d of [-1,1]){
 box(car,alloy,s*1.25,-.12,d*.68,.75,.42,.29,.14)
 box(car,cyan,s*1.25,-.13,d*.83,.53,.038,.02)
 mesh(car,new T.TorusGeometry(.29,.046,6,20),cyan,s*1.23,-.4,d*.49,1).rotation.x=1.57
 }
 box(car,dark,s*.33,.35,0,.072,.57,1.36)
 }
 box(car,light(0xff7926),-1.83,0,0,.06,.12,1.12)
 for(let side of [-1,1])box(car,side==1?cyan:light(0xff325c),side*1.8,0,0,.04,.14,1.17)
 glow(car,0,-.4,0,0x49caff,2)
 traffic.push(car)
 }
 device=group(cityscape,0,0,-193)
 lettering(device,'四维研究站   /   04',0,4.04,-1.55,4.2,.62)
 hypercube=group(device,0,2,0)
 for(let w of [1,1.8]){
 const frame=add(hypercube,new T.LineSegments(edges,new T.LineBasicMaterial({color:w==1?0xffb154:0x65ffff})))
 frame.scale.setScalar(w)
 }
 for(let i of [-1,1])for(let j of [-1,1])for(let k of [-1,1]){
 const ln=new T.BufferGeometry().setFromPoints([new V(i,j,k).multiplyScalar(.5),new V(i,j,k).multiplyScalar(.9)])
 add(hypercube,new T.Line(ln,edge));ball(hypercube,cyan,.9*i,.9*j,.9*k,.12)
 }
 glow(device,0,2,0,0x73bbff,5)
 mesh(device,new T.CylinderGeometry(1.4,1.72,.42,36),dark,0,.18,0,1)
 lab=group(cityscape,0,0,-217)
 room(lab,'克隆实验室    /    C-01')
 for(let i=0;i<3;i++){
 const px=(i-1)*2.16
 for(let s of [-1,1]){
 box(lab,alloy,px+s*.73,1.38,-.24,.14,2.38,.19,.035)
 box(lab,cyan,px+s*.72,1.38,-.12,.026,2.27,.06)
 }
 for(let k=0;k<32;k++){
 const a=k*Math.PI/16
 box(lab,k%4?alloy:light(0xffcd73),px+Math.sin(a)*.834,2.69,Math.cos(a)*.834,.092,.135,.092)
 }
 glow(lab,px,1.4,-.75,0x37beff,3.3,.62)
 for(let y of [.15,2.66]){
 mesh(lab,new T.CylinderGeometry(.83,.86,.29,32),dark,px,y,0,1)
 mesh(lab,new T.TorusGeometry(.84,.041,8,40),cyan,px,y,0,1).rotation.x=Math.PI/2
 }
 const glass=mesh(lab,new T.CylinderGeometry(.784,.784,2.4,36,1,true),mat(0x64ddff,true,.13),px,1.4,0,1)
 glass.material.depthWrite=false
 lettering(lab,'POD   00'+(i+1),px,2.98,0,1.55,.33)
 const a=person(orange,gender);a.number='00'+(i+1);a.title='克隆体 '+a.number
 a.root.position.set(cityCenter+px,.34,-217);a.root.visible=false
 // Tint only the duplicate's clothing, preserving the original face and hair.
 const fabric=a.body.material.clone()
 fabric.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 rest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;')
 shader.fragmentShader='varying vec3 rest;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 if(rest.y < 1.553 && !(abs(rest.x)>.219 && rest.y<.93 && rest.y>.67)){
 float l=dot(diffuseColor.rgb,vec3(.32,.55,.13));
 vec3 tint=vec3(.018,.052,.102);
 if(abs(rest.x)>.19&&rest.y>1.36)tint=vec3(.55,.7,.76);
 if(abs(rest.y-1.14)<.017||abs(rest.y-.43)<.012)tint=vec3(.05,.83,.93);
 diffuseColor.rgb=tint*(.65+l*.7);
 }`)
 }
 a.body.material=fabric
 const hat=group(a.head,0,.258,0)
 ball(hat,0x14283e,0,.013,0,.327,.201,.336)
 box(hat,0x132235,0,-.03,.12,.33,.034,.211,.016)
 box(hat,cyan,0,-.023,.224,.276,.008,.01)
 a.badge=lettering(hat,a.number,0,.023,.174,.136,.058,'#f4ffff','#10243b')
 lettering(hat,a.number,0,.02,-.174,.128,.046).rotation.y=Math.PI
 for(let s of [-1,1]){
 box(a.body,0x234563,s*.082,1.35,.157,.144,.205,.048,.022)
 box(a.body,cyan,s*.08,1.38,.187,.092,.012,.009)
 }

 a.bat=group(a.elbows[0],-.027,-.31,.04);bat(a.bat);a.bat.visible=false
 clones.push(a)
 }
 portal=group(cityscape,0,2.35,-254)
 for(let i=0;i<6;i++)mesh(portal,new T.TorusGeometry(2.8-i*.19,.044,8,56),i%2?cyan:light(0xf88cff),0,0,-i*.54,1)
 glow(portal,0,0,0,0x9577ff,7)
 lettering(portal,'第五维度   /   05',0,3.6,0,5,.86)
 assembly=group(cityscape,0,0,-278)
 room(assembly,'五维机械工坊   /   R-05')
 for(let i=0;i<7;i++){
 const step=group(cityscape,0,i*2,-310-i*3)
 box(step,0x375093,0,-.23,0,5,.43,3,.09)
 box(step,cyan,0,-.12,1.51,4.92,.082,.04)
 steps.push(step);step.visible=false
 }
}
function room(p,text){
 lettering(p,text,0,3.76,-1.31,5,.69)
 box(p,dark,0,5,1,13,.32,13)
 box(p,cyan,0,4.8,1,11,.05,11)
 for(let s of [-1,1]){
 box(p,paneling,s*6,2.45,1,.4,4.9,13)
 for(let j=-5;j<=7;j+=2)box(p,cyan,s*5.77,2.45,j,.068,4.9,.087)
 }
 box(p,paneling,0,2.45,-4,12,5,.3)
 for(let s of [-1,1]){
 for(let i=0;i<4;i++){
 box(p,alloy,s*5.45,2.4,i*3-4,.52,4.9,.28)
 box(p,cyan,s*5.17,2.6,i*3-4,.044,2.88,.12)
 box(p,alloy,s*4.9,4.12,i*3-4,.36,2.17,.28).rotation.z=s*.74
 }
 for(let i=0;i<7;i++)box(p,alloy,s*(.44+i*.84),4.72,1,.62,.21,12)
 box(p,dark,s*4.51,.7,-.7,1.18,1.4,2,.13)
 box(p,cyan,s*4.51,1.36,-.49,.92,.14,1.21,.05)
 }
 for(let i=-3;i<=3;i++){
 box(p,0x081823,i*1.57,2.3,-3.68,.32,4.9,.4)
 box(p,light(0xffb259),i*1.57,2.3,-3.45,.062,4.36,.026)
 }
 const lamp=new T.PointLight(0x99ddff,12,8)
 add(p,lamp,1,3.9,.9)
}
function panel(title,desc,options){
 const p=$('panel');p.replaceChildren();p.hidden=false
 const h=document.createElement('h3');h.textContent=title
 const d=document.createElement('p');d.textContent=desc;p.append(h,d)
 for(const [label,action] of options){
 const b=document.createElement('button');b.textContent=label
 b.onclick=()=>{tone();action()};p.append(b)
 }
}
function research(){
 const dims=['X · 长度','Y · 高度','Z · 深度','W · 第四轴']
 panel('四维投影',studied==3?'三个空间轴已锁定。沿 W 轴扫描，寻找同一地点的另一层空间。':'依次扫描 '+dims[studied]+'，观察超立方体的投影。',[[ '扫描 '+dims[studied],()=>{
 hypercube.rotation[['x','y','z','x'][studied]]+=.8
 if(++studied==4){setChapter('lab');device.visible=false;say('扫描完成 · 前方 28 米发现隐藏的克隆实验室')}
 else research()
 }]])
}
function grow(){
 const i=created,a=clones[i]
 if(i===3)return
 a.root.visible=true;a.born=time;created++;burst(a.root.position.clone().add(new V(0,1,0)),0x66ffff)
 inspect(i)
}
function inspect(i){
 const a=clones[i];focus=i
 const opts=[]
 if(created<3)opts.push(['培养 00'+(created+1),grow])
 else opts.push(['封舱，前往防线',()=>{focus=-1;setChapter('trial');lab.visible=false;checkpoint();say('遇到强敌时按 C 派遣一名克隆体，按 V 观察。')}])
 opts.push(['查看下一舱',()=>inspect((i+1)%created)])
 panel('培养完成  '+created+' / 3','克隆体 '+a.number+' 已在舱内。帽檐编号用于识别，每次只能派遣一名。',opts)
}
let focus=-1
function deploy(){
 if(!armed||activeClone||spent>=created){
 say(!created?'还没有克隆体。去克隆实验室培养，或从首页直达七维地球。':activeClone?'已有克隆体出战，按 V 观察。':spent>=created?'本轮培养舱已空':'战斗开始后按 C 出舱，七维可随时派遣。')
 return
 }
 const a=activeClone=clones[spent++];a.life=18;a.bat.visible=a.root.visible=true
 a.root.position.set(x,0,-z-1.7);a.root.scale.setScalar(1)
 strike=0;tag(a.root,a.title,'#85ffdb',2.1)
 say(a.title+' 已出舱 · V 切换到它的视角');tone()
}
function recall(){
 if(!activeClone)return
 if(view==4)resetLook()
 activeClone.root.visible=false;activeClone=null
}
function closest(p){return enemies.reduce((a,b)=>p.distanceTo(a.position)<p.distanceTo(b.position)?a:b)}
function cloneAI(dt){
 const a=activeClone;if(!a)return
 if(!armed||(a.life-=dt)<0){recall();return}
 const pos=a.root.position,target=closest(pos),diff=target.position.clone().sub(pos);diff.y=0
 const distance=diff.length()
 a.root.rotation.y=Math.atan2(diff.x,diff.z)
 if(distance>2.19)pos.addScaledVector(diff.normalize(),Math.min(dt*7,distance-2.16))
 pose(a,time*12,distance>2.19?1:0)
 strike=Math.max(0,strike-dt*1.7)
 if(distance<2.32&&strike==0){strike=1;damage(target,16);tone(190,.2,42)}
 a.arms[0].rotation.x=-1.85-.84*Math.sin(Math.PI*strike)
 a.bat.rotation.x=1.52+2.4*Math.sin(Math.PI*strike)
}
function makeRobot(){
 if(robot)world.remove(robot)
 robot=group(world,cityCenter,0,-278)
 const c=parts[2]==1?alloy:parts[2]==2?0x39c8a2:0xedaf45
 box(robot,c,0,1.36,0,parts[2]==1?1.23:.91,.96,.66,.18)
 box(robot,dark,0,2.12,0,.88,.54,.66,.16)
 box(robot,cyan,0,2.15,.34,.61,.048,.03)
 for(let i=0;i<5;i++)box(robot,alloy,0,1.04+i*.067,.349,.37,.043,.063)
 for(let side of [-1,1]){
 box(robot,alloy,side*.446,2.11,0,.09,.33,.37,.046)
 box(robot,light(0xffab56),side*.445,2.11,.193,.045,.13,.04)
 box(robot,dark,side*.35,1.49,.34,.16,.56,.077,.04).rotation.z=-side*.31
 for(let j=0;j<4;j++)box(robot,light(0xffc671),side*(.382-j*.016),1.61-.061*j,.385,.074,.025,.018)
 }
 mesh(robot,new T.TorusGeometry(.209,.039,12,42),dark,0,1.46,.36,1)
 glow(robot,0,1.43,.51,0x43edff,1.24)
 ball(robot,cyan,0,1.45,.33,.32)
 for(let s of [-1,1]){
 const hand=parts[s==1?0:1]
 box(robot,c,s*.71,1.59,0,.36,.41,.49,.08)
 ball(robot,dark,s*.75,1.28,0,.36)
 if(hand==0){
 box(robot,white,s*.75,1.12,.21,.28,.35,.35,.06)
 for(let k=-1;k<=1;k++)box(robot,dark,s*.75+k*.092,.89,.29,.062,.22,.11)
 }else if(hand==1){
 box(robot,dark,s*.75,1.19,.32,.36,.41,.79,.09)
 ball(robot,cyan,s*.75,1.2,.73,.21)
 }else mesh(robot,monsterGeo,light(0xff9951),s*.87,1.53,.56,.17,1.44,.22).rotation.z=-s*.36
 if(parts[3]==0){
 box(robot,dark,s*.25,.57,0,.31,.83,.42,.07)
 box(robot,c,s*.25,.18,.1,.42,.34,.65,.08)
 }else if(parts[3]==2){
 box(robot,dark,s*.44,.39,0,.49,.79,1.2,.16)
 for(let k=0;k<6;k++)box(robot,c,s*.44,.43,.61-k*.2,.51,.78,.044)
 }else{
 mesh(robot,new T.TorusGeometry(.54,.07,8,32),cyan,0,.63+s*.15,0,1).rotation.x=Math.PI/2
 glow(robot,0,.4,0,0x77ffff,1.66)
 }
 }
}
function workshop(){
 makeRobot()
 const buttons=parts.map((p,i)=>[['左臂','右臂','上身','下身'][i]+'　'+modules[i][p]+'  ›',()=>{parts[i]=(p+1)%3;workshop()}])
 buttons.push(['完成组装',()=>{
 assembly.visible=false;setChapter('trial5');shield=capacity();checkpoint()
 say('机器人已接入小队，前往测试区。')
 }])
 panel('自定义机器人','点击切换部件。机械手增强护盾，光束远攻，能量刃近攻。不同机身与底盘会影响防御、修复和移动。',buttons)
}
function capacity(){return 3+(robot?(parts[2]==1?4:0)+(parts[3]==2?2:0)+parts.slice(0,2).filter(p=>p==0).length:0)}
import skylineURL from './skyline.png'
import spaceURL from './orbit.png'
const panoramas=[skylineURL,spaceURL].map(url=>{
 const tex=new T.TextureLoader().load(url)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.MirroredRepeatWrapping
 return tex
})
let deck,skyGate,lastAttack=0
function checkpoint(){
 if(direct){
 try{if(localStorage.getItem('bh2')&&JSON.parse(localStorage.getItem('bh2')).chapter!=='seven')return}catch{}
 }
 try{localStorage.setItem('bh2',JSON.stringify({name,gender,chapter,spent,parts,defeated}))}catch{}
}
function restore(){
 let data
 try{data=JSON.parse(localStorage.getItem('bh2'))}catch{}
 if(!data)return
 name=data.name;gender=data.gender;parts=data.parts;spent=data.spent;defeated=data.defeated
 show('home',false);show('foot',false);init();begin()
 stage=11;count=4;squad=[...actors.values()]
 for(const o of items.values())o.visible=false
 startCity();created=3;wave=2;chapter=data.chapter;shield=3
 if(chapter==='study'){created=0;z=169}
 else{
 device.visible=lab.visible=false;z=222
 if(chapter!=='trial'){
 wave=3;z=257;portal.visible=false
 if(chapter!=='five'){
 makeRobot();shield=capacity();assembly.visible=false;z=284
 if(chapter!=='trial5'){
 wave=4;z=306
 if(chapter=='six')enterSix()
 if(chapter=='seven'){enterEarth();return}
 }
 }
 }
 }
 say('已返回 '+names[chapter])
}
try{if(localStorage.getItem('bh2'))show('resume')}catch{}
$('resume').onclick=restore
function startCity(){
 city=true;forest.visible=core.visible=false;hero.mask.visible=false
 x=cityCenter;future();nextWave=144
 scene.fog.density=.019;cam.far=38;cam.updateProjectionMatrix()
 say('星城外环 · 与队友同步迎击两波感染者');tone(140,1,940)
}
function enterSix(){
 setChapter('six');flight=12;z=334;x=cityCenter
 cityscape.visible=deck.visible=false
 cam.far=240;cam.updateProjectionMatrix()
 scene.fog.density=.009
 skyGate=group(world)
 for(let i=0;i<5;i++){
 const t=mesh(skyGate,new T.TorusGeometry(2.65+i*.13,.035,8,84),i%2?light(0xffc671):cyan,0,0,-i*.28,1)
 t.rotation.y=(i-2)*.09
 }
 for(let i=0;i<170;i++){
 const q=group(world)
 const s=.25+rand()*1.8
 mesh(q,rock,0x354866,0,0,0,s,s*.8,s*1.4)
 if(i%5==0)add(q,new T.LineSegments(edges,edge)).scale.setScalar(2*s)
 orbit.push(q)
 }
 gatePosition();checkpoint();say('重力消失了。穿过三道光环，将坐标传回地球。',5)
}
function gatePosition(){
 skyGate.position.set(cityCenter+[0,4,-3][rings%3],16+[0,4,1][rings%3],-348-rings*16)
}
function zeroG(dt,dx,dz){
 x=T.MathUtils.clamp(x+dx*dt*6,cityCenter-15,cityCenter+15)
 flight=T.MathUtils.clamp(flight+(+!!keys.Space-!!keys.KeyQ)*dt*5,2,34)
 z=T.MathUtils.clamp(z+dz*dt*8,331,-skyGate.position.z)
 const diff=skyGate.position.clone().sub(new V(x,flight+1.7,-z))
 if(diff.length()<2.45){
 burst(skyGate.position,0xffce99);rings++;gatePosition();tone(480,.7,1180)
 if(rings===3){enterEarth();return}
 }
 for(let [i,o] of orbit.entries()){
 o.position.set(cityCenter+Math.sin(i*4.1)*35,16+Math.cos(i*1.591+time*.013)*20,-z-((i*7.01-z+100000)%99)+8)
 if(Math.abs(o.position.x-cityCenter)<8)o.position.x+=o.position.x>cityCenter?12:-12
 o.rotation.set(i+time*.06,i*.4+time*.11,i)
 }
 hint('WASD 漂移　空格上浮 · Q 下潜　'+(Math.abs(diff.x)>1.45?(diff.x>0?'向右 →':'← 向左'):'')+(Math.abs(diff.y)>1.45?(diff.y>0?' ↑ 上浮':' ↓ 下潜'):'')+'　'+Math.ceil(diff.length())+' m')
}
function enterEarth(){
 setChapter('seven');created=3;flight=0;masked=false;level=0;focus=-1
 for(const o of [...wall,...orbit,skyGate,forest,fireflies,deck,cityscape,...items.values()])if(o)o.visible=false
 for(const a of [hero,...squad,...clones]){a.gear.visible=false;a.root.visible=true}
 scene.fog.density=.009;cam.far=335;cam.updateProjectionMatrix()
 for(const t of tags)t.el.remove()
 tags.length=0
 earth=earthWorld({scene,box,ball,mesh,light,mat,cyan,white,dark,group,glow,lettering,person,pose,batch,clones,squad,hero,robot,tag,burst,tone,say,panel,hint,sky:panoramas[0],playerName:name,gender,resetLook,hands,beamFrom,cam,mouse})
 show('earthHUD');show('navMap');show('portalButton');show('deploy')
 $('deploy').textContent='C   派出克隆体'
 for(const [id,k] of Object.entries({deploy:'KeyC',navMap:'KeyM',portalButton:'KeyG',robotCall:'KeyH',raidButton:'KeyJ',ordersButton:'KeyB',pov:'KeyV',center:'KeyR'})){
 show(id);$(id).onclick=()=>earth.key(k)
 }
 $('radar').onclick=()=>earth.key('KeyM')
 if(quickRaid)earth.raid.start(0)
 checkpoint()
}
function progressCity(dt,dx,dz){
 if(chapter=='stairs'&&level>0){
 steps.slice(0,level+3).forEach(o=>o.visible=true)
 hint(level==6?'按空格跃入六维空间':'空格踏上悬浮长方体　'+level+' / 6')
 return
 }
 if(chapter=='six'){zeroG(dt,dx,dz);return}
 const limits={gate:165,study:188,lab:212,trial:234,portal:255,five:273,build:273,trial5:294,stairs:310}
 const minimum={gate:135,study:165,lab:189,trial:219,portal:235,five:256,build:273,trial5:282,stairs:295}
 if(armed&&view!==4){
 x=T.MathUtils.clamp(x+dx*dt*5,cityCenter-5.4,cityCenter+5.4)
 z=T.MathUtils.clamp(z+dz*dt*5,combatStart-5,combatStart+4)
 }
 if(!armed&&$('panel').hidden){
 x=T.MathUtils.clamp(x+dx*dt*5,cityCenter-5.5,cityCenter+5.5)
 z=T.MathUtils.clamp(z+dz*dt*(robot&&parts[3]==1?8:6),minimum[chapter],limits[chapter])
 }
 if(armed){
 hint(view===4?'克隆体自动近战 · 按 V 返回':'小队齐射 · 点击或空格　'+(spent<created&&!activeClone?'C 派遣克隆体':'V 切换视角'))
 return
 }
 if(chapter=='gate'||chapter=='trial'||chapter=='trial5'){
 hint('向前进入防线　·　四人同步射击')
 if(z>=(chapter=='gate'?nextWave:limits[chapter])){x=cityCenter;resetLook();spawn()}
 }else if(chapter=='study'){
 hint('安全区 · 前往四维研究站　'+Math.ceil(188-z)+' m')
 if(z>=188&&$('panel').hidden){x=cityCenter;resetLook();research()}
 }else if(chapter=='lab'){
 hint('沿高架桥前往克隆实验室　'+Math.ceil(212-z)+' m')
 if(z>=212&&$('panel').hidden){x=cityCenter;resetLook();panel('克隆实验室','用你的样貌培养三个克隆体，依次送入休眠舱。',[['开始培养 001',grow]])}
 }else if(chapter=='portal'){
 hint('穿过光环，进入第五维度')
 if(z>=255){setChapter('five');portal.visible=false;say('五维云上城 · 在机械工坊组装你的机器人')}
 }else if(chapter=='five'){
 hint('前往五维机械工坊　'+Math.ceil(273-z)+' m')
 if(z>=273){setChapter('build');x=cityCenter;workshop()}
 }else if(chapter=='stairs'){
 if(z<310)hint('前方检测到重力异常 · 靠近升维天梯')
 else{
 x=cityCenter
 steps.slice(0,level+3).forEach(o=>o.visible=true)
 hint('空格踏上悬浮长方体　'+level+' / 6')
 }
 }
}
function aimRobot(dt){
 if(!robot||chapter=='build')return
 robot.position.set(x-1.65,elevation()+.15*Math.sin(time*2),-z+(chapter==='six'||chapter==='stairs'?6.8:-3.5))
 robot.rotation.y=Math.PI
 if(parts[2]==2&&time-lastHeal>4){shield=Math.min(capacity(),shield+1);lastHeal=time}
 if(armed&&time-lastAttack>.85){
 const target=closest(robot.position)
 for(let j of [0,1]){
 if(!enemies.includes(target))break
 const kind=parts[j]
 if(kind===0||kind==2&&target.position.distanceTo(robot.position)>5)continue
 beamFrom(robot.localToWorld(new V(j?-.75:.75,1.25,.8)),target.position,kind==1?cyan:light(0xff9636))
 damage(target,kind==1?2:9)
 }
 lastAttack=time
 }
}
function elevation(){return chapter=='six'?flight+.23*Math.sin(time*1.6):chapter=='stairs'?level*2:height(z)}
function scenery(dt){
 const fifth=['five','build','trial5','stairs','six'].includes(chapter)
 let tex=panoramas[+fifth]
 scene.background=tex
 const scale=Math.min(1,cam.aspect/2)*(1-.27*Math.abs(look))
 const depth=.94-.46*Math.abs(look);tex.repeat.set(scale,depth);tex.offset.set((1-scale)/2-yaw*.32,look<0?.03:(1-depth)*.94)
 scene.fog.color.set(fifth?0x253d59:0x7394b4)
 if(chapter!=='six'){
 if(chapter=='stairs')traffic.forEach(c=>c.visible=level<2)
 traffic.forEach((car,i)=>{
 const dir=i%2?1:-1
 car.position.set(dir*((time*(7+i%6)+i*8.61)%68-34),3.4+i%6*1.42+.22*Math.sin(time+i),-z-9-(i*13.7)%36)
 car.rotation.y=(dir==1?0:Math.PI)+.21;car.rotation.z=.05*Math.sin(time+i)
 })
 hypercube.rotation.y+=dt*.61;hypercube.rotation.z+=dt*.38
 for(let i=0;i<created;i++){
 const a=clones[i]
 if(chapter=='lab'){
 a.root.scale.setScalar(Math.min(1,(time-a.born)*2+.05))
 pose(a,time,0)
 }
 }
 }
 aimRobot(dt);cloneAI(dt)
 const canDeploy=armed&&created>spent&&!activeClone
 show('deploy',canDeploy)
 $('deploy').textContent='C   派遣 00'+(spent+1)
 if(activeClone)$('pov').textContent=(view===4?'V   返回主角':'V   观察 '+activeClone.number)+' · '+Math.ceil(activeClone.life)+'s'
 else $('pov').textContent='V   切换视角'
}
function beamFrom(p,end,c){
 const beam=box(scene,c,...p.toArray(),.028,.028,p.distanceTo(end))
 beam.lookAt(end);beam.position.lerp(end,.5);setTimeout(()=>scene.remove(beam),145)
}
function damage(o,n){
 o.userData.hp-=n
 if(o.userData.hp<=0){defeated++;vanish(o)}
 else{burst(o.position,0xffb34d);o.position.z-=.17}
}
const tasks=[
 [23,'靠近尽头的裂缝，按住 W 推开墙壁'],
 [30,'这里有空气，可以卸下氧气服'],
 [40,'跟随地面箭头，找到求救信号'],
 [50,'找到光下会变色的元素石'],
 [60,'到山脚按 Q 攀爬'],
 [75,'越过山顶，寻找第二位同伴'],
 [87,'拾取透明的棱晶石'],
 [100,'寻找本地机器人'],
 [111,'毒雾区 · 戴好防毒面罩'],
 [116,'收集释放毒雾的古木'],
 [130,'取得磁悬浮核心']
]
const actors=new Map(),items=new Map(),tags=[]
function tag(o,title,color,h=2.5){
 const el=document.createElement('div');el.className='label';el.textContent=title
 const pointer=document.createElement('strong');pointer.textContent=color=='#ff414b'?'▼':'⬇';pointer.style.color=color
 el.append(pointer);$('labels').append(el);tags.push({o,h,el})
}
let prism,core
function populate(){
 hero.title=name
 for(let [i,n,c,g] of [[2,'小葵',0xed5193,'女'],[5,'林舟',0x3265ed,'男'],[7,'机器人 K-7',0x15c4ae,'']]){
 const a=suit(i==7,c,g,true),s=tasks[i][0];a.remove();a.root.position.set(path(s),height(s),-s)
 a.title=n;actors.set(i,a);tag(a.root,n,'#42adff')
 }
 for(let [i,n] of [[3,'元素石'],[6,'棱晶石'],[8,'防毒面罩'],[9,'毒木'],[10,'磁悬浮核心']]){
 const s=tasks[i][0],o=group(world,path(s),height(s)+1,-s);o.scale.setScalar(.64);items.set(i,o);tag(o,n,'#ff414b',.77)
 if(i==3){
 glow(o,0,0,0,0xffd957,3)
 for(let k=0;k<7;k++){
 const ring=mesh(o,new T.TorusGeometry(.62,.018,6,36),light(new T.Color().setHSL(k/7,.9,.62)),0,0,0,1)
 ring.rotation.x=k*.36
 }
 prism=ball(o,new T.MeshStandardMaterial({color:0x929393}),0,0,0,1.18)}
 if(i==6)glow(o,0,0,0,0x41eeff,3)
 if(i==6)for(let j=0;j<4;j++){const a=group(o,(j-1.5)*.28,0,0);glass(a,0,0,0,.36,1.45,.36);a.rotation.z=(1.5-j)*.33}
 if(i==8){
 box(o,0x223342,0,0,0,1.18,.86,.58,.23)
 for(let a of [-1,1]){ball(o,cyan,a*.24,.12,.27,.36,.24,.08);ball(o,0xff9b29,a*.45,-.29,.27,.43)}
 }
 if(i==9){
 glow(o,0,0,0,0x98ff36,4);mesh(o,new T.CylinderGeometry(.31,.38,1.5,10),0x964526,0,0,0,1).rotation.z=.6
 for(let j=0;j<26;j++)ball(o,mat(0x9aff35,true,.46),rand()*2-1,rand()*1.8-1,rand()-.5,rand()*.17)
 }
 if(i==10){
 glow(o,0,0,0,0x52fbff,3);core=o;box(o,0x708394,0,0,0,.88,.88,.88,.09)
 for(let j=0;j<6;j++)mesh(o,new T.TorusGeometry(.59,.027,8,44),j%2?cyan:orange,0,0,0,1).rotation.set(j*.5,j*.7,0)
 }
 }
}
let noticeEnd=0,opened=0,count=0,lastHint=''
function say(t,d=4){$('notice').textContent=t;noticeEnd=time+d}
function hint(t,action){
 if(t===lastHint)return
 lastHint=t;$('hint').textContent=''
 if(action){const b=document.createElement('button');b.className='primary';b.textContent=t;b.onclick=action;$('hint').append(b)}
 else $('hint').textContent=t
}
function begin(){
 phase='game';cam.near=.026;firstPerson();cam.updateProjectionMatrix();show('create',false);show('hud');show('pause');show('pov')
 show('stars',false);show('shade',false);show('space',false)
 
 world.remove(hero.root);hero=suit(false,orange,gender)
 scene.background=new T.Color(0x092651);scene.fog=new T.FogExp2(0x133766,.044)
 terrain();populate();tone(300)
 say('飞船失联了！沿着发光箭头向前走。')
}
let lastSpace=-1,wave=0,nextWave=0,armTime=0,armed=false,defeated=0,shield=3
const enemies=[],bursts=[],mouse=new T.Vector2(),ray=new T.Raycaster()
function burst(pos,c){
 let g=new T.BufferGeometry(),v=[]
 for(let i=0;i<52;i++)v.push(rand()-.5,rand()-.5,rand()-.5)
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 let o=add(scene,new T.Points(g,new T.PointsMaterial({color:c,size:.085,transparent:true})))
 o.position.copy(pos);bursts.push({o,start:time})
}
function equip(v){
 armed=v;armTime=time;show('aim',v);document.body.style.cursor=v?'none':''
 for(let a of [hero,...squad]){a.gear.visible=true;a.gear.rotation.set(0,0,0);a.gear.position.set(.58,1,.14)}
}
const monsterGeo=new T.OctahedronGeometry(.5)
function spawn(){
 combatStart=z;wave++;equip(true);tone(165,.6,70)
 say('第 '+wave+' 波 · 感染者出现了！',2)
 let n=wave+2
 for(let j=0;j<n;j++){
 const o=group(world,path(z)+(j-(n-1)/2)*1.9,1.5,-z-14-rand()*6)
 o.userData.hp=wave*4
 o.userData.max=o.userData.hp
 o.userData.rig=walker(o,{box,ball,light},(j+wave)%4)
 o.userData.rig.body.position.y=-1
 o.userData.bar=box(o,light(0xff626a),0,1.17,0,.81,.054,.04)
 enemies.push(o)
 }
}
function vanish(o){
 burst(o.position,0xff498d);world.remove(o);enemies.splice(enemies.indexOf(o),1)
 if(!enemies.length){
 equip(false);recall();nextWave=Math.min(z+14,165)
 if(failing)return
 if(wave==2){setChapter('study');say('两波威胁已解除 · 接下来是安全区')}
 else if(wave==3){setChapter('portal');say('防线已稳固，前方通往五维世界。')}
 else if(wave==4){setChapter('stairs');say('测试完成，前往升维天梯。')}
 else say('第一波已清除 · 沿桥继续前进')
 }
}
let failing=false
function project(pos){return pos.clone().project(cam)}
function aim(a,b){
 mouse.set(a/innerWidth*2-1,1-2*b/innerHeight)
 $('aim').style.left=a+'px';$('aim').style.top=b+'px'
}
aim(innerWidth/2,innerHeight/2)
onpointermove=e=>{
 if(drag){yaw=drag.yaw-(e.clientX-drag.x)*.005;look=T.MathUtils.clamp(drag.look-(e.clientY-drag.y)*.004,-1.42,1.32)}
 aim(e.clientX,e.clientY)
}
onpointerup=onpointercancel=()=>drag=null
oncontextmenu=e=>{if(phase=='game')e.preventDefault()}
$('pov').onclick=()=>{if(activeClone){view=view===4?0:4;yaw=look=0}else changeView()}
$('deploy').onclick=deploy
$('center').onclick=resetLook
function shoot(){
 if(earth){earth.fire(cam,mouse);return}
 if(!armed||lost||paused||bitten||view===4)return
 ray.setFromCamera(mouse,cam)
 let hit
 if(!hit)for(let m of enemies){
 const p=ray.ray.closestPointToPoint(m.position,new V())
 if(p.distanceTo(m.position)<1.05){hit={point:p,object:m.userData.bar};break}
 }
 const end=hit?hit.point:ray.ray.at(42,new V())
 kick=1
 for(const [j,a] of [hero,...squad].entries()){
 const origin=a.root.visible?a.gear.localToWorld(new V(0,0,a.knees?.8:1.72)):held.localToWorld(new V(0,0,-.7))
 beamFrom(origin,end,[cyan,light(0xff9e3e),light(0x89aaff),light(0xeb94ff)][j])
 }
 tone(840,.19,65)
 if(hit)damage(hit.object.parent,4)
}
function takeMask(){
 if(stage!==8||lost||paused||z<105)return
 masked=hero.mask.visible=true;items.get(8).visible=false;stage++;tone();say('面罩已密封，可以进入毒雾区了。')
}
onpointerdown=e=>{
 if(e.target.closest('button,dialog,input,#radar,#panel')||paused||phase!='game')return
 if(e.button===2||(!armed&&!earth?.raid.active)){drag={x:e.clientX,y:e.clientY,yaw,look};if(e.button===2)return}
 aim(e.clientX,e.clientY)
 if(stage==8){
 ray.setFromCamera(mouse,cam)
 if(ray.intersectObject(items.get(8)).length)takeMask()
 }
 shoot()
}
function press(k){
 if(phase!='game'||paused||bitten)return
 keys[k]=true
 if(k==='KeyF'){turnStart=yaw;turnUsed=keys.KeyA?1:keys.KeyD?-1:0}
 if(keys.KeyF&&(k==='KeyA'||k==='KeyD'))turnUsed=k==='KeyA'?1:-1
 if(earth){earth.key(k);return}
 if(lost){
 if(k=='Space'){
 if(time-lastSpace<.46){
 lost=false;world.visible=true;x=path(z);tone();say('已返回安全路线');lastSpace=-1;show('aim',armed)
 }else lastSpace=time
 }
 return
 }
 if(k=='KeyV')$('pov').click()
 if(k=='KeyC')deploy()
 if(k=='KeyR')resetLook()
 if(k=='Space'&&chapter=='stairs'&&z>=310){
 if(level==6)enterSix()
 else{level++;z=310+level*3;tone(250+level*60);steps[level].visible=true}
 return
 }
 if(k=='KeyQ'&&stage==4&&z>=59){climbing=true;tone()}
 if(k=='Space'){
 if(climbing){z++;x=path(z);tone(230+z*2);if(z>=65){climbing=false;stage++;say('抵达山顶，继续沿箭头走。')}}
 else shoot()
 }
}
onkeydown=e=>{
 if(e.code==='Escape'&&earth&&!paused&&!$('panel').hidden){e.preventDefault();if(!earth.raid.forced)earth.close();return}
 if(e.target.tagName==='INPUT')return
 if(e.code=='Escape'&&phase=='game'){e.preventDefault();if(!e.repeat)manual();return}
 if(phase=='game'&&!paused&&['KeyG','KeyH','KeyB','KeyJ','ShiftLeft','KeyF','KeyP','KeyM','KeyE','KeyV','KeyC','KeyR','Space','KeyQ','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
 e.preventDefault();if(!e.repeat)press(e.code)
 }
}
onkeyup=e=>{
 if(e.code==='KeyF'&&turnStart!==null&&keys.KeyF&&!paused){
 const direction=turnUsed||(keys.KeyA?1:keys.KeyD?-1:0)
 if(!direction)yaw+=Math.PI
 else if(Math.abs(yaw-turnStart)<Math.PI/6)yaw=turnStart+direction*Math.PI/6
 turnStart=null
 }
 keys[e.code]=false
}
onblur=()=>{keys={};if(phase=='game'&&!paused)manual()}
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)}
 b.onlostpointercapture=()=>keys[b.dataset.key]=false
}
function advance(){
 const a=actors.get(stage),item=items.get(stage)
 if(a){
 squad.push(a);say(({2:'小葵　「我也来自地球！一起找回四件信物吧。」',5:'林舟　「我的飞船也掉进了黑洞。带上我吧！」',7:'K-7　「欢迎来到我的星球。前方有毒雾，小心！」'})[stage])
 }
 if(item){
 count++;item.visible=false;burst(item.position,0x75ffff)
 say('已收集 '+['元素石','棱晶石','毒木','磁悬浮核心'][count-1]+'　'+count+' / 4')
 if(stage==10){
 hands.add(core);core.visible=true;core.scale.setScalar(.14);core.position.set(-.68,1.36,.65);hero.arms[0].rotation.x=-1.4
 }
 }
 stage++;tone(440,.5,880)
}
function explore(dt){
 let dx=+!!keys.KeyD-!!keys.KeyA,dz=+!!keys.KeyW-!!keys.KeyS
 walking=!!(dx||dz)&&!climbing
 if(keys.KeyF)dx=0
 const speed=dt*5.8/Math.max(1,Math.hypot(dx,dz))
 if(city){progressCity(dt,dx,dz);return}
 if(!climbing){
 if(!armed)x+=dx*speed
 let min=stage>10?130:stage>=5?65:stage>=2?29:stage?23:-3
 if(city)min=Math.max(130,nextWave-35)
 let max=city?(armed?z:Infinity):stage==11?136:stage==8?108:tasks[stage][0]
 if(armed)min=max=z
 z=T.MathUtils.clamp(z+speed*dz,min,max)
 }
 if(Math.abs(x-path(z))>(city?6.8:stage<2?4.9:4.25)){
 lost=true;world.visible=false;keys={};show('aim',false);tone(165,.7,32);say('偏离了路线，你掉进了虚空！');return
 }
 if(stage==11){
 hint('四件信物已集齐 · 向前开启星城')
 if(z>=135){
 startCity()
 }
 return
 }
 let goal=tasks[stage][0],side=path(goal)-x
 if(stage==1&&z>=29){
 hint('卸下氧气服',()=>{hero.remove();advance();say('沿青色箭头前进，偏离路线会掉入虚空。')});return
 }
 if(stage==8&&z>=105){hint('点击戴上防毒面罩',takeMask);return}
 if(stage==4&&z>=59){
 hint(climbing?'连续按空格攀爬　'+Math.round((z-60)*20)+'%':'按 Q 抓住岩壁');if(!climbing){z=60;x=path(z)};return
 }
 hint('W A S D 移动　·　'+tasks[stage][1])
 if(z>=goal-(items.has(stage)?1.62:actors.has(stage)?1.15:.55)){
 if(Math.abs(side)>1.65){hint((side>0?'按 D 向右 →':'← 按 A 向左')+'　靠近目标');return}
 if(stage==0){say('裂缝打开了，里面竟然是一片森林！');advance()}
 else if(stage!==9||masked)advance()
 }
}
function combat(dt){
 for(let o of enemies.slice()){
 o.position.z+=dt*(.76+wave*.15)
 o.position.y=1.07
 o.position.x+=T.MathUtils.clamp(x-o.position.x,-1,1)*dt*(o.position.z<-z-5?.08:1.6)
 o.userData.bar.scale.x=.81*o.userData.hp/o.userData.max
 shamble(o.userData.rig,time*7+o.id,pose)
 o.userData.rig.body.position.y-=1.07
 if(o.position.z>=-z-1&&Math.abs(o.position.x-x)<1.25){
 bitten=true;tone(107,.7,32)
 panel('感染警报','已被咬伤。重试当前战斗，或进入七维地球，继续扮演丧尸。',[
 ['重试本关',()=>{failing=true;for(const m of enemies.slice())vanish(m);failing=false;wave--;z=combatStart;bitten=false;show('panel',false);spawn()}],
 ['变成丧尸继续',()=>{failing=true;for(const m of enemies.slice())vanish(m);failing=false;bitten=false;enterEarth();earth.raid.undead()}]])
 return
 }
 o.position.z=Math.min(o.position.z,-z-.52)
 }
 for(let a of [hero,...squad]){
 if(armed){
 if(a.knees)a.gear.position.set(-.23,1.21,.22)
 else a.gear.position.set(.65,1.12,-.27)
 a.gear.scale.setScalar(Math.min(1,(time-armTime)*5))
 }else if(a.gear.visible){
 const u=Math.min(1,(time-armTime)*2)
 a.gear.position.set(.4-.4*u,1,.14-.5*u);a.gear.rotation.x=-u*1.3
 if(u==1){burst(a.gear.getWorldPosition(new V()),0xff81db);a.gear.visible=false}
 }
 }
}
function animateActor(a,i){
 const t=time*1.17+i*2.7
 const behind=!$('panel').hidden||chapter==='stairs'||chapter==='six'
 const delta=i===0?0:(behind?-2.33*i:[0,3.65,-2.78,-5.3][i]+Math.sin(t)*.72)
 const s=z+delta
 const offset=i?Math.cos(t*.74)*.69+(i===1?(armed?1.86:.72):0):0
 const X=(city?x:path(s)+(x-path(z))*.5)+offset
 const Y=city?elevation()+(chapter=='six'?.4*Math.sin(t):0):height(s)
 a.root.position.set(i?X:x,Y,-s)
 a.root.rotation.y=Math.PI+(i&&!armed?Math.sin(t)*.29:0)
 if(i&&!walking&&!armed&&i===1)a.root.rotation.y=.24*Math.sin(t)
 pose(a,time*10+i,walking?.91:i?.23:0,armed)
}
function drawGame(dt){
 if(keys.KeyF&&(keys.KeyA||keys.KeyD)){
 yaw+=((keys.KeyA?1:0)-(keys.KeyD?1:0))*2.1*dt
 turnUsed=(keys.KeyA?1:0)-(keys.KeyD?1:0)
 }
 if(!earth){
 if(!lost&&!bitten)explore(dt)
 }
 if(earth){
 let dx=+!!keys.KeyD-!!keys.KeyA,dz=+!!keys.KeyW-!!keys.KeyS
 freeCam=earth.tick(dt,time,yaw,keys,dx,dz)
 walking=!!(dx||dz)&&!freeCam.aboard
 x=freeCam.pos.x;z=-freeCam.pos.z
 }else{
 if(opened<1&&stage>0){
 opened=Math.min(1,opened+dt*1.7);wall[0].position.x=-opened*5;wall[1].position.x=opened*5
 }
 if(lost)hint('虚空失联　·　快速按两下空格返回')
 let skyColor=lost?0x020418:city?0x241343:z<25?0x113360:0x135066
 if(!city||lost)scene.background=new T.Color(skyColor);scene.fog.color.set(skyColor)
 fireflies.position.set(Math.sin(time),Math.sin(time*.7),-z)
 ;[hero,...squad].forEach(animateActor)
 if(!lost&&city&&!bitten){combat(dt);if(!bitten)scenery(dt)}
 if(!lost&&!city&&stage>=2){
 const drift=x-path(z)
 if(Math.abs(drift)>3.3&&time>noticeEnd)say(drift>0?'← 按 A 回到箭头附近':'按 D 回到箭头附近 →',.45)
 }
 for(let [i,o] of items){
 if(!o.visible)continue
 o.rotation.y=time*(i==8?.4:1.1)
 if(stage<=i)o.position.y=height(tasks[i][0])+1.16+.18*Math.sin(time*2)
 }
 const lit=z>42&&z<52
 items.get(3).children.forEach(o=>o.visible=o===prism||lit)
 prism.material.color.setHSL(time%1,lit?.85:0,.55);prism.material.emissive.copy(prism.material.color).multiplyScalar(lit?.8:0)
 }
 for(let b of bursts.slice()){
 let t=(time-b.start)*1.5;b.o.scale.setScalar(t*3);b.o.material.opacity=1-t
 if(t>=1){scene.remove(b.o);b.o.geometry.dispose();b.o.material.dispose();bursts.splice(bursts.indexOf(b),1)}
 }
 cameraTick(dt)
 if(focus>=0){
 const a=clones[focus],p=a.root.position
 cam.position.set(p.x,p.y+1.72,p.z+.58)
 cam.lookAt(p.x,p.y+1.715,p.z);hands.visible=boots.visible=false
 }
 $('identityChip').textContent='◆  '+([hero,...squad,activeClone][view]?.title||name)+(view?'':' · '+gender)
 if(earth?.observer)$('identityChip').textContent='◆  '+earth.observer.title
 renderer.render(scene,cam)
 for(let {o,h,el} of tags){
 let pos=o.getWorldPosition(new V()),dist=cam.position.distanceTo(pos)
 let p=project(pos.add(new V(0,h,0)))
 el.hidden=focus>=0||lost||!o.visible||o===core&&stage>10||p.z>1||p.z< -1||dist>23||stage==0&&o!==hero.root
 if(!el.hidden){el.style.left=(p.x+1)*50+'%';el.style.top=(1-p.y)*50+'%'}
 }
 let label=city?names[chapter]+(armed?'　敌 '+enemies.length+'　护盾 '+shield+'/'+capacity():chapter=='six'?'　信标 '+rings:'　击退 '+defeated):(stage<2?'四维回廊':'远古森林')+'　 队员 '+(1+squad.length)+'/4　 信物 '+count+'/4'
 if(!earth&&$('mission').textContent!=label)$('mission').textContent=label
 if(time>noticeEnd)$('notice').textContent=''
}
let previous=performance.now()
function loop(now){
 let dt=Math.min(.08,(now-previous)/1000);previous=now
 if(!paused){
 time+=dt;elapsed+=dt
 if(phase=='game')drawGame(dt)
 else opening(time)
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
