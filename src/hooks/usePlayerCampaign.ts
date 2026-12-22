import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useCharacter } from '@/hooks/useCharacter'
import { useProfile } from '@/hooks/useProfile'
import { useUIStore } from '@/stores/uiStore'
import type { Campaign, CampaignMember } from '@/lib/types/database'

export interface PlayerCampaign {
  campaign: Campaign
  membership: CampaignMember
}

/**
 * The campaigns the signed-in player belongs to, and the one on screen.
 *
 * Each membership remembers which character plays in it, so the Campaign tab shows the
 * campaigns of the active character. An account without multi-campaign access has a single
 * character and campaign, and simply sees that one.
 */
export function usePlayerCampaign(userId: string | undefined) {
  const queryClient = useQueryClient()
  const { character } = useCharacter(userId)
  const { hasMultiAccess } = useProfile(userId)
  const selectedId = useUIStore((s) => s.playerCampaignId)
  const setSelectedId = useUIStore((s) => s.setPlayerCampaignId)

  const query = useQuery({
    queryKey: ['player-campaign', userId],
    staleTime: 0, // Always re-fetch to catch deleted campaigns
    queryFn: async (): Promise<PlayerCampaign[]> => {
      if (!userId) return []

      const { data: memberships, error: memberError } = await supabase
        .from('campaign_members')
        .select('*')
        .eq('user_id', userId)
        // A Game Master is also a member of the campaigns they run (role 'dm'); those
        // belong on the GM side, not on the player's Campaign tab.
        .eq('role', 'player')
        .order('joined_at', { ascending: true })
      if (memberError) throw memberError
      if (!memberships || memberships.length === 0) return []

      const found: PlayerCampaign[] = []
      for (const membership of memberships as CampaignMember[]) {
        const { data: campaign, error: campaignError } = await supabase
          .from('campaigns')
          .select('*')
          .eq('id', membership.campaign_id)
          .maybeSingle()

        if (campaignError) continue

        if (!campaign) {
          // Campaign was deleted — clean up orphaned membership
          await supabase.from('campaign_members').delete().eq('id', membership.id)
          continue
        }

        found.push({ campaign: campaign as Campaign, membership })
      }
      return found
    },
    enabled: !!userId,
  })

  const all = query.data ?? []
  const mine = all.filter((pc) => character && pc.membership.character_id === character.id)
  const unassigned = all.filter((pc) => pc.membership.character_id === null)
  // Campaigns for the character on screen, then any not tied to a character yet. An account
  // limited to one campaign always sees it, even if the link to the character is stale.
  let campaigns = [...mine, ...unassigned]
  if (campaigns.length === 0 && !hasMultiAccess) campaigns = all.slice(0, 1)

  const current = campaigns.find((pc) => pc.campaign.id === selectedId) ?? campaigns[0] ?? null

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['player-campaign'] })
    queryClient.invalidateQueries({ queryKey: ['campaign-members'] })
    queryClient.invalidateQueries({ queryKey: ['party-characters'] })
  }

  const leaveMutation = useMutation({
    mutationFn: async (membershipId: string) => {
      const { error } = await supabase.from('campaign_members').delete().eq('id', membershipId)
      if (error) throw error
    },
    onSuccess: refresh,
  })

  const assignMutation = useMutation({
    mutationFn: async ({ campaignId, characterId }: { campaignId: string; characterId: string }) => {
      const { error } = await supabase.rpc('set_membership_character', {
        p_campaign: campaignId,
        p_character: characterId,
      })
      if (error) throw new Error(error.message)
    },
    onSuccess: refresh,
  })

  return {
    campaign: current?.campaign ?? null,
    membership: current?.membership ?? null,
    /** Campaigns available to the active character. */
    campaigns,
    /** Every campaign the account plays in, whichever character is in it. */
    allCampaigns: all,
    selectCampaign: setSelectedId,
    leaveCampaign: leaveMutation.mutateAsync,
    assignCharacter: assignMutation.mutateAsync,
    isLoading: query.isLoading,
  }
}
