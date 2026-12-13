import { useEffect } from 'react'
import caret from 'textarea-caret'

export function WritingPen() {
  useEffect(() => {
    const pen = new Image()
    pen.src = '/assets/fountain-pen.webp'
    pen.alt = ''
    pen.className = 'writing-pen'
    let frame = 0, timer = 0
    const hide = () => {
      cancelAnimationFrame(frame)
      pen.classList.remove('writing')
      document.body.classList.remove('ink-active')
    }
    function write() {
      const field = document.activeElement
      if (!(field instanceof HTMLElement) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      if (!field.matches('input:not([type]),input[type=text],input[type=email],textarea,[contenteditable=true]')) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (field !== document.activeElement) return
        let left: number, bottom: number
        const box = field.getBoundingClientRect()
        if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
          if (field.selectionStart == null && field.type !== 'email') return
          const pos = caret(field, field.selectionStart ?? field.value.length)
          left = box.left + pos.left - field.scrollLeft
          bottom = box.top + pos.top + (pos.height || parseFloat(getComputedStyle(field).fontSize)) * .8 - field.scrollTop
        } else {
          const selection = window.getSelection()
          if (!selection?.rangeCount || !selection.isCollapsed) return hide()
          const rect = selection.getRangeAt(0).getBoundingClientRect()
          left = rect.left
          bottom = rect.bottom - rect.height * .2
        }
        if (left < box.left || bottom < box.top || bottom > box.bottom + 3) return hide()
        const host = field.closest('dialog') ?? document.body
        if (pen.parentElement !== host) host.append(pen)
        const length = Math.min(198, innerWidth*.34)
        const angle = Math.min(78, Math.max(32, 90 - (innerWidth-left)*.34))
        pen.style.width = length+'px'
        pen.style.transform = `translate3d(${left-length*.018+2}px,${bottom-length*.07}px,0) rotate(${-angle}deg)`
        pen.classList.add('writing')
        document.body.classList.add('ink-active')
        clearTimeout(timer)
        timer = window.setTimeout(hide, 760)
      })
    }
    document.addEventListener('input',write,true)
    document.addEventListener('focusout',hide)
    document.addEventListener('pointerdown',hide)
    document.addEventListener('scroll',hide,true)
    return () => {
      hide()
      clearTimeout(timer)
      pen.remove()
      document.removeEventListener('input',write,true)
      document.removeEventListener('focusout',hide)
      document.removeEventListener('pointerdown',hide)
      document.removeEventListener('scroll',hide,true)
    }
  },[])
  return null
}
