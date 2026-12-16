import gsap from 'gsap'

// Regions follow the original crest in a 520-unit square. Isolate its gold
// with a green-channel matte so the type, feather cuts and nib stay intact.
const parts = [
  {name:'crown', center:[260,86], travel:[-12,-48,22,-16], shape:'M76 114 Q260 -42 446 114 L390 147 Q260 65 130 147Z'},
  {name:'society', center:[260,134], travel:[26,-30,15,18], shape:'M165 121 Q260 80 356 121 L349 177 H171Z'},
  {name:'left', center:[168,295], travel:[-61,-8,60,-41], shape:'M152 142 L169 157 L179 229 L251 347 V442 H208 L65 349 V186Z'},
  {name:'right', center:[353,295], travel:[61,6,46,39], shape:'M368 142 L353 157 L343 229 L271 347 V442 H312 L456 349 V186Z'},
  {name:'date', center:[260,460], travel:[-17,43,19,12], shape:'M182 442 H225 L241 439 H285 L296 442 H343 V473 Q260 505 182 473Z'},
  {name:'nib', center:[261,284], travel:[6,52,90,-27], shape:'M213 209 H310 V304 L270 358 H252 L213 304Z'},
] as const

export function SealAssembly(){
  return <div className="assembly" aria-hidden="true">
    <svg width="0" height="0" style={{position:'absolute'}}>
      <defs>
        <filter id="leaf-matte" colorInterpolationFilters="sRGB">
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 2.4 0 0 -.62"/>
        </filter>
        {parts.map(({name,shape})=><clipPath id={'crest-'+name} key={name} clipPathUnits="objectBoundingBox">
          <path d={shape} transform="scale(.001923076923)"/>
        </clipPath>)}
      </defs>
    </svg>
    <div className="seal-ground"/>
    {[0,1,2,3].map(i=><div key={i} className="rim-piece">
      <svg viewBox="0 0 520 520"><path transform={`rotate(${i*90} 260 260)`} d="M260 24 A236 236 0 0 1 496 260" fill="none" stroke="#ffda8d" strokeWidth="4" strokeLinecap="round"/></svg>
    </div>)}
    {parts.map(({name,center})=><div className={'crest-piece crest-'+name} key={name}
      style={{transformOrigin:center.map(v=>v/5.2+'%').join(' ')}}>
      <img src="/assets/society-seal.jpg" alt="" style={{clipPath:'url(#crest-'+name+')'}}/>
    </div>)}
  </div>
}

export function assemble(root:HTMLElement){
  const motion=gsap.timeline()
  const width=root.querySelector('.medallion-anchor')!.getBoundingClientRect().width
  const reach=Math.min(1,(innerWidth/width-.94)/1.5)
  const pieces=[...root.querySelectorAll<HTMLElement>('.rim-piece,.crest-piece')]
  pieces.forEach((el,i)=>{
    const rim=i<4
    const phase=(i-.5)*Math.PI/2+Math.PI/4
    const [x,y,z,spin]=rim ? [Math.cos(phase)*17,Math.sin(phase)*17,20,45] : parts[i-4].travel
    const delay=rim ? i*.035 : [ .15,.21,.08,.12,.17,.26 ][i-4]
    const start=.24+delay*.55
    const end=1.77+delay*1.8
    const state={t:0}
    // Outbound and inbound arcs pass on different sides of the resting point.
    motion.to(state,{t:1,duration:end-start,ease:'none',onUpdate:()=>{
      const t=state.t
      const spread=t<.43 ? 1-(1-t/.43)**3 : (1+Math.cos(Math.PI*(t-.43)/.57))/2
      const curve=Math.sin(2*Math.PI*t)*spread
      const dx=(x*spread-y*curve*.38)*reach
      const dy=y*spread+x*curve*.32
      el.style.transform=`translate3d(${dx}%,${dy}%,${width*z*.003*spread}px) rotateZ(${spin*spread+curve*21}deg) rotateY(${spin*curve}deg) rotateX(${-32*curve}deg) scale(${rim?1-.42*spread:1})`
    }},start)
  })
  motion.to('.seal-ground',{scale:.58,opacity:0,duration:.56,ease:'power2.inOut'},.25)
    .to('.seal-ground',{scale:1,opacity:1,duration:.66,ease:'power2.out'},1.34)
  return motion
}
