import { useEffect } from 'react'
import { approachBook } from './NotebookCamera'
import caret from 'textarea-caret'

export function WritingPen() {
  useEffect(() => {
    const pen = new Image()
    pen.src = '/assets/desk-pen.svg'
    pen.alt = ''
    pen.className = 'writing-pen'
    const tools = {pen:new Image(),eraser:new Image(),marker:new Image(),glue:new Image()}
    const instrument = document.createElement('div')
    instrument.className = 'writing-instrument'
    instrument.setAttribute('aria-hidden','true')
    let release: (()=>void) | undefined
    let lastStroke = 0
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function prepare() {
      if (tools.pen.src || motion.matches) return
      for (const [name,img] of Object.entries(tools)) {
        img.src = '/assets/ink/'+name+'.webp'
        img.alt = ''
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
      instrument.classList.remove('writing')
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
        if (book && tools[tool].naturalWidth) {
          if (!instrument.isConnected) document.body.append(instrument)
          const pose = tools[tool]
          instrument.dataset.tool = tool
          if(deleting) left += Math.sin((now-lastStroke)/21)*7*Math.max(0,1-(now-lastStroke)/460)
          if(tool==='glue') left -= 24*Math.max(0,1-(now-lastStroke)/320)
          if (pose.naturalWidth && instrument.firstChild !== pose) instrument.replaceChildren(pose)
          // All four Blender renders share a tip at (1/24, 1/2).
          const width = Math.min(284,Math.max(165,innerWidth*.27))
          const angle = Math.min(82,Math.max(31,90-(innerWidth-left)*.26))
          const wobble = tool==='pen' ? Math.sin((now-lastStroke)/51)*1.6 : 0
          instrument.style.width = width+'px'
          instrument.style.transform = `translate3d(${left+1-width/24}px,${bottom-width/8+wobble}px,0) rotate(${wobble-angle}deg)`
          instrument.classList.add('writing')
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
      instrument.remove()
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
