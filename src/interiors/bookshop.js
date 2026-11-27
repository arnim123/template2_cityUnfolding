document.currentScript.mountInterior=function mountBookshop(root,{project,books,href,motion,jacket,projectNotes}){
  root.innerHTML=`<article class="room-layout editions-room">
    <header class="room-heading"><h1>${project.feature}</h1><p>${project.instruction}</p></header>
    <section class="book-window" aria-label="${project.title} book jackets">
      <div class="shelf-scroll"><div class="edition-shelf">${books.map(book=>`
        <div class="edition"><div class="book-lift"><div class="book-tilt">
          <button type="button" class="jacket-button" aria-pressed="false" aria-label="Turn over ${book.title}">
            <span class="book-turn"><span class="cover-face"><canvas width="420" height="625" aria-hidden="true"></canvas></span>
            <span class="back-face" aria-hidden="true"><span class="back-imprint">${project.title}</span>
              <strong>${book.title}</strong><span class="back-note" id="note-${book.id}">${book.back}</span>
              <span class="ink-set" id="inks-${book.id}">${book.palette.map(([name,color])=>`<span class="ink-sample"><i style="background:${color}"></i>${name}</span>`).join('')}</span>
            </span></span>
          </button>
        </div></div><a class="shelf-ticket" href="${href(book)}" aria-label="Read the ${book.title} case study">${book.title} <span aria-hidden="true">↗</span></a></div>`).join('')}
      </div></div><div class="shop-glass" aria-hidden="true"></div>
    </section>
    <div class="shelf-pager" aria-label="Browse the shelf"><button type="button" aria-label="Previous jacket">←</button><span></span><button type="button" aria-label="Next jacket">→</button></div>
    ${projectNotes(project)}
  </article>`
  const editions=[...root.querySelectorAll('.edition')],scroll=root.querySelector('.shelf-scroll')
  const pager=root.querySelector('.shelf-pager'),[prev,next]=pager.querySelectorAll('button')
  let active=false,current=0,frame=0,tilt=null
  const resetTilt=()=>{cancelAnimationFrame(frame);frame=0;if(tilt)tilt.style.removeProperty('transform');tilt=null}
  editions.forEach((edition,i)=>{
    const book=books[i],button=edition.querySelector('button'),surface=edition.querySelector('.book-tilt')
    const cv=button.querySelector('canvas');cv.getContext('2d').drawImage(jacket(book.book),0,0,cv.width,cv.height)
    button.onclick=()=>{
      const open=button.getAttribute('aria-pressed')==='false'
      button.setAttribute('aria-pressed',String(open))
      button.setAttribute('aria-label',(open?'Show the front of ':'Turn over ')+book.title)
      const back=button.querySelector('.back-face');back.setAttribute('aria-hidden',String(!open))
      if(open)button.setAttribute('aria-describedby','note-'+book.id+' inks-'+book.id)
      else button.removeAttribute('aria-describedby')
      resetTilt()
    }
    let rect
    button.onpointerenter=()=>{rect=edition.getBoundingClientRect()}
    button.onpointermove=e=>{
      if(!active||motion.matches||e.pointerType!=='mouse'||!rect)return
      const x=Math.max(-1,Math.min(1,(e.clientX-rect.left)/rect.width*2-1))
      const y=Math.max(-1,Math.min(1,(e.clientY-rect.top)/rect.height*2-1))
      if(tilt!==surface)resetTilt()
      tilt=surface;cancelAnimationFrame(frame)
      frame=requestAnimationFrame(()=>{surface.style.transform='rotateX('+(-y*4)+'deg) rotateY('+x*7+'deg)'})
    }
    button.onpointerleave=resetTilt
  })
  function update(){
    const middle=scroll.getBoundingClientRect().left+scroll.clientWidth/2
    let nearest=Infinity
    editions.forEach((el,i)=>{const r=el.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-middle);if(d<nearest){nearest=d;current=i}})
    pager.querySelector('span').textContent=books[current].title
    prev.disabled=current===0;next.disabled=current===books.length-1
  }
  function move(by){
    const el=editions[Math.min(editions.length-1,Math.max(0,current+by))]
    const r=el.getBoundingClientRect(),outer=scroll.getBoundingClientRect()
    scroll.scrollTo({left:scroll.scrollLeft+r.left-outer.left+(r.width-scroll.clientWidth)/2,behavior:motion.matches?'instant':'smooth'})
  }
  prev.onclick=()=>move(-1);next.onclick=()=>move(1)
  scroll.addEventListener('scroll',update,{passive:true})
  const resize=new ResizeObserver(update);resize.observe(scroll)
  motion.addEventListener('change',resetTilt);update()
  return {
    setActive(on){active=on;if(!on)resetTilt();else update()},
    dispose(){resetTilt();resize.disconnect();motion.removeEventListener('change',resetTilt)}
  }
}
