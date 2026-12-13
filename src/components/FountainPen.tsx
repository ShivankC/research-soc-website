import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

export function FountainPen({ animate, onWrite }: { animate: boolean; onWrite: () => void }) {
  const pen = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const button = pen.current!
    const image = button.querySelector('img')!
    const line = document.querySelector<SVGPathElement>('.desk-word path')
    if (!animate || !line) return

    const ctx = gsap.context(() => {
      gsap.set(line, { strokeDasharray: 1, strokeDashoffset: 1 })
      gsap.set(image, { opacity: 0 })
      // Measure after the paper lands. Pivot at the actual nib of the cutout.
      gsap.delayedCall(.56, () => {
        const matrix = line.getScreenCTM()
        if (!matrix) return
        const box = button.getBoundingClientRect()
        const length = line.getTotalLength()
        const point = (progress: number) => {
          const p = line.getPointAtLength(progress * length).matrixTransform(matrix)
          return { x: p.x - box.left - box.width * .018, y: p.y - box.top - box.height / 2 }
        }
        const start = point(0)
        const progress = { value: 0 }
        const rest = Number(gsap.getProperty(image, 'rotation'))
        const angle = rest * Math.PI / 180
        const radius = box.width * .482
        gsap.timeline({ onComplete: () => gsap.set(image, { clearProps: 'all' }) })
          .set(image, { transformOrigin: '1.8% 50%', x: start.x + 65, y: start.y - 92, rotation: -52 })
          .to(image, { ...start, rotation: -36, opacity: 1, duration: .38, ease: 'power2.out' })
          .to(progress, {
            value: 1, duration: .52, ease: 'power1.inOut',
            onUpdate: () => {
              gsap.set(image, { ...point(progress.value), rotation: -36 + progress.value * 9 })
              gsap.set(line, { strokeDashoffset: 1 - progress.value })
            },
          })
          .to(image, { y: '-=34', rotation: -34, duration: .17, ease: 'power1.in' })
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
      ref={pen} type="button" className="desk-pen" aria-label="Write with fountain pen"
      title="Click or drag onto the paper to write"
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
      <img src="/assets/fountain-pen.webp" alt="" draggable={false} />
    </button>
  )
}
