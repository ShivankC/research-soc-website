// Integrate the tangent of the paper from the binding outwards. Each band
// starts where the previous one ends, keeping the printed surface continuous.
export function curlPaper(host: HTMLElement, front: HTMLElement, options: {
  duration: number; vertical?: boolean; reverse?: boolean; back?: HTMLElement; scroll?: number
}) {
  const { duration, vertical, reverse, back, scroll } = options
  const book = host.classList.contains('leaf')
  const width = front.offsetWidth
  const height = front.offsetHeight
  const span = vertical ? height : width
  const count = vertical ? 12 : 18
  const step = span / count
  const sign = !book && reverse ? -1 : 1
  const layer = document.createElement('div')
  layer.className = 'curl-layer'
  layer.inert = true
  layer.setAttribute('aria-hidden', 'true')
  const frames: Keyframe[][] = Array.from({ length: count }, () => [])
  for (let f = 0; f <= 32; f++) {
    const t = f / 32
    const wave = Math.sin(t * Math.PI)
    let distance = 0
    let depth = 0
    for (let i = 0; i < count; i++) {
      const u = (i + .5) / count
      const bend = wave * (1.15 * (.5 - u) + .22 * Math.cos(t * Math.PI))
      const angle = book ? (reverse ? -bend : bend) : 2.08 * t + bend
      const start = sign < 0 ? span - distance : distance
      const transform = vertical
        ? `translate3d(0,${start}px,${depth}px) rotateX(${angle * sign}rad)`
        : `translate3d(${start}px,0,${depth}px) rotateY(${-angle * sign}rad)`
      frames[i].push({ transform, opacity: book ? 1 : Math.min(1, (1 - t) * 5) })
      distance += Math.cos(angle) * step
      depth += Math.sin(angle) * step
    }
  }
  const timing: KeyframeAnimationOptions = { duration, easing: 'cubic-bezier(.43,.05,.26,1)', fill: 'both' }
  const bands = frames.map((_, i) => {
    const band = document.createElement('div')
    band.className = 'curl-band'
    const size = step + .65
    band.style.cssText = vertical ? `height:${size}px;width:100%` : `width:${size}px;height:100%`
    if (sign < 0) {
      band.style[vertical ? 'marginTop' : 'marginLeft'] = -size + 'px'
      band.style.transformOrigin = vertical ? 'bottom left' : 'top right'
    }
    const face = (source: HTMLElement, rear: boolean) => {
      const slice = document.createElement('div')
      slice.className = 'curl-slice'
      if (rear) slice.style.transform = 'rotateY(180deg)'
      const print = source.cloneNode(true) as HTMLElement
      print.classList.remove('turning-leaf')
      print.classList.add('curl-print')
      const offset = (rear || sign < 0) ? span - step * i - size : step * i
      Object.assign(print.style, { width: width + 'px', height: height + 'px',
        top: vertical ? -offset + 'px' : '0', left: vertical ? '0' : -offset + 'px' })
      slice.append(print)
      band.append(slice)
    }
    face(front, false)
    if (back) face(back, true)
    else if (book) {
      const blank = document.createElement('div')
      blank.className = 'curl-slice blank-verso'
      band.append(blank)
    }
    layer.append(band)
    return band
  })
  host.append(layer)
  if (scroll) layer.querySelectorAll('.article-scroll').forEach(el => el.scrollTop = scroll)
  host.classList.add('curling')
  const clear = () => {
    layer.remove()
    host.classList.remove('curling')
  }
  bands.forEach((band, i) => {
    const motion = band.animate(frames[i], timing)
    if (i === 0) motion.onfinish = clear
    // A narrow reflection crosses the curve, followed by the gutter shadow.
    const u=(i+.5)/count
    const phase=reverse?1-u:u
    const crest=.19+.42*phase
    for (const slice of band.children) {
      slice.animate([
        {filter:'brightness(1)'},
        {filter:'brightness(1.06)',offset:crest},
        {filter:`brightness(${.77+.15*u})`,offset:crest+.22},
        {filter:'brightness(1)'}
      ],timing)
    }
  })
  return clear
}
