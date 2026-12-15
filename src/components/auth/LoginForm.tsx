import { forwardRef, useEffect, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, Eye, EyeOff, MailCheck } from 'lucide-react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { useAuth } from '@/hooks/useAuth'
import { friendlyAuthError, MIN_PASSWORD_LENGTH } from '@/lib/authErrors'

/** Wait between emails to one address, so one person cannot use up the hourly send limit. */
const RESEND_COOLDOWN_SECONDS = 60

const email = z.string().trim().email('Enter a valid email address')
const signInSchema = z.object({ email, password: z.string().min(1, 'Enter your password') })
const signUpSchema = z.object({
  email,
  password: z.string().min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters`),
})
const resetSchema = z.object({ email })
const newPasswordSchema = z.object({
  password: z.string().min(MIN_PASSWORD_LENGTH, `Use at least ${MIN_PASSWORD_LENGTH} characters`),
})

type Credentials = z.infer<typeof signInSchema>
type Mode = 'signin' | 'signup' | 'reset'
/** An email has gone out and the person needs to go and open it. */
type Sent = { kind: 'confirm' | 'reset'; email: string }

// ── Pieces (fixed ember palette; the shared ui/Input follows the in-app theme instead) ──

const fieldClass =
  'w-full rounded-md border bg-brand-ember px-3.5 py-2.5 font-body text-lg text-brand-cream placeholder:text-brand-parchment/50 ' +
  'transition-colors focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  /** Sits level with the label, on the right (the forgot-password link). */
  aside?: ReactNode
  /** Mark the field invalid without printing the message (a PasswordRule below says it). */
  quietError?: boolean
}

const Field = forwardRef<HTMLInputElement, FieldProps>(({ id, label, error, aside, quietError, type, ...props }, ref) => {
  const isPassword = type === 'password'
  const [shown, setShown] = useState(false)
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-body text-base text-brand-cream">{label}</label>
        {aside}
      </div>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={isPassword && shown ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error && !quietError ? `${id}-error` : undefined}
          className={`${fieldClass} ${isPassword ? 'pr-12' : ''} ${error ? 'border-[#D9705F]' : 'border-brand-gold-muted/50'}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            aria-pressed={shown}
            className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-r-md text-brand-parchment hover:text-brand-cream focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-gold"
          >
            {shown ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && !quietError && <p id={`${id}-error`} className="mt-1.5 text-sm text-[#E8A093]">{error}</p>}
    </div>
  )
})
Field.displayName = 'Field'

function Submit({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="w-full cursor-pointer rounded-sm border border-brand-gold-muted bg-brand-gold px-5 py-3 font-display text-base uppercase tracking-wider text-brand-ember shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_8px_rgba(0,0,0,0.35)] transition-all hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-cream disabled:cursor-default disabled:opacity-60"
    >
      {children}
    </button>
  )
}

function TextButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer rounded-sm text-brand-gold underline decoration-brand-gold-muted underline-offset-4 hover:text-brand-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold disabled:cursor-default disabled:text-brand-parchment disabled:no-underline"
    >
      {children}
    </button>
  )
}

function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-7">
      <h1 className="font-display text-4xl leading-tight text-brand-cream">{title}</h1>
      {children && <p className="mt-2 text-lg leading-relaxed text-brand-parchment">{children}</p>}
    </header>
  )
}

function Alert({ tone, children }: { tone: 'error' | 'success'; children: ReactNode }) {
  const toneClass = tone === 'error'
    ? 'border-[#D9705F]/50 bg-[#D9705F]/10 text-[#F0B4A8]'
    : 'border-brand-gold-muted/60 bg-brand-gold/10 text-brand-cream'
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`mb-5 rounded-md border px-3.5 py-2.5 text-base ${toneClass}`}>{children}</div>
}

/** Live check under a new-password field, so the rule is visible before the form is sent. */
function PasswordRule({ value, invalid }: { value: string; invalid?: boolean }) {
  const met = value.length >= MIN_PASSWORD_LENGTH
  const tone = met ? 'text-brand-gold' : invalid ? 'text-[#E8A093]' : 'text-brand-parchment'
  return (
    <p role={invalid && !met ? 'alert' : undefined} className={`mt-1.5 flex items-center gap-1.5 text-sm ${tone}`}>
      <Check size={14} className={met ? '' : 'opacity-30'} aria-hidden="true" />
      At least {MIN_PASSWORD_LENGTH} characters
    </p>
  )
}

// ── Screens ──

export function LoginForm() {
  const { signIn, signUp, needsPasswordSetup, setPassword, resetPassword, resendConfirmation } = useAuth()
  const [mode, setMode] = useState<Mode>('signin')
  const [sent, setSent] = useState<Sent | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  /** Set when sign-in fails because the address was never confirmed; offers a resend. */
  const [unconfirmed, setUnconfirmed] = useState<string | null>(null)

  // Seconds until another email can be requested
  const [resendWait, setResendWait] = useState(0)
  useEffect(() => {
    if (resendWait <= 0) return
    const t = setTimeout(() => setResendWait((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [resendWait])

  const credentials = useForm<Credentials>({
    resolver: zodResolver(mode === 'signup' ? signUpSchema : signInSchema),
  })
  const reset = useForm<{ email: string }>({ resolver: zodResolver(resetSchema) })
  const newPassword = useForm<{ password: string }>({ resolver: zodResolver(newPasswordSchema) })
  const typedPassword = useWatch({ control: credentials.control, name: 'password' }) ?? ''
  const typedNewPassword = useWatch({ control: newPassword.control, name: 'password' }) ?? ''

  function go(next: Mode) {
    setMode(next)
    setSent(null)
    setError(null)
    setNotice(null)
    setUnconfirmed(null)
    credentials.clearErrors()
    if (next === 'reset') reset.setValue('email', credentials.getValues('email') ?? '')
  }

  async function onCredentials(data: Credentials) {
    setError(null)
    setNotice(null)
    setUnconfirmed(null)
    try {
      if (mode === 'signup') {
        await signUp(data.email, data.password)
        setSent({ kind: 'confirm', email: data.email })
        setResendWait(RESEND_COOLDOWN_SECONDS)
      } else {
        await signIn(data.email, data.password)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (/not confirmed/i.test(message)) {
        setError('This email address has not been confirmed yet. Open the link we emailed you, or send a new one.')
        setUnconfirmed(data.email)
      } else if (/invalid login credentials/i.test(message)) {
        setError('That email and password do not match an account.')
      } else {
        setError(friendlyAuthError(err, mode === 'signup' ? 'Could not create the account' : 'Could not sign in'))
      }
    }
  }

  async function onReset(data: { email: string }) {
    setError(null)
    try {
      await resetPassword(data.email)
      setSent({ kind: 'reset', email: data.email })
      setResendWait(RESEND_COOLDOWN_SECONDS)
    } catch (err) {
      setError(friendlyAuthError(err, 'Could not send the reset link'))
    }
  }

  async function onResend(target: Sent) {
    if (resendWait > 0) return
    setError(null)
    setNotice(null)
    setResendWait(RESEND_COOLDOWN_SECONDS)
    try {
      if (target.kind === 'confirm') await resendConfirmation(target.email)
      else await resetPassword(target.email)
      setNotice('Sent again. Check your spam folder too.')
    } catch (err) {
      setError(friendlyAuthError(err, 'Could not send the email'))
    }
  }

  async function onNewPassword(data: { password: string }) {
    setError(null)
    try {
      await setPassword(data.password)
    } catch (err) {
      setError(friendlyAuthError(err, 'Could not save the password'))
    }
  }

  const alerts = (
    <>
      {error && <Alert tone="error">{error}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}
    </>
  )
  const resendLabel = resendWait > 0 ? `Send again in ${resendWait}s` : 'Send it again'

  // Arrived from a reset (or invite) link: the only thing to do is choose a password.
  if (needsPasswordSetup) {
    return (
      <AuthLayout>
        <Heading title="Choose a new password">You will be signed in as soon as it is saved.</Heading>
        {alerts}
        <form onSubmit={newPassword.handleSubmit(onNewPassword)} className="space-y-5" noValidate>
          <div>
            <Field
              id="new-password"
              label="New password"
              type="password"
              autoComplete="new-password"
              autoFocus
              error={newPassword.formState.errors.password?.message}
              quietError
              {...newPassword.register('password')}
            />
            <PasswordRule value={typedNewPassword} invalid={!!newPassword.formState.errors.password} />
          </div>
          <Submit busy={newPassword.formState.isSubmitting}>
            {newPassword.formState.isSubmitting ? 'Saving…' : 'Save password'}
          </Submit>
        </form>
      </AuthLayout>
    )
  }

  if (sent) {
    return (
      <AuthLayout>
        <MailCheck size={40} strokeWidth={1.5} className="mb-5 text-brand-gold" aria-hidden="true" />
        <Heading title="Check your email">
          {sent.kind === 'confirm' ? (
            <>We sent a confirmation link to <span className="break-all text-brand-cream">{sent.email}</span>. Open it to finish creating your account.</>
          ) : (
            <>If <span className="break-all text-brand-cream">{sent.email}</span> has a Squire account, a link to choose a new password is on its way.</>
          )}
        </Heading>
        {alerts}
        <div className="space-y-3 text-lg text-brand-parchment">
          <p>Nothing after a minute? <TextButton onClick={() => onResend(sent)} disabled={resendWait > 0}>{resendLabel}</TextButton></p>
          <p>Wrong address? <TextButton onClick={() => go(sent.kind === 'confirm' ? 'signup' : 'reset')}>Use a different one</TextButton></p>
          <p className="pt-4"><TextButton onClick={() => go('signin')}>Back to sign in</TextButton></p>
        </div>
      </AuthLayout>
    )
  }

  if (mode === 'reset') {
    return (
      <AuthLayout>
        <Heading title="Reset your password">Enter the email you signed up with and we will send a link to choose a new one.</Heading>
        {alerts}
        <form onSubmit={reset.handleSubmit(onReset)} className="space-y-5" noValidate>
          <Field
            id="reset-email"
            label="Email"
            type="email"
            autoComplete="email"
            autoFocus
            error={reset.formState.errors.email?.message}
            {...reset.register('email')}
          />
          <Submit busy={reset.formState.isSubmitting}>{reset.formState.isSubmitting ? 'Sending…' : 'Send reset link'}</Submit>
        </form>
        <p className="mt-7 text-lg"><TextButton onClick={() => go('signin')}>Back to sign in</TextButton></p>
      </AuthLayout>
    )
  }

  const isSignUp = mode === 'signup'
  const busy = credentials.formState.isSubmitting
  return (
    <AuthLayout>
      {isSignUp
        ? <Heading title="Create your account">Free to use. One account covers playing and running games.</Heading>
        : <Heading title="Welcome back">Sign in to pick up where your party left off.</Heading>}
      {alerts}
      {unconfirmed && (
        <p className="mb-5 text-lg">
          <TextButton onClick={() => onResend({ kind: 'confirm', email: unconfirmed })} disabled={resendWait > 0}>
            {resendWait > 0 ? `Send again in ${resendWait}s` : 'Send a new confirmation email'}
          </TextButton>
        </p>
      )}
      <form onSubmit={credentials.handleSubmit(onCredentials)} className="space-y-5" noValidate>
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={credentials.formState.errors.email?.message}
          {...credentials.register('email')}
        />
        <div>
          <Field
            id="password"
            label="Password"
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            error={credentials.formState.errors.password?.message}
            quietError={isSignUp}
            aside={!isSignUp && <span className="text-base"><TextButton onClick={() => go('reset')}>Forgot password?</TextButton></span>}
            {...credentials.register('password')}
          />
          {isSignUp && <PasswordRule value={typedPassword} invalid={!!credentials.formState.errors.password} />}
        </div>
        <Submit busy={busy}>
          {isSignUp ? (busy ? 'Creating account…' : 'Create account') : (busy ? 'Signing in…' : 'Sign in')}
        </Submit>
      </form>
      <p className="mt-7 text-lg text-brand-parchment">
        {isSignUp ? 'Already have an account? ' : 'New to Squire? '}
        <TextButton onClick={() => go(isSignUp ? 'signin' : 'signup')}>{isSignUp ? 'Sign in' : 'Create an account'}</TextButton>
      </p>
    </AuthLayout>
  )
}
