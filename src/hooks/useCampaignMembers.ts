import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { CampaignMember } from '@/lib/types/database'

export interface MemberProfile {
  profile_name: string | null
  profile_bio: string | null
  profile_portrait_url: string | null
}

/** The name to show for a member: the DM's campaign profile, else their character, else their account name. */
export function memberDisplayName(m: CampaignMember): string {
  return (
    m.profile_name?.trim() ||
    m.characters?.name ||
    m.profiles?.display_name?.trim() ||
    (m.role === 'dm' ? 'Dungeon Master' : 'Unknown')
  )
}

export function useCampaignMembers(campaignId: string | undefined | null) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['campaign-members', campaignId],
    queryFn: async (): Promise<CampaignMember[]> => {
      if (!campaignId) return []
      const { data, error } = await supabase
        .from('campaign_members')
        .select('*, profiles(display_name), characters(name, race, class, level, current_hp, max_hp, armor_class, portrait_url, is_active)')
        .eq('campaign_id', campaignId)
        .order('joined_at', { ascending: true })
      if (error) throw error
      // Filter out members whose characters have been deleted (is_active = false)
      const members = (data ?? []) as (CampaignMember & { characters?: { is_active?: boolean } | null })[]
      return members.filter(m => !m.characters || m.characters.is_active !== false) as CampaignMember[]
    },
    enabled: !!campaignId,
  })

  const removeMember = useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase
        .from('campaign_members')
        .delete()
        .eq('id', memberId)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaign-members', campaignId] }),
  })

  const updateProfile = useMutation({
    mutationFn: async ({ memberId, profile }: { memberId: string; profile: MemberProfile }) => {
      const { error } = await supabase
        .from('campaign_members')
        .update(profile)
        .eq('id', memberId)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaign-members', campaignId] }),
  })

  return {
    updateProfile: updateProfile.mutateAsync,
    members: query.data ?? [],
    isLoading: query.isLoading,
    removeMember: removeMember.mutateAsync,
  }
}
