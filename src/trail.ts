import { create } from 'zustand'

export const cases = [
  {
    title:'The missing frond', icon:'fern',
    story:'Two sketches of a fern, seven days apart. The tip is gone. Did the artist return to the same plant?',
    keys:['quiet-life','Maya Rao','2027-01-15','field-notebook'],
    clues:['Read the journal entry about a plant growing on a wall.', 'Find the author in the yearbook.', 'Select the January workshop for practising field observations.', 'Lift the guide to keeping a field notebook from the repository.'],
    hints:['Life Sciences · The Quiet Life of a Fern','Look for the editor, Maya Rao.','15 January 2027','Guides · Keeping a field notebook'],
    finds:['The original drawing shows a drain and a crack in the wall.','Maya Rao, the editor, drew both sketches.','At the field methods workshop the second sketch was dated a week later.','The guide calls for the place and conditions alongside each sketch.'],
    question:'Which evidence would best match the two drawings?',
    answers:['Both fronds are the same height.','The root sits in the same crack beside the drain.','The drawings have the same signature.'],
    correct:1, explanation:'A fixed landmark can identify the site even when a frond changes shape.'
  },
  {
    title:'The borrowed second', icon:'clock',
    story:'A stopwatch reading has been copied onto a poster as the time for one swing. The pendulum seems impossibly slow.',
    keys:['pendulums','Jun Park','2027-02-05','desmos'],
    clues:['Open the physical sciences experiment that uses a thread.', 'Find its author in the yearbook.', 'On the calendar, select the workshop for laying out posters.', 'Find the graphing calculator in the repository.'],
    hints:['Physical Sciences · A Room of Pendulums','Look for Jun Park, the events lead.','5 February 2027','Tools · Desmos graphing calculator'],
    finds:['The method times ten swings together.','Jun Park, the events lead, signed the stopwatch sheet.','The poster draft gives 18 seconds for the trial.','The graph expects seconds per swing on the vertical axis.'],
    question:'What should the corrected point on the graph read?',
    answers:['1.8 seconds','18 seconds','180 seconds'],
    correct:0, explanation:'The stopwatch measured ten swings. Divide the total time by ten before plotting.'
  },
  {
    title:'The wrong turn', icon:'route',
    story:'A new sign went up at a confusing junction. Everyone in the second trial found the classroom. Is the sign working?',
    keys:['wayfinding','Sofia Rahman','2027-01-27','good-question'],
    clues:['Find the journal experiment about navigating without a map.', 'Find the author in the yearbook.', 'Select the January event for swapping drafts.', 'Find the repository guide about asking a testable question.'],
    hints:['Computing & Design · Wayfinding Without a Map','Look for Sofia Rahman.','27 January 2027','Guides · Asking a researchable question'],
    finds:['The article recommends a new volunteer for the repeat walk.','Sofia Rahman drew the sign for the computing and design project.','A peer reviewer noticed both trials used the same volunteers.','A useful question needs a test that separates the possible explanations.'],
    question:'Which follow-up would separate the sign’s effect from memory?',
    answers:['Repeat the same route with the same people.','Ask the designer whether the sign looks clearer.','Compare new walkers with and without the sign.'],
    correct:2, explanation:'New walkers have no memory of the route. Comparing the two groups helps isolate the effect of the sign.'
  }
]
const key='giis.field-cases.v1'
type Progress={active:number, evidence:number[], solved:number}
function restore():Progress {
  try {
    const p=JSON.parse(localStorage.getItem(key) || 'null')
    if (p && Number.isInteger(p.active) && p.active>=-1 && p.active<cases.length &&
        Array.isArray(p.evidence) && p.evidence.length===cases.length && p.evidence.every((n:unknown)=>Number.isInteger(n)) &&
        Number.isInteger(p.solved)) return p
  } catch { /* Private browsing */ }
  return {active:-1,evidence:cases.map(()=>0),solved:0}
}
export const useTrail=create<Progress & {update:(change:Partial<Progress>)=>void}>(set=>({
  ...restore(),update:change=>set(state=>{
    const next={active:state.active,evidence:state.evidence,solved:state.solved,...change}
    try {localStorage.setItem(key,JSON.stringify(next))} catch { /* Continue in memory */ }
    return next
  })
}))
export function discover(id:string) {
  const {active,evidence,update}=useTrail.getState()
  const index=cases[active]?.keys.indexOf(id) ?? -1
  if(index<0 || evidence[active] & (1<<index)) return
  update({evidence:evidence.map((mask,i)=>i===active?mask | (1<<index):mask)})
}
