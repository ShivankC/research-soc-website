import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import { Theme } from '@astryxdesign/core/theme'
import { themes, defaultThemeSlug } from './astryx-themes'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import '@fontsource-variable/eb-garamond'
import '@fontsource-variable/eb-garamond/wght-italic.css'
import '@fontsource-variable/inter'
import '@fontsource-variable/caveat'
import './tokens.css'
import './styles.css'
import './motion.css'
import './bindings.css'
import './volumes.css'
import './reading.css'
import './restyle.css'
import './catalogue.css'
import { App } from './App'
import './atelier.css'
import './portfolio.css'
import './mobile.css'
import './components/paper-intake.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme theme={themes[defaultThemeSlug]}><App /></Theme>
  </StrictMode>,
)
