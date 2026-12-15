import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Wand2, HeartPulse, Sparkles, Users, BookOpen, Scroll } from 'lucide-react'
import { MarketingLayout } from '@/components/marketing/MarketingLayout'
import { Crest } from '@/components/brand/Logo'
import { IntroOverlay } from '@/components/marketing/IntroOverlay'
import { ctaClassLg, ghostClassLg } from '@/components/marketing/styles'
import { usePageMeta } from '@/hooks/usePageMeta'

const SLOGAN = 'Every hero needs a Squire.'

// Site copy: "Onsquire Website Reformation" (team doc, Nov 2026).
const SUBHEADER =
  'Build your character with Squire. He will track every number and remind you of all the rules, so you can focus on the story. Squire uses the fully updated 2024 ruleset.'

const FEATURES = [
  { icon: Wand2, title: 'Character builder', body: 'Character creation with the 2024 ruleset, guiding you through your species, class, background, feats, spells, and equipment.' },
  { icon: HeartPulse, title: 'A living character sheet', body: 'All aspects of your character — HP, conditions, spell slots, and inventory — always current and ready.' },
  { icon: Sparkles, title: 'Echo, your AI assistant', body: 'Ask Echo anything about your character, about rules, about items, and it’ll give you quick and efficient answers.' },
  { icon: Users, title: 'Game Master tools', body: 'Help streamline your game with a campaign hub, XP tracker, shareable lore, and live campaign chat.' },
  { icon: BookOpen, title: 'Built for 2024', body: 'Accurate to the 2024 Player’s Handbook rules, with the new species, origin feats, weapon mastery, and the current spell list.' },
  { icon: Scroll, title: 'Spells and gear, sorted', body: 'Prepared spells, slot tracking, and the 2024 spell list a search away. Magic items, charges, and attunement handled for you.' },
]

const PILLARS = [
  { title: 'For players', body: 'Let Squire keep track of all the details. You just focus on building your character and getting in character.' },
  { title: 'For Game Masters', body: 'Use our campaign hub for all your Game Master needs. Run your table. Track your players. Reveal your lore on your terms.' },
  { title: 'Meet Echo', body: 'Your very own AI assistant who will never tell you what to do, but he will give you the information for you to make the decision.' },
]

export function LandingPage() {
  usePageMeta('Squire — Every Hero Needs a Squire', SUBHEADER)

  // First-visit intro (once per browser session): the brand logo reveal, which swipes up to
  // reveal the site. Skipped under reduced motion or if already seen this session.
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return !reduced && !sessionStorage.getItem('squire_intro_seen')
  })
  useEffect(() => {
    if (!showIntro) return
    sessionStorage.setItem('squire_intro_seen', '1')
    document.body.style.overflow = 'hidden' // lock scroll behind the overlay
    return () => { document.body.style.overflow = '' }
  }, [showIntro])
  const endIntro = () => setShowIntro(false)

  return (
    <MarketingLayout>
      {showIntro && <IntroOverlay onDone={endIntro} />}
      {/* ── Hero (ember, candlelit) ── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 90% at 50% 28%, #1A1409 0%, #140f07 42%, #0F0B05 100%)' }} />
        <div
          className="pointer-events-none absolute left-1/2 top-[10%] h-[560px] w-[560px] -translate-x-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(201,164,74,.26), rgba(201,164,74,0) 62%)' }}
        />
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(120% 100% at 50% 40%, transparent 55%, rgba(0,0,0,.55) 100%)' }} />

        <div className="relative mx-auto flex min-h-[86vh] max-w-4xl flex-col items-center justify-center px-6 py-24 text-center">
          <div className="mkt-rise mb-6">
            <Crest className="h-32 w-32 text-brand-gold sm:h-36 sm:w-36" />
          </div>
          <p className="mkt-rise mb-4 font-mono text-xs uppercase tracking-[0.42em] text-brand-gold" style={{ animationDelay: '.05s' }}>
            5E Compatible · 2024 Rules
          </p>
          <h1 className="mkt-rise font-display text-5xl leading-[1.05] text-brand-cream sm:text-7xl" style={{ animationDelay: '.1s' }}>
            {SLOGAN}
          </h1>
          <p className="mkt-rise mt-6 max-w-xl text-lg leading-relaxed text-brand-parchment" style={{ animationDelay: '.26s' }}>
            {SUBHEADER}
          </p>
          <div className="mkt-rise mt-9 flex flex-wrap justify-center gap-4" style={{ animationDelay: '.34s' }}>
            <Link to="/login" className={ctaClassLg}>Log in / Sign up</Link>
            <a href="#features" className={ghostClassLg}>See what it does</a>
          </div>
        </div>
      </section>

      {/* ── What is Squire (cream) ── */}
      <section className="bg-brand-cream-200 px-6 py-20 text-brand-ember shadow-[inset_0_14px_30px_rgba(0,0,0,0.35)]">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.34em] text-brand-gold-deep">What is Squire</p>
          <h2 className="mt-2 font-display text-3xl text-brand-ember sm:text-4xl">Your party&apos;s second in command.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-brand-leather">
            Your heroic character goes to fight the evil final boss, and you don&apos;t know what your character does.
            Squire is your partner in crime, sidekick, accomplice, and wingman. He will be by your side — leave the
            math, rules, and details to be tracked by Squire so you can focus on your adventure, casting spells like
            FIREBALL and swinging hammers and axes.
          </p>
        </div>
        <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title} className="rounded-lg border border-brand-gold-muted/35 bg-brand-cream p-6 text-center shadow-[0_4px_12px_rgba(0,0,0,0.12)]">
              <h3 className="font-display text-xl text-brand-ember">{p.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-brand-ink-soft">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Feature grid (cream) ── */}
      <section id="features" className="bg-brand-cream px-6 py-20 text-brand-ember">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.34em] text-brand-gold-deep">What it does</p>
          <h2 className="mt-2 font-display text-3xl text-brand-ember sm:text-4xl">Everything at the table, all here.</h2>
        </div>
        <div className="mx-auto mt-12 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-xl border border-brand-gold-muted/35 bg-brand-cream-50 p-6 shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-transform hover:-translate-y-1">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-brand-gold/15 text-brand-gold-deep">
                <Icon size={22} />
              </div>
              <h3 className="font-display text-xl text-brand-ember">{title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-brand-ink-soft">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Differentiator band (ember) ── */}
      <section className="relative overflow-hidden bg-brand-ember px-6 py-20 text-center">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'radial-gradient(circle, rgba(201,164,74,.14), transparent 60%)' }} />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="font-display text-3xl text-brand-cream sm:text-4xl">Keep the game moving.</h2>
          <p className="mt-5 text-lg leading-relaxed text-brand-parchment">
            No flipping through books mid-turn. No recalculating your AC every time you swap armor. No forgetting
            the spell you prepared. Squire keeps the numbers honest and the rules current, so the story never stalls
            on paperwork.
          </p>
        </div>
      </section>

      {/* ── Beta CTA (cream) ── */}
      <section className="bg-brand-cream-200 px-6 py-20 text-center text-brand-ember">
        <div className="mx-auto max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.34em] text-brand-gold-deep">Now in beta</p>
          <h2 className="mt-2 font-display text-3xl text-brand-ember sm:text-4xl">Take Squire to your next session.</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-brand-leather">
            During our beta, you can create an account for free! Good luck on your adventures!
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/login" className={ctaClassLg}>Log in / Sign up</Link>
            <Link to="/beta" className="inline-block rounded-sm border border-brand-leather/50 px-5 py-2.5 font-display text-sm uppercase tracking-wider text-brand-leather transition-colors hover:border-brand-ember hover:text-brand-ember sm:px-7 sm:py-3.5 sm:text-base">
              Read the FAQ
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  )
}
