import { sheet, INK, random, fill, line, polygon, circle, border, type, grain } from './print.js'
import { email as contactEmail, mainProjects } from './portfolio.js'

export const mapWidth=32,mapFront=5.98,mapBack=-15.5,mapDepth=mapFront-mapBack
export const legendLinks = {
  email:{x:9.14,z:-13.38,width:3.94,height:.40},
  contact:{x:9.15,z:-12.80,width:1.78,height:.45},
}
export const sites=mainProjects.map(p=>p.position)
const cinemaSite=mainProjects.find(p=>p.model==='cinema')?.position
export const riverPath='M -18 4 C -14.1 3.3 -14.2 -1.5 -11 -2.0 S -5.1 -1.12 -3.47 -3.32 S 1.2 -5.8 4.1 -4.82 S 8.2 -2.2 10.0 -2.65 S 14.2 -1.75 17.5 .75'
export const avenuePath='M -17 4.4 L -12.9 4.55 L -4.55 4.55 Q -4.0 4.55 -3.83 4.02 L -2.7 1.33 Q -2.5 .8 -1.85 .8 L 4.35 .8 Q 4.95 .8 5.25 1.32 L 7.2 4.43 Q 7.42 4.72 7.91 4.72 H 13.05 Q 14.7 4.72 14.7 3.1 V -5.35 Q 14.7 -6.85 13.1 -6.85 H 7.4 C 6 -6.85 5.6 -7.68 4.4 -7.68 H -2.2 C -3.5 -7.68 -4.4 -5.84 -5.95 -5.84 H -16.2'
const river=new Path2D(riverPath),avenue=new Path2D(avenuePath)
function strokePath(c,path,color,width) { c.strokeStyle=color; c.lineWidth=width; c.stroke(path) }
function house(c,x,y,w,h,r) {
  const a=.12+r()*.16, roof=.11+r()*.15, depth=.12+r()*.18
  polygon(c,[[x+.07,y+.02],[x+w+.09,y+.02],[x+w+depth+.08,y-depth*.56],[x+depth+.07,y-depth*.56]],'rgba(98,86,55,.13)')
  polygon(c,[[x,y],[x+w,y],[x+w,y-h],[x,y-h]],'#e1d5b6','#827b65',.009)
  polygon(c,[[x+w,y],[x+w+depth,y-depth*.6],[x+w+depth,y-h-depth*.6],[x+w,y-h]],'#c7bea4','#827b65',.009)
  polygon(c,[[x-.025,y-h],[x+w+.025,y-h],[x+w-roof*.28+depth*.5,y-h-roof],[x+depth*.5,y-h-roof]],r()>.65?'#b9a392':'#b9b8a0','#817663',.012)
  polygon(c,[[x+w+.025,y-h],[x+w+depth+.022,y-h-depth*.6],[x+w-roof*.28+depth*.5,y-h-roof]],'#d3c6a8','#817663',.011)
  for(let i=.055;i<w;i+=.056)line(c,[[x+i,y-h-.019],[x+i+depth*.48,y-h-roof+.025]],'rgba(92,85,66,.58)',.007)
  for(let i=.072;i<w-.035;i+=a*.72){
    fill(c,x+i,y-h*.58,.033,h*.27,'#7c806e')
    if(h>.25)fill(c,x+i,y-h*.85,.033,.046,'#82806c')
  }
  if(r()>.4)fill(c,x+w*.69,y-h-roof-.07,.055,.092,'#998b79')
}
function printedTree(c,x,y,s,r){
  c.save(); c.translate(x,y); c.scale(s,s)
  line(c,[[0,.08],[0,-.42]],'#5b6655',.023)
  const p=new Path2D();p.moveTo(0,-.57);p.bezierCurveTo(-.25,-.53,-.25,-.26,-.15,-.2);p.bezierCurveTo(-.02,-.08,.2,-.21,.17,-.34);p.bezierCurveTo(.2,-.49,.1,-.59,0,-.57)
  c.fillStyle=['#a7ac8b','#9ba78b','#bab593'][Math.floor(r()*3)];c.fill(p);c.strokeStyle='#757e64';c.lineWidth=.009;c.stroke(p)
  line(c,[[0,-.16],[0,-.46]],'#738268',.011);line(c,[[0,-.25],[-.072,-.35]],'#738268',.009);c.restore()
}
function factory(c,x,y,w,h,r){
  const wall='#d1c4a5',edge='#777865',d=.30
  polygon(c,[[x+.04,y+.045],[x+w+.08,y+.045],[x+w+d+.09,y-.12],[x+d,y-.12]],'#c2bca3')
  polygon(c,[[x,y],[x+w,y],[x+w,y-h],[x,y-h]],wall,edge,.013)
  polygon(c,[[x+w,y],[x+w+d,y-.16],[x+w+d,y-h-.16],[x+w,y-h]],'#b4b29c',edge,.012)
  for(let i=0;i<4;i++){
    const a=x+i*w/4,b=a+w/4
    polygon(c,[[a,y-h],[b,y-h],[b+d,y-h-.16],[a+.10,y-h-.26]],'#aeb7ac',edge,.012)
    polygon(c,[[a,y-h],[a+.10,y-h-.13],[b,y-h]],'#d8d2b8',edge,.009)
  }
  for(let i=.06;i<w-.05;i+=.092){fill(c,x+i,y-h+.065,.052,.104,'#78847a');fill(c,x+i+.023,y-h+.065,.007,.104,wall)}
  fill(c,x+.07,y-h-.29,.059,.24,'#988976');border(c,x+.07,y-h-.29,.059,.24,edge,.009)
  for(let i=0;i<2;i++)house(c,x+.13+i*w*.48,y+.46,w*.22,.13,r)
}
function mapLabel(c,msg,x,y,size,rotate=0,color='#6a6757',tracking=.014) {
  type(c,msg,x,y,size,color,{rotate,tracking,face:'Inter, sans-serif',weight:600})
}
function mapRoad(c,path,width){
  strokePath(c,path,'#8b8671',width+.036);strokePath(c,path,'#f7efd9',width)
  strokePath(c,path,'#d2c7aa',width-.09);strokePath(c,path,'#f4ecd7',width-.12)
}
function crossing(c,x,y,a=0){
  c.save();c.translate(x,y);c.rotate(a);for(let i=-3;i<=3;i++)fill(c,i*.084-.022,-.22,.047,.44,'#a8a591');c.restore()
}
export function mapPlate() {
  return sheet(3360,Math.round(mapDepth*105),(c,w,h)=>{
    const r=random(651)
    fill(c,0,0,w,h,'#ecdfc0')
    c.save();c.scale(w/mapWidth,h/mapDepth);c.translate(16,-mapBack)
    c.save();c.beginPath();c.rect(-15.76,mapBack+.25,31.52,mapDepth-.5);c.clip()
    const xx=[-16,-14.15,-12.32,-9.7,-8.11,-5.62,-3.62,-1.63,.65,2.95,4.68,6.7,8.65,10.78,12.84,14.35,16]
    const zz=[mapBack,-13.8,-11.94,-10.15,-8.62,-7,-5.37,-3.53,-1.69,.25,2.1,4.09,5.74,7]
    const node=(i,j)=>[xx[i]+Math.sin(zz[j]*.65+i*.69)*.28,zz[j]+Math.sin(xx[i]*.53+j*.52)*.22]
    for(let j=0;j<zz.length-1;j++)for(let i=0;i<xx.length-1;i++){
      const corners=[node(i,j),node(i+1,j),node(i+1,j+1),node(i,j+1)]
      const mid=corners.reduce((a,p)=>[a[0]+p[0]*.25,a[1]+p[1]*.25],[0,0])
      const block=corners.map(p=>[p[0]+(mid[0]-p[0])*.18,p[1]+(mid[1]-p[1])*.18])
      const park=(i*2+j*5)%9===0,colors=['#ded4b7','#e5dbc1','#ded7bf','#d8d3bc','#e6d8bb']
      polygon(c,block,park?'#c4c8a6':colors[Math.floor(r()*colors.length)],'#aaa189',.013)
      const b=new Path2D();block.forEach((a,k)=>k?b.lineTo(...a):b.moveTo(...a));b.closePath();c.save();c.clip(b)
      if(park){
        for(let k=0;k<34;k++)printedTree(c,xx[i]+r()*(xx[i+1]-xx[i]),zz[j]+r()*(zz[j+1]-zz[j]),.46+r()*.48,r)
      }else if((i+2*j)%7===3){
        factory(c,xx[i]+.24,mid[1]+.13,(xx[i+1]-xx[i])*.64,.35,r)
      }else if((i+3*j)%8===2){
        const bw=xx[i+1]-xx[i]
        for(let k=0;k<4;k++)house(c,xx[i]+.16+k*bw*.188,mid[1]+.07,bw*.175,.39+r()*.18,r)
        for(let k=0;k<6;k++)printedTree(c,xx[i]+.19+k*bw*.137,zz[j+1]-.29,.38+r()*.19,r)
        line(c,[[xx[i]+.13,mid[1]+.33],[xx[i+1]-.15,mid[1]+.33]],'#a69a80',.018)
      }else{
        const bw=xx[i+1]-xx[i],bh=zz[j+1]-zz[j]
        for(let row=0;row<2;row++)for(let col=0;col<3;col++){
          if(r()<.16)continue
          const x=xx[i]+bw*(.095+col*.297)+r()*.08,y=zz[j]+bh*(.43+row*.43)
          const ww=bw*(.14+r()*.09),hh=.095+r()*.23
          house(c,x,y,ww,hh,r)
          if(r()<.46)printedTree(c,x+ww+.09,y+.02,.39+r()*.3,r)
        }
        line(c,[[xx[i]+.12,mid[1]+.08],[xx[i+1]-.09,mid[1]-.03]],'#bab39b',.013)
      }
      c.restore()
    }
    // Riverside park and engraved water. The cream banks line up across every fold.
    strokePath(c,river,'#8b977e',2.07);strokePath(c,river,'#c6c8a7',2.035)
    strokePath(c,river,'#f4e8ce',1.68);strokePath(c,river,'#49677a',1.49);strokePath(c,river,'#91abb5',1.445)
    const water=sheet(w,Math.round(14*h/mapDepth),(wc,ww,wh)=>{
      wc.scale(ww/mapWidth,wh/14);wc.translate(16,7);strokePath(wc,river,'#91abb5',1.44)
      wc.globalCompositeOperation='source-atop'
      for(let j=-7;j<7;j+=.053){
        wc.beginPath()
        for(let x=-16;x<16.05;x+=.1){const z=j+Math.sin(x*1.3+j*.7)*.057+Math.sin(x*3.03+j*2.7)*.022;x===-16?wc.moveTo(x,z):wc.lineTo(x,z)}
        wc.lineWidth=.008+r()*.005;wc.strokeStyle=r()>.29?'rgba(47,81,104,.57)':'#e9e2c9';wc.stroke()
      }
      for(let i=0;i<4700;i++){const x=r()*32-16,z=r()*14-7;line(wc,[[x,z],[x+.043+r()*.14,z-.005]],'#dde0cf',.009)}
    })
    c.drawImage(water,-16,-7,32,14)
    mapLabel(c,'F O L D   R I V E R',-7.45,-1.96,.18,-.06,'#445e71')
    mapLabel(c,'F O L D   R I V E R',7.9,-3.55,.14,.4,'#445e71')
    // The cinema leaves a printed floor plan behind as the ticket lifts.
    for(const project of mainProjects){
      const s=project.position,lotW=s.w+(project.model==='arcade'?2.78:.56)
      fill(c,s.x-lotW/2,s.z-s.h-.28,lotW,s.h+.5,'#e9dec1')
      border(c,s.x-lotW/2,s.z-s.h-.28,lotW,s.h+.5,'#b1a68d',.021)
      c.setLineDash([.10,.077]);border(c,s.x-s.w/2-.085,s.z-s.h-.12,s.w+.17,s.h+.18,'#b59b7b',.014);c.setLineDash([])
    }
    if(cinemaSite){
      c.save();c.translate(cinemaSite.x,cinemaSite.z)
      border(c,-3.13,-3.78,6.26,3.33,'#c4b093',.016)
      for(const side of [-1,1])for(let row=0;row<5;row++){
        for(let seat=0;seat<8;seat++){
          const x=side*(.37+seat*.32)
          border(c,x-.11,-3.39+row*.45,.22,.14,'#c1af92',.015)
          fill(c,x-.12,-3.39+row*.45,.24,.035,'#bcaa8e')
        }
      }
      c.restore()
    }
    mapRoad(c,avenue,.68)
    // A two-colour route printed beside the street, with a gap for its street name.
    c.setLineDash([.13,.085]);strokePath(c,avenue,'#bd6a50',.038);c.setLineDash([])
    fill(c,-10.96,4.32,3.71,.41,'#f4ecd7');mapLabel(c,'M A R Q U E E   A V E N U E',-9.1,4.52,.149,0,'#5c6054')
    fill(c,-.15,.59,2.79,.39,'#f4ecd7');mapLabel(c,'B I N D E R Y   L A N E',1.24,.8,.134)
    mapLabel(c,'C I R C U I T   S T R E E T',11.34,4.51,.136)
    mapLabel(c,'S O R T I N G   L A N E',10.3,-6.68,.14)
    mapLabel(c,'M I L L   Y A R D',1.25,-7.5,.14)
    mapLabel(c,'T A B L E   S T R E E T',-8.15,-5.66,.14)
    mapLabel(c,'N O R T H   B A N K',-3.5,-12.6,.22,0,'#5a6d62')
    for(const [x,z] of [[12.62,-6.85],[3.95,-7.68],[-6.05,-5.84]])crossing(c,x,z)
    for(const [x,y,a] of [[-12.77,4.53,.05],[-4.85,4.53,.01],[-2.9,1.69,-1.13],[3.58,.79,0],[8.31,4.7,0]])crossing(c,x,y,a)
    // Engraved footbridges with closely spaced timber planks.
    for(const [x,z,a] of [[-13.05,-.55,-.58],[-4.46,-2.45,.48],[5.8,-3.87,-.38],[12.9,-1.91,-.43]]){
      c.save();c.translate(x,z);c.rotate(a)
      fill(c,-.19,-1.08,.38,2.16,'#e4d7b7');border(c,-.19,-1.08,.38,2.16,'#656b5f',.024)
      for(let j=-1.035;j<1.07;j+=.063)line(c,[[-.17,j],[.17,j]],'#969580',.009)
      for(const side of [-1,1]){
        line(c,[[.213*side,-1.12],[.213*side,1.12]],'#6d7465',.023)
        for(let j=-1.07;j<1.1;j+=.345)fill(c,side*.212-.03,j-.022,.06,.045,'#777a68')
      }c.restore()
    }
    mapLabel(c,'PRESS PARK',-13.36,-2.91,.14,-.13)
    mapLabel(c,'PAPER MILL ROAD',-7.64,-4.38,.129,.05)
    mapLabel(c,'WEST BANK',-14.63,2.51,.138,-1.14)
    mapLabel(c,'STATION ROAD',-.54,5.79,.14,-.1)
    mapLabel(c,'EAST QUAY',12.4,1.38,.13,.12)
    for(const [i,s] of sites.entries()){
      const px=s.x-s.w/2+.23,pz=s.z+.50,color=mainProjects[i].ink
      circle(c,px,pz,.257,'#f3e6c8',color,.023)
      circle(c,px,pz,.212,color)
      type(c,mainProjects[i].n,px,pz+.006,.223,'#f6efd9')
    }
    // The attached ticket stub remains on the sheet as the façade rises.
    if(cinemaSite){
      c.save();c.translate(cinemaSite.x+cinemaSite.w/2+.52,cinemaSite.z-1.26);c.rotate(-Math.PI/2)
      fill(c,-1.24,-.52,2.48,1.04,'#dbb88f');border(c,-1.19,-.46,2.38,.91,'#a3624c',.021)
      c.setLineDash([.054,.043]);line(c,[[-1.18,-.487],[1.18,-.487]],'#957756',.022);c.setLineDash([])
      type(c,'ADMIT ONE',0,-.19,.27,'#944f3e',{tracking:.031})
      type(c,'Nº   0 0 1 7 4',0,.132,.135,'#875f4b')
      for(let i=0;i<37;i++)fill(c,-.86+i*.046,.26,.015+(i%3)*.008,.08,'#996e57')
      c.restore()
    }
    // A compass is set into the corner of the actual printed sheet.
    c.save();c.translate(-14.8,4.97)
    circle(c,0,0,.39,null,'#747660',.018)
    for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);polygon(c,[[0,-.52],[-.072,.02],[.072,.02]],i%2?'#eee3ca':'#454d43','#616953',.011);c.restore()}
    type(c,'N',0,-.71,.21,INK.navy);c.restore()
    c.restore()
    border(c,-15.82,mapBack+.2,31.64,mapDepth-.40,'#807d69',.02);border(c,-15.89,mapBack+.13,31.78,mapDepth-.26,'#8d8771',.01)
    for(let i=-15;i<16;i+=1)for(const z of [mapBack+.2,mapFront-.20])line(c,[[i,z],[i,z+(z>0?-.075:.075)]],'#8e8977',.013)
    // Contact details are printed into the map and have matching links in the final view.
    fill(c,8.8,-15.10,6.72,2.95,'#f1e7cb');border(c,8.8,-15.10,6.72,2.95,INK.navy,.025);border(c,8.87,-15.03,6.58,2.81,INK.navy,.012)
    type(c,'MAP LEGEND',9.14,-14.66,.19,INK.red,{align:'left',tracking:.038})
    type(c,'Arnim Goyal',9.14,-14.03,.68,INK.navy,{align:'left'})
    const email=legendLinks.email,contact=legendLinks.contact
    type(c,contactEmail,email.x,email.z,.265,INK.navy,{align:'left',face:'Inter, sans-serif',weight:600,width:email.width})
    type(c,'Get in touch  ↗',contact.x,contact.z,.29,INK.navy,{align:'left',width:contact.width})
    line(c,[[contact.x,contact.z+.19],[contact.x+contact.width,contact.z+.19]],INK.navy,.019)
    for(let i=0;i<3;i++)circle(c,14.69+i*.18,-14.67,.072,[INK.red,INK.blue,INK.gold][i])
    // The printed registration scale and crease at right angles to the working hinges.
    mapLabel(c,'FOLDED CITY     /     STREET PLAN',-12.92,-6.46,.13,0,'#726c59',.008)
    const creased=c.createLinearGradient(0,-.29,0,.2)
    creased.addColorStop(0,'rgba(99,80,51,0)');creased.addColorStop(.49,'rgba(95,83,62,.10)');creased.addColorStop(.52,'rgba(255,248,221,.63)');creased.addColorStop(1,'rgba(250,239,207,0)')
    fill(c,-16,-.29,32,.49,creased)
    c.restore();grain(c,w,h,1.14)
    const fibers=random(557)
    for(let n=0;n<4600;n++){
      const x=fibers()*w,y=fibers()*h
      line(c,[[x,y],[x+fibers()*10+1,y+fibers()*2-1]],n%3?'rgba(87,73,48,.10)':'rgba(255,249,226,.40)',.48+fibers()*.48)
    }
  })
}
export function woodPlate(){
  return sheet(1536,768,(c,w,h)=>{
    const r=random(1206),im=c.createImageData(w,h),d=im.data
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const warp=8*Math.sin(x*.0027+y*.009)+3.6*Math.sin(x*.0044-y*.021)
      const k=y+warp
      const growth=Math.sin(k*.336+2.6*Math.sin(k*.035)+1.8*Math.sin(x*.0018+k*.056))
      const grainLine=Math.pow(Math.max(0,growth),9)*9+Math.pow(Math.max(0,Math.sin(k*1.09+.9*Math.sin(x*.007))),8)*3
      const v=-grainLine+4*Math.sin(k*.049)+3*Math.sin(y*.012+x*.0007)+(r()-.5)*9
      const i=(y*w+x)*4;d[i]=186+v;d[i+1]=146+v*.83;d[i+2]=103+v*.68;d[i+3]=255
    }
    c.putImageData(im,0,0)
    for(let n=0;n<5800;n++){
      const x=r()*w,y=r()*h,l=2+r()*68
      line(c,[[x,y],[x+l*.48,y+.1],[x+l,y+r()*.6-.3]],n%3?'rgba(90,62,39,.08)':'rgba(251,223,177,.13)',.33+r()*.67)
    }
  })
}
