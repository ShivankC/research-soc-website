import { Component, createRef, type ReactNode } from 'react'

interface Props {
  page: string
  position: number
  calendar?: boolean
  children: ReactNode
}

// Capture the outgoing paper before React replaces its content. Only the live
// sheet is interactive, even during a turn or a rapid sequence of tab changes.
export class PageTurn extends Component<Props> {
  private surface = createRef<HTMLDivElement>()
  private leaf?: HTMLElement

  getSnapshotBeforeUpdate(previous: Props) {
    if (previous.page === this.props.page) return null
    this.leaf?.remove()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
    const surface = this.surface.current!
    const leaf = surface.cloneNode(true) as HTMLElement
    leaf.inert = true
    leaf.setAttribute('aria-hidden', 'true')
    leaf.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
    leaf.className = 'turning-leaf'
    leaf.style.height = surface.offsetHeight + 'px'
    return { leaf, scroll: surface.querySelector('.article-scroll')?.scrollTop ?? 0 }
  }

  componentDidUpdate(previous: Props, _: unknown, snapshot: { leaf: HTMLElement; scroll: number } | null) {
    if (!snapshot) return
    const { leaf, scroll } = snapshot
    this.leaf = leaf
    this.surface.current!.append(leaf)
    const article = leaf.querySelector('.article-scroll')
    if (article) article.scrollTop = scroll
    const forward = this.props.position >= previous.position
    const calendar = this.props.calendar
    leaf.style.transformOrigin = calendar ? (forward ? 'top' : 'bottom') : (forward ? 'left' : 'right')
    const axis = calendar ? 'X' : 'Y'
    const sign = (calendar ? 1 : -1) * (forward ? 1 : -1)
    const tilt = (degrees: number) => `perspective(2450px) rotate${axis}(${degrees * sign}deg)`
    const animation = leaf.animate([
      { transform: tilt(0), opacity: 1 },
      { transform: tilt(36), opacity: 1, offset: .44 },
      { transform: tilt(82), opacity: 1, offset: .85 },
      { transform: tilt(94), opacity: 0 },
    ], { duration: calendar ? 380 : 570, easing: 'cubic-bezier(.38,.02,.29,1)', fill: 'forwards' })
    animation.onfinish = () => {
      leaf.remove()
      if (this.leaf === leaf) this.leaf = undefined
    }
  }

  render() {
    return <div ref={this.surface} className={this.props.calendar ? 'month-leaf' : 'paper-reading'}>
      {this.props.children}
    </div>
  }
}
