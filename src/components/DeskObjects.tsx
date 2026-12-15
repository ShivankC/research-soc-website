import { liftFrom } from './deskMotion'
import { EvidenceStamp } from './Casebook'
import { discover } from '../trail'
import { Calendar as DateGrid, AnimatedList, dayKey } from './ui/Almanac'
import { lazy, Suspense } from 'react'
import { Engraving } from './Engraving'
import { PageTurn } from './PageTurn'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ArrowUpRight, Atom, BookOpen, ChevronLeft, ChevronRight, Cpu, Sprout, X } from 'lucide-react'
import { articles, departments, events, eventTypes, type PanelId } from '../content'
import { notesTab, useDesk } from '../store'
import { YearbookBook } from './YearbookBook'

const folderIcons = { Sprout, Atom, Cpu, BookOpen }
const Landscape = lazy(() => import('./ui/RangePlate'))

function RangePlate({ month }: { month: number }) {
  return <Suspense fallback={<span className="range-plate" />}><Landscape month={month} /></Suspense>
}

const demoMonth = new Date(2027, 0, 1)
const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const monthFormatter = new Intl.DateTimeFormat('en-SG', { month: 'long', year: 'numeric' })

function MonthGrid({ month }: { month: Date }) {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const offset = (new Date(year, monthIndex, 1).getDay() + 6) % 7
  const days = new Date(year, monthIndex + 1, 0).getDate()

  return (
    <span className="month-grid">
      {weekdays.map((day) => <span key={day} className="weekday">{day}</span>)}
      {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
      {Array.from({ length: days }, (_, i) => {
        const day = i + 1
        const key = dayKey(new Date(year, monthIndex, day))
        const event = events.find((item) => item.date === key)
        return <span className={`month-day ${event ? 'event-' + event.type : ''}`} key={key}>{day}</span>
      })}
    </span>
  )
}

function Panel({ id, title, children, trigger }: { id: PanelId; title: string; children: ReactNode; trigger: RefObject<HTMLButtonElement | null> }) {
  const close = useDesk((state) => state.dismissPanel)
  const dim = useDesk((state) => state.isTypingUnderCalendar)
  const closeButton = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if(id==='calendar') liftFrom(trigger.current,closeButton.current?.closest('.panel-calendar') ?? null,false,540)
  }, [id,trigger])
  useEffect(() => {
    closeButton.current?.focus({ preventScroll: true })
    const handleEscape = (event: KeyboardEvent) => {
      if (closeButton.current?.closest('[inert]') || event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]')) return
      close()
      trigger.current?.focus({ preventScroll: true })
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [close, trigger])

  return (
    <section id={`panel-${id}`} aria-labelledby={`heading-${id}`} className={`desk-panel panel-${id} ${id === 'calendar' && dim ? 'calendar-dim' : ''}`}>
      <div className="panel-heading">
        <h2 id={`heading-${id}`}>{title}</h2>
        <button className="icon-button panel-close" type="button" ref={closeButton} aria-label={`Close ${title}`} onClick={() => { close(); trigger.current?.focus({ preventScroll: true }) }}><X size={18} /></button>
      </div>
      {children}
    </section>
  )
}

function Folder({ item, onRead }: { item: typeof departments[number]; onRead: (id: string) => void }) {
  const active = useDesk((state) => state.activePanel === item.id)
  const toggle = useDesk((state) => state.togglePanel)
  const trigger = useRef<HTMLButtonElement>(null)
  const Icon = folderIcons[item.icon]
  const dialog = useRef<HTMLDialogElement>(null)
  const number = String(departments.indexOf(item)+1).padStart(2,'0')
  const papers = articles.filter(article => article.department === item.id)

  useLayoutEffect(() => {
    const file = dialog.current
    if (!active || !file) return
    file.showModal()
    liftFrom(trigger.current,file,false,790)
    return () => file.close()
  }, [active])

  function putAway() {
    const file = dialog.current
    if (!file || file.dataset.closing) return
    const done = () => {
      if (file.isConnected && useDesk.getState().activePanel === item.id) toggle(item.id)
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done()
    file.dataset.closing = 'true'
    const motion = liftFrom(trigger.current,file,true,480)
    if (motion) motion.finished.then(done,done)
    else done()
  }

  return (
    <div className={`folder-object folder-${item.id}`}>
      <button type="button" ref={trigger} className="folder-cover" aria-expanded={active} aria-haspopup="dialog"
        onClick={() => toggle(item.id)}>
        <span className="file-tab" aria-hidden="true">{number}</span>
        <span className="folder-lining" aria-hidden="true"><i /><i /></span>
        <span className="folder-flap">
          <span className="folder-label">
            <Icon size={18} strokeWidth={1.45} aria-hidden="true" />
            <span>{item.name}</span>
          </span>
        </span>
      </button>
      {active && <dialog ref={dialog} className="portfolio" aria-label={item.name}
        onCancel={e=>{e.preventDefault();putAway()}}
        onClick={e=>{
          const box=e.currentTarget.getBoundingClientRect()
          if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) {
            if (e.target===e.currentTarget) putAway()
          }
        }}>
        <header><Icon aria-hidden="true"/><h2>{item.name}</h2>
          <button type="button" aria-label="Close folder" onClick={putAway}><X/></button>
        </header>
        <ul className="folder-articles">
          {papers.map((article,i) => (
            <li key={article.id}>
              <button type="button" onClick={() => onRead(article.id)}>
                <span className="file-code">GIIS Research Society <b>{number} / {String(i+1).padStart(2,'0')}</b></span>
                <span className="print-plate">{article.id==='quiet-life'
                  ? <img src="/assets/fern-plate.webp" alt=""/> : <Engraving id={article.id}/>}</span>
                <strong>{article.title}</strong>
                <em>{article.author}{article.core && ' · Core member'}</em>
                <span className="read-file">Read article <ArrowUpRight size={16}/></span>
              </button>
            </li>
          ))}
        </ul>
        <div className="cover-hinge" aria-hidden="true" />
        <div className="file-pocket" aria-hidden="true"><span>Department file &nbsp; {number}</span></div>
      </dialog>}
    </div>
  )
}

export function Folders({ onRead, children }: { onRead: (id: string) => void; children?: ReactNode }) {
  return (
    <aside className="folders-side desk-side" aria-labelledby="folders-heading">
      <div className="folders-heading"><h2 id="folders-heading">Departments</h2></div>
      <div className="folder-stack">
        {departments.map((item) => <Folder key={item.id} item={item} onRead={onRead} />)}
      </div>
      {/* The fountain pen rests on the desk just below the department folders. */}
      {children}
    </aside>
  )
}

export function Calendar() {
  const active = useDesk((state) => state.activePanel === 'calendar')
  const toggle = useDesk((state) => state.togglePanel)
  const open = useDesk((state) => state.openTab)
  const trigger = useRef<HTMLButtonElement>(null)
  const [month, setMonth] = useState(demoMonth)
  const [selected, setSelected] = useState('')
  const monthPrefix = dayKey(month).slice(0, 7)
  const monthEvents = events.filter((event) => event.date.startsWith(monthPrefix) && (!selected || selected === event.date))

  function showMonth(date: Date) {
    setMonth(date)
    setSelected('')
  }

  return (
    <div className="calendar-object">
      <button ref={trigger} type="button" className="calendar-cover" aria-label="Calendar" aria-expanded={active} aria-controls={active ? 'panel-calendar' : undefined} onClick={() => toggle('calendar')}>
        <span className="calendar-binding" aria-hidden="true"><i /><i /><i /><i /></span>
        <RangePlate month={month.getMonth()} />
        <span className="calendar-cover-title"><span><span className="calendar-prefix">Society </span>Calendar</span><ArrowUpRight size={13} /></span>
        <span className="calendar-cover-content" aria-hidden="true">
          <span className="calendar-month">{monthFormatter.format(month)}</span>
          <MonthGrid month={month} />
        </span>
      </button>
      {active && (
        <Panel id="calendar" title="Society calendar" trigger={trigger}>
          <RangePlate month={month.getMonth()} />
          <div className="month-nav">
            <button className="icon-button" type="button" aria-label="Previous month" onClick={() => showMonth(new Date(month.getFullYear(), month.getMonth()-1, 1))}><ChevronLeft size={18} /></button>
            <strong aria-live="polite">{monthFormatter.format(month)}</strong>
            <button className="icon-button" type="button" aria-label="Next month" onClick={() => showMonth(new Date(month.getFullYear(), month.getMonth()+1, 1))}><ChevronRight size={18} /></button>
          </div>
          <PageTurn calendar page={monthPrefix} position={month.getTime()}>
            <DateGrid mode="single" month={month} onMonthChange={showMonth}
              selected={selected ? new Date(selected + 'T12:00:00') : undefined}
              onSelect={date => { const day = date ? dayKey(date) : ''; setSelected(day); discover(day) }} />
          </PageTurn>
          <AnimatedList>
            {monthEvents.map(event => (
              <div className="agenda-entry" key={event.date}>
                <span className={`event-date event-${event.type}`}>{event.date.slice(-2)}</span>
                <div><strong>{event.label}</strong>{selected && <EvidenceStamp id={selected}/> }<small>{eventTypes[event.type]} · {event.detail}</small></div>
              </div>
            ))}
            {!monthEvents.length && <span key="empty">{selected ? 'No events on this date.' : 'No events this month.'}</span>}
          </AnimatedList>
          {month.getTime() !== demoMonth.getTime() || selected ?
            <button type="button" className="text-button reset-month" onClick={() => showMonth(selected ? month : demoMonth)}>
              {selected ? 'Show all dates' : 'January 2027'}
            </button> : null}
          <button className="text-button" type="button" onClick={() => { open(notesTab); requestAnimationFrame(() => document.getElementById('notes-field')?.focus({ preventScroll: window.innerWidth > 600 })) }}>Write notes <ArrowUpRight size={14} /></button>
        </Panel>
      )}
    </div>
  )
}

export function Yearbook() {
  const active = useDesk((state) => state.activePanel === 'yearbook')
  const toggle = useDesk((state) => state.togglePanel)
  const trigger = useRef<HTMLButtonElement>(null)

  return (
    <div className="yearbook-object">
      <button ref={trigger} type="button" className="yearbook-cover" aria-label="Yearbook" aria-expanded={active} aria-controls={active ? 'panel-yearbook' : undefined} onClick={() => toggle('yearbook')}>
        <img className="binding-seal" src="/assets/society-seal.jpg" alt=""/>
        <span className="yearbook-cover-type">GIIS Research Society</span>
        <BookOpen size={27} strokeWidth={1.05} aria-hidden="true" />
        <span className="yearbook-cover-title">Yearbook</span>
        <span className="yearbook-edition">Demo edition <ArrowUpRight size={12} /></span>
      </button>
      {active && <YearbookBook trigger={trigger} />}
    </div>
  )
}
