import { INK, clamp, fill, dots, type, sheet } from './print.js'
import { roomProjects } from './portfolio.js'

export class PaperRally {
  constructor(){this.backdrops=new WeakMap();this.reset()}
  reset(){
    this.state='ready';this.paddle=.5;this.ball={x:.5,y:.67,vx:.23,vy:-.54}
    this.bricks=Array.from({length:21},(_,i)=>({col:i%7,row:Math.floor(i/7),alive:true}));this.score=0
  }
  toggle(){
    if(this.state==='finished'||this.state==='missed')this.reset()
    this.state=this.state==='playing'?'paused':'playing'
  }
  move(value){this.paddle=clamp(value,.12,.88)}
  step(seconds){
    if(this.state!=='playing')return
    const b=this.ball, dt=Math.min(.04,seconds),before=b.y
    b.x+=b.vx*dt;b.y+=b.vy*dt
    if(b.x<.025||b.x>.975){b.vx=-b.vx;b.x=clamp(b.x,.025,.975)}
    if(b.y<.09){b.vy=Math.abs(b.vy);b.y=.09}
    for(const brick of this.bricks){
      const x=.046+brick.col*.133,y=.185+brick.row*.085
      if(brick.alive&&b.x>x-.008&&b.x<x+.124&&b.y>y-.014&&b.y<y+.063){
        brick.alive=false;this.score++;b.vy=-b.vy;b.y+=Math.sign(b.vy)*.018
        if(this.score===this.bricks.length)this.state='finished'
        break
      }
    }
    if(b.vy>0&&before<=.87&&b.y>=.87&&Math.abs(b.x-this.paddle)<.137){
      b.y=.868;b.vy=-.57;b.vx=(b.x-this.paddle)*2.8
    }
    if(b.y>1.03)this.state='missed'
  }
  draw(canvas,showHud=true){
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
    let backdrop=this.backdrops.get(canvas)
    if(!backdrop||backdrop.width!==w||backdrop.height!==h){
      backdrop=sheet(w,h,(ctx)=>{
        fill(ctx,0,0,w,h,INK.navy);dots(ctx,0,0,w,h,w/27,w*.0016,'#657787')
      })
      this.backdrops.set(canvas,backdrop)
    }
    c.drawImage(backdrop,0,0)
    if(showHud){
      type(c,roomProjects.arcade.feature.toUpperCase(),w*.045,h*.077,w*.026,INK.cream,{align:'left',tracking:w*.0026})
      type(c,String(this.score).padStart(2,'0'),w*.955,h*.077,w*.031,INK.cream,{align:'right'})
    }
    for(const b of this.bricks)if(b.alive)fill(c,(.046+b.col*.133)*w,(.185+b.row*.085)*h,.115*w,.051*h,[INK.red,INK.gold,'#91a7b7'][b.row])
    fill(c,(this.paddle-.116)*w,h*.895,.232*w,h*.027,INK.cream)
    fill(c,this.ball.x*w-w*.011,this.ball.y*h-w*.011,w*.022,w*.022,INK.gold)
    if(['missed','finished','paused'].includes(this.state)){
      fill(c,w*.16,h*.505,w*.68,h*.206,INK.navy)
      type(c,{missed:'TRY ANOTHER ROUND',finished:'ALL CLEAR!',paused:'PAUSED'}[this.state],w/2,h*.607,w*.055,INK.cream)
    }
  }
  get button(){return {ready:'Play sketch',paused:'Resume',playing:'Pause',finished:'Play again',missed:'Play again'}[this.state]}
}
