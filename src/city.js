import * as THREE from 'three'
import { mapPlate, woodPlate, sites, mapWidth, mapDepth, mapFront, legendLinks } from './cartography.js'
import { joint, paper, card, material, tree, models } from './model.js'
import { mainProjects } from './portfolio.js'
import { INK, sheet, type, fill, grain, ease, phase, clamp } from './print.js'
import { PaperRenderer } from './software.js'
import { PaperRally } from './game.js'
import { StreetFocus } from './focus.js'
import { MapExplorer, overviewCamera, mixCamera } from './explore.js'
import { StreetTraffic } from './traffic.js'

export const stops=[...mainProjects.map(p=>p.stop),1]
const pullbackStart=.925
const zoneEnds=mainProjects.slice(1).map(p=>(p.arrival[0]+p.arrival[1])/2).concat(.972)
export const zones=p=>{const i=zoneEnds.findIndex(end=>p<end);return i<0?mainProjects.length:i}
const mix=THREE.MathUtils.lerp
const vec=new THREE.Vector3()
const foldPattern=[.14,-.026,.058,-.069,.049]
function pencil(scene,x,z) {
  const g=joint(scene,x,-.068,z)
  g.rotation.y=.045
  const add=(geometry,paint,pos)=>{
    const m=new THREE.Mesh(geometry,material(paint));m.rotation.z=-Math.PI/2;m.position.x=pos;m.castShadow=true;m.receiveShadow=true;m.userData.kind='desk';g.add(m);return m
  }
  const body=add(new THREE.CylinderGeometry(.112,.112,5.0,6,1),INK.blue,.1)
  body.rotation.x=.52
  add(new THREE.CylinderGeometry(.111,.021,.43,6), '#d5b185',-2.615)
  add(new THREE.ConeGeometry(.031,.12,6),'#41423a',-2.87).rotation.z=Math.PI/2
  add(new THREE.CylinderGeometry(.113,.113,.34,16),'#b7ae91',2.77)
  for(let i=0;i<4;i++)add(new THREE.CylinderGeometry(.118,.118,.022,16),'#e0ceb0',2.62+i*.085)
  add(new THREE.CylinderGeometry(.106,.109,.27,12),'#bf7764',3.065)
  const stamp=sheet(580,64,(c,w,h)=>{fill(c,0,0,w,h,INK.blue);type(c,'F O L D E D   C I T Y     •     2 B',w/2,h/2,32,'#efdfba')})
  const brand=card(g,1.93,.118,stamp,.002)
  brand.rotation.x=-Math.PI/2;brand.position.set(.35,.109,.055);brand.userData.kind='desk'
}
function deskClip(parent,x,z){
  const r=joint(parent,x,.105,z);r.rotation.y=.17
  const coords=[[.19,0,-.76],[.19,0,.49],[.14,0,.60],[0,0,.66],[-.18,0,.61],[-.235,0,.47],[-.235,0,-.66],[-.18,0,-.81],[-.04,0,-.86],[.10,.02,-.79],[.132,.025,-.67],[.126,.02,.32]]
  const curve=new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p)))
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,62,.024,6,false),new THREE.MeshStandardMaterial({color:'#777b75',metalness:.6,roughness:.36}))
  mesh.castShadow=true;mesh.receiveShadow=true;r.add(mesh)
}
function paperBoat(parent){
  parent.rotation.y=.29
  const hull=sheet(460,110,(c,w,h)=>{
    fill(c,0,0,w,h,'#e9ddbd');fill(c,0,h*.62,w,h*.38,INK.blue)
    fill(c,0,h*.55,w,3,INK.blue);grain(c,w,h)
  })
  const outline=[[-.84,.36],[-.47,.018],[.48,.018],[.85,.39],[.26,.24],[-.22,.23]]
  for(const side of [-1,1]){
    const half=paper(parent,outline,hull,.014)
    half.position.z=side*.076;half.rotation.x=side*.31;half.userData.twoSided=true
  }
  const fold=paper(parent,[[-.47,.19],[.035,.94],[.035,.22]],'#eee2c4',.018)
  fold.rotation.y=-.31
  const sail=paper(parent,[[.035,.22],[.035,.94],[.59,.21]],'#c87e59',.018)
  sail.rotation.y=.36;sail.userData.twoSided=true
}
function littleBench(parent,x,z,rot){
  const b=joint(parent,x,.018,z);b.rotation.y=rot
  for(const a of [-.32,.32]){
    const leg=card(b,.072,.198,INK.navy,.05);leg.position.x=a
  }
  const slats=sheet(320,95,(c,w,h)=>{fill(c,0,0,w,h,'#bab18c');for(let i=0;i<4;i++)fill(c,0,5+i*24,w,3,'#766f56');grain(c,w,h)})
  const seat=card(b,.89,.27,slats,.031);seat.position.set(0,.19,.15);seat.rotation.x=-Math.PI/2
  const back=card(b,.89,.19,slats,.027);back.position.set(0,.28,-.11);back.rotation.x=-.13
}
export class FoldedCity {
  constructor(host, motion, onState, onHover, game=new PaperRally()){
    this.host=host;this.motion=motion;this.onState=onState;this.progress=0;this.active=true;this.dirty=true;this.last=0;this.game=game
    this.onHover=onHover;this.passage=null;this.exploreMix=0;this.inView=true
    this.gameState='ready';this.fold=[];this.reducedFocus=null
    this.filmRunning=false;this.filmTime=0
    let canvas=document.createElement('canvas')
    try{
      this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})
      this.renderer.shadowMap.enabled=true
      this.renderer.shadowMap.type=THREE.PCFShadowMap
      this.renderer.outputColorSpace=THREE.SRGBColorSpace
      this.renderer.shadowMap.autoUpdate=false
      this.webgl=true
    }catch{
      canvas=document.createElement('canvas');this.renderer=new PaperRenderer(canvas);this.webgl=false
    }
    host.dataset.renderer=this.webgl?'webgl':'paper'
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label','An illustrated street map on a wooden table. Scroll to unfold '+mainProjects.map(p=>p.title).join(', ')+'.')
    host.replaceChildren(canvas)
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#c3a079')
    this.camera=new THREE.OrthographicCamera(-9,9,4,-4,.1,160)
    this.scene.add(new THREE.HemisphereLight('#fff9e9','#dbcbac',1.87))
    const sun=new THREE.DirectionalLight('#fff2d8',2.17)
    sun.position.set(-16,21,11);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
    Object.assign(sun.shadow.camera,{left:-21,right:21,top:16,bottom:-16,near:.5,far:69})
    sun.shadow.normalBias=.008;sun.shadow.bias=-.00013;sun.shadow.radius=4
    this.scene.add(sun)
    this.scene.children.filter(o=>o.isLight).forEach(light=>light.layers.enableAll())
    const wood=woodPlate(),table=card(this.scene,86,55,wood,.12)
    table.position.set(0,-.18,27.5);table.rotation.x=-Math.PI/2;table.userData.kind='table';table.castShadow=false
    table.userData.tile=[4.7,6.4]
    const grainMap=material(wood).map
    grainMap.wrapS=grainMap.wrapT=THREE.RepeatWrapping;grainMap.repeat.set(...table.userData.tile)
    const map=mapPlate()
    let first=-16;this.bands=[]
    for(const width of [2.7,9.3,8,8.3,3.7]){
      const offset=(first+16)/mapWidth*map.width
      const tex=sheet(Math.round(width/mapWidth*map.width),map.height,(c,w,h)=>{
        c.drawImage(map,offset,0,w,h,0,0,w,h)
        const edge=c.createLinearGradient(0,0,40,0)
        edge.addColorStop(0,'rgba(252,245,220,.65)');edge.addColorStop(.08,'rgba(117,100,71,.17)');edge.addColorStop(1,'rgba(133,114,83,0)')
        fill(c,0,0,40,h,edge)
        const shade=c.createLinearGradient(w-37,0,w,0)
        shade.addColorStop(0,'rgba(107,91,67,0)');shade.addColorStop(1,'rgba(107,91,67,.14)');fill(c,w-37,0,37,h,shade)
      })
      const band=joint(this.scene);const page=card(band,width,mapDepth,tex,.064)
      page.rotation.x=-Math.PI/2;page.position.set(width/2,0,mapFront);page.userData.kind='sheet'
      this.bands.push({group:band,x:first,width});first+=width
    }
    const anchored=(x,z)=>{
      const band=this.bands.find(b=>x<b.x+b.width)||this.bands.at(-1)
      return joint(band.group,x-band.x,0,z)
    }
    this.buildings=mainProjects.map(p=>models[p.model](anchored(p.position.x,p.position.z),p))
    this.pickRoots=this.buildings.map(b=>b.root)
    this.cinemaIndex=this.buildings.findIndex(b=>b.film)
    this.cinema=this.buildings[this.cinemaIndex]
    this.bookshopIndex=this.buildings.findIndex(b=>b.jackets)
    this.arcadeIndex=this.buildings.findIndex(b=>b.screen)
    this.arcade=this.buildings[this.arcadeIndex]
    this.refreshGame()
    // Keep attached ink layers together in the software painter as well.
    this.buildings.forEach((b,index)=>{
      b.root.userData.index=index
      let i=0
      b.root.traverse(m=>{
        if(!m.isMesh)return
        m.layers.enable(index+1);m.userData.paintGroup=b.root
        if(m.userData.layer!==undefined)return
        if(!m.userData.plate)m.userData.layer=1
        else if(m.name==='Roof panel')m.userData.layer=2
        else if(m.parent===b.root)m.userData.layer=0
        else m.userData.layer=5+(i++)*.12
      })
    })
    for(const [x,z,s,pine] of [
      [-13.41,2.85,.82,0],[-14.3,1.21,.81,1],[-12.98,-1.71,.81,0],[-11.68,-2.76,.68,1],[-10.77,-2.95,.57,1],
      [-5.06,-.4,.79,0],[-3.89,-1.47,.62,1],[-4.41,-1.89,.7,1],
      [-1.36,2.43,.71,0],[-.63,3.03,.53,0],[3.55,-2.83,.73,1],[4.36,-3.11,.69,1],
      [7.03,2.66,.84,0],[7.15,3.61,.6,0],[12.17,3.41,.86,1],[12.97,2.92,.69,1],
      [7.7,-5.85,.65,0],[-14.14,-4.68,.74,1],[-7.09,5.47,.67,0],[-6.34,5.56,.45,0],
      [13.35,-8.24,.72,1],[13.53,-9.22,.72,0],[6.8,-10.2,.77,1],[6.47,-11.26,.62,0],
      [-2.79,-9.15,.80,0],[-3.42,-10.24,.69,1],[-11.86,-7.27,.72,0],[-12.5,-8.1,.70,1],
    ])tree(anchored(x,z),0,0,s,pine)
    littleBench(anchored(-12.9,3.65),0,0,-.18);littleBench(anchored(-4.45,.12),0,0,.7)
    littleBench(anchored(4.12,.06),0,0,-.25);littleBench(anchored(12.61,4.0),0,0,-.3)
    const boat=anchored(-12.31,-1.54)
    paperBoat(boat);this.traffic=new StreetTraffic(this.bands,boat)
    pencil(this.scene,-10.64,6.46)
    deskClip(anchored(-15.49,4.45),0,0)
    this.legendCorners={}
    for(const [key,{x,z,width,height}] of Object.entries(legendLinks)){
      this.legendCorners[key]=[[x,z-height/2],[x+width,z-height/2],[x,z+height/2],[x+width,z+height/2]].map(([px,pz])=>anchored(px,pz))
    }
    this.ray=new THREE.Raycaster();this.mouse=new THREE.Vector2()
    this.scene.userData.ground=x=>{
      const b=this.bands.find(b=>x<b.group.position.x+b.width*Math.cos(b.group.rotation.z))||this.bands.at(-1)
      return b.group.position.y+(x-b.group.position.x)*Math.tan(b.group.rotation.z)
    }
    this.scene.userData.tableGround=()=>table.position.y
    this.explore=new MapExplorer(this)
    this.navigate=url=>{location.hash=url}
    this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(host)
    this.visibility=new IntersectionObserver(([entry])=>{
      this.inView=entry.isIntersecting;this.lastTick=0
      if(this.inView)this.schedule()
    })
    this.visibility.observe(host)
    document.addEventListener('visibilitychange',()=>{
      this.lastTick=0;this.lastTraffic=0;this.lastFilm=0
      if(document.hidden){this.explore.cancel();cancelAnimationFrame(this.frame);this.frame=0}
      else this.schedule()
    })
    this.resize()
  }
  resize(){
    const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return
    this.mobile=window.innerWidth<700
    const ratio=Math.min(window.devicePixelRatio||1,this.mobile?1.7:1.8)
    if(w!==this.w||h!==this.h||ratio!==this.pixelRatio){
      this.w=w;this.h=h;this.pixelRatio=ratio
      this.renderer.setPixelRatio(ratio);this.renderer.setSize(w,h,false)
      if(this.passage)this.passage.sourceAspect=null
    }
    this.apply()
  }
  setProgress(p){
    const next=clamp(p)
    if(next===this.progress)return
    this.progress=next;this.apply()
  }
  setExplore(enabled,stored=null,animate=true){
    this.explore.configure(enabled,stored)
    this.traffic.show(enabled)
    this.scene.userData.traffic=enabled
    if(!animate||this.motion.matches)this.exploreMix=Number(enabled)
    this.lastTick=0;this.lastTraffic=0
    this.apply()
  }
  requestView(){this.viewChanged=true;this.dirty=true;this.schedule()}
  viewAt(aspect){
    if(this.exploreMix===1)return this.explore.camera(aspect)
    const tour=this.mapCamera(this.progress,this.tourFold,aspect)
    return this.exploreMix?mixCamera(tour,this.explore.camera(aspect),ease(this.exploreMix)):tour
  }
  updateView(){
    const aspect=this.w/this.h
    this.pose=this.viewAt(aspect)
    this.placeCamera(this.pose,aspect)
    const filmBox=this.cinema&&this.box(this.cinema.display)
    this.filmVisible=!!filmBox&&filmBox.x+filmBox.w>0&&filmBox.x<this.w&&filmBox.y+filmBox.h>0&&filmBox.y<this.h
    this.explore.projectLabels()
    this.geometryChanged=true;this.dirty=true;this.viewChanged=false
  }
  apply(){
    if(!this.w||!this.active||this.passage)return
    const p=this.progress,still=this.motion.matches
    if(still)this.exploreMix=Number(this.explore.enabled)
    this.tourFold=mainProjects.map(project=>still?1:phase(p,...project.fold))
    const fraction=ease(this.exploreMix),v=this.tourFold.map(fold=>mix(fold,1,fraction))
    this.buildings.forEach((b,i)=>{if(v[i]!==this.fold[i])b.update(v[i])})
    this.fold=v;this.current=this.explore.enabled?mainProjects.length:still?(this.reducedFocus??mainProjects.length):zones(p)
    if((v[this.cinemaIndex]<1||still)&&this.filmRunning){
      this.filmRunning=false;this.filmTime=0;this.cinema?.tick(0)
    }
    let x=-16,y=.112
    this.bands.forEach((b,i)=>{
      const release=mix(ease(phase(still?1:p,Math.max(0,i*.10-.1),.40+i*.115)),1,fraction)
      const a=foldPattern[i]*(1-.70*release)
      b.group.position.set(x,y,0);b.group.rotation.z=a;x+=b.width*Math.cos(a);y+=b.width*Math.sin(a)
    })
    this.scene.updateMatrixWorld(true)
    this.updateView()
    if(this.webgl)this.renderer.shadowMap.needsUpdate=true
    if(this.current!==this.arcadeIndex)this.pauseGame()
    this.onState(this.current,this)
    this.geometryChanged=true;this.dirty=true;this.schedule()
  }
  mapCamera(p,v,aspect){
    const still=this.motion.matches
    const portrait=this.mobile&&aspect<1.08
    const framing=(s,i)=>{
      const a=v[i]*Math.PI/2
      const halfH=s.h*.49,height=i===0?6.2:s.h+2.15
      const minWidth=i===0&&this.mobile?8.45:s.w+2.4
      const fy=height+(i===0?v[0]*.12:0)
      const yaw=i===0?-.29-.19*v[0]-.29*Math.sin(Math.PI*v[0]):i%2?.29:-.43
      const pitch=i===0?.872-.36*v[0]-.085*Math.sin(Math.PI*v[0]):.76-.20*v[i]
      return {x:s.x-.18,z:s.z-halfH*Math.cos(a)+(i===0?.14*(1-v[0]):0),y:.26+halfH*Math.sin(a),yaw,pitch,height:Math.max(fy,minWidth/aspect)}
    }
    const f=sites.map(framing)
    const end=overviewCamera(aspect,portrait)
    const blend=(a,b,t,bend)=>{
      if(t===0)return a
      if(t===1)return b
      const u=ease(t),v=1-u,out={}
      for(const k of Object.keys(a))out[k]=mix(a[k],b[k],u)
      if(bend){
        const [enterX,enterZ,leaveX,leaveZ]=bend
        out.x=v*v*v*a.x+3*v*v*u*enterX+3*v*u*u*leaveX+u*u*u*b.x
        out.z=v*v*v*a.z+3*v*v*u*enterZ+3*v*u*u*leaveZ+u*u*u*b.z
      }
      return out
    }
    let camera=f[0]
    for(let i=1;i<f.length;i++){
      const {arrival,via}=mainProjects[i]
      camera=blend(camera,f[i],phase(p,...arrival),via)
    }
    const pullback=phase(p,pullbackStart,1)
    camera=blend(camera,end,pullback)
    if(still)camera=this.reducedFocus===null?end:f[this.reducedFocus]
    // Leave room for the caption on the close-up, especially on a tall touch display.
    if(portrait){
      const inset=still?Number(this.reducedFocus!==null):1-ease(pullback)
      camera={...camera,y:camera.y-.30*inset}
    }
    return camera
  }
  placeCamera(camera,aspect,distance=42){
    const cam=this.camera,h=camera.height
    cam.left=-h*aspect/2;cam.right=h*aspect/2;cam.top=h/2;cam.bottom=-h/2
    const {yaw,pitch}=camera
    vec.set(camera.x,camera.y,camera.z)
    cam.position.set(vec.x+distance*Math.sin(yaw)*Math.cos(pitch),vec.y+distance*Math.sin(pitch),vec.z+distance*Math.cos(yaw)*Math.cos(pitch))
    cam.lookAt(vec);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  beginPassage(index){
    this.explore.cancel();this.explore.hover(-1)
    this.pauseGame();cancelAnimationFrame(this.frame);this.frame=0;this.lastTick=0
    this.passage={index,folds:[...this.fold],door:-1,fold:-1,
      departure:{...this.pose},departureAspect:this.w/this.h,
      center:new THREE.Vector3(),portal:new THREE.Vector3(),normal:new THREE.Vector3()}
  }
  drawPassage(progress,aspect,sourceAspect){
    const state=this.passage
    if(!state||!this.w)return
    const index=state.index,building=this.buildings[index],site=sites[index]
    const still=this.motion.matches
    // The camera and doors have settled by .80. Only the room opacity
    // changes after that point, so the compositor can reuse the last city frame.
    const time=still?0:Math.min(progress,.80)
    if(state.time===time&&state.aspect===aspect&&state.sourceAspect===sourceAspect&&state.still===still)return
    state.time=time;state.aspect=aspect
    const rise=ease(phase(time,0,.40))
    const fold=mix(state.folds[index],1,rise),door=ease(phase(time,.48,.80))
    const changed=state.door!==door||state.fold!==fold
    if(state.fold!==fold){building.update(fold);state.fold=fold}
    if(state.door!==door){building.openDoor?.(door);state.door=door}
    if(changed&&this.webgl)this.renderer.shadowMap.needsUpdate=true
    if(sourceAspect!==state.sourceAspect||state.still!==still){
      state.origin=Math.abs(sourceAspect-state.departureAspect)<.003?state.departure:this.viewAt(sourceAspect)
      state.sourceAspect=sourceAspect
      state.still=still
    }
    const front=ease(phase(time,0,.53)),enter=ease(phase(time,.49,.78))
    const view={...state.origin}
    if(!still){
      const center=building.facade.localToWorld(state.center.set(0,site.h*.47,0))
      const bounds=building.entrance.userData.plate?.box
      const width=bounds?bounds[2]:3.65,height=bounds?bounds[3]:1.52
      const portal=building.entrance.localToWorld(state.portal.set(0,bounds?height/2:0,.015))
      const normal=state.normal.set(0,0,1).transformDirection(building.entrance.matrixWorld)
      const framing=Math.max(site.h*.94,site.w*.90/aspect)
      for(const axis of ['x','y','z'])view[axis]=mix(mix(view[axis],center[axis],front),portal[axis],enter)
      view.yaw=mix(mix(view.yaw,-.065,front),Math.atan2(normal.x,normal.z),enter)
      view.pitch=mix(mix(view.pitch,.14,front),Math.asin(normal.y),enter)
      view.height=mix(mix(view.height,framing,front),Math.min(height*.92,width*.92/aspect),enter)
    }
    this.placeCamera(view,aspect,still?42:mix(mix(42,10,front),2.8,enter))
    this.scene.updateMatrixWorld()
    const focus=still?0:ease(phase(time,.04,.52))
    if(this.webgl){
      if(focus>0){
        this.streetFocus??=new StreetFocus()
        this.streetFocus.render(this.renderer,this.scene,this.camera,index,focus,this.w,this.h)
      }else this.renderer.render(this.scene,this.camera)
    }else if(focus>0)this.renderer.renderFocused(this.scene,this.camera,building.root,focus)
    else this.renderer.render(this.scene,this.camera,true)
  }
  endPassage(){
    if(!this.passage)return
    const {index,folds}=this.passage
    this.buildings[index].openDoor?.(0);this.buildings[index].update(folds[index])
    this.passage=null
  }
  schedule(){
    if(!this.frame&&this.active&&this.inView&&!this.passage&&!document.hidden)this.frame=requestAnimationFrame(time=>this.draw(time))
  }
  draw(time){
    this.frame=0
    if(!this.active||!this.inView||this.passage||document.hidden)return
    const dt=this.lastTick?Math.min(.064,(time-this.lastTick)/1000):1/60
    this.lastTick=time
    const explore=this.explore,goal=Number(explore.enabled)
    const moving=explore.step(dt)
    let lifted=false
    this.buildings.forEach(({root},i)=>{
      const target=explore.enabled&&explore.hovered===i?.145:0,delta=target-root.position.y
      if(delta===0)return
      root.position.y=this.motion.matches||Math.abs(delta)<.001?target:root.position.y+delta*(1-Math.exp(-18*dt))
      root.updateWorldMatrix(true,true);lifted=true
    })
    if(lifted&&this.webgl)this.renderer.shadowMap.needsUpdate=true
    if(this.exploreMix!==goal){
      this.exploreMix=clamp(this.exploreMix+Math.sign(goal-this.exploreMix)*dt/.58)
      this.apply()
    }else if(moving||lifted||this.viewChanged)this.updateView()
    let ambient=false
    if(explore.enabled&&!this.motion.matches){
      // The software painter can reuse its backing sheet between traffic frames.
      if(this.webgl||!this.lastTraffic||time-this.lastTraffic>=48){
        ambient=this.traffic.advance(this.lastTraffic?Math.min(.08,(time-this.lastTraffic)/1000):dt,this.camera)
        this.lastTraffic=time;this.trafficVisible=ambient
      }else ambient=this.trafficVisible
    }
    const film=this.fold[this.cinemaIndex]===1&&!this.motion.matches&&this.filmVisible
    const play=this.game.state==='playing'&&this.current===this.arcadeIndex
    const filmFrame=film&&(!this.lastFilm||time-this.lastFilm>=65)
    if(this.dirty||filmFrame||play||(ambient&&this.lastTraffic===time)){
      if(filmFrame){
        if(this.filmRunning&&this.lastFilm)this.filmTime=(this.filmTime+Math.min(.16,(time-this.lastFilm)*.001))%this.cinema.duration
        this.cinema.tick(this.filmTime);this.filmRunning=true
        this.lastFilm=time
      }
      if(play){
        this.game.step((time-this.last)/1000);this.refreshGame()
        if(this.gameState!==this.game.state){this.onState(this.current,this);this.gameState=this.game.state}
      }
      if(this.webgl)this.renderer.render(this.scene,this.camera)
      else this.renderer.render(this.scene,this.camera,this.geometryChanged)
      this.geometryChanged=false;this.last=time;this.dirty=false
    }
    if(film||play||ambient||lifted||explore.moving||this.exploreMix!==goal)this.schedule()
    else this.lastTick=0
  }
  refreshGame(){
    if(this.arcade){this.game.draw(this.arcade.screen);this.arcade.refresh()}
  }
  toggleGame(){
    this.game.toggle();this.refreshGame()
    this.gameState=this.game.state;this.onState(this.current,this);this.dirty=true;this.schedule()
  }
  moveGame(amount){this.game.move(this.game.paddle+amount);this.refreshGame();this.dirty=true;this.schedule()}
  pauseGame(){
    if(this.game.state!=='playing')return
    this.game.state=this.gameState='paused'
    this.refreshGame()
  }
  setActive(active){
    this.active=active
    if(active){
      if(this.passage)this.passage.time=null
      if(this.game.state!=='ready'){this.refreshGame();this.gameState=this.game.state}
      this.resize()
    }
    else{this.explore.cancel();cancelAnimationFrame(this.frame);this.frame=0;this.lastTick=0;this.lastTraffic=0;this.pauseGame()}
  }
  point(object,x=0,y=0,z=0){
    vec.set(x,y,z).applyMatrix4(object.matrixWorld).project(this.camera)
    return {x:(vec.x+1)*this.w/2,y:(1-vec.y)*this.h/2}
  }
  bounds(pts){
    const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y)
    return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}
  }
  box(object){
    const [x,y,w,h]=object.userData.plate.box
    return this.bounds([[x,y],[x,y+h],[x+w,y],[x+w,y+h]].map(([px,py])=>this.point(object,px,py,.012)))
  }
  movePointer(e){
    const r=this.host.getBoundingClientRect(),display=this.arcade.display
    const [x,y,w,h]=display.userData.plate.box
    const a=this.point(display,x,y),b=this.point(display,x+w,y),c=this.point(display,x,y+h)
    const dx=b.x-a.x,dy=b.y-a.y,ux=c.x-a.x,uy=c.y-a.y
    const det=dx*uy-dy*ux
    if(Math.abs(det)<1)return
    this.game.move(((e.clientX-r.left-a.x)*uy-(e.clientY-r.top-a.y)*ux)/det)
  }
  legendBox(key){
    const [a,b,c,d]=this.legendCorners[key].map(p=>this.point(p,0,.01,0))
    const corners=[a,b,d,c],box=this.bounds(corners)
    const polygon=corners.map(p=>(p.x-box.x)+'px '+(p.y-box.y)+'px').join(',')
    return {...box,clip:'polygon('+polygon+')'}
  }
  pick(e){
    const r=this.host.getBoundingClientRect()
    this.mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1)
    this.ray.setFromCamera(this.mouse,this.camera)
    const hits=this.ray.intersectObjects(this.pickRoots,true)
    if(!hits.length)return null
    let obj=hits[0].object
    const place=obj.userData.paintGroup?.userData,building=place?.href
    if(this.explore.enabled&&place)return {building,index:place.index}
    while(obj){
      if(obj.userData.action&&this.current===this.arcadeIndex&&this.fold[this.arcadeIndex]>.98)return {action:obj.userData.action,building}
      if(obj.userData.href)return {href:obj.userData.href,building}
      obj=obj.parent
    }return null
  }
}
