import './style.css'
import './interiors.css'
import './north-bank.css'
import { FoldedCity, stops } from './city.js'
import { projects, mainProjects, books, email, href } from './portfolio.js'
import { workPage, jacketPage, aboutPage, contactPage, resumePage } from './projects.js'
import { BuildingVisit, warmRoom } from './rooms.js'
import { PaperRally } from './game.js'
import { clamp, ease } from './print.js'

const $=s=>document.querySelector(s)
const home=$('#home'),pages=$('#pages'),stage=$('#map-stage'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const stationList=$('#station-list'),hotspots=$('#map-hotspots'),label=$('#building-label'),unfold=$('#unfold-action')
const path=()=>location.hash.replace(/^#\/?/,'').replace(/\/+$/,'')
const length=()=>Math.max(0,document.documentElement.scrollHeight-window.innerHeight)
const game=new PaperRally(),interior=new BuildingVisit(stage,motion,game)
let city,activePath=null,scrollFrame=0
let jumpFrame=0
const stored=history.state?.foldedCity
let visited=!!stored
let saved=clamp(Number(stored?.progress??history.state?.cityProgress)||0)
let focusedStop=mainProjects[stored?.stop]?stored.stop:null
if('scrollRestoration' in history)history.scrollRestoration='manual'
stationList.innerHTML=mainProjects.map((p,i)=>'<div class="station"><button class="station-jump" data-stop="'+i+'" aria-label="Visit '+p.title+' on the map"><span class="station-no">'+p.n+'</span><span><span class="station-type">'+p.discipline+'</span><span class="station-name">'+p.title+'</span></span></button><a class="station-open" href="'+href(p)+'" aria-label="Enter '+p.title+'">↗</a></div>').join('')
const stationNodes=[...document.querySelectorAll('.station')]
stationNodes.forEach((el,i)=>el.style.setProperty('--station-color',mainProjects[i].ink))
const jacketHits=books.map(p=>{
  const a=document.createElement('a');a.className='object-hit';a.href=href(p);a.hidden=true;a.dataset.label=p.title;a.setAttribute('aria-label','Read the '+p.title+' jacket case study');hotspots.append(a);return a
})
const contactHit=document.createElement('a');contactHit.className='object-hit';contactHit.href='#/contact';contactHit.dataset.label='Get in touch';contactHit.setAttribute('aria-label','Get in touch with Arnim Goyal');contactHit.hidden=true;hotspots.append(contactHit)
const emailHit=document.createElement('a');emailHit.className='object-hit';emailHit.href='mailto:'+email;emailHit.dataset.label=email;emailHit.setAttribute('aria-label','Email Arnim Goyal at '+email);emailHit.hidden=true;hotspots.append(emailHit)
const controls=document.createElement('div');controls.className='game-controls';controls.hidden=true
controls.innerHTML='<button data-game="toggle">Play sketch</button><button data-game="left" aria-label="Move paddle left">←</button><button data-game="right" aria-label="Move paddle right">→</button>'
stage.append(controls)
const overviewIndex=mainProjects.length,lastStop=overviewIndex-1
const stateLabel=$('#building-meta'),buildingTitle=$('#building-title'),actionText=$('#unfold-text')
function hitRect(el,box){
  el.style.left=box.x+'px';el.style.top=box.y+'px';el.style.width=box.w+'px';el.style.height=box.h+'px'
  if(box.clip)el.style.clipPath=box.clip
}
function sync(index,model){
  const project=mainProjects[index],overview=index===overviewIndex
  const color=project?.ink??'var(--ink)'
  label.style.setProperty('--label-color',color)
  label.href=overview?'#/contact':href(project)
  stateLabel.textContent=overview?'Map legend  /  Contact':project.n+' / '+String(overviewIndex).padStart(2,'0')+'  ·  '+project.discipline
  buildingTitle.textContent=overview?'Arnim Goyal':project.title
  label.setAttribute('aria-label',overview?'Get in touch with Arnim Goyal':'Enter '+project.title)
  stationNodes.forEach((el,i)=>{
    if(i===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')
  })
  stage.dataset.building=String(index);stage.dataset.fold=model.fold.map(n=>n.toFixed(3)).join(',')
  if(motion.matches)actionText.textContent=overview?'Visit the cinema':index===lastStop?'Whole city':'Next building'
  else actionText.textContent=overview?'Back to the start':model.fold[index]<1?'Scroll to unfold':index===lastStop?'See the city':'Next building'
  unfold.querySelector('.down-circle').textContent=overview&&!motion.matches?'↑':'↓'
  jacketHits.forEach((el,i)=>{
    el.hidden=!(index===model.bookshopIndex&&model.fold[index]>.94)
    if(!el.hidden)hitRect(el,model.box(model.buildings[index].jackets[i]))
  })
  contactHit.hidden=emailHit.hidden=!overview
  if(overview){
    hitRect(contactHit,model.legendBox('contact'));hitRect(emailHit,model.legendBox('email'))
  }
  controls.hidden=!(index===model.arcadeIndex&&model.fold[index]>.98)
  if(!controls.hidden)controls.firstElementChild.textContent=model.game.button
}
function visit(i){
  if(!city)return
  cancelJump()
  if(motion.matches){focusedStop=i===overviewIndex?null:i;city.reducedFocus=focusedStop;city.apply();remember();return}
  const target=i<0?0:stops[i],distance=length()
  if(!distance||window.scrollY===Math.round(target*distance))return
  const start=window.scrollY/distance,depart=performance.now()
  const duration=370+420*Math.abs(target-start)
  const advance=time=>{
    const t=clamp((time-depart)/duration)
    const position=start+(target-start)*ease(t)
    window.scrollTo({top:Math.round(position*length()),behavior:'instant'})
    readScroll()
    jumpFrame=t<1?requestAnimationFrame(advance):0
  }
  jumpFrame=requestAnimationFrame(advance)
}
function cancelJump(){cancelAnimationFrame(jumpFrame);jumpFrame=0}
window.addEventListener('wheel',cancelJump,{passive:true})
window.addEventListener('pointerdown',cancelJump,{passive:true})
window.addEventListener('keydown',cancelJump,{capture:true})
stationList.addEventListener('click',e=>{const button=e.target.closest('[data-stop]');if(button)visit(+button.dataset.stop)})
unfold.onclick=()=>{
  if(!city)return
  if(motion.matches){visit(city.current===overviewIndex?0:city.current+1);return}
  if(city.current===overviewIndex){visit(-1);return}
  visit(city.fold[city.current]<1?city.current:city.current+1)
}
controls.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.game
  if(action==='toggle')city.toggleGame()
  else if(action==='left'||action==='right')city.moveGame(action==='left'?-.12:.12)
})
function expand(on){
  document.body.classList.toggle('expanded',on)
  const b=$('#expand-map');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Restore map size':'Expand map')
  b.innerHTML=on?'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7h4V3m6 0v4h4m0 6h-4v4M7 17v-4H3"/></svg>':'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5"/></svg>'
  city?.resize()
}
$('#expand-map').onclick=()=>expand(!document.body.classList.contains('expanded'))
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&interior.project&&activePath){
    e.preventDefault();location.hash='#/';return
  }
  if(e.key==='Escape'&&document.body.classList.contains('expanded'))expand(false)
  if(activePath!==''||!city||city.current!==city.arcadeIndex||city.game.state==='ready'||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();city.moveGame(e.key==='ArrowLeft'?-.075:.075)}
  else if(e.code==='Space'&&!e.target.closest?.('a,button')){e.preventDefault();city.toggleGame()}
})
function remember(){
  try{history.replaceState({...history.state,foldedCity:{progress:saved,stop:focusedStop}},'')}catch{/* File previews can restrict history writes. */}
}
function readScroll(){
  if(activePath!==''||motion.matches||interior.project)return
  const distance=length()
  saved=distance?clamp(window.scrollY/distance):0;city?.setProgress(saved)
}
window.addEventListener('scroll',()=>{
  if(!scrollFrame&&activePath==='')scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;readScroll()})
},{passive:true})
function rememberCity(){
  if(activePath!==''||interior.project)return
  readScroll();remember()
}
document.addEventListener('click',e=>{
  if(e.target.closest('a[href^="#/"]'))rememberCity()
},true)
// A hit on the geometry changes the hash on pointerup, before a DOM click.
$('#city-canvas').addEventListener('pointerup',rememberCity,{capture:true})
document.addEventListener('scrollend',rememberCity,{passive:true})
window.addEventListener('pagehide',rememberCity)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&activePath===''){city?.apply()}})
function prepCity(){
  home.hidden=false;pages.hidden=true
  if(!city)city=new FoldedCity($('#city-canvas'),motion,sync,warmRoom,game)
  city.reducedFocus=focusedStop;city.setActive(true)
  window.scrollTo({top:motion.matches?0:clamp(saved)*length(),behavior:'instant'})
  city.setProgress(saved)
}
function restoreCity(first){
  prepCity();pages.replaceChildren();visited=true
  document.title='Folded City — Arnim Goyal’s design portfolio'
  if(!first)label.focus({preventScroll:true})
}
function renderRoute(){
  const next=path(),previous=activePath,first=previous===null
  if(previous===next)return
  if(previous==='')readScroll()
  cancelJump();activePath=next
  const entry=history.state?.foldedCity
  if(entry){
    saved=clamp(Number(entry.progress)||0);focusedStop=mainProjects[entry.stop]?entry.stop:null
  }
  const project=next.startsWith('work/')?projects.find(p=>p.id===next.slice(5)):null
  for(const a of document.querySelectorAll('[data-nav]')){
    if(a.dataset.nav===(next.split('/')[0]||'work'))a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  if(project?.room){
    if(!visited&&!stored&&!entry){
      const index=mainProjects.indexOf(project);saved=stops[index];focusedStop=motion.matches?index:null
    }
    if(interior.project&&interior.project!==project)interior.reset()
    if(!first&&!interior.project&&previous!=='')prepCity()
    if(first){home.hidden=true;pages.hidden=true}
    document.title=project.title+' — Folded City'
    interior.enter(project,first?null:city)
  }else if(!next){
    if(interior.project){
      if(!interior.city)prepCity()
      document.title='Folded City — Arnim Goyal’s design portfolio'
      interior.exit(city,()=>restoreCity(false))
    }else restoreCity(first)
  }else{
    if(interior.project)interior.reset()
    city?.setActive(false);if(document.body.classList.contains('expanded'))expand(false)
    home.hidden=true;pages.hidden=false
    let title
    if(next==='about'){aboutPage(pages);title='About the designer'}
    else if(next==='contact'){contactPage(pages);title='Get in touch'}
    else if(next==='resume'){resumePage(pages);title='Studio résumé'}
    else if(project){jacketPage(pages,project);title=project.title}
    else{workPage(pages);title='Work index'}
    document.title=title+' — Folded City';window.scrollTo({top:0,behavior:'instant'})
    if(!first)pages.focus({preventScroll:true})
  }
  document.documentElement.classList.remove('room-boot')
  remember()
}
function warmLink(e){
  const link=e.target.closest?.('a[href^="#/work/"]')
  if(link){warmRoom(link.getAttribute('href'));return}
  const station=e.target.closest?.('[data-stop]')
  if(station)warmRoom(href(mainProjects[Number(station.dataset.stop)]))
}
for(const type of ['pointerover','focusin','pointerdown'])document.addEventListener(type,warmLink,{passive:true})
function motionMode(){
  cancelJump()
  document.body.classList.toggle('reduced',motion.matches)
  if(city){
    focusedStop=null;city.reducedFocus=null
    if(activePath==='')window.scrollTo({top:motion.matches?0:saved*length(),behavior:'instant'})
    city.apply()
  }
}
motionMode();motion.addEventListener('change',motionMode)
const fonts=document.fonts
Promise.allSettled(fonts?[fonts.load('700 28px "Paper Condensed"'),fonts.load('600 14px Inter'),fonts.load('400 14px Inter')]:[]).then(()=>{
  window.addEventListener('hashchange',renderRoute);window.addEventListener('popstate',renderRoute);renderRoute()
})
