import { curlPaper } from './paperCurl'
import { Component, createRef, type ReactNode } from 'react'

interface Props {
  page: string
  position: number
  calendar?: boolean
  department?: string
  panel?: string | null
  children: ReactNode
}

// Capture the outgoing paper before React replaces its content. Only the live
// sheet is interactive, even during a turn or a rapid sequence of tab changes.
export class PageTurn extends Component<Props> {
  private surface = createRef<HTMLDivElement>()
  private cancel?: () => void

  componentWillUnmount() { this.cancel?.() }

  getSnapshotBeforeUpdate(previous: Props) {
    if (previous.page === this.props.page) return null
    this.cancel?.()
    if (this.surface.current?.hasAttribute('data-dragged')) {
      this.surface.current.removeAttribute('data-dragged')
      return null
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
    const surface = this.surface.current!
    if (this.props.department && this.props.department !== 'society' &&
        (previous.panel === this.props.department || previous.department === this.props.department) && previous.page.split('/')[0] !== this.props.page.split('/')[0]) {
      return {slide:true} as const
    }
    const leaf = surface.cloneNode(true) as HTMLElement
    // A tab switch can interrupt an entry turn. Never clone its curl bands.
    leaf.querySelectorAll('.turning-leaf').forEach(node=>node.remove())
    leaf.inert = true
    leaf.setAttribute('aria-hidden', 'true')
    leaf.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
    leaf.className = 'turning-leaf'
    leaf.style.height = surface.offsetHeight + 'px'
    return { leaf, scroll: surface.querySelector('.article-scroll')?.scrollTop ?? 0 }
  }

  componentDidUpdate(previous: Props, _: unknown, snapshot: { leaf: HTMLElement; scroll: number } | {slide:true} | null) {
    if (!snapshot) return
    if ('slide' in snapshot) {
      const sheet=this.surface.current?.querySelector('.article-scroll')
      const shift=this.props.position < previous.position ? -24 : 24
      const animation=sheet?.animate([{transform:`translateX(${shift}px)`,opacity:.45},{transform:'none',opacity:1}],
        {duration:175,easing:'ease-out'})
      this.cancel=()=>animation?.cancel()
      return
    }
    const { leaf, scroll } = snapshot
    const surface = this.surface.current!
    surface.append(leaf)
    const calendar = this.props.calendar
    const duration = calendar ? 490 : 660
    const bounds = surface.getBoundingClientRect()
    const reverse = this.props.position < previous.position
    const source = new DOMRect(reverse ? bounds.left : bounds.right, bounds.top + Math.min(bounds.height,innerHeight)*.66, 0, 0)
    window.dispatchEvent(new CustomEvent('desk-flight',{detail:{sheet:surface,source,returning:false,duration}}))
    const stop = curlPaper(leaf, leaf, {
      duration, vertical: calendar, reverse, scroll,
    })
    const timer = window.setTimeout(() => leaf.remove(), duration + 10)
    this.cancel = () => { clearTimeout(timer); stop(); leaf.remove() }
  }

  render() {
    return <div ref={this.surface} className={this.props.calendar ? 'month-leaf' : 'paper-reading'}>
      {this.props.children}
    </div>
  }
}
