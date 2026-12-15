import { create } from 'zustand'

/**
 * Admin "view a player's character" mode. While a character id is set, the sheet shows that
 * character instead of the admin's own, read-only: the database only lets the admin read
 * other accounts' data, and the app skips character writes. Not persisted, so a reload or
 * signing out always returns to the admin's own account.
 */
interface AdminViewState {
  characterId: string | null
  /** Shown in the banner, e.g. the owner's email. */
  ownerLabel: string | null
  view: (characterId: string, ownerLabel: string) => void
  exit: () => void
}

export const useAdminViewStore = create<AdminViewState>((set) => ({
  characterId: null,
  ownerLabel: null,
  view: (characterId, ownerLabel) => set({ characterId, ownerLabel }),
  exit: () => set({ characterId: null, ownerLabel: null }),
}))
