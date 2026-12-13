import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { society } from '../content'

type Props = {
  reducedMotion: boolean
  onReveal: (visible: boolean) => void
  onDone: () => void
}

export function Preloader({ reducedMotion, onReveal, onDone }: Props) {
  const overlay = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [finished, setFinished] = useState(false)

  useLayoutEffect(() => {
    const skip = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDone()
    }
    window.addEventListener('keydown', skip)
    return () => window.removeEventListener('keydown', skip)
  }, [onDone])

  useLayoutEffect(() => {
    if (reducedMotion) {
      onDone()
      return
    }
    const player = video.current!
    if (!finished) {
      let active = true
      const fallback = () => { if (active) setFinished(true) }
      const timer = window.setTimeout(fallback, 4200)
      player.playbackRate = .76
      player.play().catch(fallback)
      return () => {
        active = false
        clearTimeout(timer)
      }
    }

    // Match the front-facing Blender frame to the source artwork before docking.
    player.pause()
    const seal = overlay.current!.querySelector('.intro-seal')!
    const ctx = gsap.context(() => {
      const target = document.querySelector('.header-seal')!
      const offset = (axis: 'left' | 'top') => {
        const dest = target.getBoundingClientRect()
        const start = seal.getBoundingClientRect()
        return dest[axis] - start[axis] + (dest.width - start.width) / 2
      }
      gsap.timeline({ onComplete: onDone })
        .to(seal, { opacity: 1, duration: .24 })
        .to(player, { opacity: 0, duration: .2 }, .12)
        .call(() => onReveal(true), [], .96)
        .to(seal, {
          x: () => offset('left'), y: () => offset('top'),
          scale: () => target.getBoundingClientRect().width / seal.getBoundingClientRect().width,
          duration: .82, ease: 'power3.inOut',
        }, .98)
        .to('.intro-backdrop, .skip-intro', { opacity: 0, duration: .62, ease: 'sine.inOut' }, 1.04)
    }, overlay)
    return () => ctx.revert()
  }, [finished, onDone, onReveal, reducedMotion])

  if (reducedMotion) return null
  return (
    <div className="preloader" ref={overlay}>
      <div className="intro-backdrop" />
      <video ref={video} className="seal-film" muted playsInline preload="auto"
        aria-hidden="true" src="/assets/seal-unfold.mp4"
        onPlaying={(event) => event.currentTarget.classList.add('playing')}
        onEnded={() => setFinished(true)} onError={() => setFinished(true)} />
      <img className="intro-seal seal-face" src="/assets/society-seal.jpg" alt={society.name} />
      <button className="skip-intro" onClick={onDone}>Skip intro</button>
    </div>
  )
}
