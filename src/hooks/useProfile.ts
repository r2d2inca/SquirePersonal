import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

interface Profile {
  id: string
  display_name: string
  role: 'player' | 'dm' | null
  /** Approved for several characters and campaigns. Granted by an admin. */
  multi_access?: boolean
  created_at: string
  updated_at: string
}

export function useProfile(userId: string | undefined) {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['profile', userId],
    queryFn: async (): Promise<Profile | null> => {
      if (!userId) return null
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      if (error) throw error
      return data
    },
    enabled: !!userId,
  })

  // The admin is the account signed in with the admin email; the database decides.
  const adminQuery = useQuery({
    queryKey: ['is-admin', userId],
    queryFn: async (): Promise<boolean> => {
      const { data, error } = await supabase.rpc('is_admin')
      if (error) return false
      return data === true
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  })
  const isAdmin = adminQuery.data === true

  const updateRole = useMutation({
    mutationFn: async (role: 'player' | 'dm') => {
      if (!userId) throw new Error('No user')
      const { data, error } = await supabase
        .from('profiles')
        .update({ role })
        .eq('id', userId)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      // Immediately update cache so RoleGuard sees the new role before navigation
      queryClient.setQueryData(['profile', userId], data)
    },
  })

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    /** True when this account may keep several characters and campaigns. */
    hasMultiAccess: !!query.data?.multi_access || isAdmin,
    isAdmin,
    isAdminLoading: adminQuery.isLoading,
    updateRole: updateRole.mutateAsync,
  }
}
