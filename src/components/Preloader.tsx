import { GoldLeaf } from './GoldLeaf'
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { society } from '../content'
import { Corners, Inscription, Tooling } from './FrontCover'
import './front-cover.css'

type Props = {
  reducedMotion: boolean
  onReveal: (visible: boolean) => void
  onDone: () => void
}

function lettering(root:HTMLElement) {
  const pen = root.querySelector('.signing-pen')!
  const ink = Array.from(root.querySelectorAll<SVGGElement>('.inscription g[data-x]')).map(group=>{
    const path=group.querySelectorAll('path')[1]
    const length=path.getTotalLength()
    const x=Number(group.dataset.x), y=Number(group.dataset.y)
    return {group,length,at:(fraction:number)=>{
      const point=path.getPointAtLength(length*fraction)
      return {x:x+point.x,y:y+point.y}
    }}
  })
  const duration=ink.reduce((sum,s)=>sum+s.length,0)
  const script=gsap.timeline()
  const start=ink[0].at(0)
  const position=(x:number,y:number)=>pen.setAttribute('transform',`translate(${x},${y}) rotate(${-33+5*x/710})`)
  const tip={x:start.x+110,y:start.y-85}
  position(tip.x,tip.y)
  script.to(pen,{opacity:1,duration:.22},0)
    .to(tip,{...start,duration:.35,ease:'power2.out',onUpdate:()=>position(tip.x,tip.y)},0)
  ink.forEach(({group,length,at},i)=>{
    if(i){
      const prev=ink[i-1].at(1), next=at(0)
      if(Math.hypot(prev.x-next.x,prev.y-next.y)>7){
        const lift={t:0}
        script.to(lift,{t:1,duration:.055,ease:'sine.inOut',onUpdate:()=>{
          position(prev.x+(next.x-prev.x)*lift.t,prev.y+(next.y-prev.y)*lift.t-12*Math.sin(lift.t*Math.PI))
        }})
      }
    }
    const stroke={t:0}
    script.to(stroke,{t:1,duration:1.63*length/duration,ease:'sine.inOut',onUpdate:()=>{
      group.style.strokeDashoffset=String(1-stroke.t)
      const p=at(stroke.t)
      position(p.x,p.y)
    }})
  })
  const end=ink[ink.length-1].at(1)
  const lift={t:0}
  script.to(lift,{t:1,duration:.38,ease:'power2.in',onUpdate:()=>position(end.x+180*lift.t,end.y-120*lift.t)})
    .to(pen,{opacity:0,duration:.28},'<.08')
  return script
}

export function Preloader({reducedMotion,onReveal,onDone}:Props){
  const overlay=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    if(reducedMotion){onDone();return}
    const root=overlay.current!
    const player=root.querySelector('video')!
    const seal=root.querySelector<HTMLElement>('.intro-seal')!
    const skip=(event:KeyboardEvent)=>{if(event.key==='Escape')onDone()}
    window.addEventListener('keydown',skip)
    const limit=window.setTimeout(onDone,7800)
    let active=true
    const still=()=>{if(active)root.classList.add('still-cover')}
    const loadingLimit=window.setTimeout(()=>{if(!player.currentTime)still()},480)
    const ctx=gsap.context(()=>{
      const timeline=gsap.timeline({onComplete:onDone}).timeScale(.87)
      const signature=lettering(root)
      const dock={t:0}
      const open=1.22+signature.duration()+.15
      timeline.from('.folio-cover',{scale:1.58,rotationX:14,rotationZ:-4,transformOrigin:'50% 42%',duration:1.65,ease:'power2.out'},0)
        .fromTo('.cover-medallion',{scale:1.64,rotationX:24,rotationY:-23,rotationZ:-18,y:32},
          {scale:1.06,rotationX:-5,rotationY:9,rotationZ:5,y:-8,duration:1.48,ease:'power2.out'},0)
        .to('.cover-medallion',{scale:1,rotationX:0,rotationY:0,rotationZ:0,y:0,duration:.85,ease:'sine.inOut'},1.48)
        .to('.cover-medallion',{scale:1.1,rotationY:-12,rotationZ:-6,y:-12,duration:.42,ease:'sine.in'},open-.84)
        .to('.cover-medallion',{scale:1,rotationY:0,rotationZ:0,y:0,duration:.42,ease:'sine.out'},open-.42)
        .from('.cover-frame',{opacity:0,duration:1.1},0)
        .from('.tooling',{opacity:0,duration:.76,ease:'power2.out'},0)
        .from('.tooling circle[r="203"],.tooling circle[r="188"]',{strokeDashoffset:1,strokeDasharray:1,duration:1.32,ease:'power2.inOut'},0)
        .from('.cover-ticks',{rotation:-32,duration:2.4,transformOrigin:'50% 50%',ease:'power3.out'},.1)
        .from('.cover-bough',{opacity:0,duration:.85},.64)
        .from('.seal-film',{scale:1.16,duration:1.45,ease:'power2.out'},0)
        .to('.medal-shine',{xPercent:220,duration:1.15,ease:'sine.inOut'},1.63)
        .to(seal,{opacity:1,duration:.29},1.55)
        .to('.film-bed',{opacity:0,duration:.24},1.62)
        .add(signature,1.22)
        .fromTo('.cover-glint',{xPercent:-110},{xPercent:110,duration:1.92,ease:'sine.inOut'},1.24)
        .to('.cover-shade',{opacity:.55,duration:2},1)
        .to('.skip-intro',{opacity:0,duration:.22},open-.2)
        .call(()=>onReveal(true),[],open)
        .set('.folio-cover',{transformOrigin:'0% 50%'},open)
        .to('.folio-cover',{rotationY:-103,duration:1.05,ease:'sine.inOut'},open)
        .to('.cover-glint',{xPercent:-70,duration:.72,ease:'sine.in'},open)
        .to('.cover-shade',{opacity:1,duration:.56},open)
        .to('.folio-shadow',{opacity:0,duration:.85,ease:'sine.inOut'},open+.08)
        .to(dock,{t:1,duration:1.04,ease:'power3.inOut',onUpdate:()=>{
          const target=document.querySelector('.header-seal')?.getBoundingClientRect()
          if(!target)return
          const origin=seal.parentElement!.getBoundingClientRect()
          const dx=target.left+target.width/2-origin.left-origin.width/2
          const dy=target.top+target.height/2-origin.top-origin.height/2
          const scale=1+(target.width/origin.width-1)*dock.t
          const arc=Math.sin(dock.t*Math.PI)
          const lift=Math.min(innerHeight*.12,104)*arc
          seal.style.transform=`translate3d(${dx*dock.t+arc*innerWidth*.045}px,${dy*dock.t-lift}px,0) rotateY(${arc*28}deg) rotateZ(${-arc*23}deg) scale(${scale})`
        }},open)
    },root)
    player.playbackRate=.79*.87
    player.play().catch(still)
    return ()=>{
      active=false
      window.clearTimeout(limit)
      window.clearTimeout(loadingLimit)
      window.removeEventListener('keydown',skip)
      ctx.revert()
    }
  },[onDone,onReveal,reducedMotion])
  if(reducedMotion)return null
  return <div className="preloader" ref={overlay}>
    <div className="folio-shadow"/>
    <div className="folio-cover">
      <GoldLeaf/>
      <Corners/>
      <Tooling/>
      <Inscription/>
      <div className="cover-shade"/>
      <div className="cover-glint"/>
    </div>
    <div className="medallion-anchor">
      <div className="cover-medallion">
        <div className="film-bed"><video className="seal-film" muted playsInline preload="auto" aria-hidden="true"
          onPlaying={e=>e.currentTarget.classList.add('playing')} src="/assets/seal-unfold.mp4"/></div>
        <div className="intro-seal seal-face">
          <img src="/assets/society-seal.jpg" alt={society.name}/>
          <div className="medal-shine"/>
        </div>
      </div>
    </div>
    <button className="skip-intro" onClick={onDone}>Skip intro <span aria-hidden="true">→</span></button>
  </div>
}
