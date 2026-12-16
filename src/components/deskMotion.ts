import gsap from 'gsap'
import lifts from '../desk-lifts.json'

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
  const loose = sheet.matches('.lifted-card,.panel-calendar,.casebook')
  const track = loose ? lifts.loose : lifts.bound
  const side = dx < 0 ? -1 : 1
  const height = Math.min(42,b.height*.085,innerHeight*.05)
  const keyframes: Keyframe[] = track.map(([x,y,z,pitch,bank,roll],i) => {
    const size = scale + (1-scale)*x + .045*z
    const tx = dx*(1-x)
    const ty = dy*(1-y)-height*z
    const transform = `perspective(1500px) translate3d(${tx}px,${ty}px,0) rotateX(${pitch}deg) rotateY(${side*bank}deg) rotateZ(${side*roll}deg) scale(${size})`
    // Calendar dimming belongs to the editor, even during the lift.
    return sheet.matches('.panel-calendar') ? {transform} : {transform, opacity:Math.min(1,i/6)}
  })
  if (returning) {
    keyframes.reverse()
    // Closing mid-flight must continue from the visible position.
    if (current) keyframes.splice(0,keyframes.length-1,{transform:current,opacity:1})
  }
  window.dispatchEvent(new CustomEvent('desk-flight',{detail:{sheet,source:a,returning,duration}}))
  const animation=sheet.animate(keyframes,{duration,easing:current && returning?'ease-in':'linear',fill:returning?'forwards':'none'})
  details.get(sheet)?.revert()
  if (!returning) animateDetails(sheet,duration/1000)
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

const details = new WeakMap<HTMLElement,gsap.core.Timeline>()

// Choreograph the parts independently of the outer object's flight.
function animateDetails(sheet:HTMLElement, seconds:number) {
  const timeline=gsap.timeline({onComplete:()=>details.delete(sheet)})
  const reveal=(selector:string,from:gsap.TweenVars,at:number,stagger=.045)=>{
    const parts=sheet.querySelectorAll(selector)
    if (!parts.length) return
    timeline.from(parts,{duration:.43,ease:'power3.out',stagger,opacity:0,
      ...from,clearProps:'transform,opacity,transformOrigin'},at*seconds)
  }
  if (sheet.matches('.catalogue-shell')) {
    reveal('.drawer-lip',{y:-48,rotationX:30,transformOrigin:'50% 100%'},.16)
    reveal('.divider-tab',{y:24,rotationX:56,transformOrigin:'50% 100%'},.46)
    reveal('.drawer-lip .catalogue-handle',{rotationX:80,transformOrigin:'50% 0%',ease:'back.out(2)'},.63)
  } else if (sheet.matches('.portfolio')) {
    reveal('header svg,header h2',{x:14},.54)
    reveal('.print-plate',{y:10,duration:.65},.77,.11)
    reveal('.read-file',{x:-8},.94,.1)
  } else if (sheet.matches('.book-shell')) {
    reveal('.book-seal',{scale:1.24,rotation:-10},.23)
    reveal('.book-cover-title,.book-cover-edition',{y:12},.35)
    reveal('.book-controls',{y:16},.78)
  } else if (sheet.matches('.panel-calendar')) {
    reveal('.month-nav strong',{y:-12},.52)
    reveal('.almanac tbody tr',{y:-8},.62,.035)
  } else if (sheet.matches('.lifted-card')) {
    reveal('.lifted-head,h3,.lifted-actions',{y:9},.46,.08)
  } else if (sheet.matches('.casebook')) {
    reveal('.case-row svg,li svg',{scale:.55,rotation:-18},.54)
  }
  if (timeline.duration()) details.set(sheet,timeline)
}

// One shared reflection follows the mouse on the material under the pointer.
// It never participates in hit testing or changes a button's bounds.
export function reflectedLight() {
  const surfaces='.folder-flap,.yearbook-cover,.catalogue-front,.drawer-lip,.file-pocket,.portfolio li,.index-card,.book-cover-art,.seal-mount'
  const gloss=document.createElement('span')
  gloss.className='moving-reflection'
  gloss.setAttribute('aria-hidden','true')
  const x=gsap.quickTo(gloss,'--spot-x',{duration:.32,ease:'power2.out'})
  const y=gsap.quickTo(gloss,'--spot-y',{duration:.32,ease:'power2.out'})
  let target:HTMLElement|null=null
  function leave(){
    if (!target) return
    target=null
    gsap.to(gloss,{opacity:0,duration:.25,overwrite:'auto',onComplete:()=>gloss.remove()})
  }
  function move(e:PointerEvent){
    if(e.pointerType!=='mouse' || e.buttons || !(e.target instanceof Element)) return leave()
    const next=e.target.closest<HTMLElement>(surfaces)
    if(!next || next.closest('[inert]')) return leave()
    const rect=next.getBoundingClientRect()
    const px=e.clientX-rect.left,py=e.clientY-rect.top
    if(next!==target){
      target=next
      target.append(gloss)
      gsap.killTweensOf(gloss,'opacity')
      gsap.set(gloss,{opacity:0,'--spot-x':px,'--spot-y':py})
      gsap.to(gloss,{opacity:1,duration:.28})
      x(px,px)
      y(py,py)
    } else {
      x(px)
      y(py)
    }
  }
  document.addEventListener('pointermove',move,{passive:true})
  document.addEventListener('pointerleave',leave)
  document.addEventListener('pointerdown',leave)
  return ()=>{
    document.removeEventListener('pointermove',move)
    document.removeEventListener('pointerleave',leave)
    document.removeEventListener('pointerdown',leave)
    gsap.killTweensOf(gloss)
    gloss.remove()
  }
}
