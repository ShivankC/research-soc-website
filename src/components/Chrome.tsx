import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Focus, Mail, Minimize2, X } from 'lucide-react'
import { DeskSound } from './DeskSound'
import { society } from '../content'
import { deskTab, useDesk } from '../store'

export function DeskHeader({ onContact }: { onContact: () => void }) {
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
      <div className="header-actions">
        <DeskSound />
        <button type="button" className="quiet-button contact-trigger" onClick={onContact}><Mail size={15} /> <span>Contact</span></button>
        <button type="button" className="quiet-button focus-toggle" aria-pressed={focus} onClick={toggleFocus}>
          {focus ? <Minimize2 size={16} /> : <Focus size={16} />} <span>{focus ? 'Exit focus' : 'Focus mode'}</span>
        </button>
      </div>
    </header>
  )
}

export function DeskFooter({ onContact }: { onContact: () => void }) {
  return (
    <footer className="desk-footer">
      <div className="footer-identity">
        <img className="footer-seal" src="/assets/society-seal.jpg" alt="" />
        <div><strong>{society.name}</strong><span>{society.affiliation}</span></div>
      </div>
      <div className="footer-links">
        {society.email ? <a href={`mailto:${society.email}`}>Email <ArrowUpRight size={12} /></a> : <button type="button" className="text-button" onClick={onContact}>Email <ArrowUpRight size={12} /></button>}
        {society.instagram ? <a href={society.instagram}>Instagram <ArrowUpRight size={12} /></a> : <span>Instagram pending</span>}
      </div>
      <div className="footer-sponsors" aria-label="Space reserved for sponsor logos" />
    </footer>
  )
}

export function ContactDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  function close() {
    setSent(false)
    onClose()
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSent(true)
  }

  return (
    <dialog ref={dialog} className="contact-dialog" aria-labelledby="contact-title" onClose={close} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <div className="contact-content">
        <div className="panel-heading"><h2 id="contact-title">Contact the society</h2><button className="icon-button" aria-label="Close contact" type="button" onClick={() => dialog.current?.close()}><X size={18} /></button></div>
        {sent
          ? <div role="status"><p>Demo message recorded. No email was sent.</p><button type="button" className="paper-button" onClick={() => dialog.current?.close()}>Back to the desk</button></div>
          : <form className="contact-form" onSubmit={submit}>
            <p>This sample form tests the contact flow.</p>
            <label>Name <input name="name" autoComplete="name" maxLength={100} required /></label>
            <label>Email <input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
            <label>Message <textarea name="message" rows={4} minLength={2} maxLength={1200} required /></label>
            <button type="submit" className="paper-button">Submit demo message <ArrowUpRight size={15} /></button>
          </form>}
      </div>
    </dialog>
  )
}
