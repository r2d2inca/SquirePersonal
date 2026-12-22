import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Check, Plus, User } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useCharacters } from '@/hooks/useCharacters'
import { usePlayerCampaign } from '@/hooks/usePlayerCampaign'
import { QUERY_CACHE_STORAGE_KEY } from '@/hooks/useAuth'

interface CharacterRosterModalProps {
  open: boolean
  onClose: () => void
  userId: string
}

/** The account's characters: see them all, switch which one is on the sheet, start another. */
export function CharacterRosterModal({ open, onClose, userId }: CharacterRosterModalProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { characters, isLoading, switchCharacter, isSwitching } = useCharacters(userId)
  const { allCampaigns } = usePlayerCampaign(userId)
  const [error, setError] = useState<string | null>(null)

  async function handleSwitch(id: string) {
    setError(null)
    try {
      await switchCharacter(id)
      // The sheet keeps per-character state in memory; a fresh load is the clean way across.
      // Drop the saved query cache first: it is written to localStorage on a delay, so the
      // reload would otherwise restore the previous character and treat it as fresh.
      queryClient.clear()
      try { window.localStorage.removeItem(QUERY_CACHE_STORAGE_KEY) } catch { /* storage unavailable */ }
      window.location.reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not switch character')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="My Characters" size="md">
      <div className="space-y-4">
        <p className="text-sm text-ink-500">
          Choose which character is on your sheet. Each campaign remembers the character you play in it.
        </p>

        {isLoading ? (
          <div className="flex justify-center py-8"><LoadingSpinner /></div>
        ) : characters.length === 0 ? (
          <p className="py-6 text-center text-sm text-ink-500">You have no characters yet.</p>
        ) : (
          <ul className="space-y-2">
            {characters.map((c) => {
              const campaignNames = allCampaigns
                .filter((pc) => pc.membership.character_id === c.id)
                .map((pc) => pc.campaign.name)
              return (
                <li
                  key={c.id}
                  className={`flex items-center gap-3 rounded-lg border-2 p-3 ${
                    c.is_active ? 'border-gold-400 bg-gold-100/50' : 'border-parchment-300'
                  }`}
                >
                  {c.portrait_url ? (
                    <img src={c.portrait_url} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-parchment-300 text-ink-500">
                      <User size={22} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base text-ink-900">{c.name}</p>
                    <p className="truncate text-sm text-ink-500">
                      Level {c.level} {c.race} {c.class}
                    </p>
                    <p className="truncate text-xs text-ink-400">
                      {campaignNames.length > 0 ? `In ${campaignNames.join(', ')}` : 'Not in a campaign'}
                    </p>
                  </div>
                  {c.is_active ? (
                    <span className="flex shrink-0 items-center gap-1 text-sm font-display uppercase tracking-wider text-gold-700">
                      <Check size={14} /> Active
                    </span>
                  ) : (
                    <Button size="sm" variant="secondary" disabled={isSwitching} onClick={() => handleSwitch(c.id)}>
                      Switch
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex justify-between gap-3 border-t border-parchment-300 pt-4">
          <Button variant="ghost" onClick={onClose}>Close</Button>
          <Button onClick={() => { onClose(); navigate('/new-character') }}>
            <Plus size={14} className="mr-1" /> New Character
          </Button>
        </div>
      </div>
    </Modal>
  )
}
