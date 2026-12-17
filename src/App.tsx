import { departments } from './content'
import { GoldLeaf } from './components/GoldLeaf'
import { followLight, reflectedLight } from './components/deskMotion'
import { WritingPen } from './components/Writing'
import { lazy, Suspense, useEffect, useState, useRef } from 'react'
import { DeskFooter, DeskHeader } from './components/Chrome'
import { Calendar, Folders, Yearbook } from './components/DeskObjects'
import { Notepad } from './components/Notepad'
import { Preloader } from './components/Preloader'
import { deskTab, notesTab, useDesk } from './store'
import { FountainPen } from './components/FountainPen'
import { TuckItem } from './components/TuckItem'
import { DeskHint } from './components/DeskHint'
import { Repository } from './components/Repository'

const motionQuery = '(prefers-reduced-motion: reduce)'
const Atmosphere = lazy(() => import('./components/Atmosphere'))

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(motionQuery).matches)
  useEffect(() => {
    const query = window.matchMedia(motionQuery)
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

export function App() {
  const reducedMotion = useReducedMotion()
  const light = useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if (reducedMotion || !light.current) return
    const stopDesk = followLight(light.current)
    const stopGloss = reflectedLight()
    return () => { stopDesk(); stopGloss() }
  },[reducedMotion])
  const [revealing, setRevealing] = useState(false)
  const tab = useDesk(state => state.activeTab)
  const activePanel = useDesk((state) => state.activePanel)
  const browsing = departments.some(file=>file.id===activePanel)
  const focus = useDesk((state) => state.focusMode)
  const introDone = useDesk((state) => state.introDone)
  const finishIntro = useDesk((state) => state.finishIntro)
  const open = useDesk((state) => state.openTab)

  function openEditor() {
    open(notesTab)
    requestAnimationFrame(() => document.getElementById('notes-field')?.focus({ preventScroll: true }))
  }

  function readArticle(id: string) {
    open(id)
    requestAnimationFrame(() => {
      document.getElementById('article-title')?.focus({ preventScroll: true })
      const pad = document.getElementById('notepad')
      const threshold = matchMedia('(max-width:920px)').matches ? 20 : innerHeight * .28
      if (pad && (pad.getBoundingClientRect().top > threshold || pad.getBoundingClientRect().top < 0)) {
        pad.scrollIntoView({block:'start',behavior:reducedMotion ? 'instant' : 'smooth'})
      }
    })
  }

  return (
    <>
      <WritingPen />
      {!introDone && <Preloader reducedMotion={reducedMotion} onReveal={setRevealing} onDone={finishIntro} />}
      <div className={`app-frame ${introDone || revealing ? 'entered' : ''} ${focus ? 'focus-mode' : ''}`} inert={!introDone}>
        <div ref={light} className="desk-glow" aria-hidden="true"/>
        <GoldLeaf />
        <DeskHeader />
        <div data-view={focus || reducedMotion || browsing ? undefined : activePanel ?? (tab !== deskTab && tab !== notesTab ? 'reading' : undefined)}
          className={`desk-stage ${activePanel ? 'panel-open' : ''} ${activePanel === 'calendar' ? 'calendar-open' : ''}`}>
          <Suspense fallback={null}><Atmosphere reducedMotion={reducedMotion} /></Suspense>
          <Folders>
            <div className="pen-rest">
              <FountainPen animate={revealing && !reducedMotion} onWrite={openEditor} />
              <DeskHint className="hint-pen" text="jot a note" arrow="up-right" />
              {/* The repository: one drawer of a leather-bound card catalogue, resting below the pen. */}
              <div className="catalogue-rest">
                <Repository />
                <DeskHint className="hint-repository" text="pull to open" arrow="down-left" />
              </div>
            </div>
          </Folders>
          <Notepad onNotes={openEditor} onRead={readArticle} />
          <aside className="desk-side right-side" aria-label="Society calendar and yearbook">
            <TuckItem kind="calendar" holdOut={activePanel === 'calendar'} hint={<DeskHint className="hint-calendar" text="calendar" arrow="down-left" />}>
              <Calendar />
            </TuckItem>
            <TuckItem kind="yearbook" hint={<DeskHint className="hint-yearbook" text="yearbook" arrow="up-left" />}>
              <Yearbook />
            </TuckItem>
          </aside>
        </div>
        <DeskFooter />
      </div>
    </>
  )
}
