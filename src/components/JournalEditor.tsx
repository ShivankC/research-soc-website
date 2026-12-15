import { Toolbar } from '@astryxdesign/core/Toolbar'
import { IconButton } from '@astryxdesign/core/IconButton'
import { HStack } from '@astryxdesign/core/HStack'
import { useRef } from 'react'
import { useEditor, EditorContent, useEditorState, type JSONContent } from '@tiptap/react'
import Highlight from '@tiptap/extension-highlight'
import StarterKit from '@tiptap/starter-kit'
import { Highlighter, Bold, Italic, Heading2, List, ListOrdered, Quote, Undo2, Redo2 } from 'lucide-react'
export default function JournalEditor({ body, rich, change, blur, autoFocus }: {
  autoFocus: boolean; body: string; rich?: JSONContent; change: (body:string,rich:JSONContent)=>void; blur:()=>void
}) {
  const callbacks = useRef({change, blur})
  callbacks.current = {change,blur}
  const editor = useEditor({
    autofocus: autoFocus ? 'end' : false,
    extensions:[Highlight, StarterKit.configure({link:false, heading:{levels:[2]}, horizontalRule:false, codeBlock:false})],
    content:rich ?? {type:'doc',content:body.split('\n').map(text=>({type:'paragraph',content:text?[{type:'text',text}]:[]}))},
    editorProps:{attributes:{id:'notes-field',role:'textbox','aria-multiline':'true','aria-label':'My notes','aria-describedby':'notes-help'}},
    onUpdate:({editor})=>callbacks.current.change(editor.getText({blockSeparator:'\n'}),editor.getJSON()),
    onBlur:()=>callbacks.current.blur(),
  })
  const state = useEditorState({editor, selector:({editor:e})=>e && ({
    highlighted:e.isActive('highlight'), bold:e.isActive('bold'), italic:e.isActive('italic'), heading:e.isActive('heading'),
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
    ['Highlight',Highlighter,state.highlighted,()=>{
      editor.chain().focus().toggleHighlight().run()
      requestAnimationFrame(()=>{
        if (!editor.isDestroyed) editor.view.dom.dispatchEvent(new Event('highlight-stroke',{bubbles:true}))
      })
    }],
    ['Undo',Undo2,undefined,()=>editor.chain().focus().undo().run()],
    ['Redo',Redo2,undefined,()=>editor.chain().focus().redo().run()],
  ] as const
  const tools = actions.map(([name,Icon,active,run]) => (
    <IconButton key={name} label={name} tooltip={name} icon={<Icon size={17}/>}
      variant={active ? 'primary' : 'ghost'} isDisabled={(name==='Undo'&&!state.undo)||(name==='Redo'&&!state.redo)}
      onClick={run}/>
  ))
  return <>
    <section className="editor-tools" onMouseDown={e=>e.preventDefault()}>
      <Toolbar label="Text formatting" size="sm" gap={0}
        startContent={<HStack gap={0}>{tools.slice(0,7)}</HStack>}
        endContent={<HStack gap={0}>{tools.slice(7)}</HStack>} />
    </section>
    <EditorContent className="writing-area" editor={editor}/>
  </>
}
