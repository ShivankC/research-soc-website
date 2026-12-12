export const departments = [
  { id: 'life', name: 'Life Sciences', icon: 'Sprout' },
  { id: 'physical', name: 'Physical Sciences', icon: 'Atom' },
  { id: 'computing', name: 'Computing & Design', icon: 'Cpu' },
  { id: 'humanities', name: 'Humanities', icon: 'BookOpen' },
] as const

export type DepartmentId = typeof departments[number]['id']
export type PanelId = DepartmentId | 'calendar' | 'yearbook'

export interface Article {
  id: string
  department: DepartmentId
  title: string
  author: string
  core?: boolean
  pages: readonly [string, string]
}

export const articles: readonly Article[] = [
  {
    id: 'quiet-life', department: 'life', title: 'The Quiet Life of a Fern', author: 'Maya Rao', core: true,
    pages: [
      'How many different ferns can you find along a single school walkway? This sample field study begins with one shaded corner and a notebook. Sketch a frond, count its leaflets, and note the light, moisture, and surface around it. Photograph the same plant from the same spot each week.',
      'A shaded walkway can make observation easier, but it cannot tell us on its own why a particular fern grows there. Compare several sites and record the conditions in the same way at each one. What changes when you stop looking for a single explanation?',
    ],
  },
  {
    id: 'campus-canopy', department: 'life', title: 'Mapping the Campus Canopy', author: 'Hana Lim',
    pages: [
      'Choose a short walking route and mark where its shade begins and ends. Repeat the walk at the same pace in the morning and afternoon. Record the time alongside each observation.',
      'Overlay the two maps and find the stretches that stay shaded. A follow-up could compare how those stretches feel at walking height with the temperature of the pavement itself.',
    ],
  },
  {
    id: 'pendulums', department: 'physical', title: 'A Room of Pendulums', author: 'Jun Park',
    pages: [
      'A thread, a small weight and a stopwatch make a useful starting point for studying motion. Time ten swings at once, repeat the measurement, then divide by ten.',
      'Keep the release angle small and change the thread length between trials. Plot the average period against length and look for a pattern in the points.',
    ],
  },
  {
    id: 'window-light', department: 'physical', title: 'Light Across a Window', author: 'Omar Singh',
    pages: [
      'Put the same white card near several classroom windows and take a photograph at each spot. Lock the camera exposure and record the direction of the light.',
      'Compare the shadows along the edge of each card. The experiment could be repeated on an overcast day to see how the shadow edges change.',
    ],
  },
  {
    id: 'wayfinding', department: 'computing', title: 'Wayfinding Without a Map', author: 'Sofia Rahman', core: true,
    pages: [
      'Give a volunteer a destination and ask them to describe each turn as they navigate. Note where they pause and which details they use as landmarks.',
      'Sketch a sign for one decision point. Try the route again with a new volunteer and record whether the sign makes the next step clear.',
    ],
  },
  {
    id: 'small-interfaces', department: 'computing', title: 'Small Interfaces, Shared Tools', author: 'Dev Patel',
    pages: [
      'Find a classroom tool with a control people frequently ask about. Observe how someone approaches it for the first time and write down the question they ask.',
      'Prototype two clearer labels and test them with new users. Listen for the language people already use when describing what they expect the control to do.',
    ],
  },
  {
    id: 'ordinary-objects', department: 'humanities', title: 'An Archive of Ordinary Objects', author: 'Aditi Sen',
    pages: [
      'Select an everyday object and record its material, wear and repairs. Write one paragraph about what can be observed directly and one about what remains uncertain.',
      'Interview someone who uses or remembers the object. Compare their account with your first description and note which details changed your interpretation.',
    ],
  },
  {
    id: 'sound', department: 'humanities', title: 'Listening to a Familiar Place', author: 'Zara Tan',
    pages: [
      'Sit in a familiar space for five minutes and write down every sound you notice. Include the sounds that are easiest to ignore, such as fans and footsteps.',
      'Compare notes with someone who sat nearby. Which sounds did you both hear, and where did your descriptions differ?',
    ],
  },
]

export const eventTypes = {
  workshop: 'Workshop',
  meeting: 'Society meeting',
  deadline: 'Key date',
} as const

export const events: readonly {
  date: string
  label: string
  type: keyof typeof eventTypes
  detail: string
}[] = [
  { date: '2027-01-08', label: 'Open research desk', type: 'meeting', detail: 'Bring a question or a draft to share.' },
  { date: '2027-01-15', label: 'Field methods workshop', type: 'workshop', detail: 'Practise keeping observations in a field notebook.' },
  { date: '2027-01-22', label: 'Abstracts due', type: 'deadline', detail: 'Send a short summary of your sample project.' },
  { date: '2027-01-27', label: 'Peer reading circle', type: 'meeting', detail: 'Swap drafts and leave each other feedback.' },
  { date: '2027-02-05', label: 'Poster layout workshop', type: 'workshop', detail: 'Bring the first sketch of a research poster.' },
]

export const members = [
  { name: 'Maya Rao', role: 'Editor', group: 'Organising team', position: '0% 0%' },
  { name: 'Jun Park', role: 'Events lead', group: 'Organising team', position: '100% 0%' },
  { name: 'Sofia Rahman', role: 'Computing & Design', group: 'Core member', position: '0% 100%' },
  { name: 'Dev Patel', role: 'Physical Sciences', group: 'Core member', position: '100% 100%' },
] as const

export const society = {
  name: 'GIIS Research Society',
  affiliation: 'Global Indian International School',
  email: '',
  instagram: '',
}
