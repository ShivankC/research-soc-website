import { liftFrom } from './deskMotion'
import { useEffect, useRef, useState } from 'react'
import { BookOpen, CalendarDays, Check, Compass, Files, Fingerprint, Timer, Users, X } from 'lucide-react'
import { cases, discover, useTrail } from '../trail'
import { useDesk } from '../store'
import './casebook.css'

const icons=[BookOpen, Users, CalendarDays, Files]
const places=['Journal','Yearbook','Calendar','Repository']
const number=(n:number)=>String(n+1).padStart(2,'0')

export function EvidenceStamp({id}:{id:string}){
  const found=useTrail(({active,evidence})=>{
    const clue=cases[active]?.keys.indexOf(id) ?? -1
    return clue>=0 && Boolean(evidence[active] & (1<<clue))
  })
  return found ? <span role="status" className="found-stamp">Clue found</span> : null
}

export function Casebook(){
  const {active,solved,evidence,update}=useTrail()
  const dialog=useRef<HTMLDialogElement>(null)
  const [hint,setHint]=useState(-1)
  const [wrong,setWrong]=useState(-1)
  const current=cases[active]
  const mask=evidence[active] ?? 0
  const count=icons.filter((_,i)=>mask & (1<<i)).length
  const done=Boolean(solved & (1<<active))
  const panel=useDesk(s=>s.activePanel)
  const tab=useDesk(s=>s.activeTab)
  const [index,setIndex]=useState(false)
  const showing=!!current && !index
  function open(event: React.MouseEvent<HTMLButtonElement>){
    setIndex(!current)
    setHint(-1)
    setWrong(-1)
    dialog.current?.showModal()
    liftFrom(event.currentTarget,dialog.current,false,560)
  }
  function start(i:number){
    update({active:i})
    setIndex(false);setHint(-1);setWrong(-1)
    const desk = useDesk.getState()
    if (desk.activeTab===cases[i].keys[0]) discover(desk.activeTab)
  }
  function close(){dialog.current?.close()}
  useEffect(()=>{
    if(dialog.current?.open)dialog.current.scrollTop=0
  },[index,active,done])
  return <>
    <button className="play-case" type="button" onClick={open} aria-haspopup="dialog">
      <Fingerprint size={18}/>{current ? done?'Solved':count+'/4':'Play'}
    </button>
    {current && !done && !panel && tab!=='notes' &&
      <button key={mask} className="case-ticket" type="button" onClick={open} aria-live="polite">
        <span>{count===4?'Solve case':current.title}</span>
        {icons.map((Icon,i)=>mask & (1<<i)?<Check key={i}/>:<Icon key={i}/>)}
        <span className="sr-only">{count} of 4 clues</span>
      </button>}
    <dialog className="casebook" ref={dialog} aria-labelledby="case-title" onClick={e=>{if(e.target===e.currentTarget)close()}}>
      <section>
        <header><span>GIIS Research Society</span><span>Field cases</span>
          <button aria-label="Close casebook" onClick={close}><X size={19}/></button>
        </header>
        {!showing ? <>
          <h2 id="case-title">The casebook</h2>
          <p>Choose a fictional mystery. Search the desk for four clues, then decide what the evidence tells you.</p>
          {cases.map((c,i)=>{
            const Icon=[Fingerprint,Timer,Compass][i]
            return <button key={c.title} className="case-row" onClick={()=>start(i)}>
              <Icon size={32} strokeWidth={1.25}/>
              <span><small>Case {number(i)}</small>{c.title}</span>
              {solved & (1<<i)?<b>Solved</b>:<em>{evidence[i]?'Resume':'Open'}</em>}
            </button>
          })}
          <footer><span>{cases.filter((_,i)=>solved & (1<<i)).length} of {cases.length} solved</span>
            {current && <button onClick={()=>{update({active:-1});close()}}>Leave game</button>}
          </footer>
        </> : <>
          <small>Case {number(active)} · {count} of 4 clues</small>
          <h2 id="case-title">{current.title}</h2>
          <p>{current.story}</p>
          {done ? <div className="verdict">
            <img src="/assets/society-seal.jpg" alt="Society seal"/>
            <b>Case solved</b><h3>{current.answers[current.correct]}</h3><p>{current.explanation}</p>
          </div> : <>
            <ol>{icons.map((Icon,i)=>{
              const found=Boolean(mask & (1<<i))
              return <li key={i} className={found?'collected':''}>
                {found?<Check/>:<Icon/>}
                <div><small>{places[i]}{found?' · Found':''}</small>
                  {found?current.finds[i]:current.clues[i]}
                  {hint===i && !found && <em>{current.hints[i]}</em>}
                </div>
                {!found && <button aria-expanded={hint===i} onClick={()=>setHint(hint===i?-1:i)}>{hint===i?'Hide':'Hint'}</button>}
              </li>
            })}</ol>
            {count===4 && <div className="deduction">
              <h3>{current.question}</h3>
              {current.answers.map((answer,i)=><button key={answer} onClick={()=>{
                if(i===current.correct)update({solved:solved | (1<<active)})
                else setWrong(i)
              }}>{answer}</button>)}
              {wrong>=0 && <p role="status">Check the journal clue again and try another answer.</p>}
            </div>}
          </>}
          <footer>
            <button onClick={()=>setIndex(true)}>All cases</button>
            {done ? <button onClick={()=>{
              update({solved:solved & ~(1<<active),evidence:evidence.map((m,i)=>i===active?0:m)})
              setWrong(-1)
            }}>Replay case</button>:<button className="case-go" onClick={close}>Explore desk →</button>}
          </footer>
        </>}
      </section>
    </dialog>
  </>
}
