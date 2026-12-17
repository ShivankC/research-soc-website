import { postSound } from './postSound'

// Use the dialog's top layer so the actual sealed packet can cross the whole desk.
export function postFlight(scene:HTMLElement, reduced:boolean) {
  const dialog=scene.closest('dialog')!
  const packet=scene.querySelector<HTMLElement>('.post-packet')!
  const rect=scene.getBoundingClientRect()
  const box=packet.getBoundingClientRect()
  const width=innerWidth, height=innerHeight
  const startX=box.left+box.width/2, startY=box.top+box.height/2
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=width*ratio
  canvas.height=height*ratio
  canvas.className='post-trail'
  canvas.setAttribute('aria-hidden','true')
  ctx?.scale(ratio,ratio)
  dialog.append(canvas)
  dialog.dataset.flight='true'
  Object.assign(scene.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'})
  dialog.scrollTop=0

  const clamp=(n:number)=>Math.max(0,Math.min(n,1))
  function pose(t:number){
    const up=clamp(t/.55)
    const lift=1-(1-up)**3
    const u=clamp((t-.35)/1.85)
    const a=u*u
    return {
      x:-Math.min(width*.09,78)*lift+width*(.95*a-.15*Math.sin(Math.PI*u)),
      y:-height*.085*lift+height*(.18*Math.sin(Math.PI*u)-.88*a),
      size:1+.1*lift-.91*u,
      bank:-8*lift+28*Math.sin(2*Math.PI*u)-24*u,
      pitch:lift*9+27*Math.sin(Math.PI*u)
    }
  }

  // Sample along the path by time, so the gold trail stays continuous on slow phones.
  const flecks=Array.from({length:380},(_,i)=>{
    const born=.12+1.78*(i/380)**.68
    const p=pose(born)
    const edge=(Math.random()-.5)*box.width*p.size*(i%3===0?1:.46)
    const angle=p.bank*Math.PI/180
    return {born,x:startX+p.x+edge*Math.cos(angle),y:startY+p.y+box.height*.42*p.size+edge*Math.sin(angle),
      spread:(Math.random()-.5)*135,fall:25+Math.random()*92,life:.68+Math.random()*.58,
      radius:Math.random()*2.1+.8,star:i%7===0}
  })
  function trail(t:number){
    if(!ctx)return
    ctx.clearRect(0,0,width,height)
    for(const f of flecks){
      const age=(t-f.born)/f.life
      if(age<0||age>1)continue
      const x=f.x+age*f.spread,y=f.y+age*age*f.fall
      const r=f.radius*(1-age*.7)
      ctx.globalAlpha=Math.sin(Math.PI*age)**.5
      if(f.star){
        const glow=ctx.createRadialGradient(x,y,0,x,y,r*8)
        glow.addColorStop(0,'#fff7b7')
        glow.addColorStop(.2,'#ffbf3b94')
        glow.addColorStop(1,'#e5920900')
        ctx.fillStyle=glow
        ctx.fillRect(x-r*8,y-r*8,r*16,r*16)
      }
      ctx.fillStyle=f.star?'#fffed8':'#ffcf59'
      ctx.beginPath()
      ctx.arc(x,y,r,0,Math.PI*2)
      ctx.fill()
      if(f.star){
        ctx.beginPath()
        for(let i=0;i<8;i++){
          const angle=i*Math.PI/4+age
          const length=r*(i%2?.72:4.2)
          ctx.lineTo(x+Math.cos(angle)*length,y+Math.sin(angle)*length)
        }
        ctx.fill()
      }
    }
    ctx.globalAlpha=1
  }
  let frame=0
  const start=performance.now()
  function tick(now:number){
    if(!dialog.open)return
    const t=(now-start)/1000
    if(reduced){
      scene.style.opacity=String(1-clamp(t/.22))
    }else{
      const p=pose(t)
      scene.style.transformOrigin=`${startX-rect.left}px ${startY-rect.top}px`
      scene.style.transform=`perspective(1000px) translate3d(${p.x}px,${p.y}px,0) rotateZ(${p.bank}deg) rotateX(${p.pitch}deg) scale(${p.size})`
      trail(t)
    }
    if(t > (reduced ? .25 : 3.16))dialog.close()
    else frame=requestAnimationFrame(tick)
  }
  postSound(reduced?'paper':'flight')
  frame=requestAnimationFrame(tick)
  return ()=>{
    cancelAnimationFrame(frame)
    canvas.remove()
    delete dialog.dataset.flight
    scene.removeAttribute('style')
  }
}
