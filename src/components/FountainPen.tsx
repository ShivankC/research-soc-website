import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

export function FountainPen({ animate, onWrite }: { animate: boolean; onWrite: () => void }) {
  const pen = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const button = pen.current!
    const image = button.querySelector('img')!
    const strokes = Array.from(document.querySelectorAll<SVGGElement>('.desk-script g'))
    if (!animate || !strokes.length) return

    const ctx = gsap.context(() => {
      gsap.set(strokes, { strokeDashoffset: 1 })
      gsap.set(image, { opacity: 0 })
      // Wait for the paper to land before measuring the nib against the ink.
      gsap.delayedCall(.56, () => {
        const box = button.getBoundingClientRect()
        const rest = Number(gsap.getProperty(image, 'rotation'))
        const angle = rest * Math.PI / 180
        const radius = box.width * .482
        const timeline = gsap.timeline({ onComplete: () => gsap.set(image, { clearProps: 'all' }) })
        let previous = { x: 0, y: 0 }

        strokes.forEach((group, index) => {
          const path = group.querySelector<SVGPathElement>('[data-nib]')!
          const matrix = path.getScreenCTM()!
          const length = path.getTotalLength()
          const point = (progress: number) => {
            const p = path.getPointAtLength(progress * length).matrixTransform(matrix)
            return { x: p.x - box.left - box.width * .018, y: p.y - box.top - box.height / 2 }
          }
          const start = point(0)
          if (!index) {
            timeline.set(image, { transformOrigin: '1.8% 50%', x: start.x + 45, y: start.y - 74, rotation: -50 })
              .to(image, { ...start, rotation: -35, opacity: 1, duration: .32, ease: 'power2.out' })
          } else {
            const distance = Math.hypot(start.x - previous.x, start.y - previous.y)
            if (distance > 4) {
              const half = Math.min(.16, .035 + distance / 1600)
              timeline.to(image, { x: (previous.x + start.x) / 2, y: Math.min(previous.y, start.y) - 15, duration: half, ease: 'sine.in' })
                .to(image, { ...start, duration: half, ease: 'sine.out' })
            }
          }
          const ink = { value: 0 }
          timeline.to(ink, {
            value: 1, duration: length / 710, ease: 'sine.inOut',
            onUpdate: () => {
              const { x, y } = point(ink.value)
              gsap.set(image, { x, y, rotation: -35 + 5 * Math.sin(x / box.width) })
              group.style.strokeDashoffset = String(1 - ink.value)
            },
          })
          previous = point(1)
        })
        timeline.to(image, { y: '-=34', rotation: -34, duration: .17, ease: 'power1.in' })
          .to(image, {
            x: radius * (1 - Math.cos(angle)), y: -radius * Math.sin(angle),
            rotation: rest, duration: .59, ease: 'power3.out',
          })
      })
    })
    const stop = () => ctx.revert()
    window.addEventListener('resize', stop)
    window.addEventListener('pointerdown', stop, { once: true })
    window.addEventListener('keydown', stop, { once: true })
    return () => {
      stop()
      window.removeEventListener('resize', stop)
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [animate])

  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  return (
    <button
      ref={pen} type="button" className="desk-pen" aria-label="Open my notes with the fountain pen"
      title="Click, or drag onto the paper, to write a note"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX, y: event.clientY, moved: false }
      }}
      onPointerMove={(event) => {
        const start = drag.current
        if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return
        const dx = event.clientX - start.x
        const dy = event.clientY - start.y
        if (!start.moved && Math.hypot(dx, dy) < 6) return
        start.moved = true
        event.currentTarget.classList.add('dragging')
        event.currentTarget.style.translate = dx + 'px ' + dy + 'px'
      }}
      onPointerUp={(event) => {
        if (!drag.current?.moved) return
        const paper = document.getElementById('notepad')?.getBoundingClientRect()
        if (paper && event.clientX >= paper.left && event.clientX <= paper.right &&
          event.clientY >= paper.top && event.clientY <= paper.bottom) onWrite()
      }}
      onLostPointerCapture={(event) => {
        event.currentTarget.classList.remove('dragging')
        event.currentTarget.style.removeProperty('translate')
      }}
      onClick={(event) => {
        if (event.detail === 0 || !drag.current?.moved) onWrite()
        drag.current = null
      }}
    >
      <img src="/assets/desk-pen.svg" alt="" width="400" height="40" draggable={false} />
    </button>
  )
}
