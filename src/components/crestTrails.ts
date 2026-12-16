// Sample the projected anchor of each moving piece, including the tilt and
// perspective of the whole medallion. Spark lifetimes follow the GSAP clock.
export function crestTrails(root:HTMLElement) {
  const canvas=root.querySelector<HTMLCanvasElement>('.crest-trails')!
  const ctx=canvas.getContext('2d')
  if(!ctx) return ()=>{}
  const tracks=Array.from(root.querySelectorAll<HTMLElement>('.spark-source'),anchor=>({anchor,nib:!!anchor.closest('.crest-nib'),x:NaN,y:NaN}))
  type Spark={x:number;y:number;vx:number;vy:number;r:number;birth:number;life:number}
  let sparks:Spark[]=[]
  let w=0,h=0
  return (time:number)=>{
    if(w!==innerWidth || h!==innerHeight){
      w=innerWidth;h=innerHeight
      const dpr=Math.min(devicePixelRatio,1.75)
      canvas.width=w*dpr;canvas.height=h*dpr
      ctx.setTransform(dpr,0,0,dpr,0,0)
      ctx.globalCompositeOperation='lighter'
      sparks=[]
      for(const track of tracks)track.x=NaN
    }
    ctx.clearRect(0,0,w,h)
    for(const track of tracks){
      const {left:x,top:y}=track.anchor.getBoundingClientRect()
      const dx=x-track.x,dy=y-track.y
      const distance=Math.hypot(dx,dy)
      if(distance>.1 && time<3.01){
        const writing=track.nib && time>.44 && time<2.14
        const count=Math.min(25,Math.ceil(distance*(writing ? .32 : 1.7)))
        const drift=Math.min(1,w/680)
        for(let i=0;i<count;i++){
          const f=(i+Math.random())/count
          sparks.push({x:x-f*dx,y:y-f*dy,vx:drift*((Math.random()-.5)*86-88*dx/distance),
            vy:drift*((Math.random()-.5)*86-88*dy/distance),
            r:.5+Math.random()**3*(writing ? 1 : 2),birth:time,life:writing ? .19 : .48+Math.random()*.52})
        }
      }
      track.x=x;track.y=y
    }
    sparks=sparks.filter(p=>time-p.birth<p.life)
    for(const p of sparks){
      const age=time-p.birth,t=age/p.life
      const x=p.x+age*p.vx,y=p.y+age*p.vy+age*age*42
      const r=p.r*(1-.66*t)
      ctx.globalAlpha=(1-t)**1.12
      ctx.fillStyle='#ffac3826'
      ctx.beginPath();ctx.arc(x,y,r*2.9,0,Math.PI*2);ctx.fill()
      ctx.fillStyle=p.r>1.65?'#fff4b6':'#ffbf4b'
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
      if(p.r>2.43){
        ctx.fillRect(x-4*r,y-.38,r*8,.76)
        ctx.fillRect(x-.38,y-4*r,.76,r*8)
      }
    }
  }
}
