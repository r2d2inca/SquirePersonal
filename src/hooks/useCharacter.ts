import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Character, CharacterInsert, CharacterUpdate } from '@/lib/types/database'
import { useAdminViewStore } from '@/stores/adminViewStore'

export function useCharacter(userId: string | undefined) {
  const queryClient = useQueryClient()
  // Admin viewing a player's character: load that one instead, and never write to it.
  const viewId = useAdminViewStore((s) => s.characterId)
  const characterKey = ['character', userId, viewId]

  const query = useQuery({
    queryKey: characterKey,
    queryFn: async (): Promise<Character | null> => {
      if (!userId) return null
      if (viewId) {
        const { data, error } = await supabase.from('characters').select('*').eq('id', viewId).maybeSingle()
        if (error) throw error
        return data
      }
      const { data, error } = await supabase
        .from('characters')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .maybeSingle()
      if (error) throw error
      return data
    },
    enabled: !!userId,
  })

  const createMutation = useMutation({
    mutationFn: async (character: CharacterInsert) => {
      const { data, error } = await supabase
        .from('characters')
        .insert(character)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: characterKey })
    },
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: CharacterUpdate }) => {
      if (viewId) return queryClient.getQueryData<Character | null>(characterKey) ?? null
      const { data, error } = await supabase
        .from('characters')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    // Write to the cache immediately. Without this, a refetch already in flight can
    // resolve after a subsequent write and stomp it — which made rapid edits (and the
    // HP undo toast) appear to silently do nothing.
    onMutate: async ({ updates }) => {
      if (viewId) return { previous: undefined }
      await queryClient.cancelQueries({ queryKey: characterKey })
      const previous = queryClient.getQueryData<Character | null>(characterKey)
      if (previous) {
        queryClient.setQueryData<Character>(characterKey, { ...previous, ...updates })
      }
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(characterKey, context.previous)
      }
    },
    onSettled: () => {
      if (viewId) return
      queryClient.invalidateQueries({ queryKey: characterKey })
    },
  })

  return {
    character: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
    createCharacter: createMutation.mutateAsync,
    updateCharacter: updateMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
  }
}
