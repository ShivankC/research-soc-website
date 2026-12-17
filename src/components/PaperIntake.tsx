import { Envelope } from './Envelope'
import { postSound } from './postSound'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, FileText, Paperclip, Upload, X } from 'lucide-react'

export function PaperIntake() {
  const dialog = useRef<HTMLDialogElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [error, setError] = useState('')
  const [review, setReview] = useState(false)
  const [dragging, setDragging] = useState(false)

  function choose(files: FileList | null) {
    if (!files?.length) return
    const paper = files[0]
    const problem = files.length !== 1 ? 'Choose one paper at a time.'
      : !/\.pdf$/i.test(paper.name) || (paper.type && paper.type !== 'application/pdf') ? 'Choose a PDF file.'
      : !paper.size ? 'This file is empty. Choose another PDF.'
      : paper.size > 10 * 1024 * 1024 ? 'Choose a PDF of 10 MB or less.' : ''
    setError(problem)
    if (!problem) setFile(paper)
  }

  function reset() {
    setFile(undefined)
    setAuthor('')
    setTitle('')
    setError('')
    setReview(false)
    setDragging(false)
  }

  return <>
    <button type="button" className="intake-trigger" onClick={()=>dialog.current?.showModal()} aria-haspopup="dialog">
      <Upload size={17} aria-hidden="true"/> Submit a paper
    </button>
    {createPortal(
      <dialog ref={dialog} className="paper-intake" aria-labelledby="intake-title" onClose={reset}
        onDragOver={event=>event.preventDefault()} onDrop={event=>event.preventDefault()}>
        <header>
          <span>GIIS Research Society</span>
          <button type="button" aria-label="Close submission" onClick={()=>dialog.current?.close()}><X size={19}/></button>
        </header>
        <section>
          {review && file ? <Envelope title={title} author={author} file={file.name}
            edit={()=>{setReview(false);dialog.current?.scrollTo(0,0)}}/> : <>
            <h2 id="intake-title">Submit a paper</h2>
            <p>Preview only. Your paper stays on this device. Closing the window clears your entries.</p>
            <label>Paper title<input value={title} maxLength={250} onChange={event=>setTitle(event.target.value)} placeholder="Title of your research paper"/></label>
            <label>Authors<input value={author} maxLength={400} onChange={event=>setAuthor(event.target.value)} placeholder="Names as they appear on the paper"/></label>
            <input ref={picker} type="file" hidden accept=".pdf,application/pdf" onChange={event=>{
              choose(event.target.files)
              event.target.value=''
            }}/>
            <div className="intake-drop" data-dragging={dragging}
              onDragOver={event=>{event.preventDefault();setDragging(true)}}
              onDragLeave={()=>setDragging(false)}
              onDrop={event=>{event.preventDefault();setDragging(false);choose(event.dataTransfer.files)}}>
              <button type="button" onClick={()=>picker.current?.click()}>
                {file ? <FileText size={27}/> : <Paperclip size={24}/>}
                <span>{file?.name ?? 'Choose a PDF'}
                  <small>{file ? Math.ceil(file.size/1024)+' KB · Choose another file' : 'Or drop a file here · 10 MB maximum'}</small>
                </span>
              </button>
              {file && <button type="button" aria-label="Remove file" onClick={()=>{setFile(undefined);setError('')}}><X size={18}/></button>}
            </div>
            {error && <p role="alert">{error}</p>}
            <footer><button type="button" disabled={!file || !!error || !title.trim() || !author.trim()} onClick={()=>{
              postSound('paper')
              setReview(true)
              dialog.current?.scrollTo(0,0)
            }}>Prepare envelope <ArrowRight size={16}/></button></footer>
          </>}
        </section>
      </dialog>, document.body)}
  </>
}
