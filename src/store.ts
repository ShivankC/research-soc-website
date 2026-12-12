import { create } from 'zustand'
import type { PanelId } from './content'

export type TabId = string
export const deskTab = 'desk'
export const notesTab = 'notes'

interface DeskState {
  introDone: boolean
  activePanel: PanelId | null
  openTabs: TabId[]
  activeTab: TabId
  readingTab: TabId
  focusMode: boolean
  isTypingUnderCalendar: boolean
  notes: string
  finishIntro: () => void
  togglePanel: (panel: PanelId) => void
  dismissPanel: () => void
  openTab: (tab: TabId) => void
  closeTab: (tab: TabId) => void
  toggleFocus: () => void
  setTyping: (typing: boolean) => void
  setNotes: (notes: string) => void
}

export const useDesk = create<DeskState>((set) => ({
  introDone: false,
  activePanel: null,
  openTabs: [deskTab],
  activeTab: deskTab,
  readingTab: deskTab,
  focusMode: false,
  isTypingUnderCalendar: false,
  notes: '',
  finishIntro: () => set({ introDone: true }),
  togglePanel: (panel) => set((state) => ({
    activePanel: state.activePanel === panel ? null : panel,
    focusMode: false,
    isTypingUnderCalendar: false,
  })),
  dismissPanel: () => set({ activePanel: null, isTypingUnderCalendar: false }),
  openTab: (tab) => set((state) => ({
    openTabs: state.openTabs.includes(tab) ? state.openTabs : [...state.openTabs, tab],
    activeTab: tab,
    readingTab: tab === notesTab ? state.readingTab : tab,
    activePanel: tab === notesTab ? state.activePanel : null,
    isTypingUnderCalendar: false,
  })),
  closeTab: (tab) => set((state) => {
    if (tab === deskTab) return state
    const openTabs = state.openTabs.filter((id) => id !== tab)
    const previous = openTabs[Math.max(0, state.openTabs.indexOf(tab) - 1)] ?? deskTab
    const readingTab = state.readingTab === tab
      ? openTabs.filter((id) => id !== notesTab).at(-1) ?? deskTab
      : state.readingTab
    return {
      openTabs,
      activeTab: state.activeTab === tab ? previous : state.activeTab,
      readingTab: state.activeTab === tab && previous !== notesTab ? previous : readingTab,
      isTypingUnderCalendar: false,
    }
  }),
  toggleFocus: () => set((state) => ({
    focusMode: !state.focusMode,
    activePanel: null,
    isTypingUnderCalendar: false,
    activeTab: state.readingTab,
  })),
  setTyping: (typing) => set({ isTypingUnderCalendar: typing }),
  setNotes: (notes) => set({ notes }),
}))
