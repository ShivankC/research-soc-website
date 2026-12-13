import { useRef } from 'react'

export function FountainPen({ onWrite }: { onWrite: () => void }) {
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  return (
    <button
      type="button" className="desk-pen" aria-label="Write with fountain pen"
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
