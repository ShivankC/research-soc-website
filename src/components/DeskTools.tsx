import type { ReactElement } from 'react'
import * as Toolbar from '@radix-ui/react-toolbar'
import * as Tooltip from '@radix-ui/react-tooltip'

export function DeskTools({ children }: { children: React.ReactNode }) {
  return (
    <Tooltip.Provider delayDuration={350}>
      <Toolbar.Root className="header-actions" aria-label="Desk controls">
        {children}
      </Toolbar.Root>
    </Tooltip.Provider>
  )
}

export function Tool({ hint, children }: { hint: string; children: ReactElement }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Toolbar.Button asChild>{children}</Toolbar.Button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="tool-tip" side="bottom" sideOffset={9} collisionPadding={8}>
          {hint}
          <Tooltip.Arrow className="tool-tip-arrow" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
