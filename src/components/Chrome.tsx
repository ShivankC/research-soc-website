import { Casebook } from './Casebook'
import { CornersInIcon } from '@phosphor-icons/react/dist/csr/CornersIn'
import { CornersOutIcon } from '@phosphor-icons/react/dist/csr/CornersOut'
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple'
import * as Toggle from '@radix-ui/react-toggle'
import { DeskTools, Tool } from './DeskTools'
import { ArrowUpRight } from 'lucide-react'
import { DeskSound } from './DeskSound'
import { society } from '../content'
import { deskTab, useDesk } from '../store'

export function DeskHeader() {
  const focus = useDesk((state) => state.focusMode)
  const toggleFocus = useDesk((state) => state.toggleFocus)
  const open = useDesk((state) => state.openTab)

  function returnToDesk() {
    if (focus) toggleFocus()
    open(deskTab)
    window.scrollTo(0, 0)
  }

  return (
    <header className="desk-header">
      <button type="button" className="wordmark" onClick={returnToDesk}>
        <img className="header-seal" src="/assets/society-seal.jpg" alt="" />
        <span className="header-affiliation">Global Indian International School</span>
        <span className="header-title">GIIS Research Society</span>
      </button>
      <Casebook />
      <DeskTools>
        <DeskSound />
        <Tool hint="Contact the society">
          <a className="quiet-button contact-trigger" aria-label="Contact" href={`mailto:${society.email}`}>
            <EnvelopeSimpleIcon size={21} weight="duotone" />
          </a>
        </Tool>
        <Tool hint={focus ? 'Return to the desk' : 'Read and write side by side'}>
          <Toggle.Root className="quiet-button focus-toggle" pressed={focus} onPressedChange={toggleFocus}>
            {focus ? <CornersInIcon size={20} /> : <CornersOutIcon size={20} />}
            <span>{focus ? 'Exit focus' : 'Focus mode'}</span>
          </Toggle.Root>
        </Tool>
      </DeskTools>
    </header>
  )
}

export function DeskFooter() {
  return (
    <footer className="desk-footer">
      <div className="footer-identity">
        <img className="footer-seal" src="/assets/society-seal.jpg" alt="" />
        <div><strong>{society.name}</strong><span>{society.affiliation}</span></div>
      </div>
      <div className="footer-links">
        <a href={`mailto:${society.email}`}><small>Contact</small>{society.email} <ArrowUpRight size={12} /></a>
        {society.instagram ? <a href={society.instagram}>Instagram <ArrowUpRight size={12} /></a> : null}
      </div>
    </footer>
  )
}
