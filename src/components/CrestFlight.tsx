import gsap from 'gsap'

// Left feather outline in seal coordinates. The opposite wing shares its
// skeleton, mirrored about the nib. The last point is the fixed lower root.
export const feather='M235 437 C240 399 210 392 185 386 Q156 379 130 352 L160 362 Q107 332 91 277 Q104 296 118 305 Q77 232 153 149 Q141 184 150 233 Q151 260 161 277 Q156 264 165 246 Q169 268 211 313 Q232 331 231 370 C184 337 148 328 128 278 C144 338 203 354 233 389 Q252 408 235 437'
const digits=[
  'M158 544 C161 511 210 518 190 549 L155 581 Q172 575 194 580',
  'M230 523 C206 521 197 586 220 581 C242 579 251 519 230 523',
  'M258 544 C261 511 310 518 290 549 L255 581 Q272 575 294 580',
  'M351 524 L318 524 L311 551 C359 523 352 602 305 575',
]

export function Wing({right}:{right:boolean}){
  return <svg viewBox="0 0 520 520" className="wing-flight">
    <g transform={right?'translate(522 0) scale(-1 1)':undefined}>
      <path d={feather} fill="url(#wing-gold)"/>
      <circle className="spark-source" cx="153" cy="149" r="1" fill="none"/>
      <circle className="spark-source" cx="91" cy="277" r="1" fill="none"/>
    </g>
  </svg>
}

export function WrittenYear(){
  return <svg className="written-year" viewBox="0 0 520 520">
    <defs><linearGradient id="wing-gold" x2="25%" y2="100%">
      <stop stopColor="#ffeb9b"/><stop offset=".52" stopColor="#e9b943"/><stop offset="1" stopColor="#ffdb78"/>
    </linearGradient></defs>
    <g fill="none" stroke="#ffe2a0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      {digits.map(d=><path key={d} pathLength="1" strokeDasharray="1" strokeDashoffset="1" d={d}/>)}
    </g>
  </svg>
}

export function flap(el:HTMLElement,right:boolean,reach:number){
  const path=el.querySelector('path')!
  const tips=el.querySelectorAll('circle')
  const emitters=[[153,149],[91,277]]
  const sign=right?1:-1
  return (t:number)=>{
    const rest=1-t*t*(3-2*t)
    const amplitude=1-t**3
    const phase=t*6*Math.PI
    // Advance the shoulder first. The tip follows and rolls over on recovery.
    const shoulder=-.49*rest-.51*amplitude*(1-Math.cos(phase))
    const bend=(x:number,y:number)=>{
      const span=Math.max(0,(437-y)/288)
      const angle=shoulder+amplitude*(.31*Math.sin(phase-1.1*span)*span-.15*span)
      const dx=x-235,dy=y-437
      return [235+dx*Math.cos(angle)-dy*Math.sin(angle),437+dx*Math.sin(angle)+dy*Math.cos(angle)]
    }
    path.setAttribute('d',feather.replace(/(\d+) (\d+)/g,(_,x,y)=>bend(+x,+y).join(' ')))
    emitters.forEach(([x,y],i)=>{
      const [cx,cy]=bend(x,y)
      tips[i].setAttribute('cx',String(cx))
      tips[i].setAttribute('cy',String(cy))
    })
    const rise=-rest*24-amplitude*Math.sin(phase)*2.6
    el.style.transform=`translate(${sign*rest*32*reach}%,${rise}%)`
  }
}

export function signYear(root:HTMLElement,nib:HTMLElement){
  const sequence=gsap.timeline()
  const year=root.querySelector<SVGSVGElement>('.written-year')!
  const ink=year.querySelector('g')!
  const paths=Array.from(year.querySelectorAll('path'))
  // Rotate about the actual point so the stroke and nib remain registered.
  const tip={x:322,y:635,angle:-19}
  nib.style.transformOrigin='50.1923% 67.6923%'
  const place=()=>{
    nib.style.transform=`translate(${(tip.x-261)/5.2}%,${(tip.y-352)/5.2}%) rotate(${tip.angle}deg)`
  }
  place()
  paths.forEach((path,index)=>{
    const length=path.getTotalLength()
    const start=path.getPointAtLength(0)
    sequence.to(tip,{x:start.x,y:start.y,angle:16,duration:index ? .095 : .45,ease:'sine.inOut',onUpdate:place})
    const pen={p:0}
    sequence.to(pen,{p:1,duration:.34,ease:'sine.inOut',onUpdate:()=>{
      const point=path.getPointAtLength(length*pen.p)
      tip.x=point.x
      tip.y=point.y
      tip.angle=16+Math.sin(pen.p*Math.PI*2)*4
      path.style.strokeDashoffset=String(1-pen.p)
      place()
    }})
  })
  sequence.to(tip,{x:385,y:488,angle:30,duration:.29,ease:'power2.in',onUpdate:place})
    .to(tip,{x:261,y:352,angle:0,duration:.61,ease:'power2.out',onUpdate:place})
  const move={p:0}
  sequence.to(move,{p:1,duration:.65,ease:'power2.inOut',onUpdate:()=>{
    const p=move.p
    ink.setAttribute('transform',`translate(${253+44*p} ${552-91*p}) rotate(${-6*p}) scale(${1-.7*p}) translate(-253 -552)`)
  }},2.14)
  return sequence
}
