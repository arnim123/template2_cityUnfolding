document.currentScript.mountInterior=function mountWorkshop(root,{project:p,motion}){
  function artwork(station){
    if(station.art==='sketch')return `<div class="draft-sheet"><i class="tape tape-a"></i><i class="tape tape-b"></i>
      <div class="wire-proof"><i class="wire wire-top"></i><i class="wire wire-right"></i><i class="wire wire-bottom"></i><i class="wire wire-left"></i>
      <i class="wire wire-bar"></i><i class="wire-pic"></i><i class="wire-copy"></i></div><div class="bench-pencil"></div></div>`
    if(station.art==='prototype')return `<div class="prototype-sheet"><i class="tile tile-head"></i><i class="tile tile-image"></i><i class="tile tile-type"></i><i class="tile tile-foot"></i></div>`
    if(station.art==='build')return `<div class="code-proof"><span class="code-filename">fold.js</span>${station.lines.map((line,i)=>`<div class="code-line"><i>${i+1}</i><code>${[...line].map((ch,k)=>`<b style="--delay:${(i*0.37+k*.024).toFixed(3)}s">${ch===' '?'&nbsp;':ch}</b>`).join('')}</code></div>`).join('')}</div>`
    return `<div class="flight-proof"><i class="orbit orbit-one"></i><i class="orbit orbit-two"></i><i class="flight-path"></i><span class="flight-star">✧</span><div class="paper-rocket"><i></i><b></b><em></em></div></div>`
  }
  root.innerHTML=`<article class="room-layout workshop-room"><header class="room-heading"><h1>${p.feature}</h1><p>${p.deck}</p></header>
    <div class="bench-run"><div class="bench-sticky">
      <nav class="bench-tabs" aria-label="Workbench stations">${p.stations.map((s,i)=>`<button type="button" data-station="${i}" aria-controls="bench-${i}"><span>0${i+1}</span> ${s.title}</button>`).join('')}</nav>
      <div class="bench-window"><div class="bench-track">${p.stations.map((s,i)=>`<section id="bench-${i}" class="bench-panel" data-art="${s.art}" aria-label="${s.title} station">
        <div class="bench-illustration" aria-hidden="true">${artwork(s)}</div>
        <div class="bench-caption"><div><small>Station 0${i+1}</small><h2>${s.title}</h2></div><p>${s.description}</p><span class="bench-time">${s.timeline}</span></div>
      </section>`).join('')}</div></div>
      <div class="bench-footer"><span>Scroll along the bench</span><div><button type="button" class="bench-prev" aria-label="Previous station">←</button><button type="button" class="bench-next" aria-label="Next station">→</button></div></div>
    </div></div></article>`
  const room=root.closest('#interior'),run=root.querySelector('.bench-run'),sticky=root.querySelector('.bench-sticky')
  const track=root.querySelector('.bench-track'),tabs=[...root.querySelectorAll('[data-station]')],panels=[...track.children]
  const previous=root.querySelector('.bench-prev'),next=root.querySelector('.bench-next')
  let start=0,step=400,index=-1,frame=0,active=false
  function draw(){
    frame=0
    const position=Math.max(0,Math.min(tabs.length-1,(room.scrollTop-start)/step)),selected=Math.round(position)
    track.style.transform='translate3d('+(-100*(motion.matches?selected:position))+'%,0,0)'
    if(index===selected)return
    index=selected;tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-current',i===index?'step':'false')
      panels[i].setAttribute('aria-hidden',String(i!==index))
      panels[i].classList.toggle('at-station',i===index&&active)
    })
    previous.disabled=index===0;next.disabled=index===tabs.length-1
  }
  function measure(){
    const bar=room.querySelector('.room-bar').offsetHeight
    const sheet=root.querySelector('.draft-sheet')
    if(sheet)sheet.querySelector('.bench-pencil').style.setProperty('--pencil-travel',(sheet.clientHeight*.64-4)+'px')
    sticky.style.top=bar+'px'
    start=Math.max(0,run.getBoundingClientRect().top-room.getBoundingClientRect().top+room.scrollTop-bar)
    step=Math.max(240,Math.round(room.clientHeight*.59))
    // The last station must have enough track left to park beneath the sticky bar.
    run.style.height=(Math.max(sticky.offsetHeight,room.clientHeight-bar)+step*(tabs.length-1))+'px'
    draw()
  }
  function onScroll(){if(!frame)frame=requestAnimationFrame(draw)}
  function go(i){
    room.scrollTo({top:i===0?0:start+Math.max(0,Math.min(i,tabs.length-1))*step,behavior:motion.matches?'instant':'smooth'})
  }
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>go(i)
    tab.onkeydown=e=>{
      const target={ArrowRight:Math.min(i+1,tabs.length-1),ArrowLeft:Math.max(0,i-1),Home:0,End:tabs.length-1}[e.key]
      if(target===undefined)return
      e.preventDefault();tabs[target].focus({preventScroll:true});go(target)
    }
  })
  previous.onclick=()=>go(index-1);next.onclick=()=>go(index+1)
  room.addEventListener('scroll',onScroll,{passive:true});motion.addEventListener('change',draw)
  const resize=new ResizeObserver(measure);resize.observe(room);resize.observe(sticky)
  measure()
  return {setActive(on){active=on;index=-1;measure()},dispose(){
    cancelAnimationFrame(frame);resize.disconnect();room.removeEventListener('scroll',onScroll);motion.removeEventListener('change',draw)
  }}
}
