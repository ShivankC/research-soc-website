import { useCardDrag } from './cardDrag'
import { slideDrawer, useDrawerPull } from './drawer'
import { liftFrom } from './deskMotion'
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
import { ArrowUpRight, Undo2, X } from 'lucide-react'
import { useDesk } from '../store'
import { repository, repositoryIsDemo, type Resource } from '../data/repository'

const motionQuery = '(prefers-reduced-motion: reduce)'
const reduceMotion = () => window.matchMedia(motionQuery).matches

export function Repository() {
  const active = useDesk((state) => state.activePanel === 'repository')
  const toggle = useDesk((state) => state.togglePanel)
  const trigger = useRef<HTMLButtonElement>(null)

  const pull=useDrawerPull(1,()=>toggle('repository'))

  return (
    <div className="catalogue-object">
      <button ref={trigger} type="button" className="catalogue-cover" aria-label="Repository: a card catalogue of resources"
        aria-haspopup="dialog" aria-expanded={active} aria-controls={active ? 'panel-repository' : undefined} {...pull} title="Pull down or click to open the repository">
        <span className="catalogue-tray" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
        </span>
        <span className="catalogue-front" aria-hidden="true">
          <span className="catalogue-label"><b>Repository</b><small>{repositoryIsDemo ? 'Demo drawer' : 'A – Z'}</small></span>
          <span className="catalogue-handle" />
        </span>
      </button>
      {active && <CatalogueDialog trigger={trigger} />}
    </div>
  )
}

function CatalogueDialog({ trigger }: { trigger: RefObject<HTMLButtonElement | null> }) {
  const dismiss = useDesk((state) => state.dismissPanel)
  const dialog = useRef<HTMLDialogElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const release = useRef<DOMRect | undefined>(undefined)
  const liftedRef = useRef<HTMLHeadingElement>(null)
  const closing = useRef(false)
  const [tab, setTab] = useState(0)
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const [lifted, setLifted] = useState<Resource | null>(null)
  const [returning, setReturning] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const category = repository[tab]

  useLayoutEffect(() => {
    const element = dialog.current
    if (!element) return
    if (!element.open) {
      element.showModal()
      if(trigger.current)slideDrawer(element,trigger.current)
    }
    tabRefs.current[0]?.focus({ preventScroll: true })
  }, [])

  useLayoutEffect(() => {
    if (!lifted) return
    if (!returning) liftedRef.current?.focus({ preventScroll: true })
    liftFrom(cardRefs.current[lifted.id],dialog.current?.querySelector<HTMLElement>('.lifted-card') ?? null,returning,returning?310:530,release.current)
    release.current=undefined
  }, [lifted, returning])

  const finish = useCallback(() => {
    if (dialog.current?.open) dialog.current.close()
    dismiss()
    trigger.current?.focus({ preventScroll: true })
  }, [dismiss, trigger])

  const requestClose = useCallback(() => {
    if (closing.current) return
    closing.current = true
    setLeaving(true)
    if(dialog.current && trigger.current)slideDrawer(dialog.current,trigger.current,true,finish)
    else finish()
  }, [finish])

  const push=useDrawerPull(-1,requestClose)

  const putBack = useCallback(() => {
    if (!lifted || returning) return
    const id = lifted.id
    setReturning(true)
    window.setTimeout(() => {
      setLifted(null)
      setReturning(false)
      cardRefs.current[id]?.focus({ preventScroll: true })
    }, reduceMotion() ? 0 : 310)
  }, [lifted, returning])

  const dragCard=useCardDrag((item,from)=>{
    release.current=from
    setReturning(false)
    setLifted(item)
  },from=>{release.current=from;putBack()})

  function choose(index: number, focus = false) {
    const next = (index + repository.length) % repository.length
    if (next !== tab) {
      setDirection(next > tab ? 'forward' : 'back')
      setTab(next)
      setLifted(null)
      setReturning(false)
    }
    if (focus) tabRefs.current[next]?.focus()
  }

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = { ArrowRight: tab + 1, ArrowLeft: tab - 1, Home: 0, End: repository.length - 1 }
    if (!(event.key in moves)) return
    event.preventDefault()
    event.stopPropagation()
    choose(moves[event.key], true)
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    if (lifted) putBack()
    else requestClose()
  }

  return (
    <dialog id="panel-repository" ref={dialog} className={'catalogue-dialog' + (leaving ? ' is-leaving' : '')}
      aria-labelledby="catalogue-title" aria-describedby="catalogue-help" onKeyDown={onKeyDown}
      onCancel={(event) => { event.preventDefault(); if (lifted) putBack(); else requestClose() }}
      onClose={() => { if (closing.current || dialog.current?.open) return; closing.current = true; finish() }}
      onClick={(event) => { if (event.target === event.currentTarget) requestClose() }}>
      <div className="catalogue-shell">
        <div className="catalogue-bar">
          <h2 id="catalogue-title">Repository</h2>
          {repositoryIsDemo && <span className="catalogue-demo">Demo resources</span>}
          <p id="catalogue-help" className="sr-only">Choose a divider to browse a category. Pull a card up or choose it to read. Drag it down to file it again. External links open in a new tab. Escape puts a lifted card back, then closes the drawer.</p>
          <button type="button" className="book-button catalogue-close" aria-label="Close repository" onClick={requestClose}><X size={18} /></button>
        </div>

        <div className="drawer-open">
          <div className="drawer-dividers" role="tablist" aria-label="Resource categories" onKeyDown={onTabKey}>
            {repository.map((item, index) => (
              <button key={item.id} ref={(node) => { tabRefs.current[index] = node }} type="button" role="tab" id={'divider-' + item.id}
                aria-selected={index === tab} aria-controls="drawer-well" tabIndex={index === tab ? 0 : -1}
                style={{ '--slot': index } as CSSProperties} className="divider-tab" onClick={() => choose(index)}>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
          <div className="drawer-well" id="drawer-well" role="tabpanel" aria-labelledby={'divider-' + category.id} data-direction={direction}>
            <p className="drawer-blurb">{category.blurb}</p>
            <div className="filing-cue" aria-hidden="true">↓ &nbsp; Return to {category.name}</div>
            <ul className="index-cards" key={category.id} style={{ '--n': category.resources.length } as CSSProperties}>
              {category.resources.map((resource, index) => (
                <li key={resource.id} style={{ '--i': index } as CSSProperties} className={lifted?.id === resource.id ? 'is-empty' : undefined}>
                  <button type="button" className="index-card" title="Drag out or click to read" ref={(node) => { cardRefs.current[resource.id] = node }}
                    aria-expanded={lifted?.id === resource.id} aria-controls={lifted?.id === resource.id ? 'lifted-card' : undefined}
                    {...dragCard(resource)}>
                    <span className="index-card-type">{resource.type}</span>
                    <span className="index-card-title">{resource.title}</span>
                    {resource.demo && <span className="index-card-demo">Demo</span>}
                    <span className="index-card-hole" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <button type="button" className="drawer-lip" aria-label="Push drawer shut" title="Push up or click to close" {...push}>
            <span className="catalogue-label"><b>{category.name}</b><small>{repositoryIsDemo ? 'Demo drawer' : 'Repository'}</small></span>
            <span className="catalogue-handle" />
          </button>
        </div>

        {lifted && (
          <div className={'lifted-backdrop' + (returning ? ' is-returning' : '')} onClick={putBack}>
            <article id="lifted-card" className="lifted-card" aria-labelledby="lifted-title" {...dragCard()}>
              <div className="lifted-head" title="Drag down to put back">
                <span>{lifted.type}</span>
                <span>{category.name}</span>
              </div>
              <h3 id="lifted-title" ref={liftedRef} tabIndex={-1}>{lifted.title}</h3>
              <p>{lifted.description}</p>
              {lifted.demo && <p className="lifted-demo">Demo resource</p>}
              <div className="lifted-actions">
                {lifted.url
                  ? <a className="paper-button" href={lifted.url} target="_blank" rel="noopener noreferrer">Open resource <ArrowUpRight size={15} /><span className="sr-only"> (opens in a new tab)</span></a>
                  : <span className="lifted-pending">Link to come</span>}
                <button type="button" className="text-button" onClick={putBack}><Undo2 size={14} /> Put the card back</button>
              </div>
            </article>
          </div>
        )}
      </div>
    </dialog>
  )
}
