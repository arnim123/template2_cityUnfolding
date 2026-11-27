import { mapWidth, mapDepth, mapFront, mapBack } from './cartography.js'
import { mainProjects, href } from './portfolio.js'
import { clamp } from './print.js'

const middleZ=(mapFront+mapBack)/2
const minZoom=.88,maxZoom=6
const keys=['x','z','yaw','pitch','zoom']
const turn=angle=>Math.atan2(Math.sin(angle),Math.cos(angle))

// Both the scroll finale and the free camera fit the same printed sheet.
export function overviewCamera(aspect,portrait){
  const yaw=portrait?-1.31:-.14
  const width=mapWidth*Math.abs(Math.cos(yaw))+mapDepth*Math.abs(Math.sin(yaw))
  const depth=mapDepth*Math.abs(Math.cos(yaw))+mapWidth*Math.abs(Math.sin(yaw))
  const pitch=portrait?1.02:Math.asin(clamp(width/(aspect*depth),.49,.76))
  return {x:0,y:.58,z:middleZ,yaw,pitch,height:Math.max(width/(aspect*.92),depth*Math.sin(pitch)+1.25)}
}
export function mixCamera(from,to,t){
  if(t<=0)return from
  if(t>=1)return to
  const view={}
  for(const key of ['x','y','z','height','pitch'])view[key]=from[key]+(to[key]-from[key])*t
  view.yaw=from.yaw+turn(to.yaw-from.yaw)*t
  return view
}
function bounded(pose,height,aspect){
  pose.zoom=clamp(pose.zoom,minZoom,maxZoom)
  pose.pitch=clamp(pose.pitch,.42,1.20)
  pose.yaw=turn(pose.yaw)
  // Keep the optical centre on paper, leaving room to inspect the outer lots.
  const half=height/(2*pose.zoom),ac=Math.abs(Math.cos(pose.yaw)),as=Math.abs(Math.sin(pose.yaw))
  const reach=half/Math.sin(pose.pitch)
  const insetX=Math.min(mapWidth*.27,(half*aspect*ac+reach*as)*.28)
  const insetZ=Math.min(mapDepth*.27,(half*aspect*as+reach*ac)*.28)
  pose.x=clamp(pose.x,-mapWidth/2+insetX,mapWidth/2-insetX)
  pose.z=clamp(pose.z,mapBack+insetZ,mapFront-insetZ)
  return pose
}

export class MapExplorer {
  constructor(city){
    this.city=city;this.host=city.host
    this.enabled=false;this.pointers=new Map();this.hovered=-1
    this.velocity={x:0,z:0,yaw:0,pitch:0}
    this.labels=document.createElement('div')
    this.labels.className='explore-labels';this.labels.hidden=true
    this.pins=mainProjects.map((project,i)=>{
      const pin=document.createElement('a'),number=document.createElement('span')
      pin.href=href(project);pin.dataset.exploreStop=i;pin.setAttribute('aria-label','Enter '+project.title)
      pin.style.setProperty('--place-ink',project.ink);number.textContent=project.n
      pin.append(number,project.title);this.labels.append(pin)
      return pin
    })
    this.host.append(this.labels)
    this.host.addEventListener('pointerdown',e=>this.down(e))
    this.host.addEventListener('pointermove',e=>this.move(e))
    this.host.addEventListener('pointerup',e=>this.up(e))
    this.host.addEventListener('pointercancel',()=>this.cancel())
    this.host.addEventListener('lostpointercapture',e=>{if(this.pointers.has(e.pointerId))this.cancel()})
    this.host.addEventListener('pointerleave',()=>{if(!this.pointers.size)this.hover(-1)})
    this.host.addEventListener('contextmenu',e=>{if(this.enabled)e.preventDefault()})
    this.host.addEventListener('dblclick',e=>{
      if(!this.enabled||!this.available)return
      e.preventDefault()
      if(performance.now()-(this.lastDouble??-Infinity)>450)this.doubleZoom(e.clientX,e.clientY)
    })
    // Pointer taps are arbitrated below. Native keyboard/AT link activation is immediate.
    this.labels.addEventListener('click',e=>{if(e.detail)e.preventDefault()})
    this.labels.addEventListener('focusin',e=>this.hover(Number(e.target.dataset.exploreStop)))
    this.labels.addEventListener('focusout',()=>this.hover(-1))
    this.wheel=e=>{
      if(!this.available)return
      e.preventDefault()
      if(this.nativeGesture)return
      const unit=e.deltaMode===1?16:e.deltaMode===2?this.city.h:1
      this.changeAt(e.clientX,e.clientY,Math.exp(-clamp(e.deltaY*unit,-250,250)*(e.ctrlKey?.009:.002)))
    }
    // Safari trackpads can deliver GestureEvents instead of ctrl-wheel.
    this.gesture=e=>{
      if(!this.available)return
      e.preventDefault()
      if(e.type==='gestureend'){this.nativeGesture=null;return}
      if(this.pointers.size)return
      const scale=e.scale||1,angle=(e.rotation||0)*Math.PI/180
      if(this.nativeGesture&&e.type==='gesturechange'){
        this.changeAt(e.clientX,e.clientY,scale/this.nativeGesture.scale,angle-this.nativeGesture.angle)
      }
      this.nativeGesture={scale,angle}
    }
  }
  get available(){return this.city.active&&!this.city.passage&&!document.hidden}
  base(aspect=this.city.w/this.city.h){
    return overviewCamera(aspect,this.city.mobile&&aspect<1.08)
  }
  configure(enabled,stored){
    this.cancel();this.hover(-1);this.enabled=enabled
    this.labels.hidden=!enabled
    this.host.tabIndex=enabled?0:-1
    this.host.setAttribute('aria-label',enabled?'Explore the city. Arrow keys pan, plus and minus zoom, Q and E rotate. Tab to enter a building.':'Paper city')
    const listen=enabled?'addEventListener':'removeEventListener'
    this.host[listen]('wheel',this.wheel,{passive:false})
    for(const event of ['gesturestart','gesturechange','gestureend'])this.host[listen](event,this.gesture,{passive:false})
    if(enabled){
      const home=this.base(),initial={x:home.x,z:home.z,yaw:home.yaw,pitch:home.pitch,zoom:1}
      if(stored&&keys.every(k=>Number.isFinite(stored[k])))Object.assign(initial,stored)
      this.pose=bounded(initial,home.height,this.city.w/this.city.h)
      this.goal={...this.pose}
    }
    this.host.classList.toggle('can-explore',enabled)
    this.host.style.cursor=''
  }
  snapshot(){return this.pose?{...this.pose}:null}
  camera(aspect){
    const base=this.base(aspect)
    if(!this.pose)return base
    return {...base,...this.pose,height:base.height/this.pose.zoom}
  }
  stop(){
    for(const key of Object.keys(this.velocity))this.velocity[key]=0
    if(this.pose)this.goal={...this.pose}
    this.moving=false
  }
  clearTap(){clearTimeout(this.tapTimer);this.tap=null}
  cancel(){
    this.clearTap();this.pointers.clear();this.nativeGesture=null;this.stop()
    this.host.classList.remove('dragging')
  }
  interact(){
    this.onInteract?.();this.moving=true
    if(this.city.motion.matches)this.step(0)
    this.city.requestView()
  }
  step(dt){
    if(!this.enabled||!this.moving)return false
    const still=this.city.motion.matches,goal=this.goal,pose=this.pose
    const decay=Math.exp(-10*dt),follow=still?1:1-Math.exp(-(this.pointers.size?31:17)*dt)
    if(!this.pointers.size&&!still){
      for(const key of Object.keys(this.velocity)){
        goal[key]+=this.velocity[key]*(1-decay)/10
        this.velocity[key]*=decay
      }
    }
    bounded(goal,this.base().height,this.city.w/this.city.h)
    let pending=false
    for(const key of keys){
      const error=key==='yaw'?turn(goal.yaw-pose.yaw):goal[key]-pose[key]
      if(!still&&(Math.abs(error)>.00012||Math.abs(this.velocity[key]||0)>.003)){
        pose[key]+=error*follow;pending=true
      }else pose[key]=goal[key]
    }
    pose.yaw=turn(pose.yaw)
    if(!pending){this.moving=false;if(still)this.stop();this.onRest?.()}
    return true
  }
  // An orthographic screen pixel corresponds to a fixed vector on the paper.
  // Solving it on both sides of a gesture keeps the paper under the fingers.
  offset(x,y,rect,pose){
    const scale=this.base().height/(pose.zoom*rect.height)
    const right=(x-rect.left-rect.width/2)*scale
    const forward=(y-rect.top-rect.height/2)*scale/Math.sin(pose.pitch)-.46/Math.tan(pose.pitch)
    const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw)
    return {x:right*c+forward*s,z:-right*s+forward*c}
  }
  transform(fromX,fromY,toX,toY,zoom=1,rotation=0){
    const rect=this.host.getBoundingClientRect(),goal=this.goal
    const before=this.offset(fromX,fromY,rect,goal)
    goal.zoom=clamp(goal.zoom*zoom,minZoom,maxZoom);goal.yaw=turn(goal.yaw+rotation)
    const after=this.offset(toX,toY,rect,goal)
    goal.x+=before.x-after.x;goal.z+=before.z-after.z
    bounded(goal,this.base().height,this.city.w/this.city.h)
  }
  changeAt(x,y,factor,angle=0){
    this.clearTap();this.hover(-1)
    this.transform(x,y,x,y,factor,angle);this.interact()
  }
  doubleZoom(x,y){
    this.clearTap();this.lastDouble=performance.now()
    this.changeAt(x,y,1.82)
  }
  action(action){
    if(!this.enabled||!this.available)return false
    const goal=this.goal,rect=this.host.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2
    const stride=Math.min(rect.width,rect.height)*.115
    switch(action){
      case 'zoom-in':goal.zoom*=1.27;break
      case 'zoom-out':goal.zoom/=1.27;break
      case 'left':goal.yaw-=Math.PI/12;break
      case 'right':goal.yaw+=Math.PI/12;break
      case 'pan-left':this.transform(cx,cy,cx+stride,cy);break
      case 'pan-right':this.transform(cx,cy,cx-stride,cy);break
      case 'pan-up':this.transform(cx,cy,cx,cy+stride);break
      case 'pan-down':this.transform(cx,cy,cx,cy-stride);break
      case 'reset':{
        const {x,z,yaw,pitch}=this.base()
        Object.assign(goal,{x,z,yaw,pitch,zoom:1});break
      }
      default:return false
    }
    for(const key of Object.keys(this.velocity))this.velocity[key]=0
    bounded(goal,this.base().height,this.city.w/this.city.h)
    this.clearTap();this.hover(-1);this.interact();return true
  }
  frameBuilding(i){
    const site=mainProjects[i].position,aspect=this.city.w/this.city.h
    this.stop()
    Object.assign(this.goal,{x:site.x,z:site.z-1.25,yaw:-.18,pitch:.72,
      zoom:this.base().height/Math.max(site.h*2.25,(site.w+2.8)/aspect)})
    this.hover(i);this.interact()
  }
  hit(e){
    const pin=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-explore-stop]')
    if(this.enabled&&pin)return {building:pin.hash,index:Number(pin.dataset.exploreStop)}
    return this.city.pick(e)
  }
  hover(index){
    if(this.hovered===index)return
    this.pins[this.hovered]?.classList.remove('is-hovered')
    this.hovered=index
    this.pins[index]?.classList.add('is-hovered')
    if(index>=0)this.city.onHover?.(href(mainProjects[index]))
    this.host.style.cursor=index>=0?'pointer':''
    this.city.schedule()
  }
  down(e){
    if(!this.available||(e.button!==0&&!(this.enabled&&e.button===2)))return
    const hit=this.hit(e),x=e.clientX,y=e.clientY,now=performance.now()
    const second=this.tap&&now-this.tap.time<350&&Math.hypot(x-this.tap.x,y-this.tap.y)<24
    this.clearTap()
    const p={x,y,startX:x,startY:y,travel:0,rotating:e.shiftKey||e.button===2,time:now,second,
      hit:this.enabled?hit?.building:(hit?.href||hit?.building)}
    if(hit?.building)this.city.onHover?.(hit.building)
    this.pointers.set(e.pointerId,p)
    if(this.pointers.size>1)for(const point of this.pointers.values())point.multiple=true
    if(!this.enabled)return
    this.stop();this.onInteract?.()
    if(!e.target.closest('a'))this.host.focus({preventScroll:true})
    try{this.host.setPointerCapture(e.pointerId)}catch{/* Synthetic pointer or capture lost. */}
  }
  move(e){
    if(!this.available)return
    const point=this.pointers.get(e.pointerId)
    if(!point){
      if(e.pointerType==='touch')return
      const hit=this.hit(e)
      if(this.enabled)this.hover(hit?.index??-1)
      else{
        this.host.style.cursor=hit?'pointer':''
        if(hit)this.city.onHover?.(hit.building)
        if(this.city.game.state==='playing'&&this.city.current===this.city.arcadeIndex)this.city.movePointer(e)
      }
      return
    }
    point.travel=Math.max(point.travel,Math.hypot(e.clientX-point.startX,e.clientY-point.startY))
    if(!this.enabled||(!point.multiple&&point.travel<5))return
    const was={...this.goal},x=e.clientX,y=e.clientY
    if(this.pointers.size===2){
      const other=[...this.pointers.values()].find(p=>p!==point)
      const oldX=point.x-other.x,oldY=point.y-other.y,newX=x-other.x,newY=y-other.y
      const distance=Math.hypot(oldX,oldY),nextDistance=Math.hypot(newX,newY)
      const zoom=distance>3&&nextDistance>3?nextDistance/distance:1
      const twist=turn(Math.atan2(newY,newX)-Math.atan2(oldY,oldX))
      this.transform((point.x+other.x)/2,(point.y+other.y)/2,(x+other.x)/2,(y+other.y)/2,zoom,twist)
    }else if(point.rotating||e.shiftKey){
      point.rotating=true
      this.goal.yaw=turn(this.goal.yaw-(x-point.x)*.007)
      this.goal.pitch=clamp(this.goal.pitch+(y-point.y)*.004,.42,1.20)
    }else if(this.pointers.size===1)this.transform(point.x,point.y,x,y)
    const now=performance.now(),dt=clamp((now-point.time)/1000,.016,.10)
    for(const key of Object.keys(this.velocity)){
      const diff=key==='yaw'?turn(this.goal.yaw-was.yaw):this.goal[key]-was[key]
      const cap=key==='yaw'||key==='pitch'?2.7:15
      this.velocity[key]=this.city.motion.matches||point.multiple?0:clamp(diff/dt,-cap,cap)
    }
    Object.assign(point,{x,y,time:now});this.host.classList.add('dragging')
    this.hover(-1);this.interact()
  }
  up(e){
    const point=this.pointers.get(e.pointerId);this.pointers.delete(e.pointerId)
    if(!point||!this.available)return
    if(!this.pointers.size)this.host.classList.remove('dragging')
    const now=performance.now()
    if(now-point.time>100)for(const key of Object.keys(this.velocity))this.velocity[key]=0
    if(point.multiple||point.rotating||e.shiftKey||Math.max(point.travel,Math.hypot(e.clientX-point.startX,e.clientY-point.startY))>=5)return
    const hit=this.hit(e)
    if(!this.enabled){
      if(hit?.action==='play'&&this.city.game.state==='playing'&&e.pointerType==='touch')this.city.movePointer(e)
      else if(hit&&point.hit===(hit.href||hit.building))this.city.navigate(hit.href||hit.building)
      return
    }
    if(point.second){this.doubleZoom(e.clientX,e.clientY);return}
    this.tap={x:e.clientX,y:e.clientY,time:now}
    if(hit?.building&&hit.building===point.hit){
      this.tapTimer=setTimeout(()=>{
        if(this.enabled&&this.available)this.city.navigate(hit.building)
        this.clearTap()
      },350)
    }
  }
  projectLabels(){
    if(!this.enabled||!this.city.w)return
    const opacity=clamp((this.pose.zoom-1.04)/.72)
    this.labels.style.setProperty('--pin-opacity',opacity.toFixed(3))
    this.labels.classList.toggle('readable',opacity>.45)
    this.pins.forEach((pin,i)=>{
      const {x,y}=this.city.point(this.city.buildings[i].facade,0,mainProjects[i].position.h+.09,.05)
      const visible=x>=12&&x<=this.city.w-12&&y>24&&y<this.city.h-9
      pin.hidden=!visible
      if(visible)pin.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-100%)'
    })
  }
}
