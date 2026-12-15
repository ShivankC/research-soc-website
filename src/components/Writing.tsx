import { useEffect } from 'react'
import { approachBook } from './NotebookCamera'
import caret from 'textarea-caret'

export function WritingPen() {
  useEffect(() => {
    const pen = new Image()
    pen.src = '/assets/desk-pen.svg'
    pen.alt = ''
    pen.className = 'writing-pen'
    const poses: HTMLImageElement[] = []
    const tools = {eraser:new Image(),marker:new Image(),glue:new Image()}
    const hand = document.createElement('div')
    hand.className = 'writing-hand'
    hand.setAttribute('aria-hidden','true')
    let release: (()=>void) | undefined
    let lastStroke = 0
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function prepare() {
      if (poses.length || motion.matches) return
      for (const [name,img] of Object.entries(tools)) {
        img.src = '/assets/ink/'+name+'.webp'
        img.alt = ''
      }
      for(let i=0;i<12;i++) {
        const img = new Image()
        img.src = '/assets/ink/'+String(i).padStart(2,'0')+'.webp'
        img.alt = ''
        poses.push(img)
      }
    }
    function focus(event: Event) {
      if ((event.target as HTMLElement)?.closest?.('.notes-page')) prepare()
      else leave()
    }
    function leave() {
      release?.()
      release = undefined
      hide()
    }
    function escape(e: KeyboardEvent) {
      if(e.key==='Escape') leave()
      if(e.key.startsWith('Arrow') || e.key==='Home' || e.key==='End') hide()
    }
    let frame = 0, timer = 0
    const hide = () => {
      cancelAnimationFrame(frame)
      hand.classList.remove('writing')
      pen.classList.remove('writing')
      document.body.classList.remove('ink-active')
    }
    function write(event: Event) {
      const field = event.type==='highlight-stroke' ? event.target : document.activeElement
      if (!(field instanceof HTMLElement) || motion.matches) return
      if (!field.matches('input:not([type]),input[type=text],input[type=email],textarea,[contenteditable=true]')) return
      cancelAnimationFrame(frame)
      const book = field.closest('.notes-page')
      const input = event instanceof InputEvent ? event.inputType : ''
      const deleting = input.startsWith('delete') || (event instanceof KeyboardEvent && ['Backspace','Delete'].includes(event.key))
      const marking = event.type==='highlight-stroke'
      const tool = deleting ? 'eraser' : event.type==='paste' || input==='insertFromPaste' ? 'glue' :
        marking ? 'marker' : 'pen'
      if (!book && event.type!=='input') return
      if (book) {
        prepare()
        release ??= approachBook(field)
        lastStroke = performance.now()
      }
      function follow(now: number) {
        if (!field || !(field instanceof HTMLElement)) return
        if (!marking && field !== document.activeElement) return
        let left: number, bottom: number
        const box = field.getBoundingClientRect()
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
          if (field.selectionStart == null && field.type !== 'email') return
          const pos = caret(field, field.selectionStart ?? field.value.length)
          left = box.left + (pos.left - field.scrollLeft) * box.width / field.offsetWidth
          bottom = box.top + (pos.top + (pos.height || parseFloat(getComputedStyle(field).fontSize)) * .8 - field.scrollTop) * box.height / field.offsetHeight
        } else {
          const selection = window.getSelection()
          if (!selection?.rangeCount || (!selection.isCollapsed && !marking)) return hide()
          const range = selection.getRangeAt(0)
          const marked = marking && !range.collapsed
            ? Array.from(field.querySelectorAll('mark')).filter(node=>range.intersectsNode(node)).flatMap(node=>Array.from(node.getClientRects()))
            : []
          const lines = marked.length ? marked : range.getClientRects()
          const t = Math.min(1, Math.max(0,(now-lastStroke)/360))
          const line = Math.min(lines.length-1, Math.floor(t*lines.length))
          const rect = lines[line] ?? range.getBoundingClientRect()
          left = rect.left + (marking ? rect.width*(t*lines.length-line) : 0)
          bottom = rect.bottom - rect.height * (deleting || marking ? .44 : .2)
          if (!rect.height && selection.anchorNode) {
            const node = selection.anchorNode
            const block = node instanceof HTMLElement ? node : node.parentElement
            const blank = block?.getBoundingClientRect()
            if (blank) { left=blank.left; bottom=blank.top+blank.height*.63 }
          }
        }
        if (left < box.left || bottom < box.top || bottom > box.bottom + 3) return hide()
        if (book && poses[0]?.naturalWidth) {
          if (!hand.isConnected) document.body.append(hand)
          const pose = tool==='pen' ? poses[Math.floor(now/43)%poses.length] : tools[tool]
          hand.dataset.tool = tool
          if(deleting) left += Math.sin((now-lastStroke)/21)*7*Math.max(0,1-(now-lastStroke)/460)
          if(tool==='glue') left -= 24*Math.max(0,1-(now-lastStroke)/320)
          if (pose.naturalWidth && hand.firstChild !== pose) hand.replaceChildren(pose)
          const width = Math.min(315,Math.max(178,innerWidth*.26))
          // The Blender plate is 12 by 34 units. The nib is at (2,5).
          const space = Math.max(0,innerWidth-left)
          const angle = -45 + 60 * Math.max(0,1-space/(width*.69))
          hand.style.width = width+'px'
          hand.style.transform = `translate3d(${left+1-width/6}px,${bottom-width*5/12+Math.sin(now/32)*1.6}px,0) rotate(${angle}deg)`
          hand.classList.add('writing')
          pen.classList.remove('writing')
          document.body.classList.add('ink-active')
          if(now-lastStroke<480) frame=requestAnimationFrame(follow)
          return
        }
        const host = field.closest('dialog') ?? document.body
        if (pen.parentElement !== host) host.append(pen)
        const length = Math.min(198, innerWidth*.34)
        const angle = Math.min(78, Math.max(32, 90 - (innerWidth-left)*.34))
        pen.style.width = length+'px'
        pen.style.transform = `translate3d(${left-length*.018+2}px,${bottom-length*.07}px,0) rotate(${-angle}deg)`
        pen.classList.add('writing')
        document.body.classList.add('ink-active')
        if(book && now-lastStroke<480) frame=requestAnimationFrame(follow)
      }
      frame=requestAnimationFrame(follow)
      clearTimeout(timer)
      timer = window.setTimeout(hide, 720)
    }
    function erase(event: KeyboardEvent) {
      if (!event.isComposing && (event.key==='Backspace'||event.key==='Delete')) write(event)
    }
    function scroll() {
      if (performance.now()-lastStroke>450) hide()
    }
    motion.addEventListener('change',leave)
    window.addEventListener('resize',leave)
    document.addEventListener('focusin',focus)
    document.addEventListener('keydown',escape)
    document.addEventListener('input',write,true)
    document.addEventListener('keydown',erase,true)
    document.addEventListener('paste',write,true)
    document.addEventListener('highlight-stroke',write,true)
    document.addEventListener('focusout',hide)
    document.addEventListener('pointerdown',hide)
    document.addEventListener('scroll',scroll,true)
    return () => {
      hide()
      clearTimeout(timer)
      leave()
      hand.remove()
      pen.remove()
      motion.removeEventListener('change',leave)
      window.removeEventListener('resize',leave)
      document.removeEventListener('focusin',focus)
      document.removeEventListener('keydown',escape)
      document.removeEventListener('input',write,true)
      document.removeEventListener('keydown',erase,true)
      document.removeEventListener('paste',write,true)
      document.removeEventListener('highlight-stroke',write,true)
      document.removeEventListener('focusout',hide)
      document.removeEventListener('pointerdown',hide)
      document.removeEventListener('scroll',scroll,true)
    }
  },[])
  return null
}
