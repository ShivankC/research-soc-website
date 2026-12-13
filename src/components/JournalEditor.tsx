import { useRef } from 'react'
import { useEditor, EditorContent, useEditorState, type JSONContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Bold, Italic, Heading2, List, ListOrdered, Quote, Undo2, Redo2 } from 'lucide-react'
export default function JournalEditor({ body, rich, change, blur, autoFocus }: {
  autoFocus: boolean; body: string; rich?: JSONContent; change: (body:string,rich:JSONContent)=>void; blur:()=>void
}) {
  const callbacks = useRef({change, blur})
  callbacks.current = {change,blur}
  const editor = useEditor({
    autofocus: autoFocus ? 'end' : false,
    extensions:[StarterKit.configure({link:false, heading:{levels:[2]}, horizontalRule:false, codeBlock:false})],
    content:rich ?? {type:'doc',content:body.split('\n').map(text=>({type:'paragraph',content:text?[{type:'text',text}]:[]}))},
    editorProps:{attributes:{id:'notes-field',role:'textbox','aria-multiline':'true','aria-label':'My notes','aria-describedby':'notes-help'}},
    onUpdate:({editor})=>callbacks.current.change(editor.getText({blockSeparator:'\n'}),editor.getJSON()),
    onBlur:()=>callbacks.current.blur(),
  })
  const state = useEditorState({editor, selector:({editor:e})=>e && ({
    bold:e.isActive('bold'), italic:e.isActive('italic'), heading:e.isActive('heading'),
    bullet:e.isActive('bulletList'), ordered:e.isActive('orderedList'), quote:e.isActive('blockquote'),
    undo:e.can().undo(), redo:e.can().redo(),
  })})
  if (!editor || !state) return null
  const actions = [
    ['Heading',Heading2,state.heading,()=>editor.chain().focus().toggleHeading({level:2}).run()],
    ['Bold',Bold,state.bold,()=>editor.chain().focus().toggleBold().run()],
    ['Italic',Italic,state.italic,()=>editor.chain().focus().toggleItalic().run()],
    ['Bullet list',List,state.bullet,()=>editor.chain().focus().toggleBulletList().run()],
    ['Numbered list',ListOrdered,state.ordered,()=>editor.chain().focus().toggleOrderedList().run()],
    ['Block quote',Quote,state.quote,()=>editor.chain().focus().toggleBlockquote().run()],
    ['Undo',Undo2,undefined,()=>editor.chain().focus().undo().run()],
    ['Redo',Redo2,undefined,()=>editor.chain().focus().redo().run()],
  ] as const
  return <>
    <div className="editor-tools" role="group" aria-label="Text formatting">
      {actions.map(([name,Icon,active,run])=><button key={name} aria-label={name} title={name}
        disabled={(name==='Undo'&&!state.undo)||(name==='Redo'&&!state.redo)}
        aria-pressed={active} onMouseDown={e=>e.preventDefault()} onClick={run}><Icon size={17}/></button>)}
    </div>
    <EditorContent className="writing-area" editor={editor}/>
  </>
}
