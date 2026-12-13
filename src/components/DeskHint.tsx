/* Small handwritten prompt with a hand-drawn arrow, sitting behind a desk object. Purely decorative. */
export function DeskHint({ text, arrow, className }: { text: string; arrow: 'down-left' | 'up-left' | 'up-right'; className: string }) {
  return (
    <span className={'desk-hint ' + className} aria-hidden="true">
      <span className="desk-hint-text">{text}</span>
      <svg className={'desk-hint-arrow arrow-' + arrow} viewBox="0 0 64 44" width="46" height="32" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <path d="M58 5c-6-1.4-14.5 1-21.6 6.1C29.6 16 24.3 22.4 19 28.2c-3 3.2-6.4 6.3-9.6 8.6" />
        <path d="M9.6 36.8c.4-2.9 1-5.6 2.1-8.3M9.6 36.8c2.9-.2 5.8-.8 8.6-1.8" />
      </svg>
    </span>
  )
}
