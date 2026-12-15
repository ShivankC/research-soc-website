// Calendar and CalendarDayButton adapted from shadcn/ui, AnimatedList from
// Magic UI. Both use local styles. See public/component-licenses.txt.
import { Children, useEffect, useRef, type ReactNode, type ComponentProps } from 'react'
import { DayPicker, type DayButton, getDefaultClassNames } from 'react-day-picker'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { events } from '../../content'

export function dayKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-')
}

function CalendarDayButton({ day, modifiers, children, ...props }: ComponentProps<typeof DayButton>) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus({ preventScroll: true })
  }, [modifiers.focused])
  const key = dayKey(day.date)
  const entry = events.find(e => e.date === key)
  return (
    <button {...props} ref={ref} data-day={key} data-selected-single={modifiers.selected}
      data-event={entry?.type} aria-label={[props['aria-label'], entry?.label].filter(Boolean).join(', ')}>
      {children}
      {modifiers.selected && <svg className="date-stroke" viewBox="0 0 44 38" aria-hidden="true">
        <path pathLength="1" d="M34 6C13 -2 -4 15 5 28C15 42 45 31 39 14C35 3 17 2 8 12"/>
      </svg>}
    </button>
  )
}

export function Calendar({ classNames, components, ...props }: ComponentProps<typeof DayPicker>) {
  const defaults = getDefaultClassNames()
  return <DayPicker weekStartsOn={1} hideNavigation showOutsideDays={false}
    classNames={{ ...defaults, root: 'almanac', ...classNames }}
    components={{ DayButton: CalendarDayButton, ...components }} {...props} />
}

// Keep the agenda in date order and available to assistive technology on mount.
export function AnimatedList({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <ul className="event-list" aria-label="Demo events" aria-live="polite">
      <AnimatePresence initial={!reduced} mode="popLayout">
        {Children.toArray(children).map((child, index) => (
          <motion.li key={typeof child === 'object' && 'key' in child ? child.key : index}
            layout={!reduced} initial={reduced ? false : { y: 9, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, transition: { duration: reduced ? 0 : .13 } }}
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 32, delay: index * .055 }}>
            {child}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
