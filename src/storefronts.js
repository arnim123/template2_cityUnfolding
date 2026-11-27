// Flat proofs are used both on the hinged card stock and in the Work index.
import { INK, sheet, fill, type, border, circle, line, polygon, grain, dots } from './print.js'

const cache=new WeakMap()
function sash(c,x,y,w,h,arched=false){
  c.save()
  c.beginPath()
  if(arched){c.moveTo(x,y+h);c.lineTo(x,y+w*.40);c.bezierCurveTo(x,y-w*.12,x+w,y-w*.12,x+w,y+w*.40);c.lineTo(x+w,y+h);c.closePath()}
  else c.rect(x,y,w,h)
  c.fillStyle='#304554';c.fill();c.strokeStyle=INK.cream;c.lineWidth=9;c.stroke();c.clip()
  polygon(c,[[x,y+h*.64],[x+w*.67,y],[x+w*.96,y],[x,y+h*.91]],'#71868a')
  fill(c,x+w*.47,y,6,h,INK.cream);fill(c,x,y+h*.37,w,6,INK.cream)
  for(let i=0;i<3;i++)fill(c,x+8+i*w*.30,y+h-21,w*.24,17,['#a96942','#ceb071','#bc7763'][i])
  c.restore()
}
function sign(c,text,x,y,w,h,ground,ink){
  fill(c,x+3,y+4,w,h,'#483b2e');fill(c,x,y,w,h,ground)
  border(c,x+5,y+5,w-10,h-10,ink,2)
  type(c,text,x+w/2,y+h*.52,h*.77,ink,{width:w*.86})
}
export function shopProof(p){
  if(cache.has(p))return cache.get(p)
  const art=sheet(768,500,(c,w,h)=>{
    const {navy,cream,red,gold}=INK
    if(p.model==='post'){
      fill(c,0,0,w,h,'#a65743')
      for(let y=0;y<h;y+=27){
        fill(c,0,y,w,2,'#dfbc91')
        for(let x=(y/27%2)*33;x<w;x+=66)fill(c,x,y,2,27,'#dcad88')
      }
      for(const x of [13,712]){fill(c,x,0,42,h,'#eadbb8');for(let y=10;y<h;y+=33)fill(c,x,y,42,3,'#b6a58b')}
      fill(c,0,0,w,23,cream);fill(c,10,30,w-20,7,gold)
      sign(c,p.sign,85,55,598,94,cream,navy)
      sash(c,95,216,153,230,true);sash(c,512,216,153,230,true)
      fill(c,295,210,178,290,cream);fill(c,310,224,148,278,navy)
      circle(c,385,183,22,navy,cream,5);line(c,[[374,183],[385,183],[385,169]],cream,3)
      fill(c,0,475,w,25,'#cdb991')
    }else if(p.model==='workshop'){
      fill(c,0,0,w,h,'#b99565')
      for(let x=0;x<w;x+=29){fill(c,x,0,3,h,'#876b50');fill(c,x+4,0,2,h,'#dfc394');line(c,[[x+12,67],[x+14,198],[x+11,321]],'#aa865d',1.5)}
      for(let i=0;i<3;i++){
        const x=i*w/3
        polygon(c,[[x+9,93],[x+w/3-12,10],[x+w/3-12,93]],'#4c6872',cream,4)
        for(let j=1;j<5;j++)fill(c,x+j*48,98-j*16,3,j*16-6,cream)
      }
      sign(c,p.sign,42,119,w-84,78,navy,cream)
      sash(c,49,245,188,171);sash(c,534,245,184,171)
      fill(c,265,229,239,271,navy);fill(c,0,448,w,17,'#76664e')
      for(let i=0;i<17;i++)fill(c,34+i*44,462,3,i%4?14:23,'#695940')
    }else{
      fill(c,0,0,w,h,'#4a6359')
      for(let i=0;i<10;i++)border(c,i*78+4,215,67,264,'#7b8771',3)
      fill(c,0,0,w,18,navy);fill(c,0,20,w,15,gold)
      sign(c,p.sign,26,51,w-52,102,navy,cream)
      for(const x of [54,506]){
        sash(c,x,225,206,195,true)
        circle(c,x+104,321,34,'#e6d6ad',gold,4);circle(c,x+104,321,22,null,'#879b92',2)
        line(c,[[x+47,337],[x+47,302]],cream,4);line(c,[[x+161,337],[x+161,302]],cream,4)
      }
      fill(c,287,216,192,284,cream);fill(c,303,226,160,274,navy)
      fill(c,0,451,w,12,gold);fill(c,0,477,w,23,navy)
    }
    grain(c,w,h,1.05)
  })
  cache.set(p,art);return art
}
export function counterDoor(kind){
  return sheet(186,270,(c,w,h)=>{
    const stock=kind==='workshop'?'#86694c':kind==='post'?'#ad5942':'#4a6359'
    fill(c,0,0,w,h,stock);border(c,4,4,w-8,h-8,INK.cream,5)
    sash(c,20,18,w-40,137,kind!=='workshop')
    border(c,21,181,w-42,63,INK.cream,3);circle(c,w-22,163,5,INK.gold)
    if(kind==='post'){fill(c,51,190,84,17,INK.gold);fill(c,60,196,66,4,INK.navy)}
    grain(c,w,h)
  })
}
export function canopyProof(striped){
  return sheet(540,120,(c,w,h)=>{
    fill(c,0,0,w,h,INK.red)
    for(let x=0;x<w;x+=60){
      if(striped)fill(c,x,0,30,h,INK.cream)
      fill(c,x+1,0,2,h,striped?'#bb9976':'#cf7959')
    }
    fill(c,0,h-12,w,3,INK.gold);grain(c,w,h)
  })
}
export function streetDetail(kind){
  return sheet(174,246,(c,w,h)=>{
    if(kind==='post'){
      fill(c,0,0,w,h,'#a84434');border(c,8,8,w-16,h-16,INK.cream,4)
      fill(c,18,28,w-36,24,INK.navy);fill(c,20,23,w-40,7,INK.gold)
      type(c,'POST',w/2,99,46,INK.cream);fill(c,34,133,106,65,INK.cream)
      for(let j=0;j<4;j++)fill(c,46,146+j*9,80-j%2*19,2,INK.navy)
    }else{
      fill(c,0,0,w,h,'#ae936c');fill(c,10,9,w-20,h-23,'#30443e')
      type(c,'Menu',w/2,59,43,INK.cream);line(c,[[29,87],[143,83]],INK.gold,2)
      circle(c,86,140,31,null,INK.cream,3);circle(c,86,140,22,null,'#b7c3ac',2)
      for(let i=0;i<3;i++)line(c,[[40,192+i*8],[132-i*9,190+i*8]],INK.cream,2)
    }
    grain(c,w,h)
  })
}
export function tradePrint(p){
  return sheet(880,580,(c,w,h)=>{
    const workshop=p.model==='workshop'
    fill(c,0,0,w,h,workshop?'#bac0b3':p.model==='post'?'#ccb08d':'#c7b774')
    if(workshop){for(let x=0;x<w;x+=33)fill(c,x,0,1,h,'#a4ada0');for(let y=0;y<h;y+=33)fill(c,0,y,w,1,'#a4ada0')}
    c.save();c.translate(w*.51,h*.51);c.rotate(workshop?.045:-.055)
    c.shadowColor='#43372865';c.shadowBlur=14;c.shadowOffsetX=7;c.shadowOffsetY=12
    fill(c,-303,-198,606,396,INK.cream);c.shadowColor='transparent'
    c.drawImage(shopProof(p),-292,-187,584,374)
    if(p.model!=='workshop'){c.drawImage(canopyProof(p.model==='restaurant'),-271,-55,542,34);c.drawImage(streetDetail(p.model),191,60,75,109)}
    c.restore();dots(c,25,h-29,36,12,8,1.5,'#6f7261');grain(c,w,h)
  })
}
