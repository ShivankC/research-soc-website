import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import gsap from 'gsap'
import { society } from '../content'

// The paths follow the original 576px seal. The JPEG supplies the lettering and foil texture.
const wing = 'M169 165 Q80 251 130 338 Q107 323 100 305 Q119 366 177 402 L144 389 Q174 419 216 429 Q266 438 260 484 Q287 447 239 420 Q156 364 142 308 Q164 362 256 410 Q256 376 242 360 Q184 303 182 273 Q175 291 178 307 Q146 236 169 165Z'
const nib = 'M248 244 H332 L326 275 H310 L332 332 Q299 353 298 390 H292 V323 A4.5 4.5 0 1 0 287 323 V390 H281 Q280 353 248 332 L269 275 H254Z'

export function Preloader({ reducedMotion, onDone }: { reducedMotion: boolean; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [fallback, setFallback] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  useLayoutEffect(() => {
    const player = video.current
    if (!player || reducedMotion || fallback) return
    let active = true
    const timeout = window.setTimeout(() => setFallback(true), 5300)
    player.play().catch(() => { if (active) setFallback(true) })
    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [fallback, reducedMotion])

  useLayoutEffect(() => {
    const overlay = ref.current!
    const ctx = gsap.context(() => {
      if (!reducedMotion && !fallback) return
      const sequence = gsap.timeline({ onComplete: onDone })
      if (reducedMotion) {
        sequence.to(overlay, { opacity: 0, duration: 0.14, delay: 0.14 })
        return
      }
      sequence
        .from('.intro-seal', { scale: .84, opacity: 0, duration: .42, ease: 'power2.out' })
        .to('.intro-seal', { scale: 1.07, duration: .31, repeat: 1, yoyo: true, ease: 'sine.inOut' })
        .to('.seal-face', { scale: 1.35, opacity: 0, duration: .42 }, 1.04)
        .to('.wing-left', { xPercent: -135, yPercent: -55, rotation: -46, duration: .72, ease: 'power3.in' }, 1.04)
        .to('.wing-right', { xPercent: 135, yPercent: -55, rotation: 46, duration: .72, ease: 'power3.in' }, 1.04)
        .to('.seal-nib', { transformPerspective: 420, rotationX: 76, scale: 6, duration: .72, ease: 'power3.in' }, 1.08)
        .to(overlay, { opacity: 0, duration: .32 }, 1.56)
    }, overlay)
    function skip(event: KeyboardEvent) {
      if (event.key === 'Escape') onDone()
    }
    window.addEventListener('keydown', skip)
    return () => {
      window.removeEventListener('keydown', skip)
      ctx.revert()
    }
  }, [onDone, reducedMotion, fallback])

  return (
    <div className="preloader" ref={ref}>
      {!reducedMotion && <div className="seal-sparks" aria-hidden="true">
        {Array.from({ length: 36 }, (_, i) => (
          <i key={i} style={{
            '--angle': (i * 137.508) + 'deg',
            '--radius': (17 + i % 8 * 2.7) + 'vmin',
            '--delay': (0.52 + i % 9 * 0.105) + 's',
          } as CSSProperties} />
        ))}
      </div>}
      {!reducedMotion && !fallback ?
        <video ref={video} className="seal-film" muted playsInline preload="auto"
          aria-label={society.name} src="/assets/seal-unfold.mp4"
          onPlaying={(event) => event.currentTarget.classList.add('playing')}
          onEnded={onDone} onError={() => setFallback(true)} />
        : <div className="intro-seal">
        <img className="seal-face" src="/assets/society-seal.jpg" alt={society.name} />
        <svg className="wing-left" viewBox="0 0 576 576" aria-hidden="true"><path d={wing} /></svg>
        <svg className="wing-right" viewBox="0 0 576 576" aria-hidden="true"><path transform="translate(578 0) scale(-1 1)" d={wing} /></svg>
        <svg className="seal-nib" viewBox="0 0 576 576" aria-hidden="true"><path d={nib} /></svg>
      </div>}
      <button className="skip-intro" onClick={onDone}>Skip intro</button>
    </div>
  )
}
