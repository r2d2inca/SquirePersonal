import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handleCors, fail } from './_lib/http.js'
import { getAuthedUser, getServiceClient } from './_lib/auth.js'

/**
 * Permanently deletes the calling user's account. `profiles` cascades from `auth.users`,
 * and characters / campaigns / notes cascade from there (see the initial schema), so one
 * admin delete removes everything. Storage objects under the user's portrait folder are
 * removed explicitly since storage has no FK cascade.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handleCors(req, res)) return

  const user = await getAuthedUser(req).catch(() => null)
  if (!user) return fail(res, 401, 'Sign in first')

  const confirm = typeof req.body?.confirm === 'string' ? req.body.confirm : ''
  if (confirm !== 'DELETE') return fail(res, 400, 'Type DELETE to confirm')

  const admin = getServiceClient()
  try {
    const { data: files } = await admin.storage.from('character-portraits').list(user.id)
    if (files?.length) {
      await admin.storage.from('character-portraits').remove(files.map(f => `${user.id}/${f.name}`))
    }
    const { error } = await admin.auth.admin.deleteUser(user.id)
    if (error) throw error
    return res.status(200).json({ ok: true })
  } catch (err) {
    return fail(res, 500, 'Could not delete the account', err)
  }
}
