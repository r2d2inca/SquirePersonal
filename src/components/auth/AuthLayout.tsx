import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Crest, Wordmark } from '@/components/brand/Logo'

const ABILITIES = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']

/**
 * A character sheet with nothing written on it yet: the thing a new account is for.
 * Hand-built in the same cream-card style as the Features page vignettes (no screenshots).
 */
function BlankSheet() {
  return (
    <div
      aria-hidden="true"
      className="auth-sheet relative w-full max-w-[400px] rounded-2xl border border-brand-gold-muted/40 bg-brand-cream-50 p-6 shadow-[0_30px_70px_rgba(0,0,0,0.55)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-ink-soft">Character name</div>
          <div className="mt-3 h-px w-full border-b border-dashed border-brand-gold-muted/70" />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['Species', 'Class', 'Background'].map((slot) => (
              <span key={slot} className="rounded-full border border-dashed border-brand-gold-muted/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-ink-soft">
                {slot}
              </span>
            ))}
          </div>
        </div>
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-leather shadow-[0_4px_10px_rgba(0,0,0,0.3)]">
          <Crest className="h-9 w-9 text-brand-gold" />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-6 gap-1.5">
        {ABILITIES.map((ability) => (
          <div key={ability} className="rounded-lg border border-brand-gold-muted/35 bg-brand-cream px-1 py-2 text-center">
            <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-brand-ink-soft">{ability}</div>
            <div className="font-display text-lg leading-tight text-brand-gold-muted/60">–</div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-ink-soft">Hit points</span>
        <span className="font-mono text-[11px] text-brand-ink-soft">– / –</span>
      </div>
      <div className="mt-1.5 h-2 rounded-full bg-brand-cream-200" />

      <div className="mt-5 flex items-center justify-between rounded-xl border border-brand-gold-muted/35 bg-brand-cream px-3 py-2">
        <span className="text-[14px] text-brand-ember">Level 1</span>
        <span className="font-mono text-[11px] text-brand-gold-deep">0 XP</span>
      </div>
    </div>
  )
}

/**
 * Shell for the sign-in screens. Fixed ember palette like the marketing site, so it looks the
 * same whatever in-app theme the browser last used. The brand panel drops away below `lg`.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-ember text-brand-cream lg:grid lg:grid-cols-[minmax(0,11fr)_minmax(0,10fr)]">
      <style>{`
        @keyframes auth-settle { from { opacity: 0; transform: translateY(18px) rotate(-5deg); } to { opacity: 1; transform: rotate(-2.5deg); } }
        .auth-sheet { transform: rotate(-2.5deg); animation: auth-settle .9s cubic-bezier(.2,.8,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .auth-sheet { animation: none; } }
      `}</style>

      <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(110% 80% at 45% 48%, #1A1409 0%, #140f07 45%, #0F0B05 100%)' }} />
        <div
          className="pointer-events-none absolute left-[45%] top-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(201,164,74,.22), rgba(201,164,74,0) 62%)' }}
        />
        <Link to="/" className="relative self-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold" aria-label="Squire home">
          <Wordmark />
        </Link>
        <div className="relative flex flex-1 items-center justify-center py-10">
          <BlankSheet />
        </div>
        <p className="relative max-w-md font-display text-3xl leading-tight text-brand-cream">
          Every hero needs a Squire.
          <span className="mt-3 block font-body text-lg leading-relaxed text-brand-parchment">
            Your sheet starts empty. Squire keeps every number on it right from then on.
          </span>
        </p>
      </aside>

      <main className="flex min-h-screen flex-col bg-brand-leather px-6 py-8 sm:px-10 lg:border-l lg:border-brand-gold-muted/25 lg:px-16">
        <Link to="/" className="self-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold lg:hidden" aria-label="Squire home">
          <Wordmark crestClassName="w-8 h-8 text-brand-gold" textClassName="text-xl text-brand-cream" />
        </Link>
        <div className="flex flex-1 items-center">
          <div className="mx-auto w-full max-w-[400px] py-10">{children}</div>
        </div>
      </main>
    </div>
  )
}
