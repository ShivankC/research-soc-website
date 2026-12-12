import { lazy, Suspense, useEffect, useState } from 'react'
import { ContactDialog, DeskFooter, DeskHeader } from './components/Chrome'
import { Calendar, Folders, Yearbook } from './components/DeskObjects'
import { Notepad } from './components/Notepad'
import { Preloader } from './components/Preloader'
import { notesTab, useDesk } from './store'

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
  const [contactOpen, setContactOpen] = useState(false)
  const activePanel = useDesk((state) => state.activePanel)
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
    requestAnimationFrame(() => document.getElementById('article-title')?.focus({ preventScroll: true }))
  }

  return (
    <>
      {!introDone && <Preloader reducedMotion={reducedMotion} onDone={finishIntro} />}
      <div className={`app-frame ${introDone ? 'entered' : ''} ${focus ? 'focus-mode' : ''}`} inert={!introDone}>
        <DeskHeader onContact={() => setContactOpen(true)} />
        <div className={`desk-stage ${activePanel ? 'panel-open' : ''} ${activePanel === 'calendar' ? 'calendar-open' : ''}`}>
          <Suspense fallback={null}><Atmosphere reducedMotion={reducedMotion} /></Suspense>
          <Folders onRead={readArticle} />
          <Notepad onNotes={openEditor} onRead={readArticle} />
          <aside className="desk-side right-side" aria-label="Society calendar and yearbook">
            <Calendar />
            <Yearbook />
          </aside>
          <div className="desk-pen" aria-hidden="true"><i /><b /></div>
        </div>
        <DeskFooter onContact={() => setContactOpen(true)} />
        <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} />
      </div>
    </>
  )
}
