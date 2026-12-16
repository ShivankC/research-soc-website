import { memo, useEffect, useRef } from 'react'

// Scatter small torn flakes once per visit. Reuse their positions on resize.
export const GoldLeaf = memo(function GoldLeaf() {
  const layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = layer.current!
    const canvas = root.querySelector('canvas')!
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const flakes = Array.from({length:750}, () => ({
      x:Math.random(), y:Math.random(), size:.45 + Math.random() ** 3 * 2.6,
      angle:Math.random()*Math.PI, light:.38+Math.random()*.6,
    }))
    const observer = new ResizeObserver(() => {
      const w = root.clientWidth, h = root.clientHeight
      if (!w || !h) return
      const ratio = Math.min(devicePixelRatio,1.5,2400/Math.max(w,h))
      canvas.width = Math.round(w*ratio)
      canvas.height = Math.round(h*ratio)
      ctx.scale(ratio,ratio)
      const count = Math.min(flakes.length,Math.ceil(w*h/3500))
      for (const {x,y,size,angle,light} of flakes.slice(0,count)) {
        ctx.save()
        ctx.translate(x*w,y*h)
        ctx.rotate(angle)
        ctx.scale(size,size)
        ctx.globalAlpha=light
        ctx.fillStyle=light>.72?'#ffe29a':'#e6ac4b'
        ctx.beginPath()
        ctx.moveTo(-.72,0);ctx.lineTo(-.24,-.54);ctx.lineTo(.82,-.28)
        ctx.lineTo(.56,.34);ctx.lineTo(-.34,.59);ctx.fill()
        ctx.restore()
      }
    })
    observer.observe(root)
    const sparks = Array.from({length:12},(_,i)=>{
      const star=document.createElement('i')
      const {x,y,size}=flakes[i]
      star.style.cssText=`left:${x*100}%;top:${y*100}%;width:${6+size*2}px;animation-delay:-${Math.random()*8}s;animation-duration:${5+Math.random()*5}s`
      root.append(star)
      return star
    })
    return ()=>{observer.disconnect();sparks.forEach(star=>star.remove())}
  },[])
  return <div className="gold-leaf" aria-hidden="true" ref={layer}><canvas/></div>
})
