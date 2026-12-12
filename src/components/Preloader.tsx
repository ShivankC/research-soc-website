import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { society } from '../content'

export function Preloader({ reducedMotion, onDone }: { reducedMotion: boolean; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const overlay = ref.current
    if (!overlay) return
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: onDone })
      if (reducedMotion) {
        timeline.to(overlay, { opacity: 0, duration: 0.16, delay: 0.12 })
        return
      }
      timeline
        .fromTo('.intro-mark', { scale: 0.97, opacity: 0.62 }, { scale: 1.03, opacity: 1, duration: 0.55, ease: 'sine.inOut' })
        .to('.intro-rule-left', { x: -42, opacity: 0, duration: 0.39, ease: 'power2.in' }, 0.74)
        .to('.intro-rule-right', { x: 42, opacity: 0, duration: 0.39, ease: 'power2.in' }, 0.74)
        .to('.intro-mark', { scale: 1.07, opacity: 0, duration: 0.43 }, 0.74)
        .to(overlay, { opacity: 0, duration: 0.32 }, 0.99)
    }, overlay)
    return () => ctx.revert()
  }, [onDone, reducedMotion])

  return (
    <div className="preloader" ref={ref} aria-hidden="true">
      <div className="intro-rule-left" />
      <span className="intro-mark">{society.name}</span>
      <div className="intro-rule-right" />
    </div>
  )
}
