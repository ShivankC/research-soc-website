import { useId } from 'react'

const marks = (n:number) => Array.from({length:n},(_,i)=>i)
const gold='#a27031'
const wine='#681f30'

function Pendulum({fill}:{fill:string}){
  return <>
    <path d="M56 12H264V17H56ZM138 17H182L171 23H149Z" fill={fill}/>
    {marks(21).map(i=><path key={i} d="M160 116v4" transform={`rotate(${i*4-40} 160 22)`} strokeWidth={i%5?.6:1.6}/>)}
    <path d="M92 103Q160 156 228 103M160 23V115M101 94L160 23L219 94" strokeDasharray="3 4" strokeWidth=".8"/>
    <path d="M140 47Q160 62 180 47" stroke={gold}/>
    <g className="bob">
      <path d="M160 23V104"/><circle cx="160" cy="109" r="9" fill={gold}/>
      <path d="M154 108Q156 101 162 104" stroke="#ffe7ac" strokeWidth="2"/>
    </g>
    <circle cx="160" cy="22" r="3" fill="#f6dfb4"/>
  </>
}

function Subject({id,fill}:{id:string,fill:string}){
  switch(id){
    case 'pendulums':return <Pendulum fill={fill}/>
    case 'campus-canopy':return <>
      <path d="M22 115H298M53 119H95M170 119H259M100 25V115M194 13V115M252 57V115" opacity=".5" strokeWidth=".8"/>
      {[[66,72,.68],[128,54,1],[203,48,1.1],[258,80,.62]].map(([x,y,k],i)=>
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <g className="tree-crown" style={{animationDelay:(i*.09+.25)+'s'}}>
            <path fill={fill} d="M-23 22Q-54 18 -37 -4Q-40 -22 -21 -20Q-17 -37 -2 -30Q17 -39 24 -19Q48 -18 39 4Q49 21 19 23Q0 31 -23 22Z"/>
            <path d="M-30 3Q-36 -8 -23 -10M-14 -15Q-9 -25 -1 -19M12 -11Q25 -17 30 -2" strokeWidth=".8"/>
          </g>
          <path d="M-5 60Q0 35 -2 14L-19 -1M5 60Q1 40 3 17L26 -4M0 33L-23 12M1 26V-14"/>
        </g>)}
    </>
    case 'window-light':return <>
      <g className="light-rays" fill="#d9a65044" stroke={gold} strokeWidth=".8">
        <path d="M51 16H139L294 103L208 115Z"/><path d="M97 15L249 110M139 58L294 103"/>
      </g>
      <path d="M40 10H144V109H40ZM46 16H138V103H46ZM92 16V103M46 59H138M30 109H154V114H30Z"/>
      <path d="M52 45L74 23M52 54L64 42M106 91L124 73M118 86L128 76" strokeWidth=".75"/>
      <path d="M166 107L230 97L271 115L209 125Z" fill={fill}/>
    </>
    case 'wayfinding':return <>
      <path d="M26 18L109 9L202 25L290 13V111L202 124L109 109L26 121Z" fill="#ead5a133"/>
      <path d="M109 9V109M202 25V124M37 32L97 25V48H37ZM131 76L184 84V104L131 95ZM226 65L272 59V95L226 102Z" strokeWidth=".85" fill={fill}/>
      <path className="sketch-ink" pathLength="1" d="M44 96L80 91V63L145 61V35L188 40V64L244 48V31" stroke={gold} strokeWidth="3.3"/>
      <circle cx="44" cy="96" r="4" fill={wine}/><circle className="pinpoint" cx="244" cy="31" r="6" fill={wine}/>
      <path d="M244 17V45M230 31H258" strokeWidth=".8"/>
    </>
    case 'small-interfaces':return <>
      <rect x="34" y="17" width="252" height="102" rx="6" fill={fill}/>
      <rect x="42" y="24" width="236" height="88" rx="3" fill="#f6ead6"/>
      {marks(11).map(i=><path key={i} d="M100 34v5" transform={`rotate(${i*24-120} 100 69)`}/>)}
      <circle cx="100" cy="69" r="25"/><circle cx="100" cy="69" r="21" fill={fill}/>
      <path className="dial-pointer" d="M100 69V45" stroke={gold} strokeWidth="4"/>
      <path d="M158 44H254M158 50H211M158 63H247" strokeWidth=".9"/>
      {marks(5).map(i=><circle key={i} cx={166+i*20} cy="86" r="6" fill={i===3?gold:'none'}/>)}
    </>
    case 'ordinary-objects':return <>
      <path d="M63 38L154 12L257 41L163 70ZM63 38V90L163 119L257 91V41M163 70V119M64 53L163 83L257 55M133 96L97 86V68L133 79Z"/>
      <path d="M163 83L257 55V91L163 119Z" fill={fill}/>
      <path d="M80 37L155 17L239 41L163 63ZM106 76L125 81M106 81L121 85" strokeWidth=".8"/>
      <path className="sketch-ink" pathLength="1" stroke={gold} d="M102 27L201 56V105M214 29L117 54V101M151 40Q174 17 174 38Q173 44 151 40Q137 63 125 48Q120 39 151 40Z"/>
    </>
    case 'sound':return <>
      <path d="M12 68H308M12 22V115" strokeWidth=".75"/>
      {marks(79).map(i=>{
        const h=3+Math.abs(Math.sin(i*.76)*Math.sin(i*.13))*48
        return <path key={i} className="sound-line" stroke={i%5?wine:gold} style={{animationDelay:(.32+i*.014)+'s'}} d={`M${20+i*3.6} ${68-h}v${2*h}`}/>
      })}
    </>
    default:return null
  }
}
export function Engraving({id}:{id:string}){
  const hatch=useId()
  return <svg className="field-sketch engraved" viewBox="0 0 320 135" aria-hidden="true">
    <defs><pattern id={hatch} patternUnits="userSpaceOnUse" width="4" height="4">
      <path d="M0 4L4 0" stroke={gold} strokeWidth=".8"/>
    </pattern></defs>
    <Subject id={id} fill={`url(#${hatch})`}/>
  </svg>
}
