// Orthographic plate renderer for browsers without a WebGL context. It reads the
// same world matrices, moving creases and artwork as the WebGL renderer.
import { Vector3, Matrix3, Matrix4, Frustum } from 'three'
import { INK } from './print.js'

const pt=new Vector3(),normal=new Vector3(), sun=new Vector3(-16,21,11).normalize()
const normalMatrix=new Matrix3()
export class PaperRenderer {
  constructor(canvas){
    this.domElement=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.ratio=1
    this.base=document.createElement('canvas');this.frustum=new Frustum();this.matrix=new Matrix4()
  }
  setPixelRatio(v){this.ratio=v}
  setSize(w,h){this.w=w;this.h=h;this.domElement.width=Math.round(w*this.ratio);this.domElement.height=Math.round(h*this.ratio)}
  project(x,y,z,object){
    pt.set(x,y,z);if(object)pt.applyMatrix4(object.matrixWorld);pt.project(this.camera)
    return [(pt.x+1)*this.w/2,(1-pt.y)*this.h/2,pt.z]
  }
  path(vertices){
    const c=this.ctx;c.beginPath();vertices.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
  }
  face(coords,uv,print,shade,tile){
    const c=this.ctx
    this.path(coords)
    if(typeof print!=='object'||!uv){c.fillStyle=typeof print==='string'?print:INK.cream;c.fill()}
    else{
      const [[x,y],[bx,by],[dx,dy]]=uv
      c.save();c.clip();c.transform((bx-x)/print.width,(by-y)/print.width,(dx-x)/print.height,(dy-y)/print.height,x,y)
      if(tile){c.scale(1/tile[0],1/tile[1]);c.fillStyle=c.createPattern(print,'repeat');c.fillRect(0,0,print.width*tile[0],print.height*tile[1])}
      else c.drawImage(print,0,0)
      c.restore()
    }
    if(shade>.003){this.path(coords);c.fillStyle='rgba(52,43,31,'+shade+')';c.fill()}
  }
  paintPlate(m){
    const p=m.userData.plate,[x,y,w,h]=p.box
    const vertices=p.outline.map(q=>this.project(q[0],q[1],0,m))
    const edges=p.outline.map(q=>this.project(q[0],q[1],-p.thickness,m))
    normal.set(0,0,1).applyMatrix3(normalMatrix.getNormalMatrix(m.matrixWorld)).normalize()
    const front=normal.dot(this.view)>0
    const f=front?vertices:edges,b=front?edges:vertices
    for(let i=0;i<f.length;i++){const j=(i+1)%f.length;this.path([f[i],f[j],b[j],b[i]]);this.ctx.fillStyle='#d5c19b';this.ctx.fill()}
    const zp=front?0:-p.thickness
    const tx=[this.project(x,y+h,zp,m),this.project(x+w,y+h,zp,m),this.project(x,y,zp,m)]
    const dark=Math.max(0,.235-normal.dot(sun)*.32)+(m.userData.tone||0)
    this.face(f,tx,front?p.print:p.backPrint,dark,m.userData.tile)
    if(front&&m.userData.shadowsFrom)this.panelShadows(m,normal.clone(),f)
  }
  panelShadows(receiver,n,boundary){
    const incidence=n.dot(sun)
    if(incidence<.06)return
    const origin=new Vector3().setFromMatrixPosition(receiver.matrixWorld),c=this.ctx
    c.save();this.path(boundary);c.clip();c.beginPath()
    for(const caster of receiver.userData.shadowsFrom){
      const coords=caster.userData.plate.outline.map(([x,y])=>{
        const v=new Vector3(x,y,0).applyMatrix4(caster.matrixWorld)
        const distance=v.clone().sub(origin).dot(n)
        v.addScaledVector(sun,-Math.max(0,distance)/incidence)
        return this.project(v.x,v.y,v.z)
      })
      let area=0
      coords.forEach(([x,y],i)=>{const q=coords[(i+1)%coords.length];area+=x*q[1]-q[0]*y})
      if(area<0)coords.reverse()
      coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
    }
    c.fillStyle='rgba(42,35,25,.15)';c.shadowColor='rgba(52,42,28,.34)';c.shadowBlur=4*this.ratio;c.fill();c.restore()
  }
  triangles(m){
    const g=m.geometry,p=g.attributes.position,ts=[]
    for(let n=0;n<(g.index?g.index.count:p.count);n+=3){
      const ids=[0,1,2].map(i=>g.index?g.index.array[n+i]:n+i)
      const xyz=ids.map(i=>this.project(p.getX(i),p.getY(i),p.getZ(i),m))
      const area=(xyz[1][0]-xyz[0][0])*(xyz[2][1]-xyz[0][1])-(xyz[1][1]-xyz[0][1])*(xyz[2][0]-xyz[0][0])
      if(area>=0&&m.material.side!==2)continue
      const mat=Array.isArray(m.material)?m.material[0]:m.material
      const nrm=g.attributes.normal
      normal.set(nrm?.getX(ids[0])||0,nrm?.getY(ids[0])||1,nrm?.getZ(ids[0])||0).applyMatrix3(normalMatrix.getNormalMatrix(m.matrixWorld)).normalize()
      let transform=null
      const texture=mat.map?.image
      if(texture&&g.attributes.uv){
        const uv=ids.map(i=>[g.attributes.uv.getX(i),1-g.attributes.uv.getY(i)])
        const du1=uv[1][0]-uv[0][0],du2=uv[2][0]-uv[0][0],dv1=uv[1][1]-uv[0][1],dv2=uv[2][1]-uv[0][1]
        const det=du1*dv2-du2*dv1
        if(Math.abs(det)>1e-7){
          const axes=[0,1].map(k=>{
            const a=((xyz[1][k]-xyz[0][k])*dv2-(xyz[2][k]-xyz[0][k])*dv1)/det
            const b=(du1*(xyz[2][k]-xyz[0][k])-du2*(xyz[1][k]-xyz[0][k]))/det
            return [xyz[0][k]-a*uv[0][0]-b*uv[0][1],a,b]
          })
          transform=[[axes[0][0],axes[1][0]],[axes[0][0]+axes[0][1],axes[1][0]+axes[1][1]],[axes[0][0]+axes[0][2],axes[1][0]+axes[1][2]]]
        }
      }
      ts.push({xyz,uv:transform,col:texture||'#'+mat.color.getHexString(),depth:(xyz[0][2]+xyz[1][2]+xyz[2][2])/3,shade:Math.max(0,.20-Math.abs(normal.dot(sun))*.22)})
    }
    ts.sort((a,b)=>b.depth-a.depth)
    for(const t of ts)this.face(t.xyz,t.uv,t.col,t.shade)
  }
  shadow(meshes,groundY,amount,opacity,blur){
    const c=this.ctx;c.save();c.fillStyle='rgba(56,43,29,'+(opacity*.76)+')';c.shadowColor='rgba(56,43,29,'+(opacity*1.35)+')';c.shadowBlur=blur*this.ratio*1.8;c.beginPath()
    for(const m of meshes){
      const p=m.userData.plate
      if(!p||!m.castShadow)continue
      const pts=p.outline.map(([x,y])=>{
        pt.set(x,y,0).applyMatrix4(m.matrixWorld)
        const sy=groundY(pt.x),height=Math.max(0,pt.y-sy)
        return this.project(pt.x+height*.78*amount,sy+.001,pt.z-height*.52*amount)
      })
      let area=0
      pts.forEach(([x,y],i)=>{const q=pts[(i+1)%pts.length];area+=x*q[1]-q[0]*y})
      if(area<0)pts.reverse()
      pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
    }
    c.fill();c.restore()
  }
  render(scene,cam,geometryChanged=true){
    if(geometryChanged||!this.ordered){
      this.prepare(scene,cam)
    }
    const c=this.ctx
    c.setTransform(1,0,0,1,0,0);c.drawImage(this.base,0,0)
    c.setTransform(this.ratio,0,0,this.ratio,0,0)
    for(const m of this.ordered)this.drawMesh(m)
    if(this.travellers.size)this.paintTraffic()
  }
  depth(m){
    const group=m.userData.paintGroup
    if(group){
      pt.set(0,.8,-.5).applyMatrix4(group.matrixWorld).project(this.camera)
      return pt.z-(m.userData.layer||0)*.000016
    }
    const b=m.userData.plate?.box
    pt.set(b?b[0]+b[2]*.5:0,b?b[1]+b[3]*.5:0,0).applyMatrix4(m.matrixWorld).project(this.camera)
    return pt.z
  }
  paintTraffic(){
    const c=this.ctx,scale=this.h/(this.camera.top-this.camera.bottom)
    const actors=[...this.travellers].map(([root,meshes])=>({root,meshes,point:this.project(0,.15,0,root)}))
    actors.sort((a,b)=>b.point[2]-a.point[2])
    for(const {root,meshes,point:[x,y,z]} of actors){
      const r=root.userData.radius*scale+2
      if(x+r<0||x-r>this.w||y+r<0||y-r>this.h)continue
      meshes.sort((a,b)=>Number(!!b.userData.contactShadow)-Number(!!a.userData.contactShadow)||this.depth(b)-this.depth(a))
      c.save();c.beginPath();c.rect(x-r,y-r,2*r,2*r);c.clip()
      for(const mesh of meshes)this.drawMesh(mesh)
      // Only re-ink the pieces that overlap this tiny patch in front of the car or boat.
      for(const ink of this.occluders){
        if(ink.z<z&&Math.abs(ink.x-x)<ink.r+r&&Math.abs(ink.y-y)<ink.r+r)this.drawMesh(ink.mesh)
      }
      c.restore()
    }
  }
  drawMesh(m){if(m.userData.plate)this.paintPlate(m);else this.triangles(m)}
  prepare(scene,cam){
    this.camera=cam
    this.view=cam.getWorldDirection(new Vector3()).negate()
    this.frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    const output=this.ctx
    if(this.base.width!==this.domElement.width||this.base.height!==this.domElement.height){
      this.base.width=this.domElement.width;this.base.height=this.domElement.height
    }
    const c=this.base.getContext('2d',{alpha:false})
    this.ctx=c;c.setTransform(this.ratio,0,0,this.ratio,0,0);c.fillStyle='#bd966c';c.fillRect(0,0,this.w,this.h)
    const sheets=[],objects=[],table=[],desks=[]
    this.travellers=new Map()
    scene.traverseVisible(m=>{
      if(!m.isMesh)return
      const actor=m.userData.traveller
      if(actor&&scene.userData.traffic&&!this.focusRoot){
        if(!this.travellers.has(actor))this.travellers.set(actor,[])
        this.travellers.get(actor).push(m);return
      }
      if(!this.frustum.intersectsObject(m))return
      if(m.userData.kind==='table')table.push(m)
      else if(m.userData.kind==='sheet')sheets.push(m)
      else if(m.userData.kind==='desk')desks.push(m)
      else objects.push(m)
    })
    const draw=m=>this.drawMesh(m)
    table.forEach(draw)
    this.shadow(sheets,scene.userData.tableGround||(()=>-.18),1,.23,5)
    sheets.forEach(draw)
    const surface=scene.userData.ground||(()=>.11)
    this.shadow(objects,surface,1,.22,3.4)
    this.shadow(objects,surface,.10,.12,2.2)
    this.shadow(desks,scene.userData.tableGround||(()=>-.18),1,.22,2)
    this.ordered=[...objects,...desks].map(m=>({m,key:this.depth(m)})).sort((a,b)=>b.key-a.key).map(o=>o.m)
    if(this.travellers.size){
      const scale=this.h/(cam.top-cam.bottom)
      this.occluders=this.ordered.map(mesh=>{
        const sphere=mesh.geometry.boundingSphere
        pt.copy(sphere.center).applyMatrix4(mesh.matrixWorld).project(cam)
        return {mesh,x:(1+pt.x)*this.w/2,y:(1-pt.y)*this.h/2,z:this.depth(mesh),
          r:sphere.radius*mesh.matrixWorld.getMaxScaleOnAxis()*scale+1}
      })
    }
    if(this.focusRoot){
      this.foreground=this.ordered.filter(m=>m.userData.paintGroup===this.focusRoot)
      this.ordered=this.ordered.filter(m=>m.userData.paintGroup!==this.focusRoot)
    }
    // On a still camera, only the display print and the sheets in front of it
    // need repainting. Keep everything behind those sheets on the backing canvas.
    const first=this.ordered.findIndex(m=>m.userData.livePrint)
    const fixed=this.ordered.splice(0,first<0?this.ordered.length:first)
    fixed.forEach(draw)
    this.ctx=output
  }
  renderFocused(scene,cam,root,amount){
    this.focusRoot=root;this.render(scene,cam,true);this.focusRoot=null
    this.soft??=document.createElement('canvas')
    const w=Math.max(1,Math.round(this.w/4)),h=Math.max(1,Math.round(this.h/4))
    if(this.soft.width!==w||this.soft.height!==h){this.soft.width=w;this.soft.height=h}
    this.soft.getContext('2d').drawImage(this.domElement,0,0,w,h)
    const c=this.ctx;c.save();c.globalAlpha=amount;c.drawImage(this.soft,0,0,this.w,this.h)
    c.globalAlpha=amount*.14;c.fillStyle='#1f2430';c.fillRect(0,0,this.w,this.h);c.restore()
    for(const mesh of this.foreground)this.drawMesh(mesh)
  }
}
