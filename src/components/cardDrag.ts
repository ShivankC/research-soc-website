import {useEffect, useRef, type PointerEvent, type MouseEvent} from 'react'
import type {Resource} from '../data/repository'

type Drag = {
  id:number; x:number; y:number; card:HTMLElement; tray:HTMLDialogElement
  bounds:DOMRect; copy?:HTMLElement
}

// Render above the drawer's clipping edge, inside the native dialog top layer.
export function useCardDrag(open:(item:Resource,from?:DOMRect)=>void, putBack:(from:DOMRect)=>void){
  const drag=useRef<Drag|null>(null)
  const ignoreClick=useRef(false)
  function reset(){
    const d=drag.current
    if(!d)return
    d.copy?.remove()
    delete d.card.dataset.held
    delete d.tray.dataset.replacing
    drag.current=null
  }
  useEffect(()=>{
    function cancel(e:KeyboardEvent){if(e.key==='Escape')reset()}
    window.addEventListener('keydown',cancel)
    return ()=>{window.removeEventListener('keydown',cancel);reset()}
  },[])
  function start(e:PointerEvent<HTMLElement>){
    if(!e.isPrimary || e.button!==0 || (e.target as Element).closest('a,.lifted-actions'))return
    reset()
    ignoreClick.current=false
    const card=e.currentTarget
    const tray=card.closest('dialog')!
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,card,tray,bounds:card.getBoundingClientRect()}
    card.setPointerCapture(e.pointerId)
  }
  function move(e:PointerEvent<HTMLElement>){
    const d=drag.current
    if(!d || e.pointerId!==d.id)return
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    if(!d.copy){
      if(Math.hypot(dx,dy)<6)return
      const copy=d.card.cloneNode(true) as HTMLElement
      copy.inert=true
      copy.removeAttribute('id')
      copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
      copy.querySelector('.moving-reflection')?.remove()
      copy.classList.add('card-in-hand')
      const b=d.bounds
      Object.assign(copy.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'})
      d.tray.append(copy)
      d.card.dataset.held='true'
      if(d.card.matches('.lifted-card'))d.tray.dataset.replacing='true'
      d.copy=copy
      ignoreClick.current=true
    }
    const angle=Math.max(-5,Math.min(5,dx*.035-dy*.012))
    d.copy.style.transform=`translate3d(${dx}px,${dy}px,0) rotate(${angle}deg)`
  }
  function end(e:PointerEvent<HTMLElement>,item?:Resource){
    const d=drag.current
    if(!d || e.pointerId!==d.id)return
    const b=d.copy?.getBoundingClientRect()
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    const slot=d.tray.querySelector('.is-empty .index-card')?.getBoundingClientRect()
    const overSlot=slot && e.clientX>=slot.left && e.clientX<=slot.right && e.clientY>=slot.top && e.clientY<=slot.bottom
    reset()
    if(!b)return
    if(item && (Math.abs(dy)>28 || Math.abs(dx)>52))open(item,b)
    if(!item && (dy>34 || overSlot))putBack(b)
  }
  return (item?:Resource)=>({
    onPointerDown:start,onPointerMove:move,
    onPointerUp:(e:PointerEvent<HTMLElement>)=>end(e,item),
    onLostPointerCapture:reset,onPointerCancel:reset,
    onClick:(e:MouseEvent<HTMLElement>)=>{
      e.stopPropagation()
      if(item && (!ignoreClick.current || !e.detail))open(item)
      ignoreClick.current=false
    }
  })
}
