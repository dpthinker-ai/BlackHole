import * as T from 'three'
import {windows,paneling} from './material.js'
const V=T.Vector3
const list=['天穹','曙光','云海','天湾','海云','月港','碧落','镜湖','长风','银川','望舒','临渊','春潮','焰心','天河','浮光','北辰','星野','雪原','日冕','雾岚','沧浪','虹桥','白露','海棠']
export const palette=[0x4aeeff,0xffac48,0xaa9fff,0x57efaa,0xfe7c9a,0xffdb83]
export function city(i,j){
 const d=Math.max(Math.abs(i),Math.abs(j))
 let n=d===0?0:d===1&&j===0?(i<0?1:2):d===1?(j<0?4+i:7+i):(2*d-1)**2+(j===-d?i+d:i===d?3*d+j:j===d?5*d-i:7*d-j)
 const name=n<list.length?list[n]+'城':list[n%25]+(i<0?'西':'东')+Math.abs(i)+(j<0?'北':'南')+Math.abs(j)+'城'
 return {name,x:i*96,z:j*96,i,j,n,color:palette[n%6],lab:['仿生研究所','星能工坊','时空实验室'][n%3]}
}
export const current=p=>city(Math.round(p.x/96),Math.round(p.z/96))
export const atlas=[...Array(5)].flatMap((_,j)=>[...Array(5)].map((_,i)=>city(i-2,j-2))).sort((a,b)=>a.n-b.n)
const blocks=[[-22,-17],[22,-17],[-34,-37],[34,-37],[-31,34],[31,34],[0,35]]
const round=new T.CylinderGeometry(.46,.5,1,14), unit=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0)
const noise=(a,b,c)=>Math.abs(Math.sin(a*291.17+b*77.47+c*654.17)*7654)%1
function facade(){
 const map=windows.map.clone();map.repeat.set(1,2);map.needsUpdate=true
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xaed7ff,emissiveIntensity:.9,color:0xb3ccdf,metalness:.13})
}
function paving(){
 const c=document.createElement('canvas');c.width=c.height=512
 const g=c.getContext('2d');g.fillStyle='#91a5b6';g.fillRect(0,0,512,512)
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
 g.fillStyle=(i+j)%2?'#d7e1e1':'#cddbdc';g.fillRect(i*32,j*32,31,31)
 }
 for(let i=0;i<7;i++){
 g.fillStyle='#859eaa';g.fillRect(i*78,0,3,512)
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return new T.MeshStandardMaterial({map:t,color:0xcddfe4})
}
export function metropolis({root,scene,cam,lettering,light,box,glow}){
 const data=new Map(),tmp=new T.Object3D(),stone=paving(),glass=facade()
 const lawn=new T.MeshStandardMaterial({color:0x47a47e}),flat=new T.MeshStandardMaterial({color:0xffffff})
 const lit=light(0xffffff),trim=0x23455b,pearl=0xe4f3f4
 const inst=[]
 function pool(g,m,n){
 const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.count=0;root.add(o);inst.push(o)
 return (x,y,z,w,h,d,color=0xffffff)=>{
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.updateMatrix()
 o.setMatrixAt(o.count,tmp.matrix);o.setColorAt(o.count++,new T.Color(color))
 }
 }
 const solid=pool(unit,flat,38000),shine=pool(unit,lit,20000),tower=pool(unit,glass,4800),pave=pool(unit,stone,3000),green=pool(leaf,lawn,2000),plates=pool(unit,paneling,4800)
 const drum=pool(round,glass,2500),spire=pool(round,lit,2200),park=pool(leaf,flat,5600)
 const solids=[]
 let anchor='',cachedSigns=[]
 function wall(x,y,z,w,h,d,c=pearl){
 solid(x,y,z,w,h,d,c);solids.push({x,z,w:w/2+.25,d:d/2+.25,low:y-h/2,high:y+h/2})
 }
 function sign(text,x,y,z,width,ink='#dcffff'){
 let o=lettering(root,text,x,y,z,width,width*.19,ink)
 o.material.map.anisotropy=4;cachedSigns.push(o);return o
 }
 function block(h,k,dx,dz,near){
 const u=noise(h.i,h.j,k),X=h.x+dx,Z=h.z+dz,w=k<2?14:12+u*6,b=w/2,H=k===0?12+u*11:17+u*65,c=h.color
 const market=k===0
 const style=Math.floor(noise(h.i,k+8,h.j)*5)
 const tint=[0xb8cde6,0xffebd7,0x74dbeb,0xbff6ff,0xced0ed][style]
 if(style===2){
 drum(X,H/2+5,Z,w,H,w,tint)
 for(let y=9;y<H+4;y+=10)spire(X,y,Z,w+.32,.14,w+.32,c)
 }else{
 tower(X,H/2+5,Z,w,H,w,tint)
 if(style===3){
 for(let k=1;k<4;k++)solid(X,5+k*H*.24,Z,w+.4,.4,w+.4,0x92b6c3)
 }
 if(style===4){
 for(let side of [-1,1])solid(X+side*(b-.6),H*.5+5,Z,1.8,H+.7,w+1,0xcddee1)
 }
 }
 solid(X,H+5.18,Z,w+.29,.35,w+.29,pearl)
 shine(X,H+5.43,Z,w+.3,.14,w+.3,c)
 solid(X,H+5.55,Z,w-1,.21,w-1,style===0?0x578f82:0x63839e)
 if(style===0){
 for(const side of [-1,1])park(X+side*3,H+6.25,Z-2,2.3,1.3,2.66,0x4fc99a)
 }
 const top=H+5.5
 for(let s of [-1,1]){
 solid(X+s*(b-.32),H/2+5,Z+b,.48,H,.44,pearl)
 shine(X+s*(b-.32),H/2+5,Z+b+.26,.085,H,.08,c)
 }
 if(style===1&&u<.48){
 drum(X,top+3,Z,w*.43,6,w*.43,tint)
 shine(X,top+9,Z,.17,7,.17,c)
 spire(X,top+6,Z,w*.45,.2,w*.45,c)
 }
 if(u>.48){
 tower(X,top+2,Z,w*.65,4,w*.65)
 shine(X,top+5,Z,.13,6,.13,c)
 }
 if(!near){solid(X,2.5,Z,w,5,w,trim);return}
 solids.push({x:X,z:Z,w:b+.23,d:b+.23,low:4.76,high:top})
 for(let s of [-1,1]){
 wall(X+s*b,2.5,Z,.32,5,w,trim)
 // Walk-through foyers with matching street entrances on both sides.
 for(let e of [-1,1]){
 wall(X+s*(b+2.6)/2,2.43,Z+e*b,b-2.6,4.85,.28,trim)
 shine(X+s*2.62,2.26,Z+e*(b+.16),.14,4.52,.17,c)
 solid(X+s*(b+2.6)/2,2.28,Z+e*(b+.17),b-3.08,3.41,.1,0x547b91)
 }
 }
 solid(X,4.9,Z,w+.5,.3,w+.5,pearl)
 for(let e of [-1,1]){
 shine(X,4.31,Z+e*(b+.58),w,.095,.94,c)
 solid(X,4.55,Z+e*(b+.6),w+.5,.38,1.4,trim)
 }
 for(let a=-2;a<=2;a++)shine(X+a*2,4.72,Z,.23,.07,w,0xdeffff)
 const name=market?'星际超市':k===1?'云端酒店':k%2?'空港观景台':'城市客厅'
 data.get(h.name).push({name,x:X,z:Z,b,top,market,k})
 if(Math.abs(h.i-origin.i)<=1&&Math.abs(h.j-origin.j)<=1){
 sign(name,X,3.76,Z+b+.26,5.6,market?'#ffe192':'#e1ffff')
 if(market){
 sign('云茧   ·   门芯   ·   补给',X,2.85,Z-4,5.5,'#ffde89')
 for(const s of [-1,1])for(let row=0;row<3;row++){
 const xx=X+s*3.7,zz=Z-4+row*4
 wall(xx,.94,zz,1,1.85,3.3,trim)
 for(let l=0;l<4;l++){
 solid(xx,l*.46+.32,zz,1.28,.07,3.4,pearl)
 for(let j=0;j<7;j++)solid(xx-s*.44,l*.46+.53,zz-1.34+j*.44,.41,.35,.31,[0xf37a5d,0x4be4dd,0xffd353,0x57a8ff,0xc395ff][(j+l+row)%5])
 }
 }
 }else for(let s of [-1,1]){
 solid(X+3.66*s,.48,Z,1.3,.92,6,k%2?0x53acb6:0xb88f65)
 solid(X+4.23*s,1.08,Z,.23,.77,6,trim)
 }
 }
 }
 let origin=city(0,0)
 function generate(p){
 origin=current(p);const {i,j}=origin
 const radius=Math.min(10,4+Math.floor(p.y/80))
 const key=[i,j,radius].join()
 if(key===anchor)return
 anchor=key
 for(let s of cachedSigns){root.remove(s);s.geometry.dispose();s.material.map.dispose();s.material.dispose()}
 cachedSigns=[];solids.length=0;data.clear()
 for(const o of inst)o.count=0
 for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){
 const h=city(i+a,j+b),{x,z,color:c}=h,near=Math.abs(a)<=1&&Math.abs(b)<=1
 if(near)data.set(h.name,[])
 pave(x,-.115,z,96,.2,96)
 solid(x,.002,z+24,96,.024,7,0x566f85)
 solid(x+11,.006,z,5,.034,96,0x60788a)
 shine(x,.028,z+21,96,.013,.063,0xb3f4ff)
 if(near)for(let n=-4;n<=4;n++){
 shine(x+n*10,.042,z+24,5,.015,.12,pearl)
 shine(x+11,.042,z+n*10,.12,.015,4,pearl)
 }
 if(near){
 for(const side of [-1,1]){
 solid(x+side*13,.09,z,3.4,.16,8,0xc5cfd6)
 for(let j=0;j<4;j++)green(x+side*13,.58,z+j*1.8-3,1.12,.84,1.3)
 }
 }
 for(let k=0;k<blocks.length;k++)block(h,k,...blocks[k],near)
  
 if(h.n>2){
 tower(x,12,z-22,16,14,14)
 if(near){
 for(let s of [-1,1]){
 wall(x+s*8,2.5,z-22,.42,5,14,trim)
 wall(x+s*5.4,2.5,z-15,5.2,5,.36,trim)
 shine(x+s*2.84,2.21,z-14.71,.13,4.42,.14,c)
 plates(x+s*6,2.42,z-28,4,4.84,.4)
 }
 wall(x,2.5,z-29,16,5,.32)
 wall(x,5,z-22,16,.44,14,trim)
 solids.push({x,z:z-22,w:8.2,d:7.2,low:5,high:19.1})
 shine(x,4.68,z-22,8,.1,6,c)
 solid(x,.61,z-25,5,1.22,1.24,trim)
 shine(x,1.27,z-25,5.16,.11,1.29,c)
 sign(h.name,x,8.8,z-14.86,10)
 sign(h.lab,x,3.9,z-14.41,6.4)
 sign('E   '+h.lab,x,2.56,z-25,5)
 sign('环城列车   '+h.name,x,4.41,z+10,7).rotation.y=Math.PI
 solid(x,5.47,z+14,16,.45,9,trim)
 for(let s of [-1,1])solid(x+7*s,2.7,z+14,.36,5.4,.44,pearl)
 }
 }
 for(let s of [-1,1]){
 solid(x,-.04,z+14+s*1.31,96,.32,.34,trim)
 shine(x,.137,z+14+s*1.31,96,.015,.26,c)
 }
 solid(x-9,.042,z-36,35,.045,7,0x47ae98)
 for(let k=0;k<7;k++)park(x-24+k*4,.96,z-36,2.4,1.85,2.57,0x3f9780)
 if(near)for(let k=0;k<8;k++){
 const xx=x-35+(k%4)*14,zz=z+(k<4?5:-30)
 solid(xx,.13,zz,3,.26,3,pearl)
 solid(xx,1.72,zz,.34,3.4,.34,0x815742)
 green(xx,3.69,zz,1.89,2.24,1.87)
 shine(xx,.28,zz,3.05,.044,3.05,c)
 }
 }
 for(const o of inst){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
 }
 // Atmosphere, sunlight and clouds are meshes in world space, no skyline bitmap.
 const sky=new T.Mesh(new T.SphereGeometry(1,44,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir; void main(){
 vec3 d=normalize(dir);float f=pow(max(0.,d.y),.48);
 vec3 col=mix(vec3(.97,.83,.65),vec3(.048,.28,.64),min(1.,f*1.34));
 float sun=max(0.,dot(d,normalize(vec3(.43,.32,-1.))));
 col+=vec3(1.,.63,.32)*(pow(sun,37.)*.54+pow(sun,820.)*2.);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
 root.add(sky)
 const ocean=box(root,new T.MeshBasicMaterial({color:0x8fcbd9}),0,-.4,0,5000,.31,5000)
 const clouds=new T.InstancedMesh(leaf,new T.MeshBasicMaterial({color:0xfff7eb,transparent:true,opacity:.36,depthWrite:false}),270)
 root.add(clouds);clouds.frustumCulled=false
 function tick(p,t){
 generate(p)
 const far=650+p.y*3
 cam.far=far;cam.updateProjectionMatrix()
 sky.position.copy(p);sky.scale.setScalar(far*.86)
 ocean.position.set(p.x,-.4,p.z);ocean.scale.set(far*3,.3,far*3)
 scene.fog.density=.005/(1+p.y/250)
 scene.fog.color.set(0xbad6df)
 scene.background=null
 for(let i=0;i<270;i++){
 const a=Math.floor(i/9),m=i%9,span=870
 const X=noise(a,1,1)*span+t*1.45,Z=noise(a,2,1)*span
 tmp.position.set(X+span*Math.round((p.x-X)/span)+m*6,106+noise(a,8,7)*106+noise(i,3,7)*6,Z+span*Math.round((p.z-Z)/span))
 tmp.scale.set(12+noise(i,2,1)*17,4+noise(i,1,2)*12,10+noise(i,2,1)*6);tmp.updateMatrix()
 clouds.setMatrixAt(i,tmp.matrix)
 }
 clouds.instanceMatrix.needsUpdate=true
 }
 function room(p){
 return data.get(current(p).name)?.find(r=>Math.abs(p.x-r.x)<r.b&&Math.abs(p.z-r.z)<r.b&&(p.y<4.5||Math.abs(p.y-r.top)<1))
 }
 return {tick,room,solids,generate}
}
