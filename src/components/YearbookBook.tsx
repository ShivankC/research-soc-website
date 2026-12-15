import { liftFrom } from './deskMotion'
import { Corners } from './FrontCover'
import { EvidenceStamp } from './Casebook'
import { discover } from '../trail'
import { Corner } from './Corner'
import { curlPaper } from './paperCurl'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { articles, members, society } from '../content'
import { useDesk } from '../store'

type Member = { name: string; role: string; group: string; position?: string }
type Face = { kind: 'cover' } | { kind: 'intro' } | { kind: 'blank' } | { kind: 'member'; index: number }
type Leaf = { front: Face; back?: Face }
type Move = { from: number; to: number; fast: boolean }

const roster: readonly Member[] = members
const sheetUrl = '/assets/yearbook-portraits.webp'
const spreadQuery = '(min-width: 760px)'
const motionQuery = '(prefers-reduced-motion: reduce)'
const openDelay = 960
const flipMs = 1070
const fastFlipMs = 560

function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}

/* The members sprite is loaded once; if it fails the pages fall back to initials. */
let sheetProbe: Promise<boolean> | undefined
const probeSheet = () => sheetProbe ??= new Promise<boolean>((resolve) => {
  const image = new Image()
  image.onload = () => resolve(true)
  image.onerror = () => resolve(false)
  image.src = sheetUrl
})

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?'
}

function Portrait({ member }: { member: Member }) {
  const [loaded, setLoaded] = useState<boolean | null>(null)
  useEffect(() => {
    let live = true
    if (member.position) probeSheet().then((ok) => { if (live) setLoaded(ok) })
    return () => { live = false }
  }, [member.position])
  const photo = member.position && loaded
  return (
    <span className="book-portrait" aria-hidden="true">
      <span className="book-initials">{initials(member.name)}</span>
      {photo && <span className="book-photo" style={{ backgroundPosition: member.position }} />}
    </span>
  )
}

function leavesFor(spread: boolean): Leaf[] {
  const cover: Face = { kind: 'cover' }
  const intro: Face = { kind: 'intro' }
  if (!spread) return [{ front: cover }, { front: intro }, ...roster.map((_, index) => ({ front: { kind: 'member', index } as Face }))]
  const leaves: Leaf[] = [{ front: cover, back: intro }]
  for (let i = 0; i < roster.length; i += 2) {
    leaves.push({ front: { kind: 'member', index: i }, back: i + 1 < roster.length ? { kind: 'member', index: i + 1 } : { kind: 'blank' } })
  }
  return leaves
}

function describe(face: Face | undefined) {
  if (!face) return ''
  if (face.kind === 'cover') return 'Cover'
  if (face.kind === 'intro') return 'Introduction'
  if (face.kind === 'member') return roster[face.index].name + ', ' + roster[face.index].role
  return ''
}

function pageLabel(faces: (Face | undefined)[]) {
  const indexes = faces.flatMap((face) => face?.kind === 'member' ? [face.index + 1] : [])
  if (!indexes.length) return faces.some((face) => face?.kind === 'cover') ? 'Cover' : 'Introduction'
  const total = roster.length
  return indexes.length > 1 ? 'Pages ' + indexes[0] + '–' + indexes[indexes.length - 1] + ' of ' + total : 'Page ' + indexes[0] + ' of ' + total
}

function FaceContent({ face }: { face: Face }) {
  if (face.kind === 'cover') {
    return (
      <div className="book-cover-art">
        <Corners/>
        <span className="book-cover-type">{society.name}</span>
        <img className="book-seal" src="/assets/society-seal.jpg" alt="" />
        <span className="book-cover-title">Yearbook</span>
        <span className="book-cover-edition">Demo edition</span>
      </div>
    )
  }
  if (face.kind === 'intro') {
    return (
      <div className="book-page book-intro">
        <span className="book-eyebrow">{society.affiliation}</span>
        <h3 className="book-name">The Yearbook</h3>
        <img className="intro-fern" src="/assets/fern-plate.webp" alt="" />
        <p className="book-role">The organising team</p>
        <span className="book-rule" aria-hidden="true" />
        <p className="book-notes">Demo edition · {roster.length} members</p>
      </div>
    )
  }
  if (face.kind === 'blank') return <div className="book-page book-blank" />
  const member = roster[face.index]
  const notes = articles.filter((article) => article.author === member.name)
  return (
    <div className="book-page profile-page">
      <div className="book-page-head"><span>{society.name}</span><span>Portrait № 0{face.index+1}</span></div>
      <div className="book-portrait-frame"><Portrait member={member} /></div>
      <h3 className="book-name">{member.name}</h3>
      <p className="book-role">{member.role}</p>
      <EvidenceStamp id={member.name}/>
      <span className="book-rule" aria-hidden="true" />
      <p className="book-group">{member.group}</p>
      {notes.length > 0 && <p className="book-notes">“{notes.map((note) => note.title).join(' · ')}”</p>}
      <span className="book-folio">{face.index + 1}</span>
    </div>
  )
}

export function YearbookBook({ trigger }: { trigger: RefObject<HTMLButtonElement | null> }) {
  const dismiss = useDesk((state) => state.dismissPanel)
  const spread = useMedia(spreadQuery)
  const reduced = useMedia(motionQuery)
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const moveTimer = useRef<number | undefined>(undefined)
  const [turned, setTurned] = useState(0)
  const [move, setMove] = useState<Move | null>(null)
  const [leaving, setLeaving] = useState(false)
  const previousSpread = useRef(spread)

  const leaves = leavesFor(spread)
  const maxTurn = spread ? leaves.length : leaves.length - 1
  const current = Math.min(turned, maxTurn)
  useEffect(()=>{
    if (!current) return
    const first = spread ? 2*current-3 : current-2
    for (const person of [roster[first], spread && roster[first+1]]) {
      if (person) discover(person.name)
    }
  },[current,spread])

  useLayoutEffect(() => {
    if (!move || reduced || move.fast) return
    const leaf = dialog.current?.querySelector<HTMLElement>('.leaf.is-flipping:not(.is-cover)')
    if (!leaf) return
    return curlPaper(leaf, leaf.querySelector<HTMLElement>('.leaf-front')!, {
      duration: flipMs, reverse: move.to < move.from, back: leaf.querySelector<HTMLElement>('.leaf-back') ?? undefined,
    })
  }, [move, reduced, spread])

  const turnedRef = useRef(0)
  const moveTo = useCallback((to: number, fast = false) => {
    const from = turnedRef.current
    if (to === from) return
    turnedRef.current = to
    setTurned(to)
    setMove({ from, to, fast })
    window.clearTimeout(moveTimer.current)
    moveTimer.current = window.setTimeout(() => setMove(null), (fast ? fastFlipMs : flipMs) + 450)
  }, [])

  /* Keep the reader on the same person when the viewport switches between spread and single page. */
  useEffect(() => {
    if (previousSpread.current === spread) return
    previousSpread.current = spread
    setMove(null)
    const t = turnedRef.current
    const mapped = t === 0 ? 0 : spread ? (t === 1 ? 1 : Math.floor((t + 1) / 2)) : Math.min(2 * t, roster.length + 1)
    turnedRef.current = mapped
    setTurned(mapped)
  }, [spread])

  /* Cover opens a moment after the dialog appears. */
  useEffect(() => {
    const id = window.setTimeout(() => moveTo(1), reduced ? 30 : openDelay)
    return () => window.clearTimeout(id)
  }, [moveTo, reduced, trigger])

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (!element.open) {
      element.showModal()
      liftFrom(trigger.current,element.querySelector('.book-shell'),false,695)
    }
    closeButton.current?.focus({ preventScroll: true })
    /* No element.close() here: React StrictMode runs this cleanup once right after mount in dev, and the resulting
       asynchronous 'close' event used to dismiss the book straight away. Unmounting removes the dialog from the top layer anyway. */
    return () => window.clearTimeout(moveTimer.current)
  }, [])

  const finish = useCallback(() => {
    /* Close the modal first so the page behind it is no longer inert, then hand focus back to the yearbook. */
    if (dialog.current?.open) dialog.current.close()
    dismiss()
    trigger.current?.focus({ preventScroll: true })
  }, [dismiss, trigger])

  const requestClose = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const wait = reduced ? 0 : current > 0 ? fastFlipMs + 70 * Math.max(0, current - 1) : 0
    if (!reduced && current > 0) moveTo(0, true)
    window.setTimeout(() => {
      liftFrom(trigger.current,dialog.current?.querySelector<HTMLElement>('.book-shell') ?? null,true,390)
      setLeaving(true)
    }, wait)
    window.setTimeout(finish, wait + (reduced ? 0 : 390))
  }, [current, finish, moveTo, reduced, trigger])

  const go = useCallback((delta: number) => {
    if (closing.current) return
    const next = Math.max(0, Math.min(maxTurn, current + delta))
    if (next !== current) moveTo(next)
  }, [current, maxTurn, moveTo])

  function finishTurn(delta: number, dragged: boolean) {
    if (!dragged) return go(delta)
    const next = Math.max(0, Math.min(maxTurn, current + delta))
    const book = dialog.current!.querySelector<HTMLElement>('.book')!
    book.classList.add('settled')
    turnedRef.current = next
    setMove(null)
    setTurned(next)
    requestAnimationFrame(() => {
      void book.offsetWidth
      book.classList.remove('settled')
    })
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'ArrowRight') { event.preventDefault(); go(1) }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1) }
    else if (event.key === 'Escape') { event.preventDefault(); requestClose() }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    swipe.current = (event.target as HTMLElement).closest('button') ? null : { x: event.clientX, y: event.clientY }
  }
  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current
    swipe.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1)
  }

  const rightFace = leaves[current]?.front
  const leftFace = spread && current > 0 ? leaves[current - 1].back : undefined
  const shown = [leftFace, rightFace]
  const counter = pageLabel(shown)
  const names = shown.map(describe).filter((text) => text && text !== 'Cover' && text !== 'Introduction').join(' and ')
  const flipping = move ? { lo: Math.min(move.from, move.to), hi: Math.max(move.from, move.to) } : null
  const style = { '--flip': (move?.fast ? fastFlipMs : flipMs) + 'ms' } as CSSProperties
  const atStart = current === 0
  const atEnd = current >= maxTurn

  return (
    <dialog
      id="panel-yearbook"
      ref={dialog}
      className={'yearbook-dialog' + (leaving ? ' is-leaving' : '') + (reduced ? ' is-reduced' : '')}
      aria-labelledby="yearbook-title"
      aria-describedby="yearbook-help"
      onKeyDown={onKeyDown}
      onCancel={(event) => { event.preventDefault(); requestClose() }}
      onClose={() => { if (closing.current || dialog.current?.open) return; closing.current = true; finish() }}
      onClick={(event) => { if (event.target === event.currentTarget) requestClose() }}
    >
      <div className={'book-shell ' + (spread ? 'is-spread' : 'is-single')} style={style}>
        <div className="book-bar">
          <h2 id="yearbook-title" className="book-heading">Our team · Demo yearbook</h2>
          <p id="yearbook-help" className="sr-only">Use the left and right arrow keys, the page buttons, a swipe, or the page corners to turn pages. Press Escape to close.</p>
          <button ref={closeButton} type="button" className="book-button" aria-label="Close yearbook" onClick={requestClose}><X size={18} /></button>
        </div>
        <div className="book-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipe.current = null }}>
          <div className={'book' + (current > 0 ? ' is-open' : '') + (reduced ? ' book-reduced' : '')}>
            <span className={'book-block book-block-right' + (spread && current >= leaves.length ? ' is-end' : '')} aria-hidden="true" />
            {spread && <span className={'book-block book-block-left' + (current === 0 ? ' is-hidden' : '')} aria-hidden="true" />}
            {leaves.map((leaf, k) => {
              if (k < current - 3 || k > current + 2) return null
              const isTurned = k < current
              const inFlip = flipping && k >= flipping.lo && k < flipping.hi
              const order = flipping && move ? Math.abs(k - (move.to > move.from ? flipping.lo : flipping.hi - 1)) : 0
              const depth = (isTurned ? k : leaves.length - k) * 0.6
              const leafStyle = { '--depth': depth + 'px', '--delay': (inFlip && !reduced && move?.fast ? order * 70 : 0) + 'ms' } as CSSProperties
              return (
                <div key={k} className={'leaf' + (isTurned ? ' is-turned' : '') + (inFlip ? ' is-flipping' : '') + (k === 0 ? ' is-cover' : '')} style={leafStyle}>
                  <div className={'leaf-face leaf-front' + (k === current ? ' is-visible' : '')} aria-hidden={k === current ? undefined : true}>
                    <FaceContent face={leaf.front} />
                    {k < maxTurn && <Corner book direction={1} turn={dragged => finishTurn(1,dragged)} />}
                    {k > 0 && !spread && <Corner book direction={-1} turn={dragged => finishTurn(-1,dragged)} />}
                  </div>
                  {leaf.back && (
                    <div className={'leaf-face leaf-back' + (k === current - 1 ? ' is-visible' : '')} aria-hidden={k === current - 1 ? undefined : true}>
                      <FaceContent face={leaf.back} />
                      <Corner book direction={-1} turn={dragged => finishTurn(-1,dragged)} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div className="book-controls">
          <button type="button" className="book-button" aria-label="Previous page" aria-disabled={atStart} onClick={() => go(-1)}><ChevronLeft size={20} /></button>
          <p className="book-counter" aria-live="polite" aria-atomic="true">
            <span>{counter}</span>
            {names && <span className="sr-only">: {names}</span>}
          </p>
          <button type="button" className="book-button" aria-label={atStart ? 'Open yearbook, next page' : 'Next page'} aria-disabled={atEnd} onClick={() => go(1)}><ChevronRight size={20} /></button>
        </div>
      </div>
    </dialog>
  )
}
