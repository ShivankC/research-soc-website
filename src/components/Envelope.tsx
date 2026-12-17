import { postFlight } from './postFlight'
import { feather } from './CrestFlight'
import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowDown, Stamp, Send } from 'lucide-react'
import { gsap } from 'gsap'
import { postSound } from './postSound'
import './envelope.css'

type Step='open'|'inserting'|'ready'|'pressing'|'sealed'|'opening'
const captions:Record<Step,string>={
  open:'Drag the paper down into the envelope.',
  inserting:'Folding the flap…',
  ready:'Press the seal to imprint the society crest.',
  pressing:'Setting the wax…',
  sealed:'Ready for a practice flight.',
  opening:'Lifting the flap…'
}

export function Envelope({title,author,file,edit}:{title:string;author:string;file:string;edit:()=>void}){
  const [step,setStep]=useState<Step>('open')
  const scene=useRef<HTMLDivElement>(null)
  const motion=useRef<gsap.core.Timeline|null>(null)
  const stopFlight=useRef<(() => void) | undefined>(undefined)
  const drag=useRef<{id:number;top:number;travel:number;progress:number} | undefined>(undefined)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const busy=step==='inserting'||step==='pressing'||step==='opening'
  useLayoutEffect(()=>{
    const root=scene.current!
    gsap.set(root.querySelector('.post-flap'),{rotationX:-180})
    if(!reduced)motion.current=gsap.timeline()
      .fromTo(root.querySelector('.post-packet'),{y:24,opacity:0},{y:0,opacity:1,duration:.42,ease:'power3.out'})
      .fromTo(root.querySelector('.post-paper'),{yPercent:-15,rotation:6,opacity:0},{yPercent:0,rotation:-3,opacity:1,ease:'power3.out',duration:.65},.05)
    return ()=>{motion.current?.kill();stopFlight.current?.()}
  },[reduced])

  function sequence(next:Step,done:Step){
    motion.current?.kill()
    setStep(next)
    const tl=gsap.timeline({defaults:{ease:'power2.inOut'},onComplete:()=>setStep(done)})
    motion.current=tl
    return tl
  }
  function insert(progress=0){
    if(step!=='open')return
    drag.current=undefined
    postSound('paper')
    const find=gsap.utils.selector(scene.current!)
    const tl=sequence('inserting','ready')
    tl.to(find('.post-paper'),{yPercent:55,rotation:0,boxShadow:'0 0 0 transparent',duration:.72*(1-progress)+.09})

      .call(()=>{if(!reduced)postSound('fold')})
      .to(find('.post-flap'),{rotationX:-90,duration:.28,ease:'power2.in'})
      .set(find('.post-flap'),{zIndex:4})
      .to(find('.post-flap'),{rotationX:0,duration:.36,ease:'back.out(1.15)'})
      .to(find('.post-packet'),{yPercent:-33,rotation:0,duration:.54},'-=.56')
      .set(find('.post-paper'),{opacity:0})
      .to(find('.post-mark'),{opacity:1,duration:.2})
    if(reduced)tl.progress(1)
  }
  function press(){
    if(step!=='ready')return
    const find=gsap.utils.selector(scene.current!)
    const tl=sequence('pressing','sealed')
    tl.set(find('.post-mark'),{opacity:0})
    for(const scale of [.38,.59,.83]){
      tl.fromTo(find('.wax-drop'),{opacity:1,y:-110,scale:.8},{y:0,scale:1,duration:.23,ease:'power2.in'})
        .set(find('.wax-drop'),{opacity:0})
        .call(()=>{if(!reduced)postSound('wax')})
        .to(find('.post-wax'),{opacity:1,scale,duration:.17,ease:'back.out(1.7)'})
    }
    tl.fromTo(find('.post-stamp'),{xPercent:65,yPercent:-55,scale:1.35,rotation:22,opacity:0},
      {xPercent:0,yPercent:-9,scale:1.08,rotation:0,opacity:1,duration:.52})
      .to(find('.post-stamp'),{yPercent:0,scale:1,duration:.16,ease:'power3.in'})
      .call(()=>postSound('stamp'))
      .to(find('.post-wax'),{scale:1,duration:.16,ease:'back.out(2)'})
      .set(find('.wax-crest'),{opacity:1})
      .to(find('.post-stamp'),{rotation:-5,duration:.26},'+=.22')
      .call(()=>{if(!reduced)postSound('lift')})
      .to(find('.post-stamp'),{opacity:0,yPercent:-72,xPercent:28,scale:1.25,duration:.48,ease:'power2.in'})
      .fromTo(find('.wax-gleam'),{xPercent:-110},{xPercent:110,duration:.65},'-=.21')
    if(reduced)tl.progress(1)
  }
  function reopen(){
    const find=gsap.utils.selector(scene.current!)
    const tl=sequence('opening','open')
    if(step==='sealed'){
      postSound('break')
      tl.to(find('.post-wax'),{rotation:15,y:15,opacity:0,duration:.24})
        .set(find('.post-wax'),{rotation:0,y:0,scale:0})
        .set(find('.wax-crest'),{opacity:0})
    }
    tl.set(find('.post-mark'),{opacity:0})
      .set(find('.post-paper'),{opacity:1})
      .call(()=>{if(!reduced)postSound('fold')})
      .to(find('.post-packet'),{yPercent:0,duration:.55})
      .to(find('.post-flap'),{rotationX:-90,duration:.26},'<')
      .set(find('.post-flap'),{zIndex:0})
      .to(find('.post-flap'),{rotationX:-180,duration:.25})

      .call(()=>postSound('paper'))
      .to(find('.post-paper'),{yPercent:0,rotation:-3,clearProps:'boxShadow',duration:.58})
    if(reduced)tl.progress(1)
  }
  function sendOff(){
    if(!scene.current || step!=='sealed' || stopFlight.current)return
    stopFlight.current=postFlight(scene.current,reduced)
  }
  function cancelDrag(){
    if(!drag.current)return
    drag.current=undefined
    motion.current=gsap.timeline().to(scene.current!.querySelector('.post-paper'),{rotation:-3,yPercent:0,duration:reduced?0:.25})
  }

  return <div className="post" data-step={step}>
    <h2 id="intake-title">{step==='sealed'?'Envelope sealed':'Society post'}</h2>
    <div className="post-scene" ref={scene}>
      <div className="post-packet">
        <div className="post-flap"/>
        <div className="post-paper" aria-hidden="true"
          onPointerDown={e=>{
            if(step!=='open'||!e.isPrimary||e.button!==0)return
            motion.current?.progress(1)
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current={id:e.pointerId,top:e.clientY,travel:e.currentTarget.offsetHeight*.55,progress:0}
          }}
          onPointerMove={e=>{
            const d=drag.current
            if(!d||d.id!==e.pointerId)return
            d.progress=gsap.utils.clamp(0,1,(e.clientY-d.top)/d.travel)
            gsap.set(e.currentTarget,{yPercent:55*d.progress,rotation:-3*(1-d.progress)})
          }}
          onPointerUp={e=>{
            const d=drag.current
            if(!d||d.id!==e.pointerId)return
            if(d.progress>.32)insert(d.progress)
            else cancelDrag()
          }} onLostPointerCapture={cancelDrag} onPointerCancel={cancelDrag}>
          <span>GIIS Research Society</span><strong>{title}</strong><em>{author}</em><i/>
        </div>
        <div className="post-pocket"><i/><i/><i/></div>
        <button className="post-mark" type="button" disabled={step!=='ready'} onClick={press} aria-label="Stamp here"><Stamp size={22}/></button>
        <div className="post-wax" aria-hidden="true"><div className="wax-crest"><svg viewBox="40 65 442 442">
          <path d={feather}/><path d={feather} transform="translate(522 0) scale(-1 1)"/>
          <path fillRule="evenodd" d="M222 211H300L294 237H280L299 291Q268 317 268 347H254Q254 317 223 291L242 237H228Z M258 285a6 6 0 1 1 6 0V347H258Z"/>
        </svg><i className="wax-gleam"/></div></div>
        <div className="wax-drop"/>
        <div className="post-stamp" aria-hidden="true"><i/><b/></div>
      </div>
    </div>
    <div role="status">{captions[step]}</div>
    <details><summary>{file}</summary><strong>{title}</strong><br/>{author}</details>
    <footer>
      {step==='sealed' ?
        <button type="button" onClick={reopen}>Break seal</button> :
        <button type="button" disabled={busy} onClick={edit}><ArrowLeft size={16}/> Edit</button>}
      {step==='ready'||step==='pressing' ?
        <button type="button" disabled={busy} onClick={press}><Stamp size={17}/> Press wax seal</button> :
        step==='sealed' ?
        <button type="button" onClick={sendOff}><Send size={16}/> Send off</button> :
        <button type="button" disabled={busy} onClick={()=>insert()}><ArrowDown size={16}/> Insert paper</button>}
    </footer>
    <small>{step==='sealed'?'Animation only · Clears this preview without sending files':'Local preview only · No files are sent'}</small>
  </div>
}
