import { useState, useEffect, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { apiPost, apiError } from '@/lib/apiFetch'
import type { User, Session } from '@supabase/supabase-js'

/** Where Supabase sends people back after confirming an email or a password reset. */
function authRedirectUrl(): string {
  return `${window.location.origin}/login`
}

/** localStorage key used by the React Query persister (see App.tsx). */
export const QUERY_CACHE_STORAGE_KEY = 'squire-query-cache'

export function useAuth() {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [needsPasswordSetup, setNeedsPasswordSetup] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)

      // Invited users and password resets arrive via a recovery link — prompt for a password.
      if (event === 'PASSWORD_RECOVERY' || event === 'INITIAL_SESSION') {
        const hash = window.location.hash
        if (hash.includes('type=invite') || hash.includes('type=recovery')) {
          setNeedsPasswordSetup(true)
        }
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: authRedirectUrl() },
    })
    if (error) throw error
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  /** Signs out and drops every cached query so a shared device shows nothing of this user. */
  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    queryClient.clear()
    try { window.localStorage.removeItem(QUERY_CACHE_STORAGE_KEY) } catch { /* storage unavailable */ }
    if (error) throw error
  }, [queryClient])

  const setPassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error
    setNeedsPasswordSetup(false)
  }, [])

  /** Emails a password-reset link; the link lands on /login with type=recovery. */
  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: authRedirectUrl() })
    if (error) throw error
  }, [])

  /** Re-sends the sign-up confirmation email. */
  const resendConfirmation = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: authRedirectUrl() },
    })
    if (error) throw error
  }, [])

  /**
   * Changes the password of the signed-in user. The current password is checked first, so
   * someone at an unlocked computer cannot take the account over.
   */
  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    const { data } = await supabase.auth.getUser()
    const email = data.user?.email
    if (!email) throw new Error('You are signed out. Sign in again to change your password.')
    const check = await supabase.auth.signInWithPassword({ email, password: currentPassword })
    if (check.error) {
      if (/invalid login credentials/i.test(check.error.message)) throw new Error('Your current password is not right.')
      throw check.error
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw error
  }, [])

  /**
   * Starts an email change. Supabase emails a confirmation link (to the new address, and to
   * the current one when the project's "secure email change" setting is on); the address
   * only changes once the links are opened.
   */
  const changeEmail = useCallback(async (newEmail: string) => {
    const { error } = await supabase.auth.updateUser({ email: newEmail }, { emailRedirectTo: authRedirectUrl() })
    if (error) throw error
  }, [])

  /** Permanently deletes the account via the server route, then clears local state. */
  const deleteAccount = useCallback(async () => {
    const res = await apiPost('/api/delete-account', { confirm: 'DELETE' })
    if (!res.ok) throw new Error(await apiError(res, 'Could not delete the account'))
    await supabase.auth.signOut()
    queryClient.clear()
    try { window.localStorage.removeItem(QUERY_CACHE_STORAGE_KEY) } catch { /* storage unavailable */ }
  }, [queryClient])

  return {
    user, session, loading, needsPasswordSetup,
    signUp, signIn, signOut, setPassword, resetPassword, resendConfirmation, deleteAccount,
    changePassword, changeEmail,
  }
}
