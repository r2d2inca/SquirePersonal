/** Shortest password Squire accepts for a new or changed password. */
export const MIN_PASSWORD_LENGTH = 8

/**
 * Supabase auth errors in words a person can act on: rate limits ("email rate limit exceeded",
 * "you can only request this after N seconds", HTTP 429), reused or weak passwords, and an
 * address that is already taken. Anything else passes through unchanged.
 */
export function friendlyAuthError(err: unknown, fallback: string): string {
  const e = (typeof err === 'object' && err !== null ? err : {}) as { message?: unknown; status?: unknown; code?: unknown }
  const message = typeof e.message === 'string' ? e.message : ''
  const code = typeof e.code === 'string' ? e.code : ''
  const wait = message.match(/after (\d+) seconds?/i)
  if (wait) return `Please wait ${wait[1]} seconds before trying again.`
  if (code === 'over_email_send_rate_limit' || /email rate limit/i.test(message)) {
    return 'We are sending a lot of emails right now. Your details are fine; please try again in a few minutes.'
  }
  if (e.status === 429 || /rate limit|too many requests/i.test(message) || code.startsWith('over_')) {
    return 'Too many attempts. Please wait a minute and try again.'
  }
  if (code === 'same_password' || /different from the old password/i.test(message)) {
    return 'That is already your password. Choose a different one.'
  }
  if (code === 'weak_password' || /weak password|password should/i.test(message)) {
    return `Choose a stronger password: at least ${MIN_PASSWORD_LENGTH} characters, and not one that is easy to guess.`
  }
  if (code === 'email_exists' || /already (been )?registered/i.test(message)) {
    return 'Another account already uses that email address.'
  }
  return message || fallback
}
