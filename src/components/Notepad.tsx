import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ArrowDownRight, ArrowRight, BookOpen, ChevronUp, MessageSquare, Feather, FileText, NotebookPen, X } from 'lucide-react'
import { articles, departments, type Article } from '../content'
import { deskTab, notesTab, useDesk } from '../store'

function DeskHome({ onRead, onNotes }: { onRead: (id: string) => void; onNotes: () => void }) {
  const featured = articles[0]

  return (
    <div className="desk-home">
      <div className="paper-masthead"><span>GIIS Research Society</span><span>January 2027 · Demo issue</span></div>
      <div className="paper-title">
        <h1>The Research <br />Desk</h1>
        <p>A place to follow a question.</p>
      </div>
      <figure className="botanical-plate">
        <img src="/assets/fern-plate.webp" alt="An ink engraving of a fern frond" width="760" height="507" fetchPriority="high" />
        <figcaption>Fig. 01 <span /> Fern frond</figcaption>
      </figure>
      <div className="featured">
        <p className="featured-label"><span aria-hidden="true">✦</span> Featured field note</p>
        <h2>{featured.title}</h2>
        <p className="featured-author">Maya Rao · Life Sciences</p>
        <button type="button" className="paper-button" onClick={() => onRead(featured.id)}>Read field note <ArrowRight size={15} /></button>
      </div>
      <div className="paper-bottom">
        <button type="button" className="text-button" onClick={onNotes}><NotebookPen size={16} strokeWidth={1.5} /> Open my notes</button>
        <span>Demo reading room <ArrowDownRight size={13} /></span>
      </div>
    </div>
  )
}

function Notes({ focus }: { focus: boolean }) {
  const value = useDesk((state) => state.notes)
  const setNotes = useDesk((state) => state.setNotes)
  const setTyping = useDesk((state) => state.setTyping)
  const calendarOpen = useDesk((state) => state.activePanel === 'calendar')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => { clearTimeout(timer.current); setTyping(false) }, [setTyping])

  return (
    <div className={`notes-page ${focus ? 'notes-spread' : ''}`}>
      <span className="paper-masthead">Research notebook</span>
      <h2><label htmlFor="notes-field">My notes</label></h2>
      <p id="notes-help">Your notes stay on this desk until you reload.</p>
      <textarea
        id="notes-field"
        aria-describedby="notes-help"
        placeholder="What question are you following?"
        value={value}
        onBlur={() => { clearTimeout(timer.current); setTyping(false) }}
        onChange={(event) => {
          setNotes(event.currentTarget.value)
          if (!calendarOpen) return
          clearTimeout(timer.current)
          setTyping(true)
          timer.current = setTimeout(() => setTyping(false), 1500)
        }}
      />
    </div>
  )
}

type ArticleRecord = { page: number; comments: string[]; draft: string }
const emptyRecord: ArticleRecord = { page: 0, comments: [], draft: '' }

function ArticlePage({ article, record, onChange }: { article: Article; record: ArticleRecord; onChange: (record: ArticleRecord) => void }) {
  const department = departments.find((item) => item.id === article.department)
  const isLast = record.page === article.pages.length - 1
  const [notesOpen, setNotesOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const panelId = useId()
  const fieldId = useId()
  const noteCount = record.comments.length + 1

  /* Opening moves focus to the note field; closing returns it to the toggle. */
  const openNotes = (focusField = true) => {
    setNotesOpen(true)
    if (focusField) requestAnimationFrame(() => fieldRef.current?.focus())
  }
  const closeNotes = () => {
    setNotesOpen(false)
    toggleRef.current?.focus()
  }
  useEffect(() => { setNotesOpen(false) }, [article.id])

  function leaveComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const comment = record.draft.trim()
    if (!comment) return
    onChange({ ...record, comments: [...record.comments, comment], draft: '' })
    fieldRef.current?.focus()
  }

  return (
    <article
      className={'article-page' + (notesOpen ? ' notes-open' : '')}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !notesOpen) return
        event.stopPropagation()
        closeNotes()
      }}
    >
      <div className="paper-masthead"><span>{department?.name}</span><span>Demo field note</span></div>
      <div className="article-scroll">
        <div className="article-sheet" key={record.page}>
          <h1 id="article-title" tabIndex={-1}>{article.title}</h1>
          <div className="article-author">{article.author}{article.core && <span className="gold-text"> ✦ Core member</span>}</div>
          <p className="article-body">{article.pages[record.page]}</p>
        </div>
        <div className="article-pagination" aria-label="Article pages">
          <button type="button" className="text-button" disabled={record.page === 0} onClick={() => onChange({ ...record, page: record.page - 1 })}>Previous page</button>
          <span aria-live="polite">Page {record.page + 1} of {article.pages.length}</span>
          <button type="button" className="text-button" disabled={isLast} onClick={() => onChange({ ...record, page: record.page + 1 })}>Next page <ArrowRight size={14} /></button>
        </div>
      </div>
      <section className="comments" aria-label="Reader notes">
        {notesOpen && (
          <div className="comments-drawer" id={panelId} role="region" aria-label="Reader notes">
            <div className="comments-drawer-head">
              <h2>Reader notes <span className="comments-count">{noteCount}</span></h2>
              <button type="button" className="comments-collapse" onClick={closeNotes} aria-label="Close reader notes"><ChevronUp size={14} /> Close</button>
            </div>
            <div className="comments-scroll">
              <p className="sample-comment"><strong>Sample reader</strong> What would you change if you repeated this study?</p>
              <ul className="comments-list" aria-live="polite">{record.comments.map((comment, i) => <li key={i}><strong>You</strong> {comment}</li>)}</ul>
            </div>
            <form onSubmit={leaveComment}>
              <label htmlFor={fieldId}>Add a note</label>
              <textarea ref={fieldRef} id={fieldId} value={record.draft} maxLength={700} required onChange={(event) => onChange({ ...record, draft: event.currentTarget.value })} />
              <button type="submit" className="paper-button" disabled={!record.draft.trim()}>Post note</button>
            </form>
          </div>
        )}
        <div className="comments-strip">
          <button
            ref={toggleRef}
            type="button"
            className="comments-toggle"
            aria-expanded={notesOpen}
            aria-controls={notesOpen ? panelId : undefined}
            onClick={() => (notesOpen ? closeNotes() : openNotes(false))}
          >
            <MessageSquare size={13} strokeWidth={1.6} aria-hidden="true" />
            <span>Reader notes</span>
            <span className="comments-count" aria-label={noteCount + (noteCount === 1 ? ' note' : ' notes')}>{noteCount}</span>
            <ChevronUp size={13} className="comments-chevron" aria-hidden="true" />
          </button>
          <button type="button" className="comments-quick" onClick={() => openNotes(true)}>
            {record.draft.trim() ? 'Continue your note…' : 'Add a note…'}
          </button>
        </div>
      </section>
    </article>
  )
}

function PaperTabs({ onNotes }: { onNotes: () => void }) {
  const tabs = useDesk((state) => state.openTabs)
  const active = useDesk((state) => state.activeTab)
  const open = useDesk((state) => state.openTab)
  const close = useDesk((state) => state.closeTab)

  return (
    <div className="paper-tabs" role="group" aria-label="Notepad tabs">
      {tabs.map((id) => {
        const name = id === deskTab ? 'Desk' : id === notesTab ? 'My notes' : articles.find((article) => article.id === id)?.title
        const Icon = id === deskTab ? BookOpen : id === notesTab ? Feather : FileText
        return (
          <div className={`paper-tab ${active === id ? 'current-tab' : ''}`} key={id}>
            <button className="tab-open" type="button" title={name} aria-pressed={active === id} onClick={() => id === notesTab ? onNotes() : open(id)}><Icon size={13} /><span>{name}</span></button>
            {id !== deskTab && <button className="tab-close" type="button" aria-label={`Close ${name} tab`} onClick={() => close(id)}><X size={12} /></button>}
          </div>
        )
      })}
      {!tabs.includes(notesTab) && <button className="paper-tab new-note-tab" type="button" onClick={onNotes}><Feather size={13} /> My notes</button>}
    </div>
  )
}

export function Notepad({ onRead, onNotes }: { onRead: (id: string) => void; onNotes: () => void }) {
  const [records, setRecords] = useState<Record<string, ArticleRecord>>({})
  const active = useDesk((state) => state.activeTab)
  const reading = useDesk((state) => state.readingTab)
  const focus = useDesk((state) => state.focusMode)
  const current = focus ? reading : active
  const article = articles.find((item) => item.id === current)

  return (
    <main className="notepad" id="notepad">
      <PaperTabs onNotes={onNotes} />
      <div className="notepad-stack">
        <div aria-hidden="true" className="paper-under paper-under-one" />
        <div aria-hidden="true" className="paper-under paper-under-two" />
        <div className={`paper-sheet ${focus ? 'paper-spread' : ''}`}>
          <div className="paper-reading">
            <span className="staples" aria-hidden="true"><i /><i /></span>
            {article && <ArticlePage article={article} record={records[article.id] ?? emptyRecord} onChange={(record) => setRecords((existing) => ({ ...existing, [article.id]: record }))} />}
            {current === deskTab && <DeskHome onRead={onRead} onNotes={onNotes} />}
            {current === notesTab && <Notes focus={false} />}
          </div>
          {focus && <Notes focus />}
        </div>
      </div>
    </main>
  )
}
