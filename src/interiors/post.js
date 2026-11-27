document.currentScript.mountInterior=function mountPost(root,{project:p,motion}){
  root.innerHTML=`<article class="room-layout postal-room">
    <header class="room-heading"><h1>${p.feature}</h1><p>${p.deck}</p></header>
    <div class="writing-counter"><div class="letter-pad">
      <form class="letter-paper" id="studio-letter" novalidate>
        <div class="letter-heading"><div><p>Correspondence</p><h2>${p.letterhead}</h2><span>To · ${p.recipient}</span></div><div class="postage" aria-hidden="true"><i>✦</i><b>FC POST</b></div></div>
        <div class="sender-fields"><label>Your name<input name="name" autocomplete="name" required maxlength="100" aria-describedby="name-error"><small id="name-error"></small></label>
        <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="254" aria-describedby="email-error"><small id="email-error"></small></label></div>
        <fieldset class="project-types"><legend>Project type</legend><div class="paper-chips">${p.types.map(t=>`<label><input type="radio" name="projectType" value="${t}" required aria-describedby="type-error"><span>${t}</span></label>`).join('')}</div><small id="type-error"></small></fieldset>
        <label class="message-field">Your message<textarea name="message" rows="3" maxlength="3000" required aria-describedby="message-error"></textarea><small id="message-error"></small></label>
      </form>
      <div class="mail-receipt" hidden tabindex="-1"><span class="receipt-seal" aria-hidden="true">FC</span><h2></h2><p></p><a class="draft-link" hidden>Open email draft again ↗</a><button class="room-button new-letter" type="button">Write another letter</button></div>
      <div class="dispatch-rail"><div><button class="ink-button send-letter" form="studio-letter" type="submit">Post letter <span aria-hidden="true">↗</span></button>
        <p class="dispatch-help">${p.submitEndpoint?'':'Opens a draft in your email app.'}</p><a class="email-alternative" hidden>Send by email instead ↗</a></div>
        <div class="counter-box" aria-hidden="true"><i class="box-slot"></i><strong>POST</strong><span>COLLECTION</span></div></div>
      <div class="flying-letter" hidden aria-hidden="true"><div class="fold-paper fold-top"></div><div class="fold-paper fold-middle"></div><div class="fold-paper fold-bottom"></div>
        <div class="sealed-mail"><i></i><b>FC POST</b><span>${p.recipient}</span><em>POSTED</em></div></div>
    </div><aside class="sorter"><h2>Pigeonholes</h2><div class="cubbies">${p.links.map((a,i)=>`<a href="${a.url}" ${a.url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}><span class="cub-slip"><small>${a.detail}</small><strong>${a.label}</strong></span><i aria-hidden="true">↗</i></a>`).join('')}</div>
      <div class="sorting-mark" aria-hidden="true"><span>FOLD RIVER</span><b>✉</b><span>POST OFFICE</span></div>
    </aside></div><p class="visually-hidden letter-status" role="status"></p></article>`
  const $=s=>root.querySelector(s),form=$('#studio-letter'),pad=$('.letter-pad'),receipt=$('.mail-receipt'),send=$('.send-letter')
  const alternative=$('.email-alternative'),draft=$('.draft-link'),help=$('.dispatch-help'),mail=$('.flying-letter'),status=$('.letter-status')
  const errorNames={name:'name',email:'email',projectType:'type',message:'message'}
  let busy=false,disposed=false,timer=0,request=null
  function validate(){
    let first=null
    for(const [name,id] of Object.entries(errorNames)){
      const field=form.querySelector('[name="'+name+'"]')
      const value=form.elements.namedItem(name).value.trim()
      let error=''
      if(!value)error={name:'Enter your name.',email:'Enter your email address.',projectType:'Choose a project type.',message:'Write a short message.'}[name]
      else if(name==='email'&&field.validity.typeMismatch)error='Enter a valid email address.'
      $('#'+id+'-error').textContent=error
      for(const el of form.querySelectorAll('[name="'+name+'"]'))el.setAttribute('aria-invalid',String(!!error))
      if(error&&!first)first=field
    }
    first?.focus();return !first
  }
  function address(data){
    const subject='Folded City · '+data.projectType+' enquiry'
    const body=data.message+'\n\n'+data.name+'\n'+data.email
    return 'mailto:'+p.email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
  }
  function finish(sent){
    pad.classList.remove('posting');mail.hidden=true
    form.hidden=true;send.hidden=true;help.textContent='';receipt.hidden=false
    receipt.querySelector('h2').textContent=sent?p.delivered:p.draftReady
    receipt.querySelector('p').textContent=sent?'Thank you for writing to '+p.recipient+'.':'Finish sending the letter in your email app.'
    draft.hidden=sent;status.textContent=receipt.querySelector('h2').textContent
    receipt.focus({preventScroll:true})
  }
  function fold(sent){
    alternative.hidden=true;status.textContent='Folding the letter.'
    const paper=form.getBoundingClientRect(),slot=$('.box-slot').getBoundingClientRect(),surface=pad.getBoundingClientRect()
    const x=paper.left+paper.width/2,y=paper.top+paper.height*.56
    mail.style.left=(x-surface.left)+'px';mail.style.top=(y-surface.top)+'px'
    mail.style.setProperty('--post-x',(slot.left+slot.width/2-x)+'px')
    mail.style.setProperty('--post-y',(slot.top+slot.height/2-y)+'px')
    if(motion.matches){finish(sent);return}
    mail.hidden=false;pad.classList.add('posting')
    timer=setTimeout(()=>finish(sent),1850)
  }
  function openDraft(data){
    draft.href=address(data)
    const link=document.createElement('a');link.href=draft.href;document.body.append(link);link.click();link.remove()
    fold(false)
  }
  function fields(){return Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))}
  function lock(on){busy=on;send.disabled=on;form.inert=on;form.setAttribute('aria-busy',String(on))}
  form.onsubmit=async event=>{
    event.preventDefault()
    if(busy||!validate())return
    const data=fields();alternative.hidden=true;lock(true)
    if(!p.submitEndpoint){openDraft(data);return}
    help.textContent='Posting your letter…';status.textContent=help.textContent
    request=new AbortController()
    const deadline=setTimeout(()=>request?.abort(),15000)
    try{
      const response=await fetch(p.submitEndpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data),signal:request.signal})
      if(!response.ok)throw Error('Delivery failed')
      if(!disposed)fold(true)
    }catch{
      if(disposed)return
      lock(false);help.textContent='The counter could not confirm delivery. Retry or send by email.'
      status.textContent=help.textContent;alternative.href=address(data);alternative.hidden=false
    }finally{
      clearTimeout(deadline);request=null
    }
  }
  alternative.onclick=e=>{e.preventDefault();if(busy||!validate())return;lock(true);openDraft(fields())}
  form.oninput=e=>{
    const field=e.target
    if(field.getAttribute('aria-invalid')==='true'&&field.value.trim()&&field.validity.valid){
      $('#'+errorNames[field.name]+'-error').textContent=''
      form.querySelectorAll('[name="'+field.name+'"]').forEach(el=>el.removeAttribute('aria-invalid'))
    }
  }
  $('.new-letter').onclick=()=>{
    form.reset();form.hidden=false;receipt.hidden=true;send.hidden=false;alternative.hidden=true
    help.textContent=p.submitEndpoint?'':'Opens a draft in your email app.';status.textContent='';lock(false);form.elements.name.focus()
  }
  return {dispose(){disposed=true;clearTimeout(timer);request?.abort()}}
}
