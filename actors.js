import dead from './models/realistic-zombie-man.glb'
import * as T from 'three'
import man from './models/chinese-man-in-casual-clothes.glb'
import woman from './models/chinese-woman-in-casual-clothes.glb'
import friendM from './models/realistic-young-asian-man.glb'
import friendF from './models/realistic-young-asian-woman.glb'
const cache=new Map()
const smooth=(v,a,b)=>T.MathUtils.smoothstep(v,a,b)
// The four bundled Mint assets are single-mesh GLBs with uncompressed buffers.
function load(bytes){
 if(cache.has(bytes))return cache.get(bytes)
 const len=new DataView(bytes.buffer,bytes.byteOffset).getUint32(12,true)
 const data=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+len)))
 const buffer=i=>{
 const v=data.bufferViews[i],start=28+len+v.byteOffset
 return bytes.slice(start,start+v.byteLength).buffer
 }
 const geo=new T.BufferGeometry()
 for(const [i,k] of ['position','normal','uv'].entries())geo.setAttribute(k,new T.BufferAttribute(new Float32Array(buffer(i)),i==2?2:3))
 geo.setIndex(new T.BufferAttribute(new Uint32Array(buffer(3)),1))
 geo.translate(0,-data.accessors[0].min[1],0)
 const url=URL.createObjectURL(new Blob([buffer(data.images[0].bufferView)],{type:'image/jpeg'}))
 const map=new T.TextureLoader().load(url,()=>URL.revokeObjectURL(url))
 map.flipY=false;map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshStandardMaterial({map,roughness:.9})
 const pos=geo.attributes.position,indices=[],weights=[]
 // Blend each limb with its parent around hips, shoulders, knees and elbows.
 for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),y=pos.getY(i),side=x>0?1:0
 const arm=smooth(Math.abs(x),.146+.043*y,.196+.038*y)*smooth(y,.65,.88)*(1-smooth(y,1.47,1.63))
 const leg=(1-arm)*(1-smooth(y,.79,1.04)),knee=1-smooth(y,.41,.62),elbow=1-smooth(y,1.09,1.33)
 if(arm>0){
 indices.push(0,1+side,3+side,5+side);weights.push(1-arm-leg,arm*(1-elbow),arm*elbow,leg)
 }else{
 indices.push(0,5+side,7+side,9);const head=smooth(y,1.56,1.7)
 weights.push(1-leg-head,leg*(1-knee),leg*knee,head)
 }
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 const result={geo,material}
 cache.set(bytes,result);return result
}
export function human(female,friend){
 const {geo,material}=load(friend==='dead'?dead:friend?(female?friendF:friendM):(female?woman:man))
 const body=new T.SkinnedMesh(geo,material),base=new T.Bone()
 const bones=[base]
 body.add(base)
 for(let i=1;i<=9;i++){
 const b=new T.Bone(),s=i%2?-1:1
 if(i<=2)b.position.set(.226*s,1.51,0)
 else if(i<=4)b.position.set(.03*s,-.31,0)
 else if(i<=6)b.position.set(.105*s,.94,0)
 else if(i<=8)b.position.set(0,-.43,.02)
 else b.position.set(0,1.58,0)
 bones.push(b);(i==3||i==4||i==7||i==8?bones[i-2]:base).add(b)
 }
 body.bind(new T.Skeleton(bones));body.frustumCulled=false
 return {body,arms:bones.slice(1,3),legs:bones.slice(5,7),elbows:bones.slice(3,5),knees:bones.slice(7,9),head:bones[9]}
}
// Local first person mesh uses the character's own trousers and shoes.
export function lowerBody(female,friend){
 const a=human(female,friend)
 const g=a.body.geometry.clone(),p=g.attributes.position,idx=g.index
 const keep=[]
 for(let i=0;i<idx.count;i+=3){
 const tri=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)]
 if(tri.every(j=>p.getY(j)<1.14&&(p.getY(j)<.72||Math.abs(p.getX(j))<.224)))keep.push(...tri)
 }
 g.setIndex(keep)
 a.body.geometry=g
 return a
}
