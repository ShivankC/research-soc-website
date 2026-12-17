import { create } from 'zustand'
import { articles, type PanelId } from './content'

export type TabId = string
export const deskTab = 'desk'
export const notesTab = 'notes'

interface DeskState {
  introDone: boolean
  activePanel: PanelId | null
  folderTabs: TabId[]
  previewId: string | null
  openTabs: TabId[]
  activeTab: TabId
  readingTab: TabId
  focusMode: boolean
  isTypingUnderCalendar: boolean
  finishIntro: () => void
  togglePanel: (panel: PanelId) => void
  dismissPanel: () => void
  openTab: (tab: TabId, fromFolder?: boolean) => void
  closeTab: (tab: TabId) => void
  toggleFocus: () => void
  setTyping: (typing: boolean) => void
}

export const useDesk = create<DeskState>((set) => ({
  introDone: false,
  folderTabs: [],
  previewId: null,
  activePanel: null,
  openTabs: [deskTab],
  activeTab: deskTab,
  readingTab: deskTab,
  focusMode: false,
  isTypingUnderCalendar: false,
  finishIntro: () => set({ introDone: true }),
  togglePanel: (panel) => set((state) => ({
    activePanel: state.activePanel === panel ? null : panel,
    focusMode: false,
    isTypingUnderCalendar: false,
  })),
  dismissPanel: () => set({ activePanel: null, isTypingUnderCalendar: false }),
  openTab: (tab, fromFolder=false) => set((state) => ({
    folderTabs: !state.folderTabs.includes(tab) && (fromFolder || articles.some(a=>a.id===tab && a.department===state.activePanel))
      ? [...state.folderTabs,tab] : state.folderTabs,
    openTabs: state.openTabs.includes(tab) ? state.openTabs : [...state.openTabs, tab],
    activeTab: tab,
    readingTab: tab === notesTab ? state.readingTab : tab,
    activePanel: tab === notesTab && state.activePanel === 'calendar' ? 'calendar' : null,
    isTypingUnderCalendar: false,
  })),
  closeTab: (tab) => set((state) => {
    if (tab === deskTab) return state
    const origin = state.folderTabs.includes(tab) && state.activeTab === tab && !state.focusMode
      ? articles.find(a=>a.id===tab)?.department : null
    const resume = origin && origin !== 'society' ? origin : null
    const openTabs = state.openTabs.filter((id) => id !== tab)
    const previous = openTabs[Math.max(0, state.openTabs.indexOf(tab) - 1)] ?? deskTab
    const readingTab = state.readingTab === tab
      ? openTabs.filter((id) => id !== notesTab).at(-1) ?? deskTab
      : state.readingTab
    return {
      openTabs,
      folderTabs: state.folderTabs.filter(id=>id!==tab),
      activePanel: resume ?? state.activePanel,
      previewId: resume ? tab : state.previewId,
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
}))
