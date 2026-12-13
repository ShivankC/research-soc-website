import { CornersInIcon } from '@phosphor-icons/react/dist/csr/CornersIn'
import { CornersOutIcon } from '@phosphor-icons/react/dist/csr/CornersOut'
import { EnvelopeSimpleIcon } from '@phosphor-icons/react/dist/csr/EnvelopeSimple'
import * as Toggle from '@radix-ui/react-toggle'
import * as Form from '@radix-ui/react-form'
import { DeskTools, Tool } from './DeskTools'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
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
      <DeskTools>
        <DeskSound />
        <Tool hint="Contact the society">
          <button type="button" className="quiet-button contact-trigger" aria-label="Contact" onClick={onContact}>
            <EnvelopeSimpleIcon size={21} weight="duotone" />
          </button>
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
          : <Form.Root className="contact-form" onSubmit={submit}>
            <p>This is a demo. Your message won’t be sent.</p>
            <Form.Field name="name">
              <Form.Label>Name</Form.Label>
              <Form.Control autoComplete="name" maxLength={100} required />
              <Form.Message match="valueMissing">Enter your name.</Form.Message>
            </Form.Field>
            <Form.Field name="email">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" autoComplete="email" maxLength={254} required />
              <Form.Message match="valueMissing">Enter your email address.</Form.Message>
              <Form.Message match="typeMismatch">Check your email address.</Form.Message>
            </Form.Field>
            <Form.Field name="message">
              <Form.Label>Message</Form.Label>
              <Form.Control asChild>
                <textarea rows={4} minLength={2} maxLength={1200} required />
              </Form.Control>
              <Form.Message match="valueMissing">Add a message.</Form.Message>
              <Form.Message match="tooShort">Write at least two characters.</Form.Message>
            </Form.Field>
            <Form.Submit className="paper-button">Submit demo message <ArrowUpRight size={15} /></Form.Submit>
          </Form.Root>}
      </div>
    </dialog>
  )
}
