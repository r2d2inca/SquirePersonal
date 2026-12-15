import type { VercelRequest } from '@vercel/node'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Server-side Supabase access. Two clients:
 *  - anon client: only used to verify the caller's JWT (auth.getUser).
 *  - service client: bypasses RLS; used for account deletion.
 * Env: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (server-only, never VITE_).
 */
function env(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`${name} is not configured`)
  return v
}

let serviceClient: SupabaseClient | null = null
export function getServiceClient(): SupabaseClient {
  if (!serviceClient) {
    serviceClient = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return serviceClient
}

export interface AuthedUser {
  id: string
  email: string | null
}

/** Verifies the `Authorization: Bearer <supabase access token>` header. Returns null if invalid. */
export async function getAuthedUser(req: VercelRequest): Promise<AuthedUser | null> {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) return null
  const anon = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await anon.auth.getUser(token)
  if (error || !data.user) return null
  return { id: data.user.id, email: data.user.email ?? null }
}
