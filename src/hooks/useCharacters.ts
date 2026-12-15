import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Character } from '@/lib/types/database'

export type RosterCharacter = Pick<Character, 'id' | 'name' | 'race' | 'class' | 'level' | 'is_active' | 'portrait_url' | 'updated_at'>

/**
 * Every character an account owns. One of them is active (the one on the sheet); the rest
 * wait in the roster. Switching makes another one active.
 */
export function useCharacters(userId: string | undefined) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['characters', userId],
    queryFn: async (): Promise<RosterCharacter[]> => {
      if (!userId) return []
      const { data, error } = await supabase
        .from('characters')
        .select('id, name, race, class, level, is_active, portrait_url, updated_at')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as RosterCharacter[]
    },
    enabled: !!userId,
  })

  const switchMutation = useMutation({
    mutationFn: async (characterId: string) => {
      if (!userId) throw new Error('You need to be signed in')
      // Only one character may be active (idx_one_active_character), so step the
      // current one down first and put it back if the switch fails.
      const { data: previous, error: downError } = await supabase
        .from('characters')
        .update({ is_active: false })
        .eq('user_id', userId)
        .eq('is_active', true)
        .select('id')
      if (downError) throw downError
      const { error } = await supabase
        .from('characters')
        .update({ is_active: true })
        .eq('id', characterId)
        .eq('user_id', userId)
      if (error) {
        const previousIds = (previous ?? []).map((c) => c.id)
        if (previousIds.length > 0) {
          await supabase.from('characters').update({ is_active: true }).in('id', previousIds)
        }
        throw error
      }
    },
    // Nearly every query hangs off the active character, so refetch them all.
    onSettled: () => queryClient.invalidateQueries(),
  })

  return {
    characters: query.data ?? [],
    isLoading: query.isLoading,
    switchCharacter: switchMutation.mutateAsync,
    isSwitching: switchMutation.isPending,
  }
}
