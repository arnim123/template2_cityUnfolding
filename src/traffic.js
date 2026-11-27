import { Vector3, CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { riverPath, avenuePath } from './cartography.js'
import { card, joint, paper } from './model.js'
import { INK, sheet, fill, circle, grain } from './print.js'

const screenPoint=new Vector3()

// Sample the very same curves used by the printed plate once, in map units.
function track(d){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d',d)
  const length=path.getTotalLength(),steps=Math.ceil(length*8)
  return {length,points:Array.from({length:steps+1},(_,i)=>path.getPointAtLength(i*length/steps))}
}
function car(parent,ink){
  const sides=sheet(128,54,(c,w,h)=>{
    fill(c,0,0,w,h,ink)
    fill(c,42,6,22,15,INK.cream);fill(c,68,6,20,15,INK.cream)
    fill(c,45,8,16,10,INK.blue);fill(c,71,8,14,10,INK.blue)
    fill(c,3,32,122,2,INK.cream)
    for(const x of [25,103]){circle(c,x,45,8,INK.navy);circle(c,x,45,3,'#dfd4b7')}
    grain(c,w,h)
  })
  const ridge=[[-.40,.15],[-.23,.17],[-.13,.295],[.15,.295],[.24,.17],[.39,.14]]
  for(const side of [-1,1]){
    const flank=paper(parent,[[-.40,.025],[.39,.025],...ridge.slice().reverse()],sides,.012)
    flank.position.z=side*.145
  }
  for(let i=1;i<ridge.length;i++){
    const [x,y]=ridge[i-1],[nx,ny]=ridge[i],dx=nx-x,dy=ny-y
    const face=card(parent,Math.hypot(dx,dy),.29,i===2||i===4?INK.blue:i===3?INK.cream:ink,.012)
    face.position.set((x+nx)/2,(y+ny)/2,.145)
    face.rotation.order='ZXY';face.rotation.x=-Math.PI/2;face.rotation.z=Math.atan2(dy,dx)
  }
  for(const [x,y] of [ridge[0],ridge.at(-1)]){
    const end=card(parent,.29,y-.025,ink,.012);end.position.set(x,.025,0);end.rotation.y=Math.PI/2
  }
}
function contactShadow(root,w,h){
  const print=sheet(96,64,(c,a,b)=>{
    c.scale(a/2,b/2);c.translate(1,1)
    const fade=c.createRadialGradient(0,0,.15,0,0,1)
    fade.addColorStop(0,'rgba(55,44,32,.26)');fade.addColorStop(.70,'rgba(55,44,32,.18)');fade.addColorStop(1,'rgba(55,44,32,0)')
    fill(c,-1,-1,2,2,fade)
  })
  const mesh=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map:new CanvasTexture(print),transparent:true,depthWrite:false}))
  mesh.position.set(.065,.006,-.04);mesh.rotation.x=-Math.PI/2
  mesh.userData.plate={outline:[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],box:[-w/2,-h/2,w,h],print,backPrint:print,thickness:0}
  mesh.userData.contactShadow=true;root.add(mesh);return mesh
}
export class StreetTraffic {
  constructor(bands,boat){
    this.bands=bands;this.boat=boat;this.berth=boat.parent
    this.parked=boat.position.clone();this.bearing=boat.rotation.y
  }
  create(){
    const water=track(riverPath),road=track(avenuePath)
    const add=(root,track,distance,speed,radius)=>{
      root.userData.radius=radius
      const shadow=contactShadow(root,radius*2.08,radius*.94)
      root.traverse(m=>{if(m.isMesh){m.userData.traveller=root;m.castShadow=false}})
      return {root,track,distance,speed,shadow}
    }
    const makeCar=(ink,at,speed)=>{
      const root=joint(this.bands[0].group)
      car(root,ink);return add(root,road,at,speed,.54)
    }
    this.actors=[add(this.boat,water,7.6,.30,1.12),makeCar(INK.red,13.7,.74),makeCar(INK.gold,46.6,-.59)]
  }
  show(enabled){
    if(!this.actors){if(!enabled)return;this.create()}
    this.actors.forEach((actor,i)=>{
      actor.root.visible=enabled||i===0;actor.shadow.visible=enabled
      if(enabled)this.place(actor)
    })
    this.boat.traverse(m=>{if(m.isMesh&&!m.userData.contactShadow)m.castShadow=!enabled})
    if(!enabled){
      this.berth.add(this.boat);this.boat.position.copy(this.parked);this.boat.rotation.y=this.bearing
    }
  }
  place({root,track,distance,speed}){
    const index=distance/track.length*(track.points.length-1),i=Math.floor(index),t=index-i
    const a=track.points[i],b=track.points[i+1],x=a.x+(b.x-a.x)*t,z=a.y+(b.y-a.y)*t
    const band=this.bands.find(b=>x<b.x+b.width)||this.bands.at(-1)
    if(root.parent!==band.group)band.group.add(root)
    root.position.set(x-band.x,.014,z)
    root.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x)+(speed<0?Math.PI:0)
    root.updateWorldMatrix(true,true)
  }
  advance(dt,camera){
    let moved=false
    for(const actor of this.actors){
      screenPoint.setFromMatrixPosition(actor.root.matrixWorld).project(camera)
      if(Math.abs(screenPoint.x)>1.10||Math.abs(screenPoint.y)>1.10)continue
      actor.distance+=dt*actor.speed
      const margin=actor.root===this.boat?3.3:1.7
      if(actor.distance<margin||actor.distance>actor.track.length-margin){
        actor.speed=-actor.speed;actor.distance=Math.max(margin,Math.min(actor.track.length-margin,actor.distance))
      }
      this.place(actor);moved=true
    }
    return moved
  }
}
