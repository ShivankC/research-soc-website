import gsap from 'gsap'
import { crestTrails } from './crestTrails'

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

// Emit at the trailing edges so the broad wings never hide their own sparks.
const emitters={
  left:[[153,153],[95,281]],right:[[369,153],[427,281]],
  crown:[[113,121],[396,121]],society:[[334,140]],
  date:[[215,455]],nib:[[257,348]],
}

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
      <i className="spark-source" style={{left:i<2?'82%':'18%',top:i===0||i===3?'18%':'82%'}}/>
      <svg viewBox="0 0 520 520"><path transform={`rotate(${i*90} 260 260)`} d="M260 24 A236 236 0 0 1 496 260" fill="none" stroke="#ffda8d" strokeWidth="4" strokeLinecap="round"/></svg>
    </div>)}
    {parts.map(({name,center})=><div className={'crest-piece crest-'+name} key={name}
      style={{transformOrigin:center.map(v=>v/5.2+'%').join(' ')}}>
      {emitters[name].map(([x,y])=><i key={x} className="spark-source" style={{left:x/5.2+'%',top:y/5.2+'%'}}/>)}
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
    const phase=i*Math.PI/2
    const [x,y,z,spin]=rim ? [Math.cos(phase)*17,Math.sin(phase)*17,20,45] : parts[i-4].travel
    const delay=rim ? i*.035 : [ .15,.21,.08,.12,.17,.26 ][i-4]
    const end=2.33+delay*2.54
    const state={t:0}
    function place(){
      const t=state.t
      const spread=(1-t)**2*(1+1.7*t)
      const curve=-Math.sin(Math.PI*t)*(1-t)*1.28
      const dx=(x*spread-y*curve*.53)*reach
      const dy=y*spread+x*curve*.48
      el.style.transform=`translate3d(${dx}%,${dy}%,${width*z*.003*spread}px) rotateZ(${spin*spread+curve*21}deg) rotateY(${spin*curve}deg) rotateX(${-32*curve}deg) scale(${rim?1-.42*spread:1})`
    }
    place()
    motion.to(state,{t:1,duration:end,ease:'none',onUpdate:place},0)
  })
  motion.fromTo('.seal-ground',{scale:.58,opacity:0},{scale:1,opacity:1,duration:1.15,ease:'sine.inOut'},1.25)
  const draw=crestTrails(root)
  const clock={time:0}
  motion.to(clock,{time:3.8,duration:3.8,ease:'none',onUpdate:()=>draw(clock.time)},0)
  return motion
}
