import { INK, sheet, fill, type, circle, grain, border, jacket, arcadeArt, cinemaPlate, line } from './print.js'
import { email, mainProjects, roomProjects, books, href } from './portfolio.js'

import { tradePrint } from './storefronts.js'

const postOffice=roomProjects.post
const workLink='<a href="#/work">Work index ↗</a>'
const cityLink='<a class="back-link" href="#/">← Return to the city</a>'
const colorDots='<span class="printer-dots" aria-hidden="true"><i></i><i></i><i></i></span>'
function place(c,art,x,y,w,h,angle=0,depth=3){
  c.save();c.translate(x,y);c.rotate(angle);c.shadowColor='rgba(46,37,25,.35)';c.shadowOffsetX=depth*1.5;c.shadowOffsetY=depth*2;c.shadowBlur=depth*2.8
  fill(c,-w/2,-h/2,w,h,'#e5d8bd');c.shadowColor='transparent';fill(c,-w/2+2,-h/2+depth,w,h,'#d0bd99')
  c.drawImage(art,-w/2,-h/2,w,h);c.restore()
}
function bookArrangement(c,w,h,which){
  const back=which===undefined?'#b7beb2':['#d1c7a5','#e7ccb3','#a7b0b0'][which]
  fill(c,0,0,w,h,back)
  c.save();c.scale(w/1000,h/540)
  for(let i=0;i<8;i++)line(c,[[-110,620-i*81],[1010,520-i*81]],'rgba(255,248,222,.17)',2)
  if(which===undefined){
    place(c,jacket(0),268,274,260,386,-.115,6);place(c,jacket(2),752,266,255,379,.104,6);place(c,jacket(1),508,273,267,396,-.014,6)
  }else{
    const proof=sheet(420,625,(pc,a,b)=>{
      fill(pc,0,0,a,b,INK.cream);pc.drawImage(jacket(which),0,190,420,280,20,60,380,257)
      border(pc,28,35,a-56,b-70,INK.navy,1)
      type(pc,roomProjects.bookshop.title.toUpperCase(),38,356,19,INK.navy,{align:'left',tracking:2})
      for(let j=0;j<7;j++)fill(pc,38,396+j*14,220-j%3*36,2,INK.navy)
      for(let j=0;j<3;j++)circle(pc,57+j*27,550,9,[INK.red,INK.blue,INK.gold][j]);grain(pc,a,b)
    })
    place(c,proof,377,269,297,441,-.115,5);place(c,jacket(which),617,270,291,432,.064,7)
  }
  c.restore();grain(c,w,h,.8)
}
function projectArt(canvas,project) {
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  if(['post','workshop','restaurant'].includes(project.model))return c.drawImage(tradePrint(project),0,0,w,h)
  if(project.book!==undefined||project.room==='bookshop')return bookArrangement(c,w,h,project.book)
  if(project.room==='cinema'){
    fill(c,0,0,w,h,'#ceba97');c.save();c.scale(w/1000,h/540)
    const ticket=cinemaPlate(project);place(c,ticket,465,273,633,410,-.108,5)
    const stub=sheet(170,415,(t,a,b)=>{
      fill(t,0,0,a,b,INK.cream);border(t,9,9,a-18,b-18,INK.red,5)
      t.save();t.translate(a/2,b/2);t.rotate(-Math.PI/2);type(t,'ADMIT ONE',0,-11,53,INK.red);type(t,'Nº  0 0 1 7 4',0,41,22,INK.navy);t.restore();grain(t,a,b)
    })
    place(c,stub,828,258,104,249,.115,3);c.restore();grain(c,w,h)
  }else{
    fill(c,0,0,w,h,'#c5aa67');c.save();c.scale(w/1000,h/540)
    const print=sheet(760,501,(p,a,b)=>{
      fill(p,0,0,a,b,INK.cream);fill(p,19,18,a-38,57,INK.red);type(p,project.title.toUpperCase().split('').join(' '),a/2,47,34,INK.cream)
      p.save();p.translate(24,87);arcadeArt(p,a-48,b-112);p.restore();grain(p,a,b)
    })
    place(c,print,501,274,653,430,-.055,6);c.restore();grain(c,w,h)
  }
}
function shelfLinks(){
  return '<div class="book-links">'+books.map(p=>'<a href="'+href(p)+'"><canvas data-jacket="'+p.book+'" class="book-swatch" width="60" height="90" aria-hidden="true"></canvas><span class="book-name">'+p.title+'</span><i aria-hidden="true">↗</i></a>').join('')+'</div>'
}
function paintBooks(root){root.querySelectorAll('[data-jacket]').forEach(c=>c.getContext('2d').drawImage(jacket(+c.dataset.jacket),0,0,c.width,c.height))}
export function workPage(root){
  root.innerHTML='<div class="page-wrap">'+cityLink+'<div class="index-head"><div><h1 class="page-title">Work index<span>.</span></h1><p class="page-deck">Six stops along the Fold River.</p></div></div><div class="index-grid">'+mainProjects.map(p=>'<a class="work-card" href="'+href(p)+'"><canvas class="index-art" width="680" height="484" role="img" aria-label="'+p.title+' printed artwork"></canvas><span class="micro">'+p.n+' / '+p.discipline+'</span><h2>'+p.title+'<span aria-hidden="true">↗</span></h2></a>').join('')+'</div><section class="book-shelf"><h2 class="shelf-heading">In the bookshop</h2>'+shelfLinks()+'</section></div>'
  root.querySelectorAll('.index-art').forEach((canvas,i)=>projectArt(canvas,mainProjects[i]));paintBooks(root)
}
export function jacketPage(root,p){
  root.innerHTML=`<article class="page-wrap">
    ${cityLink}<header class="case-header"><div class="page-eyebrow">${p.n} / ${p.discipline}</div>
    <h1 class="page-title">${p.title}<span>.</span></h1><p class="page-deck">${p.deck}</p></header>
    <canvas class="case-art" width="1260" height="568" role="img" aria-label="${p.title} jacket and print proof"></canvas>
    <div class="art-caption"><span>Jacket and print proof</span><span>Arnim Goyal</span></div>
    <div class="case-body"><dl class="page-fields"><div><dt>Designer’s role</dt><dd>${p.role}</dd></div>
    <div><dt>Format</dt><dd>${p.format}</dd></div><div><dt>Commission</dt><dd>Self-initiated study</dd></div></dl>
    <div class="case-copy"><section><h2>The brief</h2><p>${p.brief}</p></section>
    <section><h2>Selected work</h2><p>${p.selected}</p></section>
    <section><h2>Outcome</h2><p>${p.outcome}</p></section></div></div>
    <footer class="bottom-links"><a href="${href(roomProjects.bookshop)}">← Enter ${roomProjects.bookshop.title}</a>${workLink}</footer></article>`
  projectArt(root.querySelector('canvas'),p)
}
export function aboutPage(root){
  root.innerHTML='<div class="page-wrap">'+cityLink+'<div class="about-grid"><div class="about-text"><div class="page-eyebrow">About the designer</div><h1 class="about-title">Arnim Goyal<span>.</span></h1><p class="page-deck">Motion, graphic design and creative coding, all within walking distance.</p><p>Folded City is my collection of self-initiated design studies. A cinema houses a moving image, a bookshop holds three jacket designs, and a tiny arcade turns a printed pattern into a game.</p><p>I built the portfolio around the mechanics of paper. Each piece has a crease, a place on the street and a project you can open.</p><a class="button-link" href="#/work">Explore the work <span>↗</span></a></div><canvas class="about-print" width="800" height="740" role="img" aria-label="Studio print sheet of the cinema ticket and three book jackets"></canvas></div><footer class="bottom-links">'+cityLink+'<a href="#/contact">Get in touch ↗</a></footer></div>'
  const canvas=root.querySelector('canvas'),c=canvas.getContext('2d');fill(c,0,0,800,740,'#d0bb98')
  place(c,cinemaPlate(),370,252,575,373,-.09,6)
  for(let i=0;i<3;i++)place(c,jacket(i),176+i*220,507,183,272,(i-1)*.09,5)
  grain(c,800,740)
}
export function contactPage(root){
  root.innerHTML='<div class="page-wrap">'+cityLink+'<section class="contact-sheet">'+colorDots+'<div class="page-eyebrow">Map legend</div><h1 class="page-title">Get in touch<span>.</span></h1><p class="page-deck">For a project, a collaboration, or a conversation about the work.</p><a class="contact-address" href="mailto:'+email+'">'+email+'</a><div class="contact-actions"><a class="button-link" href="'+href(postOffice)+'">Write at the Post Office ↗</a><a class="text-button" href="mailto:'+email+'">Send an email ↗</a><button class="text-button" id="copy-email">Copy email</button></div><div class="contact-signature">Arnim Goyal</div></section></div>'
  const btn=root.querySelector('#copy-email')
  btn.onclick=async()=>{
    try{
      if(!navigator.clipboard?.writeText)throw Error()
      await navigator.clipboard.writeText(email);btn.textContent='Email copied'
    }catch{
      const range=document.createRange();range.selectNodeContents(root.querySelector('.contact-address'))
      const s=getSelection();s.removeAllRanges();s.addRange(range)
      btn.textContent=document.execCommand('copy')?'Email copied':'Email selected'
    }
  }
}

export function resumePage(root){
  const cv=postOffice.resume
  root.innerHTML=`<article class="page-wrap resume-sheet"><a class="back-link" href="${href(postOffice)}">← Return to the Post Office</a>
    <h1 class="page-title">${cv.name}<span>.</span></h1><p class="page-deck">${cv.title}</p><a class="cv-email" href="mailto:${email}">${email}</a>
    <p>${cv.summary}</p><h2>Selected work</h2>${mainProjects.filter(p=>p.role).map(p=>`<section><h3><a href="${href(p)}">${p.title}</a></h3><p>${p.deck}</p><small>${p.role}</small></section>`).join('')}
    <h2>Practice</h2><p>${cv.skills.join(' · ')}</p><button type="button" class="room-button">Print or save PDF</button></article>`
  root.querySelector('button').onclick=()=>window.print()
}
