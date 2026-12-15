export const departments = [
  { id: 'life', name: 'Life Sciences', icon: 'Sprout' },
  { id: 'physical', name: 'Physical Sciences', icon: 'Atom' },
  { id: 'computing', name: 'Computing & Design', icon: 'Cpu' },
  { id: 'humanities', name: 'Humanities', icon: 'BookOpen' },
] as const

export type DepartmentId = typeof departments[number]['id']
export type PanelId = DepartmentId | 'calendar' | 'yearbook' | 'repository'

export interface Article {
  id: string
  /** 'society' is for pages about the club itself, such as About us. They never appear in a department folder. */
  department: DepartmentId | 'society'
  title: string
  author: string
  core?: boolean
  pages: readonly string[]
  sections?: readonly string[]
  /** Placeholder copy the society should rewrite. Shows a small "Placeholder · edit me" mark. */
  placeholder?: boolean
}

/** The id of the About us page, opened from the button on the notepad's front page. */
export const aboutId = 'about'

/** The running-head name for an article: its department, or the society for club pages. */
export function sectionName(article: Article) {
  return departments.find((item) => item.id === article.department)?.name ?? 'About the society'
}

export const articles: readonly Article[] = [
  {
    id: 'quiet-life', department: 'life', title: 'The Quiet Life of a Fern', author: 'Maya Rao', core: true,
    sections: ['At the shaded end', 'The return walk', 'A second visit', 'Reading the sketchbook'],
    pages: [
      `Start at the shady end of the walkway. Pick a fern and draw one frond. Count the pairs of leaflets. Are the edges smooth or toothed? Mark the spot on a sketch of the path so you can photograph the same frond next week.

Draw the wall behind it, too. Include the drain, the nearest post and the line where the paving meets the soil. A close photograph makes it easy to see the shape of a leaflet. It can be a surprisingly poor guide to finding the same plant again.

Leave half a page empty beside the drawing. That space is for the next visit.`,
      `Walk back along the sunny side. Look for the same leaflet shape and record what each fern grows on. If you find more ferns in the shade, check the soil there. How could you separate the effects of damp soil and shade?

One place to start is the edge of a roof. Look for two stretches of wall that face the same direction. On one, rain falls straight onto the bricks. On the other, the roof projects beyond them. Sketch where the wet patches stop.

Before you count anything, decide what counts as one observation. Five fronds emerging from a crack could belong to a single plant. Try counting occupied cracks instead, and record how many empty ones you checked.`,
      `A week later, stand where the path turns and use the first sketch to find the frond. Match the angle of the original photograph. The notch in the third leaflet may be more useful than the height of the plant.

Use the blank half of the page for a second drawing. Put a small circle around each change you can see in both the photograph and the sketch. Use a question mark where the angle of the camera makes the comparison uncertain.

Suppose the tip has disappeared. A broken edge, a folded leaflet and a shadow can produce much the same outline. Write down what you would need to see before choosing between them.`,
      `Lay the drawings out in the order you made them. Now rearrange them by location. Which differences follow the date, and which follow the wall?

A useful figure for this study might be a narrow strip of the walkway, drawn to scale. Mark the cracks you examined and use a second colour for those with ferns. Include a key and the length of wall you searched.

End with one place you would revisit. Give enough detail for someone else to find it without you. If they come back with a drawing of the same frond, your map has passed its first test.`,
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
  /* ABOUT US: placeholder copy. Rewrite every paragraph in the society's own words, then delete "placeholder: true". */
  {
    id: 'about', department: 'society', title: 'About us', author: 'the GIIS Research Society', placeholder: true,
    sections: ['Who we are', 'What we do', 'How to join'],
    pages: [
      `The GIIS Research Society is a club of curious students at Global Indian International School. We started with a simple idea: that a good question, a notebook and a little patience are enough to begin real research. [Placeholder: add the year the society was founded and who started it.]

Our members come from every grade and every subject. Some of us count ferns along a walkway; others time pendulums, map the shade on campus or test how people find their way around school. What we share is the habit of looking closely and writing down what we see.

We are guided by [Placeholder: teacher advisor's name] and run by a student committee that changes every year. You will find all of us in the yearbook on the desk.`,
      `We keep field notes. Every project in the society starts as a question and a page in a notebook, and the best ones become the articles you can read in the department folders: Life Sciences, Physical Sciences, Computing & Design, and Humanities.

We meet [Placeholder: day and time, for example every Thursday after school] to share drafts, plan field trips around campus and read each other's work. Each term ends with a showcase where members present a poster or a short talk. The society calendar on the desk lists every meeting and deadline.

We also keep a repository of guides, datasets and templates so that nobody has to start from a blank page. It lives in the card catalogue drawer on the desk.`,
      `Anyone at GIIS can join. You do not need a finished idea, only a question you would like to follow. [Placeholder: say which grades can join and whether there is a sign-up period.]

To join, come to any meeting, or write to us using the Contact link at the bottom of the page. [Placeholder: add the club email or a sign-up form link.] New members are paired with a mentor from the committee for their first project.

Start by opening My notes on the desk and writing down one thing you have noticed this week that you cannot yet explain. That is your first field note.`,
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
