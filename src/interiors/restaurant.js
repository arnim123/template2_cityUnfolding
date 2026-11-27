document.currentScript.mountInterior=function mountRestaurant(root,{project:p,motion}){
  // Each dish is a small, reusable two-dimensional print on a rimmed paper plate.
  const prints=new Map()
  function illustration(canvas,kind){
    if(!prints.has(kind)){
      const art=document.createElement('canvas');art.width=440;art.height=216
      const c=art.getContext('2d')
      const ellipse=(x,y,rx,ry,angle,color,edge)=>{
        c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*Math.PI);c.fillStyle=color;c.fill()
        if(edge){c.strokeStyle=edge;c.lineWidth=1.5;c.stroke()}
      }
      const leaf=(x,y,a,size=1)=>{c.save();c.translate(x,y);c.rotate(a);ellipse(0,0,12*size,5*size,0,'#637c4a');ellipse(1,-1,9*size,1,0,'#9aa16c');c.restore()}
      const plate=(x,y,scale)=>{
        c.translate(x,y);c.scale(scale,scale)
        ellipse(6,11,123,77,-.06,'#5c513744');ellipse(0,0,124,78,-.06,'#ece2bb','#b3a889')
        ellipse(0,-3,119,74,-.06,'#f5eaca','#61796a');ellipse(0,-2,105,62,-.06,'#eadcba','#b2b397')
        ellipse(0,-3,101,59,-.06,'#f0e4c5')
        for(let i=0;i<44;i++){const a=i*Math.PI/22;ellipse(Math.cos(a)*114,Math.sin(a)*68-3,2.6,1.3,a,'#839185')}
      }
      const toast=(x,y,a)=>{c.save();c.translate(x,y);c.rotate(a)
        ellipse(1,4,50,25,0,'#91623d');ellipse(0,0,49,25,0,'#c99557','#9e6b41');ellipse(0,-1,43,19,0,'#e5d5a3')
        for(const [dx,dy,r] of [[-20,0,12],[3,-8,12],[19,4,13],[-4,7,9]]){
          ellipse(dx,dy,r,r*.75,.1,'#ae4633');ellipse(dx-1,dy-2,r*.76,r*.51,.1,'#d16c44');ellipse(dx,dy-1,2.5,1,0,'#e6aa64')
        }leaf(-5,-10,-.5,.72);leaf(8,7,.82,.59);c.restore()}
      const lemon=(x,y)=>{ellipse(x,y,16,13,-.24,'#bd973e');ellipse(x-1,y-2,13,10,-.24,'#f2d277')
        for(let i=0;i<5;i++){const a=i*1.26;c.beginPath();c.moveTo(x,y-2);c.lineTo(x+12*Math.cos(a),y-2+9*Math.sin(a));c.strokeStyle='#f2e2aa';c.stroke()}}
      c.save();plate(223,111,1.17)
      if(kind==='toast'){toast(-27,-13,-.38);toast(27,13,-.33)}
      else if(kind==='prawns'){
        for(const [x,y,a] of [[-40,-8,-.37],[10,-22,1.4],[32,15,2.8],[-20,18,3.7]]){
          c.save();c.translate(x,y);c.rotate(a)
          for(let i=0;i<8;i++){const ang=-2.1+i*.46;ellipse(18*Math.cos(ang),14*Math.sin(ang),9-i*.58,7-i*.45,ang,'#c87751','#9c543e')}
          leaf(20,12,-.7,.55);c.restore()
        }lemon(65,-14)
      }else if(kind==='beets'){
        for(let i=0;i<10;i++){const a=i*.628,x=51*Math.cos(a),y=28*Math.sin(a);ellipse(x,y,24,15,a*.2,'#8d4242','#723b3d');ellipse(x,y,17,10,a*.2,'#ac5d56','#bd7267')}
        for(let i=0;i<7;i++)leaf(-15+i*5,Math.sin(i)*11,i,.9)
      }else if(kind==='ravioli'){
        for(const [x,y,a] of [[-44,-9,-.3],[0,-21,.14],[44,-8,-.20],[-21,19,.1],[26,19,-.1]]){
          c.save();c.translate(x,y);c.rotate(a);c.beginPath()
          for(let i=0;i<32;i++){const ang=i*Math.PI/16,k=i%2?1:.91;const dx=Math.sign(Math.cos(ang))*Math.pow(Math.abs(Math.cos(ang)),.52)*23*k,dy=Math.sign(Math.sin(ang))*Math.pow(Math.abs(Math.sin(ang)),.52)*14*k;i?c.lineTo(dx,dy):c.moveTo(dx,dy)}
          c.closePath();c.fillStyle='#d7aa57';c.fill();c.strokeStyle='#a87943';c.stroke();ellipse(0,0,14,8,0,'#e5bb6e');c.restore()
        }leaf(2,-5,-.37);leaf(14,-9,.9,.8)
      }else if(kind==='chicken'){
        for(let i=0;i<7;i++)leaf(-51+i*7,-15+Math.sin(i)*13,i,1.35)
        ellipse(10,3,48,25,-.22,'#a0663f','#775340');ellipse(6,-1,45,22,-.22,'#c68c54')
        for(let i=0;i<5;i++){c.beginPath();c.moveTo(-24+i*12,4);c.lineTo(-12+i*12,-12);c.strokeStyle='#95633f';c.lineWidth=2.7;c.stroke()}lemon(58,18)
      }else if(kind==='tart'){
        c.beginPath();c.moveTo(-51,19);c.lineTo(15,-34);c.quadraticCurveTo(52,-25,57,6);c.closePath();c.fillStyle='#bd945d';c.fill();c.save();c.translate(-1,-6);c.fillStyle='#66423a';c.fill();c.restore()
        for(let i=0;i<11;i++)ellipse(4+i*4,-17+Math.sin(i)*6,1.5,1,0,'#cfa879')
        ellipse(-36,-14,13,8,0,'#ad5045');leaf(-32,-24,-.3,.7)
      }else{
        ellipse(5,4,51,30,0,'#bdad83','#8e8e76');ellipse(4,-3,50,28,0,'#eee5c5','#b2a984');ellipse(4,-4,44,24,0,'#e7c56c')
        ellipse(25,-25,20,16,-.5,'#c19859','#a07947');leaf(-14,-12,-.1,.8)
      }
      for(let i=0;i<26;i++){const a=i*2.4;ellipse(Math.cos(a)*(58+i%16),Math.sin(a)*(32+i%9),1.4,.75,a,'#977f53')}
      c.restore();prints.set(kind,art)
    }
    canvas.getContext('2d').drawImage(prints.get(kind),0,0,canvas.width,canvas.height)
  }
  const price=new Intl.NumberFormat(p.locale,{style:'currency',currency:p.currency,maximumFractionDigits:0})
  const clock=new Intl.DateTimeFormat('en-GB',{timeZone:p.timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
  const dateFormat=new Intl.DateTimeFormat(p.locale,{weekday:'short',day:'numeric',month:'long',timeZone:'UTC'})
  function localNow(){
    const pieces=Object.fromEntries(clock.formatToParts(new Date()).map(t=>[t.type,t.value]))
    return {date:pieces.year+'-'+pieces.month+'-'+pieces.day,minute:(+pieces.hour%24)*60+(+pieces.minute)}
  }
  const minutes=s=>{const [h,m]=s.split(':').map(Number);return h*60+m}
  const time=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  const addDays=(date,days)=>new Date(Date.parse(date+'T12:00:00Z')+days*86400000).toISOString().slice(0,10)
  function service(date){
    const day=new Date(date+'T12:00:00Z').getUTCDay()
    return [-1,0].flatMap(offset=>(p.hours[(day+offset+7)%7]||[]).map(([a,b])=>{
      const start=minutes(a),end=minutes(b)
      return [start+1440*offset,end+1440*offset+(end<=start?1440:0)]
    })).filter(([a,b])=>a<1440&&b>0)
  }
  function available(date,now){
    if(!date||date<now.date||date>addDays(now.date,p.bookingDays-1))return []
    const values=new Set()
    for(const [a,b] of service(date)){
      for(let m=a;m+p.seatingMinutes<=b&&m<1440;m+=p.slotMinutes){
        if(m>=0&&(date!==now.date||m>now.minute))values.add(m)
      }
    }
    return [...values].sort((a,b)=>a-b).map(time)
  }
  root.innerHTML=`<article class="room-layout restaurant-room">
    <header class="bistro-heading"><div><p class="bistro-service">${p.service}</p><h1>${p.feature}</h1><p class="bistro-intro">${p.deck}</p></div>
      <div class="kitchen-sign"><strong></strong><span></span><small>${p.zoneLabel}</small></div></header>
    <div class="bistro-spread"><section class="menu-paper"><header class="menu-title"><h2>Menu</h2><button type="button" class="table-jump">Book a table ↓</button></header>
      <div class="menu-tabs" role="tablist" aria-label="Menu categories">${p.categories.map((s,i)=>`<button type="button" role="tab" id="dish-tab-${i}" aria-controls="dish-menu">${s}</button>`).join('')}</div>
      <fieldset class="diet-filter"><legend class="visually-hidden">Dietary filter</legend>${['All','Veg','Non-veg'].map((d,i)=>`<label><input type="radio" name="diet" value="${i}" ${i===0?'checked':''}><span>${d}</span></label>`).join('')}</fieldset>
      <div id="dish-menu" class="dish-menu" role="tabpanel"></div></section>
      <aside class="dining-side"><section class="chalk-special"><header><h2>Today’s special</h2><div><button type="button" class="special-pause" aria-label="Pause rotating specials">Ⅱ</button><button type="button" class="special-next" aria-label="Next special">→</button></div></header><div class="special-print"></div></section>
      <section class="table-card" id="table-request"><h2>Book a table</h2><p>${p.reservationNote}</p>
        <form class="table-form"><div class="table-fields"><label>Date<input name="date" type="date" required></label><label>Guests<select name="party">${p.parties.map(n=>`<option value="${n}">${n}</option>`).join('')}</select></label></div>
          <fieldset class="table-slots"><legend>Available times · ${p.zoneLabel}</legend><div></div></fieldset>
          <p class="slot-message" role="status"></p><button class="ink-button reserve" type="submit">Reserve table ↗</button></form>
        <div class="table-ticket" hidden tabindex="-1"><small>Table ticket · demo</small><h3>Table reserved</h3><p></p><strong></strong><button type="button" class="ticket-change">Change reservation</button></div>
      </section></aside></div></article>`
  const $=s=>root.querySelector(s),tabs=[...root.querySelectorAll('[role=tab]')],menu=$('#dish-menu')
  const room=root.closest('#interior'),form=$('.table-form'),date=form.elements.date,party=form.elements.party,slots=$('.table-slots div'),ticket=$('.table-ticket')
  const rotation=$('.special-pause'),chalk=$('.chalk-special'),specials=p.specials.map(id=>p.menu.find(d=>d.id===id)).filter(Boolean)
  let category=0,diet=0,special=0,active=false,paused=motion.matches,specialTimer=0,clockTimer=0,lastMinute='',slotList=null
  function drawMenu(){
    tabs.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===category));b.tabIndex=i===category?0:-1})
    menu.setAttribute('aria-labelledby',tabs[category].id)
    const dishes=p.menu.filter(d=>d.category===p.categories[category]&&(!diet||(diet===1)===d.veg))
    menu.innerHTML=dishes.map(d=>`<article class="dish"><canvas width="440" height="216" aria-hidden="true"></canvas><div class="dish-copy"><small>${d.veg?'Veg':'Non-veg'}</small><h3>${d.name}</h3><p>${d.description}</p><strong>${price.format(d.price)}</strong></div></article>`).join('')||'<p class="empty-menu" role="status">No dishes match this filter.</p>'
    menu.querySelectorAll('canvas').forEach((cv,i)=>illustration(cv,dishes[i].art))
  }
  tabs.forEach((b,i)=>{
    b.onclick=()=>{category=i;drawMenu()}
    b.onkeydown=e=>{
      const select={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key]
      if(select===undefined)return
      e.preventDefault();tabs[select].click();tabs[select].focus()
    }
  })
  $('.diet-filter').onchange=e=>{diet=Number(e.target.value);drawMenu()}
  function showSpecial(){
    if(!specials.length){chalk.hidden=true;return}
    const dish=specials[special],block=$('.special-print')
    block.innerHTML=`<div><small>${dish.category}</small><h3>${dish.name}</h3><strong>${price.format(dish.price)}</strong></div><canvas width="440" height="216" aria-hidden="true"></canvas>`
    illustration(block.querySelector('canvas'),dish.art)
  }
  function cycle(){special=(special+1)%specials.length;showSpecial()}
  function syncRotation(){
    clearInterval(specialTimer)
    rotation.textContent=paused?'▷':'Ⅱ';rotation.setAttribute('aria-label',paused?'Resume rotating specials':'Pause rotating specials')
    if(active&&!paused&&!document.hidden&&specials.length>1)specialTimer=setInterval(()=>{
      if(!chalk.matches(':hover')&&!chalk.contains(document.activeElement))cycle()
    },p.specialSeconds*1000)
  }
  rotation.onclick=()=>{paused=!paused;syncRotation()};$('.special-next').onclick=cycle
  function renderSlots(now=localNow()){
    const selected=form.querySelector('[name=slot]:checked')?.value
    const options=available(date.value,now)
    const key=options.join(',')
    if(key!==slotList){
      const focused=slots.contains(document.activeElement)
      slots.innerHTML=options.map(t=>`<label><input type="radio" required name="slot" value="${t}" ${selected===t?'checked':''}><span>${t}</span></label>`).join('')
      slotList=key
      if(focused)(slots.querySelector(':checked')||slots.querySelector('input')||date).focus({preventScroll:true})
    }
    $('.reserve').disabled=!options.length
    $('.slot-message').textContent=options.length?'':date.value?'No sittings available on this date.':'Choose a date.'
  }
  function refreshClock(force=false){
    const now=localNow(),key=now.date+' '+now.minute
    if(key===lastMinute&&!force)return
    lastMinute=key;const periods=service(now.date),open=periods.some(([a,b])=>a<=now.minute&&now.minute<b)
    const sign=$('.kitchen-sign');sign.dataset.open=String(open);sign.querySelector('strong').textContent=open?'Open now':'Closed now'
    sign.querySelector('span').textContent=periods.map(([a,b])=>time(Math.max(0,a))+'–'+time(Math.min(1440,b))).join(' / ')||'Kitchen closed today'
    date.min=now.date;date.max=addDays(now.date,p.bookingDays-1);renderSlots(now)
  }
  const now=localNow()
  date.value=now.date
  for(let i=0;i<p.bookingDays;i++){const key=addDays(now.date,i);if(available(key,now).length){date.value=key;break}}
  party.value=String(p.parties.includes(2)?2:p.parties[0]);date.onchange=()=>renderSlots()
  $('.table-jump').onclick=e=>{e.preventDefault();const top=$('#table-request').getBoundingClientRect().top-room.getBoundingClientRect().top+room.scrollTop-room.querySelector('.room-bar').offsetHeight-10;room.scrollTo({top,behavior:motion.matches?'instant':'smooth'});(ticket.hidden?date:ticket).focus({preventScroll:true})}
  form.onsubmit=e=>{
    e.preventDefault()
    const slot=form.querySelector('[name=slot]:checked')?.value
    if(!available(date.value,localNow()).includes(slot)||!p.parties.includes(+party.value)){renderSlots();$('.slot-message').textContent='Choose an available sitting.';return}
    ticket.querySelector('p').textContent=dateFormat.format(new Date(date.value+'T12:00:00Z'))+' · '+slot+' · '+p.zoneLabel
    ticket.querySelector('strong').textContent='Table for '+party.value
    form.hidden=true;ticket.hidden=false;ticket.focus({preventScroll:true})
  }
  $('.ticket-change').onclick=()=>{ticket.hidden=true;form.hidden=false;refreshClock(true);date.focus({preventScroll:true})}
  function setActive(on){active=on;clearInterval(clockTimer);syncRotation();if(on&&!document.hidden){refreshClock(true);clockTimer=setInterval(refreshClock,15000)}}
  function visibility(){setActive(active)}
  function quieter(){if(motion.matches)paused=true;syncRotation()}
  document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',quieter)
  drawMenu();showSpecial();refreshClock(true)
  return {setActive,dispose(){setActive(false);document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',quieter)}}
}
