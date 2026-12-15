import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/hooks/useAuth'
import { usePageMeta } from '@/hooks/usePageMeta'
import { friendlyAuthError, MIN_PASSWORD_LENGTH } from '@/lib/authErrors'

type Status = { tone: 'error' | 'success'; text: string } | null

function Section({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-parchment-300 py-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
      <div>
        <h2 className="font-display text-xl text-ink-900">{title}</h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-ink-500">{description}</p>}
      </div>
      <div className="max-w-md">{children}</div>
    </section>
  )
}

function StatusLine({ status }: { status: Status }) {
  if (!status) return null
  return (
    <p role={status.tone === 'error' ? 'alert' : 'status'} className={`mt-3 text-sm ${status.tone === 'error' ? 'text-danger' : 'text-heal'}`}>
      {status.text}
    </p>
  )
}

function EmailSection() {
  const { user, changeEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<Status>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(next)) return setStatus({ tone: 'error', text: 'Enter a valid email address.' })
    if (next.toLowerCase() === user?.email?.toLowerCase()) return setStatus({ tone: 'error', text: 'That is already your email address.' })
    setBusy(true)
    setStatus(null)
    try {
      await changeEmail(next)
      setStatus({
        tone: 'success',
        text: `Confirmation sent to ${next}. Your sign-in email changes once you open the link; you may be asked to confirm from your current address too.`,
      })
      setEmail('')
    } catch (err) {
      setStatus({ tone: 'error', text: friendlyAuthError(err, 'Could not change the email address') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title="Email" description="The address you sign in with, and where Squire sends account emails.">
      <p className="mb-4 break-all font-body text-lg text-ink-900">{user?.email ?? '—'}</p>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <Input id="new-email" label="New email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" size="sm" disabled={busy || !email.trim()}>{busy ? 'Sending…' : 'Change email'}</Button>
      </form>
      <StatusLine status={status} />
    </Section>
  )
}

function PasswordSection() {
  const { changePassword } = useAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<Status>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (next.length < MIN_PASSWORD_LENGTH) return setStatus({ tone: 'error', text: `Use at least ${MIN_PASSWORD_LENGTH} characters for the new password.` })
    setBusy(true)
    setStatus(null)
    try {
      await changePassword(current, next)
      setStatus({ tone: 'success', text: 'Password changed.' })
      setCurrent('')
      setNext('')
    } catch (err) {
      setStatus({ tone: 'error', text: friendlyAuthError(err, 'Could not change the password') })
    } finally {
      setBusy(false)
    }
  }

  const type = show ? 'text' : 'password'
  return (
    <Section title="Password" description={`At least ${MIN_PASSWORD_LENGTH} characters.`}>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <Input id="current-password" label="Current password" type={type} autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        <Input id="next-password" label="New password" type={type} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="accent-gold-500" />
          Show passwords
        </label>
        <Button type="submit" size="sm" disabled={busy || !current || !next}>{busy ? 'Saving…' : 'Change password'}</Button>
      </form>
      <StatusLine status={status} />
    </Section>
  )
}

function DeleteSection() {
  const { deleteAccount } = useAuth()
  const [confirmText, setConfirmText] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<Status>(null)

  async function onDelete(e: FormEvent) {
    e.preventDefault()
    setStatus(null)
    setBusy(true)
    try {
      await deleteAccount()
      window.location.assign('/')
    } catch (err) {
      setStatus({ tone: 'error', text: err instanceof Error ? err.message : 'Could not delete the account' })
      setBusy(false)
    }
  }

  return (
    <Section
      title="Delete account"
      description="Permanently removes your account, characters, campaigns, notes and lore. This cannot be undone."
    >
      <form onSubmit={onDelete} className="space-y-3">
        <Input
          id="delete-confirm"
          label="Type DELETE to confirm"
          autoComplete="off"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
        />
        <Button type="submit" variant="danger" size="sm" disabled={confirmText !== 'DELETE' || busy}>
          {busy ? 'Deleting…' : 'Delete my account'}
        </Button>
      </form>
      <StatusLine status={status} />
    </Section>
  )
}

/** Account settings: sign-in email, password, sign out, and permanent deletion. */
export function AccountPage() {
  usePageMeta('Account settings — Squire', 'Manage your Squire account.')
  const { signOut } = useAuth()

  return (
    <div className="min-h-screen bg-parchment-200">
      <div className="mx-auto max-w-4xl px-6 py-10">
        {/* /select-role forwards to the player or Game Master dashboard, whichever this account uses. */}
        <Link to="/select-role" className="inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink-900">
          <ArrowLeft size={16} /> Back to Squire
        </Link>
        <h1 className="mb-8 mt-4 font-display text-4xl text-ink-900">Account settings</h1>

        <EmailSection />
        <PasswordSection />
        <Section title="Sign out" description="On this device only.">
          <Button variant="secondary" size="sm" onClick={() => signOut()}>Sign out</Button>
        </Section>
        <DeleteSection />
      </div>
    </div>
  )
}
