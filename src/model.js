import * as THREE from 'three'
import { INK, sheet, grain, fill, type, border, circle, line, polygon, cinemaPlate, cinemaDoorLining, ticketGate, letterBoard, stripePlate, sidePlate, shopPlate, windowPlate, jacket, cabinetPlate, arcadeCheek, movieFrame, arcadeArt, ease, phase, random } from './print.js'
import { roomProjects, books, href } from './portfolio.js'
import { shopProof, canopyProof, counterDoor, streetDetail } from './storefronts.js'

const HALF = Math.PI/2
const materialCache = new Map()
export function material(print) {
  if(materialCache.has(print)) return materialCache.get(print)
  let options={color:typeof print==='string' ? print : '#ffffff'}
  if(typeof print!=='string'){
    const tex=new THREE.CanvasTexture(print)
    tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=8
    options.map=tex
  }
  const mat=new THREE.MeshStandardMaterial({...options,roughness:1,metalness:0,side:THREE.DoubleSide})
  materialCache.set(print,mat)
  return mat
}
export function joint(parent,x=0,y=0,z=0){
  const group=new THREE.Group();group.position.set(x,y,z);parent.add(group);return group
}
export function paper(parent,outline,print,thickness=.029,backPrint=print) {
  const shape=new THREE.Shape()
  outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath()
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false,curveSegments:1,steps:1})
  geometry.translate(0,0,-thickness)
  geometry.computeBoundingBox()
  const lo=geometry.boundingBox.min,hi=geometry.boundingBox.max
  const uv=geometry.attributes.uv,position=geometry.attributes.position
  for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)-lo.x)/(hi.x-lo.x),(position.getY(i)-lo.y)/(hi.y-lo.y))
  const edge=material('#dfcda9')
  const materials=[material(print),edge]
  if(backPrint!==print){
    const [caps,sides]=geometry.groups
    const perFace=caps.count/2
    geometry.clearGroups()
    geometry.addGroup(caps.start,perFace,2)
    geometry.addGroup(caps.start+perFace,perFace,0)
    geometry.addGroup(sides.start,sides.count,1)
    materials.push(material(backPrint))
  }
  const out=new THREE.Mesh(geometry,materials)
  out.castShadow=true;out.receiveShadow=true
  out.userData.plate={outline,print,backPrint,thickness,box:[lo.x,lo.y,hi.x-lo.x,hi.y-lo.y]}
  parent.add(out);return out
}
export function card(parent,w,h,print,thickness=.029,backPrint=print){
  return paper(parent,[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],print,thickness,backPrint)
}
function crease(parent,w){
  const plate=sheet(1024,46,(c,a,b)=>{
    fill(c,0,0,a,b,'#eddfbe');fill(c,0,6,a,4,'#ffefd2')
    fill(c,0,13,a,4,'#8c795e')
    for(let x=0;x<a;x+=24)fill(c,x,25,13,3,'#aa7958')
    for(const x of [10,a-24])polygon(c,[[x,42],[x+7,32],[x+14,42]],INK.red)
    grain(c,a,b)
  })
  const foot=card(parent,w+.22,.16,plate,.009)
  foot.rotation.x=-HALF;foot.position.set(0,.009,.115)
  foot.userData.layer=4
}
function base(parent,w,stock) {
  const root=joint(parent)
  crease(root,w)
  // The back-bottom edge of the stock shares the axis of the scored binding.
  const hinge=joint(root,0,.009,0)
  const facade=joint(hinge,0,0,stock)
  return {root,facade,hinge}
}

// Two rigid triangles share a diagonal crease. Their outside edges are bound to
// the moving wall and the fixed street. The bisector construction preserves
// all six edge lengths, including at the completely flattened configuration.
function gussets(root,w,depth,texture) {
  const halves=[]
  for(const side of [-1,1]){
    const pair=[]
    for(let leaf=0;leaf<2;leaf++){
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3))
      g.setAttribute('uv',new THREE.Float32BufferAttribute(leaf===0?[0,0,0,1,1,1]:[0,0,1,1,1,0],2))
      const mesh=new THREE.Mesh(g,material(texture))
      mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true
      root.add(mesh);pair.push(mesh)
    }halves.push({side,pair})
  }
  return angle=>{
    const half=angle/2
    const rise=depth*Math.tan(half)
    const inward=Math.sqrt(Math.max(0,depth*depth-rise*rise))
    for(const {side,pair} of halves){
      const x=side*(w/2-.035),baseY=.009
      const o=[x,baseY,0],top=[x,baseY+depth*Math.sin(angle),-depth*Math.cos(angle)]
      const corner=[x-side*inward,baseY+rise,-depth]
      const rear=[x,baseY,-depth]
      for(const [i,points] of [[0,[o,top,corner]],[1,[o,corner,rear]]]){
        const geo=pair[i].geometry,p=geo.attributes.position
        points.forEach((point,k)=>p.setXYZ(k,...point))
        p.needsUpdate=true; geo.computeVertexNormals();geo.computeBoundingSphere()
      }
    }
  }
}
function roof(hinge,w,height,depth,color){
  const binding=joint(hinge,0,height,0)
  const cap=card(binding,w-.07,depth,color,.023)
  // The roof is parallel to the street. Its near edge follows the wall, and
  // the square gussets meet its back corners when the wall reaches 90 degrees.
  cap.position.z=.026
  cap.name='Roof panel'
  return angle=>{binding.rotation.x=-angle}
}
const steppedTicket=(w,h)=>{
  const a=w/2
  const side=[[a,0],[a,.21],[a-.075,.27],[a-.09,.39],[a,.46],[a,h-1.08],[a-.11,h-1.01],[a-.12,h-.89],[a,h-.82],[a,h-.65],[a-.35,h-.65],[a-.35,h-.47],[a-.82,h-.47],[a-.82,h-.30],[1.18,h-.30],[1.18,h-.13],[.58,h-.13],[.58,h],[0,h]]
  return [...side,...side.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
}
export function makeCinema(parent,project=roomProjects.cinema) {
  const {w,h}=project.position,{root,facade,hinge}=base(parent,w,.058)
  root.userData.href=href(project)
  const plate=cinemaPlate(project)
  const gate=ticketGate
  const leafWidth=w*gate.width/plate.width/2
  const gateHeight=h*gate.height/plate.height
  const gateY=h*(1-(gate.y+gate.height)/plate.height)
  const doorFaces=[0,1].map(i=>sheet(gate.width/2,gate.height,(c,a,b)=>{
    c.drawImage(plate,gate.x+i*a,gate.y,a,b,0,0,a,b)
  }))
  fill(plate.getContext('2d'),gate.x,gate.y,gate.width,gate.height,INK.navy)
  const namePlate=sheet(948,246,(c,a,b)=>{
    c.drawImage(plate,166,165,948,246,0,0,a,b)
    line(c,[[5,23],[5,5],[58,5]],INK.red,3);line(c,[[a-58,5],[a-5,5],[a-5,23]],INK.red,3)
  })
  fill(plate.getContext('2d'),166,165,948,246,'#e6d8ba')
  const front=paper(facade,steppedTicket(w,h),plate,.058)
  front.name='Ticket façade';front.userData.layer=8
  const nameHinge=joint(facade,0,h*(1-411/830),.040)
  const nameW=w*948/1280,nameH=h*246/830
  const sign=paper(nameHinge,[[-nameW/2,0],[nameW/2,0],[nameW/2,nameH-.06],[nameW/2-.08,nameH],[-nameW/2+.08,nameH],[-nameW/2,nameH-.06]],namePlate,.027)
  sign.userData.layer=11
  const wing=sidePlate()
  const foldSides=gussets(root,w,1.89,wing)
  const roofPrint=sheet(920,244,(c,a,b)=>{
    fill(c,0,0,a,b,'#a1644e');border(c,7,7,a-14,b-14,'#dec79e',3)
    for(let x=68;x<a;x+=94){
      fill(c,x,10,3,b-20,'#754f42');fill(c,x+3,10,2,b-20,'#dec49b')
    }
    grain(c,a,b)
  })
  const foldRoof=roof(hinge,w,1.89,1.89,roofPrint)
  const stripes=stripePlate(),darkStripes=stripePlate(true)
  const marquee=joint(facade,0,2.13,.065)
  let previous=marquee
  const pleats=[]
  for(let i=0;i<4;i++){
    const hinge=joint(previous,0,i===0?0:-.275,i===0?0:.0035)
    const slat=card(hinge,w-.97,.275,i%2?darkStripes:stripes,.016)
    slat.position.y=-.275;slat.userData.layer=19+i*.4;slat.userData.twoSided=true;pleats.push(hinge);previous=hinge
  }
  const boardHinge=joint(previous,0,-.275,.011)
  const board=card(boardHinge,w-.86,.35,letterBoard(project),.036);board.position.y=-.35;board.userData.layer=22
  // The projecting blade is glued along its left edge, with two printed brass pins.
  const signHinge=joint(facade,-w/2+.075,1.74,.095)
  const signPlate=sheet(148,440,(c,a,b)=>{
    fill(c,0,0,a,b,INK.red);border(c,6,6,a-12,b-12,INK.cream,6);border(c,15,15,a-30,b-30,INK.cream,1.5)
    'CINE'.split('').forEach((s,i)=>type(c,s,a/2,71+i*95,88,INK.cream))
    grain(c,a,b)
  })
  const blade=card(signHinge,.48,1.78,signPlate,.050);blade.position.x=.24;blade.userData.layer=23;blade.userData.twoSided=true
  for(const y of [.12,1.23]){
    const tab=card(signHinge,.14,.06,INK.gold,.018);tab.position.set(.025,y,.03);tab.userData.layer=24
  }
  const film=sheet(648,324,(c,a,b)=>movieFrame(c,a,b,0,project))
  const movie=card(facade,leafWidth*2-.064,gateHeight-.058,film,.016)
  movie.position.set(0,gateY+.029,.042);movie.userData.layer=10;movie.userData.livePrint=true
  const curtains=[]
  const cloth=sheet(160,260,(c,a,b)=>{
    fill(c,0,0,a,b,'#9c392b')
    for(let i=0;i<5;i++){
      fill(c,i*32,0,9,b,'#672d2a');fill(c,i*32+10,0,4,b,'#c66344')
    }
    fill(c,0,b-13,a,3,INK.gold);grain(c,a,b)
  })
  for(const side of [-1,1]){
    const rail=joint(facade,side*leafWidth,gateY,.061)
    const hem=paper(rail,[[0,0],[-side*.40,.046],[-side*.46,gateHeight],[0,gateHeight]],cloth,.012)
    hem.userData.layer=11.5;curtains.push(rail)
  }
  const shutters=[]
  const lining=cinemaDoorLining()
  for(const side of [-1,1]){
    const h=joint(facade,side*leafWidth,gateY,.077)
    const door=card(h,leafWidth,gateHeight,doorFaces[side<0?0:1],.025,lining)
    door.position.x=-side*leafWidth/2
    door.userData.layer=13;door.userData.twoSided=true;shutters.push({h,side})
  }
  const fins=[]
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const anchor=joint(facade,side*(2.94+i*.102),.042,.033)
    const left=paper(anchor,[[0,0],[.057,0],[.057,1.90],[0,1.90]],i%2?INK.cream:INK.red,.01)
    const ridge=joint(anchor,.057,0,0)
    paper(ridge,[[0,0],[.057,0],[.057,1.90],[0,1.90]],INK.red,.010).userData.layer=14
    left.userData.layer=14;fins.push([anchor,ridge])
  }
  const casters=[]
  marquee.traverse(m=>{if(m.userData.plate)casters.push(m)})
  signHinge.traverse(m=>{if(m.userData.plate)casters.push(m)})
  front.userData.shadowsFrom=casters;movie.userData.shadowsFrom=casters
  const filmMat=material(film);filmMat.map.generateMipmaps=false;filmMat.map.minFilter=THREE.LinearFilter
  return {root,facade,hinge,film,duration:project.duration,display:movie,entrance:movie,openDoor(amount){
    for(const rail of curtains)rail.scale.x=1-.92*amount
  },update(p) {
    const angle=HALF*(1-Math.pow(1-p,1.16))
    hinge.rotation.x=angle-HALF
    foldSides(angle);foldRoof(angle)
    nameHinge.rotation.x=.14*ease(phase(p,.25,.94))
    for(const {h,side} of shutters)h.rotation.y=side*2.76*ease(phase(p,.64,.985))
    for(const [anchor,ridge] of fins){anchor.rotation.y=-.93*p;ridge.rotation.y=1.86*p}
    const open=ease(phase(p,.035,.90))
    let last=0
    pleats.forEach((joint,i)=>{
      const a=i%2?(-Math.PI+.09)+1.48*open:-.09-1.66*open
      joint.rotation.x=a-last;last=a
    })
    boardHinge.rotation.x=-last+.10*(1-ease(phase(p,.75,1)))
    signHinge.rotation.y=-1.39*ease(phase(p,.48,.96))
  }, tick(time){
    movieFrame(film.getContext('2d'),film.width,film.height,time,project);filmMat.map.needsUpdate=true
  }}
}
export function makeBookshop(parent,project=roomProjects.bookshop) {
  const {w,h}=project.position,{root,facade,hinge}=base(parent,w,.050)
  root.userData.href=href(project)
  card(facade,w,h,shopPlate(project),.05)
  const foldSides=gussets(root,w,1.67,sidePlate('#45596a'))
  const foldRoof=roof(hinge,w,1.67,1.67,sidePlate('#5f7483'))
  const jackets=[]
  for(let i=0;i<3;i++){
    const b=card(facade,.99,1.45,jacket(i),.072)
    b.position.set((i-1)*1.20,.50,.109);b.rotation.z=[.033,-.033,.018][i]
    b.userData.href=href(books[i])
    jackets.push(b)
  }
  const panes=[]
  for(const sign of [-1,1]){
    const pivot=joint(facade,sign*(w/2-.21),.435,.179)
    const dw=w/2-.225,glazing=card(pivot,dw,1.70,windowPlate(),.028)
    glazing.position.x=-sign*dw/2;glazing.userData.twoSided=true;glazing.userData.layer=16;panes.push({pivot,sign})
  }
  const shelfJoint=joint(facade,0,.47,.031)
  const shelf=card(shelfJoint,w-.39,.37,INK.gold);shelf.position.y=-.37
  const entrance=joint(facade,0,1.28,.08)
  return {root,facade,jackets,entrance,openDoor(amount){
    for(const {pivot,sign} of panes)pivot.position.x=sign*(w/2-.21+1.27*amount)
  },update(p){
    const angle=HALF*p;hinge.rotation.x=angle-HALF;foldSides(angle);foldRoof(angle)
    for(const {pivot,sign} of panes)pivot.rotation.y=sign*1.85*ease(phase(p,sign<0?.15:.23,.98))
    shelfJoint.rotation.x=-HALF*ease(phase(p,.46,1))
  }}
}
export function makeArcade(parent,project=roomProjects.arcade) {
  const {w}=project.position,{root,facade,hinge}=base(parent,w,.045)
  root.userData.href=href(project)
  const design=cabinetPlate(project)
  const lower=sheet(610,235,c=>c.drawImage(design,0,505,610,235,0,0,610,235))
  const lowerFace=card(facade,w,1.14,lower,.045);lowerFace.userData.layer=11
  const screenHinge=joint(facade,0,1.14,-.008)
  const screenSeam=card(screenHinge,w-.04,.045,INK.cream,.012)
  screenSeam.position.y=-.02;screenSeam.userData.layer=6
  const upper=sheet(610,517,c=>c.drawImage(design,0,0,610,517,0,0,610,517))
  const frame=paper(screenHinge,[[-w/2,0],[w/2,0],[w/2,1.94],[w/2-.13,2.07],[-w/2+.13,2.07],[-w/2,1.94]],upper,.032)
  frame.userData.layer=10
  const screen=sheet(480,340,(c,a,b)=>arcadeArt(c,a,b))
  const display=card(screenHinge,1.93,1.16,screen,.014)
  display.position.set(0,.092,.031);display.userData.action='play';display.userData.layer=12;display.userData.livePrint=true
  const displayMat=material(screen);displayMat.map.generateMipmaps=false;displayMat.map.minFilter=THREE.LinearFilter
  // These full-height wings start out on the printed sheet. The leading edge
  // of each cheek is cut to the rake of the monitor and its raised brow.
  const cheeks=[],cheekPrint=arcadeCheek()
  const profile=[[0,0],[1.02,0],[1.12,.16],[1.12,2.83],[.99,3.10],[.55,3.10],[.036,1.28],[0,1.14]]
  for(const side of [-1,1]){
    const binding=joint(facade,side*w/2,0,-.021)
    const cheek=paper(binding,profile.map(([x,y])=>[x*side,y]),cheekPrint,.024)
    cheek.userData.layer=2;cheek.userData.twoSided=true;cheeks.push({binding,side})
  }
  const deckHinge=joint(facade,0,1.17,.059)
  const deckPlate=sheet(580,182,(c,a,b)=>{
    fill(c,0,0,a,b,INK.gold);for(let i=-1;i<11;i++)polygon(c,[[i*61,0],[i*61+23,0],[i*61-48,b],[i*61-71,b]],'rgba(246,225,174,.40)')
    border(c,6,6,a-12,b-12,INK.navy,4)
    circle(c,414,103,30,INK.red,INK.cream,5);circle(c,497,75,23,INK.blue,INK.cream,5);circle(c,121,100,36,INK.navy)
    grain(c,a,b)
  })
  const deck=card(deckHinge,w-.05,.75,deckPlate,.035);deck.position.y=-.75;deck.userData.layer=15
  const knobPivot=joint(deckHinge,-.72,-.42,.028)
  const stick=card(knobPivot,.085,.25,INK.navy,.055)
  stick.position.z=.018;stick.userData.layer=16
  const knobShape=Array.from({length:16},(_,i)=>[Math.sin(i*Math.PI/8)*.157,Math.cos(i*Math.PI/8)*.157+.288])
  paper(knobPivot,knobShape,INK.red,.062).userData.layer=17
  return {root,facade,display,screen,screenHinge,entrance:display,update(p){
    const angle=HALF*p
    hinge.rotation.x=angle-HALF
    screenHinge.rotation.x=-.27*ease(phase(p,.18,.91))
    const close=HALF*ease(phase(p,.20,1))
    for(const {binding,side} of cheeks)binding.rotation.y=side*close
    deckHinge.rotation.x=-1.39*ease(phase(p,.27,.94))
    knobPivot.rotation.x=HALF*ease(phase(p,.63,1))
  }, refresh(){displayMat.map.needsUpdate=true}}
}
function shopCanopy(facade,w,h,kind){
  const canopy=joint(facade,0,h*.62,.073),cloth=canopyProof(kind==='restaurant')
  const shade=card(canopy,w*.93,.72,cloth,.024);shade.position.y=-.72;shade.userData.layer=17
  const hem=joint(canopy,0,-.72,.014)
  const edges=[[-w*.465,0],[w*.465,0]]
  for(let i=24;i>=0;i--)edges.push([(i/24-.5)*w*.93,-.16-(kind==='restaurant'&&i%2?.055:0)])
  paper(hem,edges,cloth,.018).userData.layer=18
  // A pavement tab swings out from the bottom crease, carrying the fixture upright.
  const baseTab=joint(facade,kind==='post'?w*.33:-w*.35,.025,.11)
  card(baseTab,.68,.53,'#ae9874',.017).userData.layer=12
  const foot=joint(baseTab,0,.50,.02),face=card(foot,.63,kind==='post'?1.1:.91,streetDetail(kind),.048)
  face.userData.layer=21;face.userData.twoSided=true
  const back=joint(foot,0,kind==='post'?1.1:.91,-.025)
  const strut=card(back,.61,kind==='post'?1.1:.91,kind==='post'?'#8a4235':'#9b8465',.024)
  strut.position.y=-(kind==='post'?1.1:.91);strut.userData.layer=19
  return p=>{
    const shadeAngle=-1.27*ease(phase(p,.22,.92))
    canopy.rotation.x=shadeAngle;hem.rotation.x=-shadeAngle
    const stance=HALF*ease(phase(p,.32,.97))
    baseTab.rotation.x=stance;foot.rotation.x=-stance+(kind==='post'?0:-.11)*p
    back.rotation.x=(kind==='post'?.19:.38)*p
  }
}
function workshopRoof(facade,w,h){
  const slopes=[],rise=h*.18,span=w/3
  const metal=sheet(320,160,(c,a,b)=>{fill(c,0,0,a,b,'#697c7d');for(let x=0;x<a;x+=24){fill(c,x,0,2,b,'#a3aaa0');fill(c,x+3,0,3,b,'#485f66')}grain(c,a,b)})
  for(let i=0;i<3;i++){
    const ridge=joint(facade,-w/2+(i+.5)*span,h-rise/2,-.06)
    ridge.rotation.z=Math.atan2(rise,span)
    const flap=joint(ridge),panel=card(flap,Math.hypot(span,rise),1.48,metal,.026)
    panel.position.y=-1.48;panel.userData.layer=3;slopes.push(flap)
  }
  const stack=joint(facade,w*.39,h-.19,-.09)
  const bricks=sheet(110,250,(c,a,b)=>{fill(c,0,0,a,b,'#98563e');for(let y=0;y<b;y+=29){fill(c,0,y,a,3,'#d4ad83');fill(c,(y/29%2)*53+24,y,3,29,'#d4ad83')}fill(c,0,0,a,23,INK.navy);grain(c,a,b)})
  const chimney=card(stack,.36,.79,bricks,.12);chimney.userData.layer=4
  return p=>{
    for(const flap of slopes)flap.rotation.x=HALF*ease(phase(p,.12,.93))
    stack.rotation.x=-Math.PI*(1-ease(phase(p,.39,.96)))
  }
}
export function makeStorefront(parent,project){
  const {w,h}=project.position,kind=project.model,workshop=kind==='workshop'
  const {root,facade,hinge}=base(parent,w,.052);root.userData.href=href(project)
  const outline=[[-w/2,0],[w/2,0],[w/2,h]]
  if(workshop){
    for(let i=2;i>=0;i--){const x=-w/2+i*w/3;outline.push([x,h*.82]);if(i)outline.push([x,h])}
  }else outline.push([-w/2,h])
  const front=paper(facade,outline,shopProof(project),.052);front.userData.layer=8
  const depth=workshop?1.79:1.62
  const sides=gussets(root,w,depth,sidePlate(workshop?'#ad8d68':kind==='post'?'#a3634f':'#657768'))
  const cap=roof(hinge,w,depth,depth,sidePlate(workshop?'#7c8170':'#967e66'))
  const details=workshop?workshopRoof(facade,w,h):shopCanopy(facade,w,h,kind)
  const dw=w*(workshop?.28:.207),dh=h*.535
  const entrance=card(facade,dw,dh,'#263a41',.015);entrance.position.set(0,.018,.038);entrance.userData.layer=10
  const jamb=joint(facade,-dw/2,.018,.066)
  const door=card(jamb,dw,dh,counterDoor(kind),.021);door.position.x=dw/2;door.userData.layer=13
  return {root,facade,hinge,entrance,openDoor(t){jamb.rotation.y=-t*1.59},update(p){
    const a=HALF*p;hinge.rotation.x=a-HALF;sides(a);cap(a);details(p)
  }}
}
export const models={cinema:makeCinema,bookshop:makeBookshop,arcade:makeArcade,
  post:makeStorefront,workshop:makeStorefront,restaurant:makeStorefront}
let leafyPrint
function foliage(){
  if(leafyPrint)return leafyPrint
  leafyPrint=sheet(208,284,(c,w,h)=>{
    fill(c,0,0,w,h,'#899477')
    const r=random(881)
    for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=6)if(r()>.14)circle(c,x+(y%12?3:0),y,1.2+r()*.8,'#636f5d')
    polygon(c,[[97,h],[103,51],[111,h]],'#54604d')
    for(let n=0;n<5;n++)for(const s of [-1,1])line(c,[[104,205-n*25],[104+s*(60-n*7),158-n*23]],'#52634e',2.4)
    grain(c,w,h);return
  });return leafyPrint
}
export function tree(parent,x,z,size,pine=false){
  const root=joint(parent,x,.025,z)
  root.scale.setScalar(size);root.rotation.y=(x*3.13)%1.6
  const crown=pine?[[-.46,.28],[-.22,.64],[-.38,.61],[-.14,.96],[-.26,.91],[0,1.52],[.26,.91],[.14,.96],[.38,.61],[.22,.64],[.46,.28]]:
  [[0,.24],[-.28,.29],[-.39,.43],[-.4,.58],[-.48,.68],[-.47,.83],[-.44,.93],[-.37,1.01],[-.36,1.15],[-.26,1.22],[-.21,1.34],[-.08,1.39],[.03,1.47],[.17,1.40],[.23,1.30],[.34,1.26],[.37,1.13],[.45,1.05],[.47,.9],[.44,.78],[.46,.67],[.36,.54],[.34,.4],[.22,.31]]
  for(let i=0;i<2;i++){
    const face=joint(root);face.rotation.y=i*HALF
    paper(face,[[-.058,0],[.057,0],[.045,.48],[-.047,.48]],'#70664d',.016)
    paper(face,crown,foliage(),.021).userData.twoSided=true
  }
  return root
}
