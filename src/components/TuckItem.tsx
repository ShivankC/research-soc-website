import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'

const tuckQuery = '(min-width: 921px)'
const tuckBackDelay = 450

/*
  One desk object (calendar or yearbook) that rests tucked partly off the left edge on wide layouts.
  Each object tucks and slides out on its own: mouse hover, keyboard focus (CSS :focus-within) or a first tap.
*/
export function TuckItem({ kind, holdOut = false, hint, children }: { kind: 'calendar' | 'yearbook' | 'repository'; holdOut?: boolean; hint?: ReactNode; children: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const hovering = useRef(false)
  const swallowClick = useRef(false)
  const [hoverOut, setHoverOut] = useState(false)
  const [tapOut, setTapOut] = useState(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  /* Touch: a tap anywhere outside this object tucks it back. */
  useEffect(() => {
    if (!tapOut) return
    const onDown = (event: globalThis.PointerEvent) => {
      if (!slot.current?.contains(event.target as Node)) setTapOut(false)
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [tapOut])

  const touchLike = (event: PointerEvent) => event.pointerType === 'touch' || event.pointerType === 'pen'
  const out = hoverOut || tapOut || holdOut

  return (
    <div ref={slot} className={'tuck-slot tuck-' + kind + (out ? ' is-out' : '')}>
      {hint}
      <div
        className="tuck-item"
        onPointerEnter={(event) => {
          if (touchLike(event)) return
          hovering.current = true
          window.clearTimeout(timer.current)
          setHoverOut(true)
        }}
        onPointerLeave={(event) => {
          if (touchLike(event)) return
          hovering.current = false
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => { if (!hovering.current) setHoverOut(false) }, tuckBackDelay)
        }}
        onPointerDownCapture={(event) => {
          swallowClick.current = false
          if (!touchLike(event) || !window.matchMedia(tuckQuery).matches) return
          /* First tap only slides this object out; the click that follows is swallowed. */
          if (!tapOut && !holdOut) {
            setTapOut(true)
            swallowClick.current = true
          }
        }}
        onClickCapture={(event) => {
          if (!swallowClick.current || event.detail === 0) return
          swallowClick.current = false
          event.preventDefault()
          event.stopPropagation()
        }}
      >
        {children}
      </div>
    </div>
  )
}
