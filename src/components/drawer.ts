import {useRef, type PointerEvent, type MouseEvent} from 'react'
import gsap from 'gsap'

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches

// Pointer capture keeps the brass pull attached even when the finger leaves it.
export function useDrawerPull(direction:1|-1, commit:()=>void) {
  const gesture=useRef<{id:number;start:number;travel:number;moved:boolean}|null>(null)
  const suppress=useRef(false)
  function finish(e:PointerEvent<HTMLButtonElement>,cancel=false){
    const g=gesture.current
    if(!g || g.id!==e.pointerId)return
    gesture.current=null
    const target=e.currentTarget
    const rail=target.closest<HTMLElement>('.drawer-open') ?? target
    const distance=parseFloat(rail.style.getPropertyValue('--travel')) || 0
    const accepted=!cancel && distance>=Math.min(44,g.travel*.4)
    suppress.current=g.moved
    delete rail.dataset.drag
    if(accepted)commit()
    if(!accepted || direction===1)rail.style.removeProperty('--travel')
  }
  return {
    onPointerDown(e:PointerEvent<HTMLButtonElement>){
      if(!e.isPrimary || e.button!==0)return
      suppress.current=false
      const target=e.currentTarget
      const tray=target.closest<HTMLElement>('.drawer-open')
      const travel=tray?Math.max(36,tray.offsetHeight-target.offsetHeight-12):Math.min(112,target.offsetWidth*.55)
      gesture.current={id:e.pointerId,start:e.clientY,travel,moved:false}
      target.setPointerCapture(e.pointerId)
    },
    onPointerMove(e:PointerEvent<HTMLButtonElement>){
      const g=gesture.current
      if(!g || e.pointerId!==g.id)return
      const delta=(e.clientY-g.start)*direction
      if(Math.abs(delta)<4 && !g.moved)return
      g.moved=true
      const rail=e.currentTarget.closest<HTMLElement>('.drawer-open') ?? e.currentTarget
      rail.dataset.drag='true'
      rail.style.setProperty('--travel',Math.min(g.travel,Math.max(0,delta))+'px')
    },
    onPointerUp:(e:PointerEvent<HTMLButtonElement>)=>finish(e),
    onPointerCancel:(e:PointerEvent<HTMLButtonElement>)=>finish(e,true),
    onLostPointerCapture:(e:PointerEvent<HTMLButtonElement>)=>finish(e,true),
    onClick(e:MouseEvent<HTMLButtonElement>){
      if(!e.detail || !suppress.current)commit()
      suppress.current=false
    }
  }
}

// Keep the rear edge fixed while the front travels on its rails. The camera
// moves in from the actual drawer on the desk, independently of the pull.
export function slideDrawer(dialog:HTMLDialogElement,source:HTMLElement,close=false,done?:()=>void){
  document.dispatchEvent(new CustomEvent('drawer-slide',{detail:{close}}))
  const shell=dialog.querySelector<HTMLElement>('.catalogue-shell')!
  const tray=dialog.querySelector<HTMLElement>('.drawer-open')!
  const lip=dialog.querySelector<HTMLElement>('.drawer-lip')!
  gsap.killTweensOf([shell,tray])
  if(reduced()){done?.();return}
  const a=source.getBoundingClientRect()
  const b=tray.getBoundingClientRect()
  const scale=a.width/b.width
  const home={x:a.left+a.width/2-b.left-b.width/2,y:a.top-b.top,scale,rotationX:16}
  const depth=tray.offsetHeight-lip.offsetHeight-16
  const duration=close ? .48 : .84
  shell.style.transformOrigin='50% '+tray.offsetTop+'px'
  const timeline=gsap.timeline({onComplete:done,defaults:{ease:'power3.inOut'}})
  if(close){
    timeline.to(tray,{'--travel':depth+'px',duration:duration*.89},0)
      .to(shell,{...home,opacity:0,duration},0)
  } else {
    timeline.from(shell,{...home,opacity:.4,duration:duration*.88,ease:'power3.out',clearProps:'transform,opacity'},0)
      .fromTo(tray,{'--travel':depth+'px'},{'--travel':'0px',duration:duration*.86,clearProps:'--travel'},.1)
  }
}
