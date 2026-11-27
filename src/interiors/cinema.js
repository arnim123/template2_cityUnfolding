document.currentScript.mountInterior=function mountCinema(root,{project,motion,movieFrame,filmTime,projectNotes}){
  const fps=24,count=project.duration*fps
  root.innerHTML=`<article class="room-layout cinema-room">
    <header class="room-heading"><h1>${project.feature}</h1><p>${project.format}</p></header>
    <div class="auditorium"><i class="house-light" aria-hidden="true"></i><i class="projector-beam" aria-hidden="true"></i>
      <div class="proscenium"><div class="screen-well">
        <canvas class="film-screen" width="1080" height="540" role="img" aria-label="${project.feature}. ${project.artworkDescription}"></canvas>
        <i class="stage-drape left" aria-hidden="true"></i><i class="stage-drape right" aria-hidden="true"></i>
      </div><div class="footlights" aria-hidden="true"></div></div>
      <div class="seat-row" aria-hidden="true"></div>
    </div>
    <div class="projection-desk"><section class="film-console" aria-label="Film controls">
      <div class="console-heading"><h2>Film strip</h2><output class="film-clock" aria-live="off"></output></div>
      <div class="film-strip"><div class="film-frames" aria-hidden="true"></div><i class="film-head" aria-hidden="true"></i>
        <input class="film-range" type="range" min="0" max="${count-1}" step="1" value="0" aria-label="Scrub ${project.feature} frame by frame">
      </div><div class="transport"><button type="button" class="room-button play-film"></button>
        <button type="button" class="room-button replay-film"><span aria-hidden="true">↺</span> Replay</button></div>
    </section><section class="credit-slip"><h2>Screen credits</h2><dl></dl></section></div>
    ${projectNotes(project)}
  </article>`
  const $=s=>root.querySelector(s),screen=$('.film-screen'),ctx=screen.getContext('2d')
  const range=$('.film-range'),head=$('.film-head'),clock=$('.film-clock'),play=$('.play-film')
  for(let i=0;i<6;i++){
    const frame=document.createElement('canvas');frame.width=184;frame.height=92
    movieFrame(frame.getContext('2d'),184,92,i*project.duration/6)
    $('.film-frames').append(frame)
  }
  const letters=[]
  for(const [label,text] of [['Concept',project.concept],['Tools',project.tools],['Role',project.role]]){
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd')
    dt.textContent=label
    const accessible=document.createElement('span');accessible.className='visually-hidden';accessible.textContent=text;dd.append(accessible)
    const visible=document.createElement('span');visible.setAttribute('aria-hidden','true')
    for(const word of text.split(' ')){
      const group=document.createElement('span');group.className='credit-word'
      for(const char of word){
        const glyph=document.createElement('span');glyph.className='credit-glyph'
        glyph.textContent=char;letters.push(glyph);group.append(glyph)
      }
      visible.append(group,' ')
    }
    dd.append(visible);row.append(dt,dd);$('.credit-slip dl').append(row)
  }
  let active=false,playing=!motion.matches,time=filmTime,last=null,frame=0,painted=-1
  let typeFrame=0,printed=0
  function typeCredits(){
    cancelAnimationFrame(typeFrame)
    if(!active)return
    const start=performance.now()-printed*11
    const reveal=now=>{
      const end=motion.matches?letters.length:Math.min(letters.length,Math.floor((now-start)/11))
      while(printed<end)letters[printed++].style.opacity='1'
      if(printed<letters.length)typeFrame=requestAnimationFrame(reveal)
    }
    reveal(performance.now())
  }
  function paint(){
    const index=Math.min(count-1,Math.floor(time*fps))
    if(index===painted)return
    painted=index;movieFrame(ctx,screen.width,screen.height,index/fps)
    range.value=String(index);range.setAttribute('aria-valuetext','Frame '+(index+1)+' of '+count)
    head.style.transform='translate3d('+index/(count-1)*100+'%,0,0)'
    clock.textContent=String(Math.floor(index/fps)).padStart(2,'0')+':'+String(index%fps).padStart(2,'0')+' / '+String(project.duration).padStart(2,'0')+':00'
  }
  function tick(now){
    frame=0
    if(!active||!playing||document.hidden)return
    if(last!==null)time=(time+(now-last)/1000)%project.duration
    last=now;paint();frame=requestAnimationFrame(tick)
  }
  function update(){
    cancelAnimationFrame(frame);frame=0;last=null
    play.textContent=playing?'Ⅱ  Pause':'▶  Play';play.setAttribute('aria-pressed',String(playing))
    paint();if(active&&playing&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  play.onclick=()=>{playing=!playing;update()}
  $('.replay-film').onclick=()=>{time=0;playing=true;update()}
  range.oninput=()=>{time=Number(range.value)/fps;playing=false;update()}
  const quieter=()=>{if(motion.matches){playing=false;update();typeCredits()}}
  motion.addEventListener('change',quieter);document.addEventListener('visibilitychange',update)
  update()
  return {
    get time(){return time},
    setActive(on){active=on;update();typeCredits()},
    dispose(){active=false;cancelAnimationFrame(frame);cancelAnimationFrame(typeFrame);motion.removeEventListener('change',quieter);document.removeEventListener('visibilitychange',update)}
  }
}
