import { books, mainProjects, href } from './portfolio.js'
import { movieFrame, jacket, ease, phase, clamp } from './print.js'

const scripts=import.meta.glob('./interiors/*.js',{eager:true,query:'?url&no-inline',import:'default'})
const loaded=new Map()

// Each room is a separate classic script so hover loading also works when
// the built exhibition is opened directly from disk. Nothing registers globally.
function loadRoom(kind){
  if(loaded.has(kind))return loaded.get(kind)
  const promise=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    const url=scripts['./interiors/'+kind+'.js']
    if(!url){reject(new Error('Unknown interior '+kind));return}
    script.src=url;script.async=true
    script.onload=()=>{
      const mount=script.mountInterior;script.remove()
      if(typeof mount==='function')resolve(mount)
      else reject(new Error('Interior did not load'))
    }
    script.onerror=()=>{script.remove();reject(new Error('Interior could not be loaded'))}
    document.head.append(script)
  }).catch(error=>{loaded.delete(kind);throw error})
  loaded.set(kind,promise);return promise
}
export function warmRoom(url){
  const p=mainProjects.find(p=>href(p)===url)
  if(p)loadRoom(p.room).catch(()=>{})
}
function projectNotes(p){
  return `<details class="room-notes"><summary>Project notes</summary>
    <div class="notes-copy"><div><h3>Brief</h3><p>${p.brief}</p></div>
    <div><h3>Designer’s role</h3><p>${p.role}</p></div>
    <div><h3>Selected work</h3><p>${p.selected}</p></div>
    <div><h3>Outcome</h3><p>${p.outcome}</p></div></div></details>`
}

export class BuildingVisit {
  constructor(stage,motion,game){
    this.stage=stage;this.motion=motion;this.game=game
    this.slot=document.querySelector('#map-slot');this.layer=document.querySelector('#approach')
    this.room=document.querySelector('#interior');this.content=document.querySelector('#room-content')
    this.frame=0;this.revision=0;this.value=0
    this.observe=new ResizeObserver(()=>{if(this.city){this.measure();this.paint()}})
    this.observe.observe(this.slot);this.observe.observe(this.layer)
    motion.addEventListener('change',()=>{
      if(!this.project)return
      if(this.city?.passage)this.city.passage.sourceAspect=null
      if(!this.want||this.value<1)this.travel()
    })
  }
  enter(project,city){
    if(this.project===project){
      this.want=1;this.whenOutside=null;this.travel();return
    }
    this.reset()
    this.project=project;this.want=1;this.ready=false
    this.value=city?0:1
    this.room.dataset.room=project.room
    this.room.querySelector('.room-address').textContent=project.title+' / '+project.discipline
    this.room.hidden=false;this.room.scrollTop=0
    this.content.innerHTML='<div class="room-wait" role="status">Opening '+project.title+'…</div>'
    document.body.classList.add('visiting');document.querySelector('#home').inert=true
    if(city)this.attach(city)
    this.paint();this.mount();this.travel()
  }
  async mount(){
    const stamp=++this.revision,project=this.project
    this.ready=false;delete this.room.dataset.live
    try{
      const mount=await loadRoom(project.room)
      if(stamp!==this.revision)return
      this.view=mount(this.content,{
        project,books,href,game:this.game,motion:this.motion,movieFrame,filmTime:this.city?.filmTime??0,jacket,projectNotes
      })
    }catch{
      if(stamp!==this.revision)return
      this.content.innerHTML='<div class="room-wait" role="status">The room could not be opened. <button type="button">Try again</button></div>'
      this.content.querySelector('button').onclick=()=>this.mount()
    }
    this.ready=true;this.travel()
  }
  attach(city){
    this.city=city
    this.layer.hidden=false;this.measure()
    city.beginPassage(mainProjects.indexOf(this.project))
    this.layer.append(this.stage);this.stage.inert=true
    city.setActive(true)
  }
  measure(){
    const slot=this.slot.getBoundingClientRect(),layer=this.layer.getBoundingClientRect()
    if(!slot.width||!slot.height||!layer.width||!layer.height)return
    this.rect={x:slot.left-layer.left,y:slot.top-layer.top,sx:slot.width/layer.width,
      sy:slot.height/layer.height,aspect:layer.width/layer.height,sourceAspect:slot.width/slot.height}
  }
  exit(city,done){
    this.want=0;this.whenOutside=done;this.view?.setActive?.(false)
    delete this.room.dataset.live
    if(this.view?.time!==undefined&&city.cinema){
      city.filmTime=this.view.time;city.filmRunning=true;city.cinema.tick(city.filmTime)
    }
    if(!this.city)this.attach(city)
    else this.city.setActive(true)
    this.travel()
  }
  travel(){
    cancelAnimationFrame(this.frame);this.frame=0
    const from=this.value,to=this.want?(this.ready?1:Math.max(from,.68)):0
    if(from===to){this.paint();this.finish();return}
    const duration=(this.motion.matches?210:1400)*Math.abs(to-from),start=performance.now()
    const step=time=>{
      const u=clamp((time-start)/duration)
      this.value=u===1?to:from+(to-from)*u
      this.paint()
      if(u<1)this.frame=requestAnimationFrame(step)
      else{this.frame=0;this.finish()}
    }
    this.frame=requestAnimationFrame(step)
  }
  paint(){
    const t=this.value,still=this.motion.matches
    const opacity=still?ease(t):ease(phase(t,.68,.995))
    this.room.style.opacity=String(opacity)
    this.room.inert=!this.want||opacity<.72
    this.room.style.pointerEvents=this.room.inert?'none':'auto'
    this.room.style.setProperty('--doors',String(still?1:ease(phase(t,.64,.98))))
    if(!this.city||!this.rect)return
    const rect=this.rect,grow=still?0:ease(phase(t,0,.56))
    const sx=rect.sx+(1-rect.sx)*grow,sy=rect.sy+(1-rect.sy)*grow
    this.stage.style.transform='translate3d('+rect.x*(1-grow)+'px,'+rect.y*(1-grow)+'px,0) scale('+sx+','+sy+')'
    this.stage.style.setProperty('--map-chrome',String(1-ease(phase(t,0,.17))))
    if(this.city.active&&opacity<1){
      this.city.drawPassage(t,rect.aspect*sx/sy,rect.sourceAspect)
    }
  }
  finish(){
    if(this.want&&this.value===1&&this.ready){
      if(this.room.dataset.live)return
      this.city?.setActive(false);this.room.dataset.live='true'
      this.view?.setActive?.(true)
      this.room.focus({preventScroll:true})
    }else if(!this.want&&this.value===0){
      const done=this.whenOutside;this.reset();done?.()
    }
  }
  reset(){
    cancelAnimationFrame(this.frame);this.frame=0;this.revision++
    this.view?.dispose?.();this.view=null
    if(this.city){
      this.city.endPassage();this.slot.append(this.stage);this.stage.inert=false
      this.stage.style.removeProperty('transform');this.stage.style.removeProperty('--map-chrome')
    }
    this.project=null;this.city=null;this.whenOutside=null
    this.room.hidden=true;this.room.inert=true;delete this.room.dataset.live
    this.content.replaceChildren();this.layer.hidden=true;this.rect=null
    document.body.classList.remove('visiting');document.querySelector('#home').inert=false
  }
}
