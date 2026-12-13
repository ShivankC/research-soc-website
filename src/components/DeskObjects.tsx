import { PlantIcon } from '@phosphor-icons/react/dist/csr/Plant'
import { AtomIcon } from '@phosphor-icons/react/dist/csr/Atom'
import { CircuitryIcon } from '@phosphor-icons/react/dist/csr/Circuitry'
import { BankIcon } from '@phosphor-icons/react/dist/csr/Bank'
import { BookBookmarkIcon } from '@phosphor-icons/react/dist/csr/BookBookmark'
import * as Collapsible from '@radix-ui/react-collapsible'
import { PageTurn } from './PageTurn'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { articles, departments, events, eventTypes, type PanelId } from '../content'
import { notesTab, useDesk } from '../store'
import { YearbookBook } from './YearbookBook'

const folderIcons = { Sprout: PlantIcon, Atom: AtomIcon, Cpu: CircuitryIcon, BookOpen: BankIcon }
const demoMonth = new Date(2027, 0, 1)
const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const monthFormatter = new Intl.DateTimeFormat('en-SG', { month: 'long', year: 'numeric' })

function dateKey(year: number, month: number, day: number) {
  return [year, String(month + 1).padStart(2, '0'), String(day).padStart(2, '0')].join('-')
}

function MonthGrid({ month, selected, onSelect }: { month: Date; selected?: string; onSelect?: (date: string) => void }) {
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
        const key = dateKey(year, monthIndex, day)
        const event = events.find((item) => item.date === key)
        const className = `month-day ${event ? `event-${event.type}` : ''} ${selected === key ? 'selected-day' : ''}`
        return onSelect
          ? <button key={key} type="button" className={className} aria-label={`${monthFormatter.format(month)} ${day}${event ? `, ${event.label}` : ''}`} aria-pressed={selected === key} onClick={() => onSelect(key)}>{day}</button>
          : <span className={className} key={key}>{day}</span>
      })}
    </span>
  )
}

function Panel({ id, title, children, trigger }: { id: PanelId; title: string; children: ReactNode; trigger: RefObject<HTMLButtonElement | null> }) {
  const close = useDesk((state) => state.dismissPanel)
  const dim = useDesk((state) => state.isTypingUnderCalendar)
  const closeButton = useRef<HTMLButtonElement>(null)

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

  return (
    <Collapsible.Root className={`folder-object folder-${item.id}`} open={active} onOpenChange={() => toggle(item.id)}>
      <Collapsible.Trigger ref={trigger} className="folder-cover">
        <span className="folder-lining" aria-hidden="true"><i /><i /></span>
        <span className="folder-flap">
          <span className="folder-label">
            <Icon className="division-mark" weight="duotone" size={29} />
            <span>{item.name}</span>
          </span>
        </span>
      </Collapsible.Trigger>
      <Collapsible.Content className="file-contents" inert={!active}>
        <Panel id={item.id} title={item.name} trigger={trigger}>
          <ul className="folder-articles">
            {articles.filter((article) => article.department === item.id).map((article) => (
              <li key={article.id}>
                <button type="button" onClick={() => onRead(article.id)}>
                  <span><small>{article.author}{article.core && <span className="gold-text"> · Core member</span>}</small>{article.title}</span>
                  <ArrowUpRight size={16} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}

export function Folders({ onRead }: { onRead: (id: string) => void }) {
  return (
    <aside className="folders-side desk-side" aria-labelledby="folders-heading">
      <div className="folders-heading"><h2 id="folders-heading">Departments</h2></div>
      <div className="folder-stack">
        {departments.map((item) => <Folder key={item.id} item={item} onRead={onRead} />)}
      </div>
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
  const monthPrefix = dateKey(month.getFullYear(), month.getMonth(), 1).slice(0, 7)
  const monthEvents = events.filter((event) => event.date.startsWith(monthPrefix) && (!selected || selected === event.date))

  function changeMonth(offset: number) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1))
    setSelected('')
  }

  return (
    <div className="calendar-object">
      <button ref={trigger} type="button" className="calendar-cover" aria-label="Calendar" aria-expanded={active} aria-controls={active ? 'panel-calendar' : undefined} onClick={() => toggle('calendar')}>
        <span className="calendar-binding" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="calendar-cover-title"><CalendarDays size={13} /><span><span className="calendar-prefix">Society </span>Calendar</span><ArrowUpRight size={13} /></span>
        <span className="calendar-cover-content" aria-hidden="true">
          <span className="calendar-month">{monthFormatter.format(demoMonth)}</span>
          <MonthGrid month={demoMonth} />
        </span>
      </button>
      {active && (
        <Panel id="calendar" title="Society calendar" trigger={trigger}>
          <div className="month-nav">
            <button className="icon-button" type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}><ChevronLeft size={18} /></button>
            <strong aria-live="polite">{monthFormatter.format(month)}</strong>
            <button className="icon-button" type="button" aria-label="Next month" onClick={() => changeMonth(1)}><ChevronRight size={18} /></button>
          </div>
          <PageTurn calendar page={monthPrefix} position={month.getTime()}>
            <MonthGrid month={month} selected={selected} onSelect={(date) => setSelected((current) => current === date ? '' : date)} />
          </PageTurn>
          <ul className="event-list" aria-label="Demo events" aria-live="polite">
            {monthEvents.map((event) => <li key={event.date}><span className={`event-date event-${event.type}`}>{Number(event.date.slice(-2))}</span><div><strong>{event.label}</strong><small>{eventTypes[event.type]} · {event.detail}</small></div></li>)}
            {!monthEvents.length && <li>{selected ? 'No demo events on this date.' : 'No demo events this month.'}</li>}
          </ul>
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
        <span className="yearbook-cover-type">GIIS Research Society</span>
        <BookBookmarkIcon size={28} weight="duotone" />
        <span className="yearbook-cover-title">Yearbook</span>
        <span className="yearbook-edition">Demo edition <ArrowUpRight size={12} /></span>
      </button>
      {active && <YearbookBook trigger={trigger} />}
    </div>
  )
}
