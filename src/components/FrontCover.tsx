// Each path runs in writing order. Repeated letters share a stroke sequence.
const e = 'M0 0 C29 -11 23 -27 10 -17 C-5 -6 -4 24 30 -1'
const h = 'M0 2 C27 -20 49 -64 31 -53 C21 -47 10 -11 1 12 C15 -11 38 -33 29 -9 C22 9 21 20 44 -1'
const s = 'M0 0 Q11 -11 15 -22 C8 -13 26 -2 12 9 C3 16 -4 8 3 6 Q13 12 29 -1'
const strokes: [number, number, string][] = [
  [0, 62, 'M9 -32 C-2 -67 64 -31 77 -52'],
  [0, 62, 'M46 -45 C36 -27 32 16 14 12 Q5 10 10 2 Q16 -4 17 3'],
  [50, 62, h], [94, 61, e],
  [142, 61, 'M42 -46 Q32 -29 17 11'],
  [142, 61, 'M6 -25 C-3 -49 75 -69 69 -41 C66 -25 39 -18 29 -18 C58 -20 40 25 75 0'],
  [217, 61, e], [247, 60, s], [276, 59, e],
  [306, 58, 'M28 -15 C25 -32 -8 0 3 10 Q10 17 30 -19 Q11 31 42 0'],
  [348, 58, 'M0 0 Q11 -10 12 -19 L2 11 C11 -5 17 -21 25 -19 Q21 -9 33 -12'],
  [380, 58, 'M22 -12 C29 -34 -3 -13 2 6 Q7 19 35 -1'],
  [415, 57, h],
  [4, 144, 'M49 -51 Q39 -29 27 12'],
  [4, 144, 'M10 -29 C-1 -54 77 -80 81 -44 C86 1 11 29 9 7 C8 -3 34 -5 52 5 Q68 13 86 0'],
  [90, 144, e], [120, 143, s],
  [149, 142, 'M0 0 C29 -28 44 -65 28 -54 Q19 -48 0 12'],
  [149, 142, 'M6 -4 C24 -29 47 -23 12 -3 C29 -8 11 37 74 1'],
]

// Set the original two-line inscription on one baseline on the leather cover.
const inscription = strokes.map(([x,y,d])=>({x:x+(y>100?477:0),y:y-(y>100?87:0),d}))
export function Inscription(){
  return <svg className="inscription" viewBox="0 -8 710 108" aria-label="The Research Desk" role="img">
    {inscription.map(({x,y,d},i)=><g key={i} transform={`translate(${x} ${y})`} data-x={x} data-y={y}>
      {[-1.6,0,1.6].map(offset=><path key={offset} d={d} transform={`translate(${offset},${-offset*.55})`} pathLength="1"/>)}
    </g>)}
    <g className="signing-pen">
      <image href="/assets/desk-pen.svg" x="-7" y="-20" width="400" height="40"/>
    </g>
  </svg>
}

// Fine stamped fronds grow from a curved rachis on either side of the seal.
function Frond(){
  return <g>
    <path d="M0 0Q-7 -96 17 -182Q27 -215 42 -232" strokeWidth="1.65"/>
    {Array.from({length:19},(_,i)=>{
      const t=i/20
      const length=13+22*Math.sin(t*Math.PI)**.8
      const x= -14*t+31*t*t
      const y=-192*t+10*t*t
      return <g key={i} transform={`translate(${x},${y-4}) rotate(${-4+18*t})`}>
        {[1,-1].map(side=><g key={side} transform={`scale(${side*length/30},${length/30}) translate(0,${side*2})`}>
          <path d="M0 0 Q3 -9 12 -10 Q17 -11 22 -17 Q20 -9 17 -7 L19 -8 Q16 -4 10 -4 L12 -3 Q7 -1 0 0Z" fill="currentColor" stroke="none"/>
          <path d="M1 -1 Q12 -7 17 -11" stroke="#55201b" strokeWidth=".6"/>
        </g>)}
      </g>
    })}
    <path d="M15 -174Q12 -214 42 -232Q40 -203 15 -174" fill="currentColor"/>
    <path d="M16 -178Q24 -203 38 -225" stroke="#572018"/>
  </g>
}

export function Tooling(){
  return <svg className="tooling" viewBox="-320 -320 640 640" aria-hidden="true">
    <defs>
      <linearGradient id="foil" x1="0" y1="0" x2=".88" y2="1">
        <stop stopColor="#9f642d"/><stop offset=".32" stopColor="#ffe297"/><stop offset=".62" stopColor="#b97833"/><stop offset="1" stopColor="#ffe9b2"/>
      </linearGradient>
      <g id="cover-frond"><Frond/></g>
    </defs>
    <g fill="none" stroke="url(#foil)">
      <circle r="181" strokeWidth="3"/>
      <circle pathLength="1" r="188" strokeWidth="1"/>
      <circle pathLength="1" r="203" strokeWidth="1"/>
      <circle r="209" strokeWidth=".7" opacity=".6"/>
    </g>
    <g className="cover-ticks">
      {Array.from({length:120},(_,i)=><path key={i} transform={`rotate(${i*3})`} d={i%5?'M0 -192v6':'M0 -189v13'} strokeWidth={i%5?1:2}/>)}
    </g>
    {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
      <g className="cover-bough">
        <use href="#cover-frond" transform="translate(-132 207) rotate(-40) scale(.95)"/>
        <use href="#cover-frond" transform="translate(-239 40) rotate(1) scale(.86)"/>
        <path d="M-44 240Q-139 215 -201 134M-232 -52Q-211 -165 -100 -217"/>
        {Array.from({length:9},(_,i)=><circle key={i} cx="0" cy="-241" r={i%3===0?2.4:1.3} fill="currentColor" transform={`rotate(${-58+i*5.5})`}/>)}
      </g>
    </g>)}
    <path fill="currentColor" stroke="none" d="M0 -283Q3 -245 25 -241Q3 -238 0 -213Q-3 -238 -25 -241Q-3 -245 0 -283M0 220L7 238L0 256L-7 238Z"/>
    <circle cy="-241" r="4" fill="#682419"/>
  </svg>
}

export function Corners(){
  return <div className="cover-frame" aria-hidden="true">
    {[0,1,2,3].map(i=><svg key={i} viewBox="0 0 148 148">
      <path d="M0 145V0H145M7 102V51A44 44 0 0 0 51 7H102M17 17Q61 11 78 16Q38 18 17 17Q13 52 16 78Q18 44 17 17Z"/>
      <path d="M13 13Q55 46 33 61C15 72 16 47 28 52C22 54 25 61 32 57Q44 46 13 13Q46 44 57 32C61 25 54 22 52 28C47 16 72 15 61 33Q46 55 13 13" fill="currentColor"/>
      <path d="M37 37Q69 41 80 80Q41 69 37 37M35 35L78 78M61 61Q83 48 87 67M61 61Q48 83 67 87"/>
      <path fill="currentColor" d="M82 82L116 116L96 89ZM82 82L116 116L89 96ZM107 7L121 4L135 7L121 10ZM7 107L4 121L7 135L10 121Z"/>
    </svg>)}
  </div>
}
