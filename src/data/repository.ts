/*
  Repository: the resources shown in the card-catalogue drawer on the desk.

  Everything here is DEMO content. Replace it with the society's real resources:
  - Each category becomes one tabbed divider card in the drawer.
  - Each resource becomes one index card. "url" is optional: leave it out and the card shows "Link to come".
  - Links open in a new tab.
  - Set "demo: false" (or delete it) on a resource once it is real, and set repositoryIsDemo to false
    when the whole drawer is real, so the "Demo" marks disappear.
*/

export type ResourceType = 'Guide' | 'Dataset' | 'Paper' | 'Reading list' | 'Tool' | 'Template' | 'Database'

export interface Resource {
  id: string
  title: string
  description: string
  type: ResourceType
  url?: string
  /** Marks a placeholder card. Shown as a small "Demo" stamp. */
  demo?: boolean
}

export interface RepositoryCategory {
  id: string
  /** Text on the divider tab. Keep it short. */
  name: string
  blurb: string
  resources: Resource[]
}

/** Shows "Demo drawer" on the desk label and in the open drawer. */
export const repositoryIsDemo = true

export const repository: RepositoryCategory[] = [
  {
    id: 'guides',
    name: 'Guides',
    blurb: 'How we work: from a first question to a finished field note.',
    resources: [
      { id: 'field-notebook', type: 'Guide', demo: true, title: 'Keeping a field notebook',
        description: 'What to write on every page: date, place, conditions, a sketch, and what you would check next time.' },
      { id: 'good-question', type: 'Guide', demo: true, title: 'Asking a researchable question',
        description: 'Turning "I wonder why…" into a question you can answer with a notebook, a phone and a few weeks.' },
      { id: 'citing', type: 'Guide', demo: true, title: 'Citing your sources (APA)',
        description: 'A plain guide to in-text citations and reference lists from the Purdue Online Writing Lab.',
        url: 'https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/general_format.html' },
    ],
  },
  {
    id: 'datasets',
    name: 'Datasets',
    blurb: 'Open data to test an idea against before you collect your own.',
    resources: [
      { id: 'data-gov-sg', type: 'Dataset', demo: true, title: 'data.gov.sg',
        description: "Singapore's open government data: weather, transport, environment and population.", url: 'https://data.gov.sg' },
      { id: 'owid', type: 'Dataset', demo: true, title: 'Our World in Data',
        description: 'Charts and downloadable datasets on health, energy, climate and education.', url: 'https://ourworldindata.org' },
      { id: 'inaturalist', type: 'Database', demo: true, title: 'iNaturalist',
        description: 'Community observations of plants and animals. Useful for checking an identification.', url: 'https://www.inaturalist.org' },
      { id: 'shade-survey', type: 'Dataset', demo: true, title: 'Campus shade survey (sample)',
        description: 'A placeholder for a dataset the society collects itself. Replace with a link to the shared file.' },
    ],
  },
  {
    id: 'papers',
    name: 'Papers & Reading',
    blurb: 'Where to find papers, and what to read first.',
    resources: [
      { id: 'scholar', type: 'Database', demo: true, title: 'Google Scholar',
        description: 'Search for papers, then follow "Cited by" to see who built on them.', url: 'https://scholar.google.com' },
      { id: 'arxiv', type: 'Database', demo: true, title: 'arXiv',
        description: 'Free preprints in physics, mathematics and computer science.', url: 'https://arxiv.org' },
      { id: 'starter-reading', type: 'Reading list', demo: true, title: 'Starter reading list',
        description: 'A placeholder for five short readings every new member should start with.' },
    ],
  },
  {
    id: 'tools',
    name: 'Tools',
    blurb: 'Free software for collecting, organising and plotting.',
    resources: [
      { id: 'zotero', type: 'Tool', demo: true, title: 'Zotero',
        description: 'Collect and cite sources. Builds a reference list for you.', url: 'https://www.zotero.org' },
      { id: 'desmos', type: 'Tool', demo: true, title: 'Desmos graphing calculator',
        description: 'Plot data points and fit a line in the browser.', url: 'https://www.desmos.com/calculator' },
      { id: 'colab', type: 'Tool', demo: true, title: 'Google Colab',
        description: 'Python notebooks in the browser for cleaning and charting data.', url: 'https://colab.research.google.com' },
      { id: 'phet', type: 'Tool', demo: true, title: 'PhET simulations',
        description: 'Interactive physics and chemistry simulations from the University of Colorado.', url: 'https://phet.colorado.edu' },
    ],
  },
  {
    id: 'templates',
    name: 'Templates',
    blurb: 'Starting points, so every write-up looks like it belongs.',
    resources: [
      { id: 'field-note-template', type: 'Template', demo: true, title: 'Field note template',
        description: 'A placeholder for the one-page layout used by every article in the folders.' },
      { id: 'proposal', type: 'Template', demo: true, title: 'Research proposal (one page)',
        description: 'A placeholder for the question, method, timeline and what you need from the society.' },
      { id: 'poster', type: 'Template', demo: true, title: 'Showcase poster',
        description: 'A placeholder for the A1 poster layout used at the end-of-year showcase.' },
    ],
  },
]
