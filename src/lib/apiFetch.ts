import { supabase } from '@/lib/supabase'

/**
 * POSTs JSON to one of the app's own API routes with the current Supabase session token
 * attached. The routes reject requests without a valid token.
 */
export async function apiPost(path: string, body: unknown): Promise<Response> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('You need to be signed in')
  return fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
}

/** Extracts the server's error message from a failed API response. */
export async function apiError(res: Response, fallback: string): Promise<string> {
  const data = await res.json().catch(() => ({}))
  return typeof data?.error === 'string' ? data.error : fallback
}
