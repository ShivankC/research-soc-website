import { PaperIntake } from './PaperIntake'
import { Engraving } from './Engraving'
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
import { useEffect, useLayoutEffect, useId, useRef, useState, type FormEvent } from 'react'
import { FolderOpen, ChevronLeft, ChevronRight, ChevronUp, Plus, Trash2, Download, ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, MessageSquare, NotebookPen, X } from 'lucide-react'
import { aboutId, articles, departments, sectionName, type Article } from '../content'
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
      <span className="home-seal" aria-hidden="true"><i/></span>
      <div className="paper-masthead"><span>The Research Desk</span><PaperIntake/></div>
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
        <span className="desk-issue">January 2027 · Demo issue</span>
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
    <PageTurn page={index+"/"+revision} position={index}>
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
    </PageTurn>
  )
}
type ArticleRecord = { page: number }
const emptyRecord = { page: 0 }

function ArticlePage({ article, record, onChange }: { article: Article; record: ArticleRecord; onChange: (record: ArticleRecord) => void }) {
  const department = { name: sectionName(article) }
  const society = article.department === 'society'
  const openTab = useDesk((state) => state.openTab)
  const folder = article.department
  const papers = articles.filter(a=>a.department===folder)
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
      {folder === 'society' ? <div className="paper-masthead"><span>{department.name}</span><span>The society</span></div> :
        <nav className="paper-directory" aria-label={department.name + ' papers'}>
          <button type="button" className="index-heading" onClick={()=>{
            useDesk.setState({activePanel:folder,previewId:article.id,focusMode:false})
          }}><FolderOpen size={16}/>{department.name}</button>
          <div>{papers.map((paper,i)=>
            <button key={paper.id} type="button" aria-current={paper.id===article.id?'page':undefined}
              onClick={()=>{
                if(paper.id===article.id)return
                openTab(paper.id,true)
                requestAnimationFrame(()=>document.getElementById('article-title')?.focus({preventScroll:true}))
              }}>
              <span>{String(i+1).padStart(2,'0')}</span>{paper.title}
            </button>
          )}</div>
        </nav>}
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
  const panel = useDesk(state=>state.activePanel)
  const file = departments.find(d=>d.id===panel)
  const current = focus ? reading : active
  const article = articles.find((item) => item.id === current)
  const page = records[current]?.page ?? 0

  return (
    <main className="notepad" id="notepad">
      {file && <FileBrowser key={file.id} file={file} read={onRead}/>}
      <div hidden={!!file} style={file ? undefined : {display:'contents'}}>
      <PaperTabs onNotes={onNotes} />
      <div className="notepad-stack">
        <div aria-hidden="true" className="paper-under paper-under-one" />
        <div aria-hidden="true" className="paper-under paper-under-two" />
        <div className={`paper-sheet ${focus ? 'paper-spread' : ''}`}>
          <PageTurn panel={panel} department={article?.department} page={current + '/' + page} position={tabs.indexOf(current) + page / (article?.pages.length ?? 1)}>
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
      </div>
    </main>
  )
}

function FieldSketch({ article }: { article: Article }) {
  if (article.department === 'society') {
    return <span className="seal-mount">
      <img className="field-seal" src="/assets/society-seal.jpg" alt="GIIS Research Society seal" />
    </span>
  }
  if (article.id === 'quiet-life') {
    return <img className="field-fern" src="/assets/fern-plate.webp" alt="Fern frond" />
  }
  return <Engraving id={article.id}/>
}

function FileBrowser({file,read}:{file:typeof departments[number];read:(id:string)=>void}) {
  const papers=articles.filter(a=>a.department===file.id)
  const last=useDesk(s=>s.previewId)
  const selected=papers.find(a=>a.id===last) ?? papers[0]
  const root=useRef<HTMLElement>(null)
  const choose=(paper:Article)=>useDesk.setState({previewId:paper.id})

  function close(){
    useDesk.getState().dismissPanel()
    document.querySelector<HTMLButtonElement>(`.folder-${file.id} .folder-cover`)?.focus()
  }
  useLayoutEffect(()=>{
    const element=root.current!
    element.focus({preventScroll:true})
    if(element.getBoundingClientRect().top<0 || element.getBoundingClientRect().top>innerHeight*.22)
      element.scrollIntoView({block:'start',behavior:'instant'})
    const source=document.querySelector(`.folder-stack .folder-${file.id} .folder-cover`)
    if(source && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      const start=source.getBoundingClientRect()
      const end=element.getBoundingClientRect()
      // A folder offscreen on a small device enters from the top edge.
      const nearby=start.bottom>0 && start.top<innerHeight
      const x=nearby ? start.left+start.width/2-end.left-end.width/2 : 0
      const y=nearby ? start.top+start.height/2-end.top-end.height/2 : -55
      element.animate([
        {transform:`translate(${x}px,${y}px) rotate(-4deg) scale(${nearby?start.width/end.width:.94},${nearby?start.height/end.height:.9})`,opacity:.25},
        {transform:'translate(0,0) rotate(0) scale(1)',opacity:1}
      ],{duration:410,easing:'cubic-bezier(.16,.8,.25,1)'})
    }
    function escape(e:KeyboardEvent){
      if(e.key==='Escape' && !document.querySelector('dialog[open]'))close()
    }
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('keydown',escape)
      element.getAnimations().forEach(animation=>animation.cancel())
    }
  },[file])

  return <section ref={root} id="file-browser" tabIndex={-1} aria-label={file.name+' files'}
    className={`folio folder-${file.id}`}>
    <header><h2>{file.name}</h2>
      <button aria-label="Close folder" onClick={close}><X size={19}/></button>
    </header>
    <div className="folio-spread">
      <nav aria-label="Papers">
        <small>Contents</small>
        {papers.map((paper,i)=><button key={paper.id} aria-pressed={paper===selected}
          onPointerMove={e=>{if(e.pointerType==='mouse' && selected!==paper)choose(paper)}}
          onFocus={()=>choose(paper)} onClick={()=>choose(paper)}>
          <small>№ {String(i+1).padStart(2,'0')}</small>
          {paper.title}<em>{paper.author}</em>
        </button>)}
      </nav>
      <article key={selected.id} className="specimen" aria-live="polite">
        <small>Field note &nbsp; / &nbsp; {selected.pages.length} pages</small>
        <figure><FieldSketch article={selected}/></figure>
        <h3>{selected.title}</h3>
        <em>By {selected.author}</em>
        <p>{selected.pages[0]}</p>
        <button onClick={()=>read(selected.id)}>Read article <ArrowRight size={17}/></button>
      </article>
    </div>
  </section>
}
