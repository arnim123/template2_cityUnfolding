document.currentScript.mountInterior=function mountArcade(root,{project,game,projectNotes}){
  root.innerHTML=`<article class="room-layout arcade-room">
    <header class="room-heading"><h1>${project.feature}</h1><p>${project.format}</p></header>
    <section class="arcade-body" aria-label="${project.feature} arcade cabinet">
      <div class="cabinet-marquee"><span>${project.title}</span><div class="score-ticket">Score <output>00</output><small>/ ${game.bricks.length}</small></div></div>
      <div class="monitor-rim"><div class="arcade-monitor">
        <canvas class="rally-screen" width="900" height="456" tabindex="0" role="img" aria-label="${project.feature} breakout playfield" aria-describedby="rally-help"></canvas>
        <span class="monitor-ready" aria-hidden="true">Press play</span></div></div>
      <div class="cabinet-deck"><div class="deck-actions"><button type="button" class="room-button game-play"></button>
        <button type="button" class="room-button game-restart"><span aria-hidden="true">↺</span> Restart</button></div>
        <div class="paddle-keys"><button type="button" aria-label="Move paddle left">←</button><button type="button" aria-label="Move paddle right">→</button></div></div>
    </section><p id="rally-help" class="rally-help">${project.instruction}</p>
    <span class="visually-hidden game-status" role="status"></span>${projectNotes(project)}
  </article>`
  const $=s=>root.querySelector(s),canvas=$('.rally-screen'),score=$('.score-ticket output')
  const button=$('.game-play'),keys=new Set(),ready=$('.monitor-ready')
  let active=false,frame=0,last=null,previousScore=-1,previousState='',dragging=null
  function paint(){
    game.draw(canvas,false)
    if(game.score!==previousScore){score.textContent=String(game.score).padStart(2,'0');previousScore=game.score}
    if(game.state!==previousState){
      button.textContent=game.state==='playing'?'Ⅱ  Pause':game.state==='ready'?'▶  Play':game.button
      button.setAttribute('aria-pressed',String(game.state==='playing'))
      ready.hidden=game.state!=='ready'
      $('.game-status').textContent={ready:'Ready to play.',paused:'Game paused.',playing:'Playing.',missed:'Round over. Score '+game.score+'.',finished:'All blocks cleared.'}[game.state]
      previousState=game.state
    }
  }
  function step(now){
    frame=0;if(!active||document.hidden)return
    const dt=last===null?0:Math.min(.04,(now-last)/1000);last=now
    if(keys.size)game.move(game.paddle+((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*dt*1.12)
    game.step(dt);paint()
    if(game.state==='playing'||keys.size)frame=requestAnimationFrame(step)
  }
  function refresh(){cancelAnimationFrame(frame);last=null;paint();if(active&&!document.hidden&&(game.state==='playing'||keys.size))frame=requestAnimationFrame(step)}
  function toggle(){if(active){game.toggle();refresh()}}
  button.onclick=toggle
  $('.game-restart').onclick=()=>{if(active){game.reset();game.toggle();refresh();canvas.focus({preventScroll:true})}}
  const move=e=>{const r=canvas.getBoundingClientRect();game.move((e.clientX-r.left)/r.width);if(game.state!=='playing')paint()}
  canvas.onpointerdown=e=>{
    if(!active)return
    canvas.focus({preventScroll:true});dragging=e.pointerId
    if(e.isTrusted)canvas.setPointerCapture?.(e.pointerId)
    move(e)
    if(game.state!=='playing')toggle()
  }
  canvas.onpointermove=e=>{if(active&&(e.pointerType==='mouse'||dragging===e.pointerId))move(e)}
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{dragging=null}
  function press(key){
    if(!keys.has(key)){game.move(game.paddle+(key==='ArrowRight'?.032:-.032));keys.add(key);refresh()}
  }
  const down=e=>{
    if(!active||e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.('a,summary,input'))return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();press(e.key)}
    else if(e.code==='Space'&&!e.repeat&&!e.target.closest?.('button')){e.preventDefault();toggle()}
  }
  const up=e=>keys.delete(e.key)
  const clear=()=>{keys.clear();if(game.state==='playing'&&(document.hidden||!document.hasFocus()))game.state='paused';refresh()}
  root.querySelectorAll('.paddle-keys button').forEach((el,i)=>{
    const key=i?'ArrowRight':'ArrowLeft'
    el.onpointerdown=e=>{if(active){if(e.isTrusted)el.setPointerCapture?.(e.pointerId);press(key)}}
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>keys.delete(key)
    el.onclick=e=>{if(active&&!e.detail){game.move(game.paddle+(i?.10:-.10));paint()}}
  })
  document.addEventListener('keydown',down);document.addEventListener('keyup',up)
  document.addEventListener('visibilitychange',clear);window.addEventListener('blur',clear)
  function setActive(on){active=on;keys.clear();dragging=null;if(!on&&game.state==='playing')game.state='paused';refresh()}
  paint()
  return {setActive,dispose(){
    setActive(false);document.removeEventListener('keydown',down);document.removeEventListener('keyup',up)
    document.removeEventListener('visibilitychange',clear);window.removeEventListener('blur',clear)
  }}
}
