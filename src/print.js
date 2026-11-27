import { roomProjects, books } from './portfolio.js'

// The same printing plates are used on the model, in the index and in the case studies.
export const INK = { black:'#2c302b', navy:'#283e55', blue:'#536e91', red:'#bb4732', cream:'#f2e6c9', paper:'#eaddbf', gold:'#c3a24f', sage:'#899276' }
export const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n))
export const phase = (p, start, end) => clamp((p - start) / (end - start))
export const ease = n => n * n * (3 - 2 * n)
export function random(seed) {
  return () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296 }
}
export function sheet(w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')
  paint(ctx, w, h)
  return canvas
}
let fibre
export function grain(ctx, w, h, strength = 0.85) {
  if (!fibre) {
    fibre = sheet(256, 256, (c, a, b) => {
      const rng = random(179), pixels = c.createImageData(a, b)
      for (let i = 0; i < pixels.data.length; i += 4) {
        const tint = rng() > 0.47 ? 255 : 54
        pixels.data[i] = tint; pixels.data[i+1] = tint - 5; pixels.data[i+2] = tint - 14
        pixels.data[i+3] = rng() * 39
      }
      c.putImageData(pixels, 0, 0)
      for (let n=0; n<370; n++) {
        const x=rng()*a, y=rng()*b
        c.strokeStyle=n%3 ? 'rgba(68,48,27,.13)' : 'rgba(255,251,224,.53)'
        c.lineWidth=.45+rng()*.55
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+1+rng()*4,y-1+rng()*2); c.stroke()
      }
    })
  }
  ctx.save(); ctx.globalAlpha=strength; ctx.fillStyle=ctx.createPattern(fibre,'repeat'); ctx.fillRect(0,0,w,h); ctx.restore()
}
export function fill(c, x, y, w, h, color) { c.fillStyle=color; c.fillRect(x,y,w,h) }
export function line(c, pts, color, width=1, close=false) {
  c.beginPath(); pts.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y))
  if (close) c.closePath()
  c.strokeStyle=color; c.lineWidth=width; c.stroke()
}
export function polygon(c, pts, color, border, width=1) {
  c.beginPath(); pts.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.closePath()
  c.fillStyle=color; c.fill()
  if (border) { c.strokeStyle=border; c.lineWidth=width; c.stroke() }
}
export function circle(c,x,y,r,color,outline,width=1) {
  c.beginPath(); c.arc(x,y,r,0,Math.PI*2)
  if(color) { c.fillStyle=color; c.fill() }
  if(outline) { c.lineWidth=width; c.strokeStyle=outline; c.stroke() }
}
export function border(c,x,y,w,h,color,width=1) {
  c.lineWidth=width; c.strokeStyle=color; c.strokeRect(x,y,w,h)
}
export function type(c, message, x, y, size, color, options={}) {
  c.save()
  c.translate(x,y)
  if (options.rotate) c.rotate(options.rotate)
  c.font=(options.weight || 700)+' '+size+'px '+(options.face || '"Paper Condensed", "Arial Narrow", sans-serif')
  c.fillStyle=color; c.textBaseline=options.baseline || 'middle'; c.textAlign=options.align || 'center'
  if (options.tracking) c.letterSpacing=options.tracking+'px'
  if (options.width) c.scale(options.width/Math.max(1,c.measureText(message).width),1)
  c.fillText(message,0,0)
  c.restore()
}
export function dots(c,x,y,w,h,spacing,radius,color) {
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); c.fillStyle=color; c.beginPath()
  for(let j=0;j<=h/spacing+1;j++) for(let i=0;i<=w/spacing+1;i++){
    const px=x+(i+(j%2)*.5)*spacing,py=y+j*spacing
    c.moveTo(px+radius,py); c.arc(px,py,radius,0,7)
  } c.fill(); c.restore()
}
export function star(c,x,y,size,color) {
  polygon(c,[[x,y-size],[x+size*.23,y-size*.23],[x+size,y],[x+size*.23,y+size*.23],[x,y+size],[x-size*.23,y+size*.23],[x-size,y],[x-size*.23,y-size*.23]],color)
}

// The gatefold leaves are cut from this exact rectangle of the ticket proof.
export const ticketGate = { x:348, y:534, width:584, height:257 }

export function cinemaPlate(film=roomProjects.cinema) {
  return sheet(1280,830,(c,w,h)=>{
    const {navy,red,cream,gold}=INK
    const name=film.title.replace(/^The /i,'').toUpperCase().split(' ')
    const venue=name.length>1?name.pop():''
    const [firstTitle,...secondLine]=film.feature.toUpperCase().split(' ')
    fill(c,0,0,w,h,cream)
    // A stepped letterpress surround. Its white line stays visible on the cut edge.
    border(c,9,9,w-18,h-18,red,12)
    border(c,23,23,w-46,h-46,navy,3)
    for(let side=0;side<2;side++){
      c.save(); if(side){c.translate(w,0);c.scale(-1,1)}
      fill(c,33,80,79,668,red)
      for(let x=40;x<111;x+=10) fill(c,x,85,2,658,cream)
      fill(c,47,282,51,269,navy)
      for(let y=120;y<230;y+=18) star(c,73,y,5,cream)
      for(let y=605;y<705;y+=18) star(c,73,y,5,cream)
      c.setLineDash([10,7]); line(c,[[129,89],[129,760]],navy,2); c.setLineDash([])
      for(let i=0;i<5;i++){
        const x=146+i*9
        line(c,[[x,286],[x,142-i*7],[x+95,142-i*7],[x+95,91-i*6],[x+145,91-i*6]],red,3)
      }
      c.restore()
    }
    type(c,'ADMIT ONE',73,417,27,cream,{rotate:-Math.PI/2,tracking:4})
    type(c,'No. 0174',w-73,417,27,cream,{rotate:Math.PI/2,tracking:4})
    // The stepped fan and parallel rules are printed continuously across the ticket.
    for(let i=0;i<27;i++){
      const a=Math.PI+i*Math.PI/26
      line(c,[[640+Math.cos(a)*27,138+Math.sin(a)*27],[640+Math.cos(a)*119,138+Math.sin(a)*105]],gold,i%2 ? 3 : 6)
    }
    circle(c,640,140,36,red)
    fill(c,389,139,502,32,cream)
    type(c,'T H E   P I C T U R E   H O U S E',640,153,19,navy)
    type(c,name.join(' '),645,268,216,red,{width:814})
    type(c,name.join(' '),640,262,216,navy,{width:814})
    type(c,venue.split('').join(' '),640,363,42,red,{width:293})
    for(let side=0;side<2;side++) for(let i=0;i<3;i++){
      const x=side?834:232
      fill(c,x+(side?0:i*14),351+i*10,214-i*14,3+(i%2),navy)
    }
    fill(c,150,424,980,375,navy)
    border(c,164,435,951,348,cream,4)
    // Fluted pilasters and recessed double doors beneath the marquee.
    for(const x of [178,1081]){
      fill(c,x,447,23,326,red); for(let j=4;j<22;j+=5)fill(c,x+j,448,2,323,cream)
    }
    const gate=ticketGate
    c.save();c.translate(gate.x,gate.y)
    fill(c,0,0,gate.width,gate.height,cream)
    border(c,5,5,gate.width-10,gate.height-10,red,7)
    border(c,16,16,gate.width-32,gate.height-32,navy,2)
    type(c,'EVENING SCREENING',gate.width/2,54,26,navy,{tracking:4})
    type(c,'ADMIT',gate.width*.261,136,93,red,{width:233})
    type(c,'ONE',gate.width*.738,136,93,red,{width:183})
    for(const x of [38,gate.width/2+23])fill(c,x,193,gate.width/2-61,2,navy)
    type(c,'STALLS  /  F 12',gate.width*.26,225,24,navy,{tracking:2})
    type(c,'Nº  0 0 1 7 4',gate.width*.74,225,24,navy)
    c.setLineDash([7,6]);line(c,[[292,17],[292,258]],'#a38e70',2);c.restore()
    for(const x of [220,928]){
      fill(c,x,504,109,205,cream); border(c,x+5,509,99,195,gold,3)
      fill(c,x+11,518,87,120,red); circle(c,x+55,563,29,gold)
      polygon(c,[[x+11,620],[x+70,551],[x+98,601],[x+98,639],[x+11,639]],navy)
      type(c,firstTitle,x+54,657,20,navy);type(c,secondLine.join(' '),x+54,679,20,navy)
    }
    fill(c,0,803,w,17,red); fill(c,0,823,w,7,navy)
    grain(c,w,h,1)
  })
}
export function stripePlate(inverted=false) {
  return sheet(1024,96,(c,w,h)=>{
    fill(c,0,0,w,h,INK.cream)
    for(let n=0;n<19;n++) if(n%2===0) fill(c,n*w/19,0,w/19+.4,h,inverted?'#a44830':INK.red)
    fill(c,0,0,w,3,'rgba(255,250,220,.8)')
    fill(c,0,h-3,w,3,'rgba(59,49,34,.35)')
    grain(c,w,h)
  })
}
export function letterBoard(project=roomProjects.cinema) {
  return sheet(1152,130,(c,w,h)=>{
    fill(c,0,0,w,h,INK.cream); border(c,4,4,w-8,h-8,INK.red,8); border(c,18,15,w-36,h-30,INK.navy,3)
    for(let y=28;y<h-19;y+=18) fill(c,23,y,w-46,1.1,'#bba989')
    star(c,62,66,12,INK.red);star(c,w-62,66,12,INK.red)
    type(c,project.feature.toUpperCase(),w/2,70,74,INK.navy,{tracking:12})
    grain(c,w,h)
  })
}
export function sidePlate(hue=INK.red) {
  return sheet(300,510,(c,w,h)=>{
    fill(c,0,0,w,h,hue)
    border(c,10,10,w-20,h-20,INK.cream,4)
    for(let i=0;i<20;i++) line(c,[[20,h-24],[w-20,26+i*19]],'rgba(250,225,179,.47)',2)
    line(c,[[15,h-15],[w-15,15]],INK.cream,3); grain(c,w,h)
  })
}
export function cinemaDoorLining() {
  return sheet(260,240,(c,w,h)=>{
    fill(c,0,0,w,h,INK.navy);border(c,6,6,w-12,h-12,INK.gold,4)
    fill(c,16,16,w-32,151,'#607b84')
    polygon(c,[[16,16],[133,16],[16,150]],'#99ada9')
    polygon(c,[[190,16],[217,16],[88,167],[62,167]],'#849a9c')
    fill(c,w/2-2,16,4,151,INK.cream)
    border(c,18,182,w-36,41,INK.cream,2)
    fill(c,26,142,6,39,INK.gold);grain(c,w,h)
  })
}
export function arcadeCheek(){
  return sheet(270,500,(c,w,h)=>{
    fill(c,0,0,w,h,INK.red)
    dots(c,0,0,w,h,8,1.25,'#963d30')
    const colors=[INK.cream,INK.gold,INK.navy]
    for(let i=0;i<3;i++){
      const x=53+i*18
      line(c,[[x,0],[x,192-i*8],[x+79,272-i*8],[x+79,500]],colors[i],13)
    }
    star(c,188,107,26,INK.cream);star(c,218,76,10,INK.gold)
    grain(c,w,h)
  })
}
export function shopPlate(project=roomProjects.bookshop){
  return sheet(1040,670,(c,w,h)=>{
    fill(c,0,0,w,h,INK.navy); border(c,10,10,w-20,h-20,INK.cream,6)
    for(let i=0;i<4;i++)fill(c,21,24+i*9,w-42,3,INK.cream)
    type(c,project.title.toUpperCase(),w/2,126,98,INK.cream,{width:902})
    fill(c,22,188,w-44,8,INK.gold); fill(c,26,207,w-52,h-225,'#172e42')
    dots(c,32,214,w-64,h-260,10,1.3,'#486279')
    for(const x of [40,975]){
      fill(c,x,217,24,388,INK.blue)
      for(let k=3;k<23;k+=6)fill(c,x+k,217,2,388,INK.cream)
    }
    fill(c,38,551,w-76,19,INK.gold);fill(c,29,589,w-58,53,'#37516a')
    for(let i=0;i<8;i++)border(c,41+i*121,595,110,40,INK.cream,1.6)
    grain(c,w,h)
  })
}
export function windowPlate(){
  return sheet(350,355,(c,w,h)=>{
    fill(c,0,0,w,h,'#688194'); border(c,6,6,w-12,h-12,INK.cream,11)
    polygon(c,[[10,20],[110,10],[10,135]],'#9cabb0')
    polygon(c,[[260,10],[308,10],[71,343],[26,343]],'#8d9fa8')
    fill(c,169,12,11,335,INK.cream);fill(c,10,108,330,9,INK.cream)
    border(c,18,19,w-36,h-38,INK.navy,3);grain(c,w,h)
  })
}
const jacketCache = []
export function jacket(index) {
  if(jacketCache[index])return jacketCache[index]
  jacketCache[index]=sheet(420,625,(c,w,h)=>{
    const [bg,fg,accent]=books[index].palette.map(ink=>ink[1])
    const [first,...rest]=books[index].title.toUpperCase().split(' '),second=rest.join(' ')
    fill(c,0,0,w,h,bg)
    if(index===0){
      type(c,first,30,99,116,fg,{align:'left',width:320});type(c,second,30,194,116,fg,{align:'left',width:356})
      for(let i=0;i<17;i++){
        c.beginPath();c.moveTo(-35,497+i*12);c.bezierCurveTo(42,357+i*11,93,268+i*7,156,392+i*7);c.bezierCurveTo(219,528+i*4,280,281+i*8,453,211+i*12)
        c.lineWidth=5; c.strokeStyle=fg; c.stroke()
      }
      circle(c,77,318,36,accent)
    }else if(index===1){
      for(let j=0;j<3;j++)for(let i=0;i<2;i++){
        c.save();c.translate(119+i*182,123+j*130);c.rotate((i-j)*Math.PI/2)
        c.beginPath();c.arc(0,0,82,Math.PI,2*Math.PI);c.lineTo(82,0);c.closePath();c.fillStyle=(i+j)%2?accent:fg;c.fill();c.restore()
      }
      type(c,first,28,483,79,fg,{align:'left'});type(c,second,28,552,79,fg,{align:'left',width:361})
    }else{
      dots(c,0,0,w,h,13,1.3,'#8293a7')
      for(let i=0;i<18;i++){c.strokeStyle=i%3?fg:INK.blue;c.lineWidth=2;c.beginPath();c.ellipse(215,186+i*6,156-i*3,144-i*3,-.56,0,7);c.stroke()}
      circle(c,254,164,49,accent); star(c,94,101,20,fg)
      type(c,first,28,421,86,fg,{align:'left'});type(c,second,28,498,86,fg,{align:'left',width:364})
    }
    fill(c,27,576,w-54,2,fg)
    type(c,roomProjects.bookshop.title.toUpperCase(),28,596,12,fg,{align:'left',tracking:2.2})
    type(c,'0'+(index+1),386,596,15,fg,{align:'right'})
    grain(c,w,h,1.3)
  })
  return jacketCache[index]
}
export function movieFrame(c,w,h,t=0,film=roomProjects.cinema){
  const {navy,red,gold,cream}=INK,loop=t/film.duration*2*Math.PI
  const [first,...rest]=film.feature.toUpperCase().split(' ')
  fill(c,0,0,w,h,navy)
  c.save();c.scale(w/800,h/400)
  const sunX=529+Math.cos(loop)*60
  circle(c,sunX,171+Math.sin(loop)*28,99,gold)
  for(let i=0;i<9;i++)fill(c,sunX-100,175+i*12,199,2+i*.5,navy)
  for(let i=0;i<17;i++)star(c,(i*147+28)%780,22+(i*39)%157,2+(i%4),cream)
  for(let row=0;row<2;row++){
    const col=row?'#212e34':INK.blue
    for(let i=-1;i<20;i++){
      const x=i*55+Math.sin(loop)*((row+1)*13),y=212+row*30+((i+3)*29%79)
      fill(c,x,y,49,400-y,col);if(i%4===0)fill(c,x+15,y-28,5,31,col)
      for(let j=0;j<3;j++)for(let k=0;k<4;k++)if((i+j+k)%3!==0)fill(c,x+8+j*13,y+10+k*18,4,7,row?gold:cream)
    }
  }
  for(let i=0;i<12;i++){
    c.strokeStyle=i%2?red:cream;c.lineWidth=3.5;c.beginPath();c.moveTo(-10,348+i*5)
    c.bezierCurveTo(305,355+i*3,399,213+i*5,815,244+i*5+Math.sin(loop)*7);c.stroke()
  }
  type(c,first,36,77,86,cream,{align:'left',width:184})
  type(c,rest.join(' '),36,144,86,cream,{align:'left',width:215})
  c.restore()
}
export function arcadeArt(c,w,h,t=0,paddle=.5,play=false) {
  const {navy,blue,gold,red,cream}=INK
  fill(c,0,0,w,h,navy);c.save();c.scale(w/480,h/340)
  dots(c,0,0,480,340,18,1,'#657787')
  for(let j=0;j<3;j++)for(let i=0;i<8;i++)if((i+j*3)%7!==0)fill(c,23+i*55,39+j*26,48,16,[red,gold,blue][j])
  const x=play?paddle*388+46:238, bx=240+Math.sin(t*1.3)*161, by=153+Math.abs(Math.sin(t*1.6))*104
  fill(c,x-42,288,84,10,cream);fill(c,bx-6,by-6,12,12,gold)
  c.restore()
}
export function cabinetPlate(project=roomProjects.arcade){
  return sheet(610,740,(c,w,h)=>{
    fill(c,0,0,w,h,INK.blue);border(c,12,12,w-24,h-24,INK.cream,7)
    fill(c,27,32,w-54,108,INK.navy);type(c,project.title.toUpperCase(),w/2,85,75,INK.cream,{width:498})
    for(let i=0;i<7;i++)fill(c,28+i*79,153,74,10,i%2?INK.gold:INK.red)
    fill(c,46,189,w-92,358,INK.navy)
    for(let i=0;i<12;i++)fill(c,99+i*34,652,15,47,i%2?INK.cream:INK.navy)
    fill(c,24,715,w-48,7,INK.red);grain(c,w,h)
  })
}
