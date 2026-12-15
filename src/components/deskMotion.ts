// Match the physical object on the desk to its open view. Re-measure both
// ends for the return trip, since a phone may have rotated while reading.
const moves = new WeakMap<HTMLElement, Animation>()
export function liftFrom(source: HTMLElement | null, sheet: HTMLElement | null, returning=false, duration=650) {
  if (!source || !sheet || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const prior = moves.get(sheet)
  const current = prior && getComputedStyle(sheet).transform
  prior?.cancel()
  const a = source.getBoundingClientRect()
  const b = sheet.getBoundingClientRect()
  if (!a.width || !b.width) return
  const dx = Math.max(0, Math.min(innerWidth,a.left+a.width/2))-b.left-b.width/2
  const dy = Math.max(0, Math.min(innerHeight,a.top+a.height/2))-b.top-b.height/2
  const scale = Math.min(.88,Math.max(.14,Math.min(a.width/b.width,a.height/b.height)))
  const angle = dx < 0 ? -7 : 6
  const home = `perspective(1400px) translate3d(${dx}px,${dy}px,0) rotateX(24deg) rotateZ(${angle}deg) scale(${scale})`
  const resting = 'perspective(1400px) translate3d(0,0,0) rotateX(0deg) rotateZ(0deg) scale(1)'
  const keyframes: Keyframe[] = returning ? [
    { transform:current || resting, opacity:1 },
    { transform:home, opacity:0 }
  ] : [
    { transform:home, opacity:0 },
    { opacity:1,offset:.23 },
    { transform:`perspective(1400px) translate3d(${dx*.045}px,${dy*.04-9}px,0) rotateX(3deg) rotateZ(${angle*.14}deg) scale(.994)`, offset:.72 },
    { transform:resting, opacity:1 }
  ]
  // Leave calendar dimming under the control of the notes editor.
  if (sheet.classList.contains('panel-calendar')) {
    for (const frame of keyframes) delete frame.opacity
  }
  const animation=sheet.animate(keyframes,{duration,easing:returning?'cubic-bezier(.52,.04,.78,.58)':'cubic-bezier(.22,.65,.27,1)',fill:returning?'forwards':'none'})
  moves.set(sheet,animation)
  animation.onfinish=()=>moves.delete(sheet)
  return animation
}

// Keep the large light falloff on its own compositor layer. The restrained
// travel models the change in reflected window light across the leather.
export function followLight(light: HTMLElement) {
  let frame=0
  let x=0, y=0
  const move=(event: PointerEvent)=>{
    if (event.pointerType!=='mouse') return
    x=(event.clientX/innerWidth-.5)*28
    y=(event.clientY/innerHeight-.5)*15
    if (!frame) frame=requestAnimationFrame(()=>{
      frame=0
      light.style.transform=`translate3d(${x}vw,${y}vh,0)`
    })
  }
  window.addEventListener('pointermove',move,{passive:true})
  return ()=>{
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove',move)
  }
}
