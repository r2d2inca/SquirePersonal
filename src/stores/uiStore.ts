import { create } from 'zustand'

export type TabId = 'character' | 'spells' | 'inventory' | 'ai' | 'sessions' | 'lore' | 'notes' | 'campaign'

export type CampaignSubTab = 'members' | 'sessions' | 'lore' | 'chat' | 'quests' | 'combat' | 'schedule'

interface UIState {
  activeTab: TabId
  sidebarOpen: boolean
  modalOpen: string | null
  campaignSubTab: CampaignSubTab
  /** Campaign shown on the player's Campaign tab when they are in more than one. */
  playerCampaignId: string | null
  setPlayerCampaignId: (id: string | null) => void
  setActiveTab: (tab: TabId) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  openModal: (id: string) => void
  closeModal: () => void
  setCampaignSubTab: (tab: CampaignSubTab) => void
}

export const useUIStore = create<UIState>((set) => ({
  activeTab: 'character',
  sidebarOpen: true,
  modalOpen: null,
  campaignSubTab: 'members',
  playerCampaignId: null,
  setPlayerCampaignId: (id) => set({ playerCampaignId: id }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  openModal: (id) => set({ modalOpen: id }),
  closeModal: () => set({ modalOpen: null }),
  setCampaignSubTab: (tab) => set({ campaignSubTab: tab }),
}))
