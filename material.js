import * as T from 'three'
import bark from './bark_brown_02.jpg'
import ground from './forest_ground_04.jpg'
import plate from './metal_plate.jpg'
function surface(url,color,x,y,metalness=0){
 const map=new T.TextureLoader().load(url)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.repeat.set(x,y)
 return new T.MeshStandardMaterial({map,color,metalness,roughness:metalness?.42:.96,bumpMap:map,bumpScale:.18})
}
export const soil=surface(ground,0xb7e3de,4,.57),trunk=surface(bark,0x9ea6ad,2,3),deckMetal=surface(plate,0x62788e,4,2,.46),alloy=surface(plate,0x9cb8c6,1,1,.38)
function texture(mode){
 const c=document.createElement('canvas');c.width=512;c.height=1024
 const g=c.getContext('2d')
 function r(col,...rect){g.fillStyle=col;g.fillRect(...rect)}
 if(mode=='city'){
 r('#111923',0,0,512,1024)
 for(let y=0;y<1024;y+=16){
 let zone=Math.random()
 for(let x=0;x<512;x+=16){
 let a=Math.random()
 r(a<.18&&zone>.2?(a>.06?'#6199b0':'#ffbc75'):'#193346',x,y,14,11)
 r('#061627',x,y,1,10)
 }
 }
 for(let x=0;x<512;x+=128){r('#435364',x,0,6,1024);r('#06111b',x+5,0,5,1024)}
 }else{
 r('#192b3c',0,0,512,1024)
 for(let y=0;y<1024;y+=256)for(let x=0;x<512;x+=256){
 r('#344959',x+3,y+3,250,250)
 r('#546578',x+5,y+5,244,2)
 for(let k=0;k<6;k++)r('#0c1e31',x+20,y+38+k*6,73,3)
 r('#102231',x+20,y+110,215,100)
 r('#243644',x+23,y+113,209,94)
 r('#8eedff',x+125,y+20,96,3)
 for(let i=0;i<9;i++)r('#dc8d36',x+178+i*6,y+226,3,6)
 for(let j=0;j<13;j++)r('#0b1b26',x+30+j*14,y+120,2,80)
 }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 if(mode=='city')map.repeat.set(1,2)
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:mode=='city'?.92:.18,roughness:.5,metalness:.52})
}
export const windows=texture('city'),paneling=texture('lab')
