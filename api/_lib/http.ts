import type { VercelRequest, VercelResponse } from '@vercel/node'

/** Origins allowed to call the API from a browser. Production origin comes from APP_ORIGIN. */
function allowedOrigins(): string[] {
  const list = [process.env.APP_ORIGIN, 'http://localhost:5173', 'http://localhost:4173']
  return list.filter((o): o is string => !!o)
}

/**
 * Applies CORS headers for a known origin and handles the preflight. Returns true when the
 * request has been fully answered (preflight or disallowed method) and the handler should stop.
 */
export function handleCors(req: VercelRequest, res: VercelResponse, methods = 'POST, OPTIONS'): boolean {
  const origin = req.headers.origin
  if (origin && allowedOrigins().includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', methods)
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return true
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return true
  }
  return false
}

/** Log the real error server-side, return a generic message to the client. */
export function fail(res: VercelResponse, status: number, message: string, err?: unknown) {
  if (err) console.error(`[api] ${message}:`, err)
  return res.status(status).json({ error: message })
}
