import { Toolbar } from '@astryxdesign/core/Toolbar'
import { Button } from '@astryxdesign/core/Button'
import { IconButton } from '@astryxdesign/core/IconButton'
import { TextArea } from '@astryxdesign/core/TextArea'
import { VStack } from '@astryxdesign/core/VStack'
import { HStack } from '@astryxdesign/core/HStack'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, List, MessageSquare, Minus, Plus, Trash2, X } from 'lucide-react'
import { departments, type Article } from '../content'

type Anchor = { page: number; paragraph: number; quote: string }
type Comment = Anchor & { text: string; id: string }
export type Discussion = { comments: Comment[]; draft: string; anchor?: Anchor }
export function readDiscussion(id:string):Discussion {
  try {
    const saved = JSON.parse(localStorage.getItem('giis.discussion.'+id) || 'null')
    if (Array.isArray(saved?.comments) && typeof saved.draft==='string') return saved
  } catch { /* Storage can be disabled. */ }
  return {comments:[], draft:''}
}
type Props = {
  article:Article; page:number; commenting:boolean; illustration:ReactNode
  discussion:Discussion; update:(next:Discussion)=>void; close:(page:number)=>void
}
export function ReadingRoom({article,page,commenting,illustration,discussion,update,close}:Props) {
  const modal = useRef<HTMLDialogElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const [panel, setPanel] = useState<'contents'|'comments'|null>(commenting?'comments':null)
  const [size,resize] = useState(20)
  const position = useRef<{element:HTMLElement; fraction:number} | null>(null)
  function retainPosition() {
    position.current = null
    const box = scroll.current!
    if (box.scrollTop < 30) return
    const top = box.getBoundingClientRect().top
    const element = Array.from(box.querySelectorAll<HTMLElement>('h1,h2,[data-paragraph],figure'))
      .find(el=>el.getBoundingClientRect().bottom>top)
    if (!element) return
    const rect = element.getBoundingClientRect()
    position.current = {element,fraction:(top-rect.top)/Math.max(rect.height,1)}
  }
  useLayoutEffect(()=>{
    const anchor = position.current
    if (!anchor) return
    const box = scroll.current!
    const rect = anchor.element.getBoundingClientRect()
    box.scrollTop += rect.top-box.getBoundingClientRect().top+anchor.fraction*rect.height
    position.current = null
  },[size,panel])
  const [current,setCurrent] = useState(page)
  const [progress,setProgress] = useState(0)
  const [selection,select] = useState<Anchor>()
  const [failed,setFailed] = useState(false)
  const {comments,anchor,draft} = discussion
  const title = (i:number) => article.sections?.[i] ?? 'Page '+(i+1)
  function save(value:Discussion) {
    update(value)
    try { localStorage.setItem('giis.discussion.'+article.id, JSON.stringify(value)); setFailed(false) }
    catch { setFailed(true) }
  }
  function track() {
    const box = scroll.current!
    const max = box.scrollHeight-box.clientHeight
    setProgress(max ? Math.round(box.scrollTop/max*100) : 100)
    const line = box.getBoundingClientRect().top+box.clientHeight*.35
    const sections = [...box.querySelectorAll('[data-section]')]
    const passed = sections.filter(el=>el.getBoundingClientRect().top<=line)
    setCurrent(max>0 && box.scrollTop>=max-1 ? sections.length-1 : Math.max(0,passed.length-1))
  }
  function jump(i:number,paragraph?:number) {
    const box = scroll.current!
    const target = box.querySelector<HTMLElement>(`[data-section="${i}"]` + (paragraph==null?'':` [data-paragraph="${paragraph}"]`))
    if (target) {
      box.scrollTop = !i && paragraph==null ? 0 : box.scrollTop+target.getBoundingClientRect().top-box.getBoundingClientRect().top-36
      if (paragraph!=null && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        target.animate([{background:'#eacd80'}, {background:'transparent'}], {duration:1600})
    }
    position.current = null
    if (innerWidth<900) setPanel(null)
  }
  useLayoutEffect(()=>{
    const dialog = modal.current!
    dialog.showModal()
    if(page) jump(page)
    if(commenting) { setPanel('comments'); field.current?.focus() }
    const observer = new ResizeObserver(track)
    observer.observe(scroll.current!)
    observer.observe(scroll.current!.firstElementChild!)
    return ()=>{ observer.disconnect(); dialog.close() }
  },[])
  useEffect(()=>{
    function picked() {
      const sel = getSelection()
      const text = sel?.toString().trim()
      const element = sel?.anchorNode?.parentElement?.closest<HTMLElement>('[data-paragraph]')
      if (!text || !element || !scroll.current?.contains(element) || !element.contains(sel?.focusNode ?? null)) {
        select(undefined)
        return
      }
      select({quote:text.slice(0,500),paragraph:Number(element.dataset.paragraph),page:Number(element.closest<HTMLElement>('[data-section]')!.dataset.section)})
    }
    document.addEventListener('selectionchange',picked)
    return ()=>document.removeEventListener('selectionchange',picked)
  },[])
  function annotate(ref:Anchor) {
    save({...discussion,anchor:ref})
    retainPosition()
    setPanel('comments')
    select(undefined)
    window.getSelection()?.removeAllRanges()
    requestAnimationFrame(()=>field.current?.focus())
  }
  const contents = <nav aria-label="Article sections">{article.pages.map((_,i)=>
    <button key={i} aria-current={i===current} onClick={()=>jump(i)}>
      <em aria-hidden="true">{String(i+1).padStart(2,'0')}</em>{title(i)}
    </button>)}</nav>
  return <dialog className="reading-room" ref={modal} aria-label={article.title} onCancel={e=>{e.preventDefault(); if(panel)setPanel(null);else close(current)}}>
    <header>
      <Toolbar label="Reading controls" size="sm" gap={0}
        startContent={<HStack gap={0} vAlign="center">
          <Button variant="ghost" label="Desk" icon={<ArrowLeft/>} onClick={()=>close(current)}/>
          <IconButton icon={<List/>} label="Contents" tooltip="Contents" variant={panel==='contents'?'primary':'ghost'}
            onClick={()=>{retainPosition();setPanel(panel==='contents'?null:'contents')}}/>
        </HStack>}
        centerContent={<strong>GIIS Research Society</strong>}
        endContent={<HStack gap={0} vAlign="center">
          <IconButton variant="ghost" label="Decrease type size" icon={<Minus/>} isDisabled={size<=16} onClick={()=>{retainPosition();resize(size-2)}}/>
          <b className="rr-size" title="Type size">Aa<small>{size}</small></b>
          <IconButton variant="ghost" label="Increase type size" icon={<Plus/>} isDisabled={size>=28} onClick={()=>{retainPosition();resize(size+2)}}/>
          <IconButton variant={panel==='comments'?'primary':'secondary'} icon={<MessageSquare/>} label="Reader notes" tooltip="Reader notes"
            onClick={()=>{retainPosition();setPanel(panel==='comments'?null:'comments')}}/>
        </HStack>} />
      <i style={{width:progress+'%'}}/>
    </header>
    {!panel && <aside className="chapter-index">
      <img src="/assets/society-seal.jpg" alt="" />
      <h2>In this article</h2>
      {contents}
      <small>{progress}% read</small>
      <Button label={comments.length ? 'Reader notes ('+comments.length+')' : 'Add a note'} icon={<MessageSquare/>}
        onClick={()=>{retainPosition();setPanel('comments')}} />
    </aside>}
    <main className="reading-flow" ref={scroll} onScroll={track}>
      <article className="manuscript" style={{fontSize:size}}>
        <p className="rr-running" aria-hidden="true"><span>GIIS Research Society</span><span>{departments.find(d=>d.id===article.department)?.name}</span></p>
        <section className="frontispiece">
          <figure>{illustration}</figure>
          <p className="issue-line">{departments.find(d=>d.id===article.department)?.name} · Demo issue</p>
          <h1>{article.title}</h1>
          <p className="byline">By {article.author} · {article.pages.join(' ').split(/\s+/).length} words</p>
        </section>
        {article.pages.map((body,i)=><section data-section={i} key={i}>
          <h2>{title(i)}</h2>
          {body.split(/\n\n+/).map((text,j)=>{
            const count = comments.filter(c=>c.page===i && c.paragraph===j).length
            return <section className="passage" key={j}>
              <p data-paragraph={j}>{text}</p>
              <button className={count ? "annotated" : undefined} aria-label={'Add a note on paragraph '+(j+1)+' of '+title(i)} onClick={()=>{
                if(!count) return annotate({page:i,paragraph:j,quote:text.slice(0,180)})
                retainPosition()
                setPanel('comments')
                requestAnimationFrame(()=>modal.current?.querySelector<HTMLElement>(`[data-thread="${i}-${j}"]`)?.scrollIntoView({block:'nearest'}))
              }}>
                <MessageSquare/>{count || '+'}
              </button>
            </section>
          })}

        </section>)}
        <p className="rr-folio" aria-hidden="true"><span>{article.pages.length} sections</span></p>
        <Button label="Open reader notes" icon={<MessageSquare/>} onClick={()=>setPanel('comments')}/>
      </article>
    </main>
    {selection && <button className="quote-action" onMouseDown={e=>e.preventDefault()} onClick={()=>annotate(selection)}>Note on selection</button>}
    {panel && <aside className="margin-panel">
      <HStack hAlign="between" vAlign="center">
        <h2>{panel==='contents'?'Contents':'Reader notes'}</h2>
        <IconButton variant="ghost" label="Close sidebar" onClick={()=>{retainPosition();setPanel(null)}} icon={<X/>}/>
      </HStack>
      {panel==='contents' ? contents : <>
        <section className="thread">
          <small>{failed?'Storage unavailable. Changes are temporary.':'Private to this browser'}</small>
          {!comments.length && <p>Select a sentence or use the margin beside a paragraph to attach a note.</p>}
          {comments.map(c=><section key={c.id} data-thread={c.page+"-"+c.paragraph}>
            <button className="reference" onClick={()=>jump(c.page,c.paragraph)}>{title(c.page)} ↗</button>
            {c.quote && <blockquote>{c.quote}</blockquote>}
            <p>{c.text}</p>
            <button aria-label="Delete note" onClick={()=>{if(confirm('Delete this note?'))save({...discussion,comments:comments.filter(x=>x.id!==c.id)})}}><Trash2/></button>
          </section>)}
        </section>
        <form onSubmit={e=>{
          e.preventDefault()
          if(!draft.trim())return
          const note = {...(anchor ?? {page:current,paragraph:0,quote:''}),text:draft.trim(),id:crypto.randomUUID()}
          save({draft:'',comments:[note,...comments]})
          modal.current?.querySelector('.thread')?.scrollTo(0,0)
        }}>
          {anchor && <blockquote><button type="button" aria-label="Remove quote" onClick={()=>save({...discussion,anchor:undefined})}><X/></button>{anchor.quote}</blockquote>}
          <VStack gap={3}>
            <TextArea ref={field} label="Add a note" isLabelHidden value={draft} rows={4}
              placeholder="Write a note…" onChange={draft=>save({...discussion,draft})}/>
            <Button type="submit" variant="primary" isDisabled={!draft.trim()} label="Post note"/>
          </VStack>
        </form>
      </>}
    </aside>}
  </dialog>
}
