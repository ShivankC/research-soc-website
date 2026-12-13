import { useEffect, useRef, type PointerEvent } from 'react'
import { flushSync } from 'react-dom'
import gsap from 'gsap'

type Props = { direction: number; turn: (dragged: boolean) => void; book?: boolean }

function copy(element: HTMLElement) {
  const node = element.cloneNode(true) as HTMLElement
  node.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
  node.querySelectorAll('textarea').forEach((el,i) => { el.value = element.querySelectorAll('textarea')[i].value })
  node.classList.add('fold-print')
  return node
}

// The crease is the perpendicular bisector between the corner and the hand.
// Reflect the lifted portion around it, keeping the printed reverse aligned.
function makeFold(front: HTMLElement, direction: number, book: boolean) {
  const parent = front.closest<HTMLElement>(book ? '.book-stage' : '.paper-reading, .notes-spread')!
  const rect = front.getBoundingClientRect()
  const origin = parent.getBoundingClientRect()
  const w = rect.width, h = rect.height
  const sheet = document.createElement('div')
  sheet.className = 'hand-fold'
  sheet.inert = true
  sheet.setAttribute('aria-hidden','true')
  Object.assign(sheet.style, { width: w+'px', height: h+'px', left: rect.left-origin.left+'px', top: rect.top-origin.top+'px' })
  const face = copy(front)
  const reverse = book && front.parentElement!.querySelector<HTMLElement>(direction > 0 ? '.leaf-back' : '.leaf-front')
  const flap = document.createElement('div')
  flap.className = 'fold-back'
  if (reverse && reverse !== front) flap.append(copy(reverse))
  const shade = document.createElement('div')
  shade.className = 'fold-shade'
  if (book && front.closest('.is-single')) {
    const neighbor = direction > 0 ? front.parentElement!.nextElementSibling : front.parentElement!.previousElementSibling
    const page = neighbor?.querySelector<HTMLElement>('.leaf-front')
    if (page) sheet.append(copy(page))
  }
  if (!book) {
    const preview = copy(front)
    preview.querySelector('.article-body')!.textContent = (direction > 0 ? front.dataset.next : front.dataset.prev)!
    const page = Number(front.dataset.page) + 1 + direction
    preview.querySelector('.article-pagination span')!.textContent = 'Page '+page+' of '+front.dataset.count
    const buttons = preview.querySelectorAll<HTMLButtonElement>('.article-pagination button')
    buttons[0].disabled = page === 1
    buttons[1].disabled = page === Number(front.dataset.count)
    const caption = preview.querySelector('figcaption')
    if (caption) caption.textContent = caption.textContent!.replace(/^Fig. \d/, 'Fig. '+page)
    sheet.append(preview)
  }
  sheet.append(face, shade, flap)
  parent.append(sheet)
  for (const selector of ['.article-scroll','textarea']) {
    const target = face.querySelector(selector)
    if (target) target.scrollTop = front.querySelector(selector)?.scrollTop ?? 0
  }
  const corner = direction > 0 ? w : 0
  return {
    width: w, remove: () => sheet.remove(),
    draw(progress: number, lift: number) {
      const dx = direction * Math.max(.1, progress * 2*w)
      const dy = Math.min(lift, h*.68, Math.abs(dx)*1.6) * (1-progress)
      const len = Math.hypot(dx,dy)
      const x = dx/len, y = dy/len
      const c = corner*x + h*y - len/2
      const a = 1-2*x*x, b = -2*x*y, d = 1-2*y*y
      const px = c*x, py = c*y
      const far = (w+h)*3
      const clip = (side: number) => {
        const points = [[-1,0],[1,0],[1,side],[-1,side]].map(([u,v]) =>
          (px + far*(u*y+v*x))+'px '+(py + far*(-u*x+v*y))+'px')
        return 'polygon('+points.join(',')+')'
      }
      face.style.clipPath = shade.style.clipPath = clip(-1)
      flap.style.clipPath = clip(1)
      flap.style.transform = `matrix(${a},${b},${b},${d},${2*px},${2*py})`
      const angle = Math.atan2(y,x)*180/Math.PI+90
      const edge = c - Math.min(0,x*w)
      shade.style.background = `linear-gradient(${angle}deg, transparent ${edge-62}px, #5d35102e ${edge-14}px, #361a095e ${edge}px)`
      flap.style.setProperty('--crease', `linear-gradient(${angle}deg,#5b321849 ${edge}px,#fff7db88 ${edge+14}px,transparent ${edge+56}px)`)
    },
  }
}

export function Corner({ direction, turn, book = false }: Props) {
  const cleanup = useRef<() => void>(() => {})
  useEffect(() => () => cleanup.current(), [])
  function start(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return
    e.stopPropagation()
    const button = e.currentTarget
    const front = button.closest<HTMLElement>('.leaf-face,.article-page,.notes-page')!
    button.setPointerCapture(e.pointerId)
    const x = e.clientX, y = e.clientY
    const state = { progress: 0, lift: 0 }
    let fold: ReturnType<typeof makeFold> | undefined
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const move = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== e.pointerId) return
      const distance = direction * (x-event.clientX)
      if (!fold && Math.abs(distance)<5) return
      if (!fold && !reduced) {
        fold = makeFold(front,direction,book)
        front.classList.add('peeling')
      }
      state.progress = Math.min(1, Math.max(0,distance/(2*front.offsetWidth)))
      state.lift = Math.max(6,y-event.clientY+22)
      fold?.draw(state.progress,state.lift)
    }
    const clear = () => {
      window.removeEventListener('pointermove',move)
      window.removeEventListener('pointerup',end)
      window.removeEventListener('pointercancel',end)
      window.removeEventListener('blur',cancel)
    }
    const cancel = () => {
      clear()
      gsap.killTweensOf(state)
      front.classList.remove('peeling')
      fold?.remove()
    }
    function end(event: globalThis.PointerEvent) {
      if (event.pointerId !== e.pointerId) return
      clear()
      const commit = event.type==='pointerup' && (state.progress>.16 || (!fold && Math.abs(x-event.clientX)<5))
      if (!fold) { if (commit) turn(false); return }
      gsap.to(state,{ progress: commit ? 1 : 0, lift: 0, duration: commit ? .46 : .28, ease:'power2.out',
        onUpdate: () => fold?.draw(state.progress,state.lift),
        onComplete: () => {
          cancel()
          if (commit) flushSync(() => turn(true))
        },
      })
    }
    cleanup.current()
    cleanup.current = cancel
    window.addEventListener('pointermove',move)
    window.addEventListener('pointerup',end)
    window.addEventListener('pointercancel',end)
    window.addEventListener('blur',cancel)
  }
  return <button type="button" aria-hidden="true" tabIndex={-1} className={'page-corner '+(direction>0?'is-next':'is-prev')}
    onPointerDown={start} onClick={e=>{ if (!e.detail) turn(false) }} />
}
