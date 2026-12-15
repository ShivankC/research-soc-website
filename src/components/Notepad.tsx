import { discover } from '../trail'
import { Button } from '@astryxdesign/core/Button'
import { IconButton } from '@astryxdesign/core/IconButton'
import { HStack } from '@astryxdesign/core/HStack'
import { ReadingRoom, readDiscussion, type Discussion } from './ReadingRoom'
import { lazy, Suspense } from 'react'
import type { JSONContent } from '@tiptap/react'
import { Corner } from './Corner'
import { BookOpenTextIcon } from '@phosphor-icons/react/dist/csr/BookOpenText'
import { FeatherIcon } from '@phosphor-icons/react/dist/csr/Feather'
import { ScrollIcon } from '@phosphor-icons/react/dist/csr/Scroll'
import * as Toolbar from '@radix-ui/react-toolbar'
import { PageTurn } from './PageTurn'
import { DeskTitle } from './DeskTitle'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ChevronLeft, ChevronRight, ChevronUp, Plus, Trash2, Download, ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, MessageSquare, NotebookPen, X } from 'lucide-react'
import { aboutId, articles, sectionName, type Article } from '../content'
import { deskTab, notesTab, useDesk } from '../store'

const WritingEditor = lazy(() => import('./JournalEditor'))

function DeskHome({ onRead, onNotes }: { onRead: (id: string) => void; onNotes: () => void }) {
  const featured = articles[0]
  const togglePanel = useDesk(state => state.togglePanel)
  const [showJournal, setShowJournal] = useState(false)
  const issueId = useId()

  return (
    <div className="desk-home">
      {/* A faint embossed impression of the society seal, like a blind stamp in the paper. */}
      <span className="home-seal" aria-hidden="true" />
      <div className="paper-masthead"><span>The Research Desk</span><span>January 2027 · Demo issue</span></div>
      <div className="paper-title">
        <DeskTitle />
      </div>
      {/* Placeholder about-us blurb: rewrite in the society's own words (keep it to about two lines). */}
      <p className="desk-blurb">A club of curious students at Global Indian International School, keeping field notes and following questions across the sciences, computing and the humanities.</p>
      <nav className="society-index" aria-label="Society">
        <button type="button" onClick={() => onRead(aboutId)}>About us</button>
        <button type="button" onClick={() => togglePanel('yearbook')} aria-haspopup="dialog">Our team</button>
        <button type="button" aria-expanded={showJournal} aria-controls={issueId} onClick={() => setShowJournal(!showJournal)}>Journal</button>
      </nav>
      <section id={issueId} hidden={!showJournal} aria-label="Journal contents" className="issue-list">
        {articles.filter(item => item.department !== 'society').map(item =>
          <button type="button" key={item.id} onClick={() => onRead(item.id)}>
            {item.title}<small>{sectionName(item)}</small>
          </button>)}
      </section>
      {!showJournal && <>
      <figure className="botanical-plate">
        <img src="/assets/fern-plate.webp" alt="An ink engraving of a fern frond" width="760" height="507" fetchPriority="high" />
        <figcaption>Fig. 01 <span aria-hidden="true" /> Fern frond</figcaption>
      </figure>
      <div className="featured">
        <p className="featured-label">Featured field note</p>
        <h2>{featured.title}</h2>
        <p className="featured-author">{featured.author} · Life Sciences</p>
        <p className="featured-question">How many different ferns grow along one school walkway?</p>
        <button type="button" className="paper-button" onClick={() => onRead(featured.id)}>Read field note <ArrowRight size={15} /></button>
      </div>
      </>}
      <div className="paper-bottom">
        <button type="button" className="text-button" onClick={onNotes}><NotebookPen size={16} strokeWidth={1.5} /> Open my notes</button>
        <span className="established">Est. 2025</span>
      </div>
    </div>
  )
}

type Entry = { title: string; body: string; rich?: JSONContent; ink: string }
const blank = (): Entry => ({ title: '', body: '', ink: 'Graphite' })
const storageKey = 'giis.notebook.v1'
let journal = { entries: [blank()], index: 0 }
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
  if (saved?.entries?.[saved.index] && saved.entries.every((entry: Entry) =>
    typeof entry.title === 'string' && typeof entry.body === 'string')) journal = saved
} catch { /* Storage can be disabled. Keep this visit's entries in memory. */ }

function Notes({ focus }: { focus: boolean }) {
  const [{entries,index}, update] = useState(journal)
  const [saved, setSaved] = useState(true)
  const entry = entries[index]
  const setTyping = useDesk((state) => state.setTyping)
  const calendarOpen = useDesk((state) => state.activePanel === 'calendar')
  const [revision, reset] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => { clearTimeout(timer.current); setTyping(false) }, [setTyping])
  function save(next: typeof journal) {
    journal = next
    update(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setSaved(true) }
    catch { setSaved(false) }
  }
  function edit(change: Partial<Entry>) {
    save({ entries: entries.map((item,i) => i === index ? {...item,...change} : item), index })
  }
  function select(i: number) {
    save({entries: i === entries.length ? [...entries,blank()] : entries, index: i})
  }
  function removeEntry() {
    if (!window.confirm('Delete this notebook entry from this browser?')) return
    reset(n=>n+1)
    const remaining = entries.filter((_,i)=>i !== index)
    save({ entries: remaining.length ? remaining : [blank()], index: Math.max(0,index-1) })
  }
  function download() {
    const text = entries.map((item,i) => (item.title || 'Entry '+(i+1))+'\n\n'+item.body).join('\n\n———\n\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], {type:'text/plain'}))
    link.download = 'Research notebook.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <div className={`notes-page ${focus ? 'notes-spread' : ''}`} data-ink={entry.ink}>
      <div className="journal-head"><span>Research notebook</span>
        <IconButton size="sm" variant="ghost" label="Delete entry" tooltip="Delete entry" onClick={removeEntry} icon={<Trash2 size={15}/>}/>
        <Button size="sm" variant="ghost" label="Export" icon={<Download size={15}/>} onClick={download}/></div>
      <input className="journal-title" aria-label="Entry title" placeholder="Untitled entry" value={entry.title} maxLength={100}
        onChange={e=>edit({title:e.target.value})} />
      <div className="ink-bar">
        <span>Ink</span>
        {['Graphite','Bordeaux','Indigo'].map(ink=><button key={ink} aria-label={ink+' ink'} data-ink={ink}
          aria-pressed={entry.ink===ink} onClick={()=>edit({ink})}/>)}
        <span id="notes-help">{!saved ? 'Memory only · Export to keep' : entry.body || entry.title ? 'Saved on this device' : 'Local notebook'}</span>
      </div>
      {!entry.body && <img className="journal-watermark" src="/assets/fern-plate.webp" alt="" />}
      <Suspense fallback={<div className="writing-area" role="status">Opening notebook…</div>}>
      <WritingEditor autoFocus={!focus} key={index+"-"+revision} body={entry.body} rich={entry.rich}
        blur={() => { clearTimeout(timer.current); setTyping(false) }}
        change={(body,rich) => {
          edit({body,rich})
          if (!calendarOpen) return
          clearTimeout(timer.current)
          setTyping(true)
          timer.current = setTimeout(() => setTyping(false), 1500)
        }}
      />
      </Suspense>
      <div className="journal-foot">
        <button disabled={!index} onClick={()=>select(index-1)} aria-label="Previous entry"><ChevronLeft size={18}/></button>
        <span>Entry {index+1} of {entries.length}</span>
        <button disabled={index===entries.length-1} onClick={()=>select(index+1)} aria-label="Next entry"><ChevronRight size={18}/></button>
        <Button size="sm" label="New entry" onClick={()=>select(entries.length)} icon={<Plus size={16}/>}/>
      </div>
    </div>
  )
}
type ArticleRecord = { page: number }
const emptyRecord = { page: 0 }

function ArticlePage({ article, record, onChange }: { article: Article; record: ArticleRecord; onChange: (record: ArticleRecord) => void }) {
  const department = { name: sectionName(article) }
  const society = article.department === 'society'
  const openTab = useDesk((state) => state.openTab)
  const isLast = record.page === article.pages.length - 1
  const [room, setRoom] = useState<'read'|'comment'|null>(null)
  const [discussion, update] = useState(()=>readDiscussion(article.id))
  const articleRef = useRef<HTMLElement>(null)
  /* Reader notes: a small strip along the bottom edge that unfolds into a drawer. Notes share the
     reading room's per-article store, so a note posted here also appears in its margin. */
  const [notesOpen, setNotesOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const panelId = useId()
  const fieldId = useId()
  const noteCount = discussion.comments.length
  function keep(next: Discussion) {
    update(next)
    try { localStorage.setItem('giis.discussion.' + article.id, JSON.stringify(next)) } catch { /* Storage can be disabled. */ }
  }
  const openNotes = (focusField = true) => {
    setNotesOpen(true)
    if (focusField) requestAnimationFrame(() => fieldRef.current?.focus())
  }
  const closeNotes = () => {
    setNotesOpen(false)
    toggleRef.current?.focus()
  }
  function postNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = discussion.draft.trim()
    if (!text) return
    keep({ draft: '', comments: [{ page: record.page, paragraph: 0, quote: '', text, id: crypto.randomUUID() }, ...discussion.comments] })
    fieldRef.current?.focus()
  }
  const paginate = (page: number, dragged = false) => {
    if (dragged) articleRef.current?.closest('.paper-reading')?.setAttribute('data-dragged','')
    onChange({ ...record, page })
    requestAnimationFrame(() => articleRef.current?.querySelector('.article-scroll')?.scrollTo(0,0))
  }
  return (
    <article ref={articleRef} data-page={record.page} data-count={article.pages.length}
      data-next={article.pages[record.page+1]} data-prev={article.pages[record.page-1]} className={'article-page' + (notesOpen ? ' notes-open' : '')}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !notesOpen) return
        event.stopPropagation()
        closeNotes()
      }}>
      <div className="paper-masthead"><span>{department?.name}</span><span>{society ? 'The society' : 'Field note № 0' + (articles.indexOf(article)+1)}</span></div>
      <section className="reader-bar">
        <HStack hAlign="between" vAlign="center" gap={1} wrap="wrap">
          {society && <Button size="sm" variant="ghost" label="Front page" icon={<ArrowLeft size={15}/>} onClick={()=>openTab(deskTab)}/>}
          <Button size="sm" variant="ghost" label="Read continuously" icon={<Maximize2 size={15}/>} onClick={()=>setRoom('read')}/>
          <Button size="sm" variant="ghost" label="Notes in the margin" icon={<MessageSquare size={15}/>} onClick={()=>setRoom('comment')}/>
        </HStack>
      </section>
      <div className="article-scroll">
        <div className="article-sheet" key={article.id + record.page}>
          <h1 id="article-title" tabIndex={-1}>{article.title}</h1>
          <div className="article-author">By {article.author}{article.core && <span className="gold-text">Core member</span>}{article.placeholder && <span className="placeholder-mark">Placeholder · edit me</span>}</div>
          {article.sections?.[record.page] && <h2 className="article-section"><span>{['I','II','III','IV','V','VI','VII','VIII'][record.page]}.</span> {article.sections[record.page]}</h2>}
          <p className="article-body">{article.pages[record.page]}</p>
          <figure className="article-plate"><FieldSketch article={article} /><figcaption>Fig. {record.page+1} &nbsp; · &nbsp; {department?.name}</figcaption></figure>
        </div>
      </div>
        <div className="article-pagination" aria-label="Article pages">
          <button type="button" className="text-button" disabled={record.page === 0} onClick={() => paginate(record.page-1)}>Previous page</button>
          <span aria-live="polite">Page {record.page + 1} of {article.pages.length}</span>
          <button type="button" className="text-button" disabled={isLast} onClick={() => paginate(record.page+1)}>Next page <ArrowRight size={14} /></button>
        </div>
      <section className="comments" aria-label="Reader notes">
        {notesOpen && (
          <div className="comments-drawer" id={panelId} role="region" aria-label="Reader notes">
            <div className="comments-drawer-head">
              <h2>Reader notes <span className="comments-count">{noteCount}</span></h2>
              <button type="button" className="comments-collapse" onClick={closeNotes} aria-label="Close reader notes"><ChevronUp size={14} /> Close</button>
            </div>
            <div className="comments-scroll">
              {!noteCount && <p className="sample-comment">No notes yet. What would you change if you repeated this study?</p>}
              <ul className="comments-list" aria-live="polite">{discussion.comments.map((note) => (
                <li key={note.id}>
                  <strong>You</strong> <span className="comment-ref">{article.sections?.[note.page] ?? 'Page ' + (note.page + 1)}</span>
                  {note.quote && <q>{note.quote}</q>} {note.text}
                </li>
              ))}</ul>
            </div>
            <form onSubmit={postNote}>
              <label htmlFor={fieldId}>Add a note</label>
              <textarea ref={fieldRef} id={fieldId} value={discussion.draft} maxLength={700} required onChange={(event) => keep({ ...discussion, draft: event.currentTarget.value })} />
              <button type="submit" className="paper-button" disabled={!discussion.draft.trim()}>Post note</button>
            </form>
            <button type="button" className="text-button comments-margin" onClick={() => { setNotesOpen(false); setRoom('comment') }}>Annotate a passage in the reading room <ArrowUpRight size={13} /></button>
          </div>
        )}
        <div className="comments-strip">
          <button ref={toggleRef} type="button" className="comments-toggle" aria-expanded={notesOpen}
            aria-controls={notesOpen ? panelId : undefined} onClick={() => (notesOpen ? closeNotes() : openNotes(false))}>
            <MessageSquare size={13} strokeWidth={1.6} aria-hidden="true" />
            <span>Reader notes</span>
            <span className="comments-count" aria-label={noteCount + (noteCount === 1 ? ' note' : ' notes')}>{noteCount}</span>
            <ChevronUp size={13} className="comments-chevron" aria-hidden="true" />
          </button>
          <button type="button" className="comments-quick" onClick={() => openNotes(true)}>
            {discussion.draft.trim() ? 'Continue your note…' : 'Add a note…'}
          </button>
        </div>
      </section>
      {!isLast && <Corner direction={1} turn={dragged => paginate(record.page+1, dragged)} />}
      {!!record.page && <Corner direction={-1} turn={dragged => paginate(record.page-1, dragged)} />}
      {room && <ReadingRoom article={article} page={record.page} commenting={room==='comment'}
        discussion={discussion} update={update} illustration={<FieldSketch article={article}/>}
        close={page=>{setRoom(null);if(page!==record.page)paginate(page,true)}}/>}
    </article>
  )
}

function PaperTabs({ onNotes }: { onNotes: () => void }) {
  const tabs = useDesk((state) => state.openTabs)
  const active = useDesk((state) => state.activeTab)
  const open = useDesk((state) => state.openTab)
  const close = useDesk((state) => state.closeTab)
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const bar = strip.current
    const tab = bar?.querySelector<HTMLElement>('.current-tab')
    if (!bar || !tab) return
    if (tab.offsetLeft < bar.scrollLeft) bar.scrollLeft = tab.offsetLeft
    if (tab.offsetLeft + tab.offsetWidth > bar.scrollLeft + bar.clientWidth) {
      bar.scrollLeft = tab.offsetLeft + tab.offsetWidth - bar.clientWidth
    }
  }, [active])

  return (
    <Toolbar.Root ref={strip} className="paper-tabs" aria-label="Notepad tabs">
      {tabs.map((id) => {
        const name = id === deskTab ? 'Desk' : id === notesTab ? 'My notes' : articles.find((article) => article.id === id)?.title
        const Icon = id === deskTab ? BookOpenTextIcon : id === notesTab ? FeatherIcon : ScrollIcon
        return (
          <div className={`paper-tab ${active === id ? 'current-tab' : ''}`} key={id}>
            <Toolbar.Button className="tab-open" type="button" title={name} aria-pressed={active === id} onClick={() => id === notesTab ? onNotes() : open(id)}><Icon size={18} weight="duotone" /><span>{name}</span></Toolbar.Button>
            {id !== deskTab && <Toolbar.Button className="tab-close" type="button" aria-label={`Close ${name} tab`} onClick={() => close(id)}><X size={12} /></Toolbar.Button>}
          </div>
        )
      })}
      {!tabs.includes(notesTab) && <Toolbar.Button className="paper-tab new-note-tab" type="button" onClick={onNotes}><FeatherIcon size={18} weight="duotone" /> My notes</Toolbar.Button>}
    </Toolbar.Root>
  )
}

export function Notepad({ onRead, onNotes }: { onRead: (id: string) => void; onNotes: () => void }) {
  const [records, setRecords] = useState<Record<string, ArticleRecord>>({})
  const active = useDesk((state) => state.activeTab)
  const reading = useDesk((state) => state.readingTab)
  const focus = useDesk((state) => state.focusMode)
  const tabs = useDesk((state) => state.openTabs)
  const current = focus ? reading : active
  const article = articles.find((item) => item.id === current)
  const page = records[current]?.page ?? 0
  useEffect(()=>{if(article) discover(article.id)},[article])

  return (
    <main className="notepad" id="notepad">
      <PaperTabs onNotes={onNotes} />
      <div className="notepad-stack">
        <div aria-hidden="true" className="paper-under paper-under-one" />
        <div aria-hidden="true" className="paper-under paper-under-two" />
        <div className={`paper-sheet ${focus ? 'paper-spread' : ''}`}>
          <PageTurn page={current + '/' + page} position={tabs.indexOf(current) + page / (article?.pages.length ?? 1)}>
            <div key={current}>
              <span className="staples" aria-hidden="true"><i /><i /></span>
              {article && <ArticlePage article={article} record={records[article.id] ?? emptyRecord} onChange={(record) => setRecords((existing) => ({ ...existing, [article.id]: record }))} />}
              {current === deskTab && <DeskHome onRead={onRead} onNotes={onNotes} />}
              {current === notesTab && <Notes focus={false} />}
            </div>
          </PageTurn>
          {focus && <Notes focus />}
        </div>
      </div>
    </main>
  )
}

const sketches: Record<string, string> = {
  'campus-canopy': 'M20 110H300 M111 110L116 60L87 38M116 60L147 27M122 110L120 74L157 47 M85 78C25 82 32 38 64 39C54 9 97 0 121 23C152 -4 191 27 180 42C215 56 185 90 155 77 M125 110L258 96L280 104L154 110',
  pendulums: 'M55 14H265M160 14V114M160 14L97 92M160 14L223 92M89 92a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M215 92a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M97 92Q160 143 223 92M137 43Q160 61 183 43',
  'window-light': 'M40 15H128V103H40ZM84 15V103M40 59H128M128 15L290 98M128 59L231 110M84 103L192 121M128 103L231 119M159 38L180 45L170 31',
  wayfinding: 'M30 100H84V46H162V90H222V22H281M30 110H94V56H152V100H232V32H281M265 10L283 27L265 43M20 105a5 5 0 1 0 10 0a5 5 0 1 0 -10 0',
  'small-interfaces': 'M39 24H281V109H39ZM39 47H281M55 35H62M70 35H77M85 35H92M59 65H140V90H59ZM181 65H262V90H181ZM211 85L240 112L224 113L217 124Z',
  'ordinary-objects': 'M63 38L154 12L257 41L163 70ZM63 38V90L163 119L257 91V41M163 70V119M64 53L163 83L257 55M133 96L97 86V69L133 79ZM110 78L125 82',
  sound: 'M12 63H38L44 48L52 85L61 30L72 96L82 59L96 65L107 48L117 87L134 13L146 118L159 28L174 93L188 49L193 73L202 63H217L225 51L239 81L250 35L262 91L269 61L278 65H308',
}

function FieldSketch({ article }: { article: Article }) {
  if (article.department === 'society') {
    return <img className="field-seal" src="/assets/society-seal.jpg" alt="The society seal" />
  }
  if (article.id === 'quiet-life') {
    return <img className="field-fern" src="/assets/fern-plate.webp" alt="Fern frond" />
  }
  const drawing = sketches[article.id]
  return drawing ? <svg className="field-sketch" viewBox="0 0 320 135" aria-hidden="true">
    <path pathLength="1" d={drawing} />
  </svg> : null
}
