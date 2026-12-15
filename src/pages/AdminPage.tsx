import { Fragment, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ChevronDown, ChevronRight, Download, Eye, Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'
import { usePageMeta } from '@/hooks/usePageMeta'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { downloadCharacterJSON } from '@/lib/characterExport'
import { useAdminViewStore } from '@/stores/adminViewStore'

interface AdminUser {
  id: string
  email: string
  display_name: string
  multi_access: boolean
  is_admin: boolean
  character_count: number
  campaign_count: number
  created_at: string
}

interface AdminCharacter {
  id: string
  name: string
  race: string
  class: string
  level: number
  is_active: boolean
  updated_at: string
}

/** One account's characters, each downloadable as a Squire JSON file to send to its owner. */
function UserCharacters({ userId, ownerLabel }: { userId: string; ownerLabel: string }) {
  const navigate = useNavigate()
  const viewCharacter = useAdminViewStore((s) => s.view)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const query = useQuery({
    queryKey: ['admin-characters', userId],
    queryFn: async (): Promise<AdminCharacter[]> => {
      const { data, error } = await supabase
        .from('characters')
        .select('id, name, race, class, level, is_active, updated_at')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
      if (error) throw new Error(error.message)
      return (data ?? []) as AdminCharacter[]
    },
  })

  async function download(id: string) {
    setBusyId(id)
    setMessage(null)
    try {
      const warnings = await downloadCharacterJSON(id)
      if (warnings.length > 0) setMessage(warnings.join(' '))
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not export the character')
    }
    setBusyId(null)
  }

  if (query.isLoading) return <p className="text-sm text-ink-500">Loading characters…</p>
  if (query.error) return <p className="text-sm text-danger">Could not load characters: {query.error.message}</p>
  if ((query.data ?? []).length === 0) return <p className="text-sm text-ink-500">This account has no characters.</p>

  return (
    <div className="space-y-2">
      {query.data!.map((c) => (
        <div key={c.id} className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-900">
            {c.name}
            <span className="text-ink-500"> · Level {c.level} {c.race} {c.class}{c.is_active ? ' · Active' : ' · Archived'}
              {' · '}last changed {new Date(c.updated_at).toLocaleDateString()}</span>
          </p>
          <div className="flex items-center gap-2">
          <button
            onClick={() => { viewCharacter(c.id, ownerLabel); navigate('/dashboard') }}
            className="inline-flex items-center gap-1.5 rounded-md border border-parchment-400 px-3 py-1 text-sm text-ink-700 hover:border-gold-500 hover:text-ink-900 cursor-pointer"
          >
            <Eye size={14} /> Open
          </button>
          <button
            onClick={() => download(c.id)}
            disabled={busyId !== null}
            className="inline-flex items-center gap-1.5 rounded-md border border-parchment-400 px-3 py-1 text-sm text-ink-700 hover:border-gold-500 hover:text-ink-900 disabled:opacity-50 cursor-pointer"
          >
            <Download size={14} /> {busyId === c.id ? 'Preparing…' : 'Download JSON'}
          </button>
          </div>
        </div>
      ))}
      {message && <p className="text-sm text-danger">{message}</p>}
    </div>
  )
}

/** Admin only: grant or remove access, and export any account's characters. */
export function AdminPage() {
  usePageMeta('Admin — Squire')
  const { user } = useAuth()
  const { isAdmin, isAdminLoading: profileLoading } = useProfile(user?.id)
  const [openUserId, setOpenUserId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [error, setError] = useState<string | null>(null)

  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: async (): Promise<AdminUser[]> => {
      const { data, error } = await supabase.rpc('admin_list_users')
      if (error) throw new Error(error.message)
      return (data ?? []) as AdminUser[]
    },
    enabled: isAdmin,
  })

  const setAccess = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const { error } = await supabase.rpc('admin_set_multi_access', { p_user: id, p_enabled: enabled })
      if (error) throw new Error(error.message)
    },
    onMutate: () => setError(null),
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not change access'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  const users = useMemo(() => {
    const term = search.trim().toLowerCase()
    const all = usersQuery.data ?? []
    if (!term) return all
    return all.filter((u) => u.email.toLowerCase().includes(term) || u.display_name.toLowerCase().includes(term))
  }, [usersQuery.data, search])

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-parchment-200 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }
  // Non-admins get the ordinary 404 so the page does not announce itself.
  if (!isAdmin) return <NotFoundPage />

  const approved = (usersQuery.data ?? []).filter((u) => u.multi_access).length

  return (
    <div className="min-h-screen bg-parchment-200 px-4 py-8 text-ink-700">
      <div className="mx-auto max-w-4xl">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900">
          <ArrowLeft size={14} /> Back to Squire
        </Link>
        <h1 className="mt-4 font-display text-3xl text-ink-900">Account access</h1>
        <p className="mt-2 text-ink-500">
          Approved accounts can keep several characters, run several campaigns, and play in several
          campaigns. Everyone else gets one of each. Click an account to open any of its
          characters read-only, or download one as a Squire file.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <label className="relative block w-full max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by email or name"
              className="w-full rounded-md border border-parchment-400 bg-parchment-50 py-2 pl-9 pr-3 text-sm text-ink-900"
            />
          </label>
          <p className="text-sm text-ink-500">
            {approved} approved of {usersQuery.data?.length ?? 0} accounts
          </p>
        </div>

        {error && <p className="mt-3 text-sm text-danger">{error}</p>}

        {usersQuery.isLoading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : usersQuery.error ? (
          <p className="mt-6 text-sm text-danger">
            Could not load accounts: {usersQuery.error.message}. Has the multi-access database change been run?
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-lg border border-parchment-400 bg-parchment-50">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-parchment-400 text-xs uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-4 py-3 font-display">Account</th>
                  <th className="px-4 py-3 font-display text-right">Characters</th>
                  <th className="px-4 py-3 font-display text-right">Campaigns run</th>
                  <th className="px-4 py-3 font-display text-right">Multiple allowed</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <Fragment key={u.id}>
                  <tr className="border-b border-parchment-300">
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setOpenUserId(openUserId === u.id ? null : u.id)}
                        aria-expanded={openUserId === u.id}
                        className="flex items-center gap-1.5 text-left text-ink-900 hover:text-gold-700 cursor-pointer"
                      >
                        {openUserId === u.id ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        {u.email}
                      </button>
                      <p className="text-xs text-ink-500">
                        <span className="ml-5">{u.display_name || 'No display name'}{u.is_admin ? ' · Admin' : ''}</span>
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">{u.character_count}</td>
                    <td className="px-4 py-3 text-right font-mono">{u.campaign_count}</td>
                    <td className="px-4 py-3 text-right">
                      {u.is_admin ? (
                        <span className="text-xs text-ink-500">Always</span>
                      ) : (
                        <input
                          type="checkbox"
                          checked={u.multi_access}
                          disabled={setAccess.isPending}
                          onChange={(e) => setAccess.mutate({ id: u.id, enabled: e.target.checked })}
                          aria-label={`Allow several characters and campaigns for ${u.email}`}
                          className="h-5 w-5 cursor-pointer accent-gold-500"
                        />
                      )}
                    </td>
                  </tr>
                  {openUserId === u.id && (
                    <tr className="border-b border-parchment-300 bg-parchment-100">
                      <td colSpan={4} className="px-9 py-3"><UserCharacters userId={u.id} ownerLabel={u.email} /></td>
                    </tr>
                  )}
                  </Fragment>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-ink-500">No accounts match.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
