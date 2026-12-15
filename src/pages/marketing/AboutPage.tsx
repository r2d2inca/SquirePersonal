import { Link } from 'react-router'
import { BookOpen, Swords, Crown, Zap, FileDown, Sparkles } from 'lucide-react'
import { MarketingLayout } from '@/components/marketing/MarketingLayout'
import { MarketingPageHeader } from '@/components/marketing/MarketingPageHeader'
import { Crest } from '@/components/brand/Logo'
import { ctaClassLg } from '@/components/marketing/styles'
import { usePageMeta } from '@/hooks/usePageMeta'

// Site copy: "Onsquire Website Reformation" (team doc, Nov 2026).
const OVERVIEW = 'Squire handles the numbers, the rules, and the table, so your night is about the story, not the paperwork.'

const HIGHLIGHTS = [
  { icon: BookOpen, big: '2024', label: 'Built on the current 5.5e ruleset' },
  { icon: Swords, big: '12', label: 'Classes to play, each with a subclass' },
  { icon: Crown, big: 'Both sides', label: 'Made for players and Game Masters' },
  { icon: Zap, big: 'Real-time', label: 'Live campaign chat and sync' },
  { icon: FileDown, big: 'PDF', label: 'Export your sheet whenever you need paper' },
  { icon: Sparkles, big: 'Echo', label: 'An AI that knows your sheet and the rules' },
]

export function AboutPage() {
  usePageMeta('About — Squire', `Why Squire exists. ${OVERVIEW}`)

  return (
    <MarketingLayout>
      <MarketingPageHeader eyebrow="About" title="Why Squire" subtitle="Built at the table, for the table." />

      <div className="bg-brand-cream">
        {/* statement */}
        <section className="mx-auto max-w-4xl px-6 pb-8 pt-[72px] text-center">
          <h2 className="font-display text-5xl leading-[1.04] text-brand-ember sm:text-6xl">
            Less admin.<br /><span className="text-brand-gold-deep">More adventure.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-brand-ink-soft">{OVERVIEW}</p>
        </section>

        {/* highlights */}
        <section className="mx-auto grid max-w-5xl grid-cols-1 gap-4 px-6 pb-12 pt-8 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, big, label }) => (
            <div key={big} className="flex items-start gap-3.5 rounded-2xl border border-brand-gold-muted/35 bg-brand-cream-50 p-5 shadow-[0_4px_12px_rgba(0,0,0,0.08)]">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold-deep"><Icon size={20} /></span>
              <div>
                <div className="font-display text-2xl leading-none text-brand-ember">{big}</div>
                <div className="mt-1.5 text-sm leading-snug text-brand-ink-soft">{label}</div>
              </div>
            </div>
          ))}
        </section>
      </div>

      {/* showcase: Echo */}
      <section className="bg-brand-cream-200 px-6 py-16">
        <div className="mx-auto grid max-w-5xl items-center gap-11 md:grid-cols-2">
          <div>
            <div className="font-mono text-xs uppercase tracking-[0.28em] text-brand-gold-deep">What that feels like</div>
            <h3 className="mt-2.5 font-display text-3xl text-brand-ember">Answers, not rulebooks.</h3>
            <p className="mt-2.5 text-[17px] leading-relaxed text-brand-leather">
              Nobody wants to stop mid-fight to look something up. Just ask Echo! It knows your character and the
              rules, and tells you what you can do right now.
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-brand-gold-muted/35 bg-brand-cream-50 p-5 shadow-[0_12px_30px_rgba(0,0,0,0.14)]">
            <div className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-brand-leather px-4 py-2.5 text-[15px] text-brand-cream">What can I do right now?</div>
            <div className="max-w-[92%] self-start rounded-2xl rounded-bl-sm border border-brand-gold-muted/35 bg-brand-cream px-4 py-2.5 text-[15px] text-brand-ember">
              <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-gold-deep"><Sparkles size={11} /> Echo</div>
              You have your action, a bonus action, and your reaction left. Your Cloak of the Manta Ray lets you breathe and move underwater — and you can still cast Shield as a reaction from a 1st-level slot if you&apos;re hit.
            </div>
          </div>
        </div>
      </section>

      {/* why we built it */}
      <section className="bg-brand-ember px-6 py-[72px] text-center">
        <Crest className="mx-auto mb-5 h-10 w-10 text-brand-gold" />
        <div className="font-mono text-xs uppercase tracking-[0.42em] text-brand-gold">Why we built it</div>
        <div className="mx-auto mt-4 max-w-2xl space-y-4 text-lg leading-relaxed text-brand-parchment">
          <p>We built Squire at our own table. We love this game, and we got tired of losing half our session to rulebooks and re-adding missed modifiers.</p>
          <p>Everything we tried felt like a spreadsheet. While powerful, it was cold, not fun, and never really built for use in the middle of the session.</p>
          <p>So we made the thing we wanted: a companion that knows the 2024 rules, handles the busywork, and gives the night back to your story.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-cream-200 px-6 py-16 text-center">
        <div className="mb-5 font-display text-2xl text-brand-ember">Every hero needs a Squire.</div>
        <Link to="/login" className={ctaClassLg}>Log in / Sign up</Link>
      </section>
    </MarketingLayout>
  )
}
