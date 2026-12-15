import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Wand2, HeartPulse, Scroll, Sparkles, Users, FlaskConical, Crown } from 'lucide-react'
import { MarketingLayout } from '@/components/marketing/MarketingLayout'
import { MarketingPageHeader } from '@/components/marketing/MarketingPageHeader'
import { Crest } from '@/components/brand/Logo'
import { ctaClassLg } from '@/components/marketing/styles'
import { usePageMeta } from '@/hooks/usePageMeta'

const ECHO = 'var(--color-brand-gold-deep)'
const CONTACT_EMAIL = 'info@onsquire.com'
// HP-bar fills stay inside the brand palette: full = gold, mid = muted gold, low = the app's warm health red.
const HP_HIGH = '#C9A44A', HP_MID = '#8B7032', HP_LOW = '#8b2d2d'

/** HP-bar fill by remaining percent: gold (high) → muted gold (mid) → red (low). */
function hpColor(pct: number) {
  return pct > 60 ? HP_HIGH : pct >= 30 ? HP_MID : HP_LOW
}

function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-brand-gold-muted/35 bg-brand-cream-50 p-5 shadow-[0_10px_30px_rgba(0,0,0,0.14)]">{children}</div>
}
function Muted({ children }: { children: ReactNode }) {
  return <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-ink-soft">{children}</div>
}
function HpBar({ pct }: { pct: number }) {
  return <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-cream-200"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: hpColor(pct) }} /></div>
}
function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-full border border-brand-gold-muted/35 bg-brand-cream-50 px-3 py-1.5 font-mono text-xs text-brand-leather">{children}</span>
}
function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded bg-brand-gold/15 px-2 py-0.5 font-display text-[11px] uppercase tracking-wider text-brand-gold-deep">{children}</span>
}
function Pip({ filled }: { filled: boolean }) {
  return <i className={`h-3.5 w-3.5 rounded-full border-[1.5px] border-brand-gold ${filled ? 'bg-brand-gold' : ''}`} />
}

// ── vignettes ──
const STEPS = ['Species', 'Class', 'Background', 'Abilities', 'Skills', 'Feats', 'Mastery', 'Equipment', 'Spells', 'Review']
const SPECIES = [['Dragonborn', 'Medium · 30 ft'], ['Dwarf', 'Medium · 30 ft'], ['Elf', 'Medium · 30 ft'], ['Goliath', 'Medium · 35 ft'], ['Human', 'Medium or Small · 30 ft'], ['Tiefling', 'Medium or Small · 30 ft']]
function BuilderVignette() {
  return (
    <Card>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {STEPS.map((st, i) => (
          <span key={st} className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${i === 0 ? 'bg-brand-gold text-brand-ember' : 'border border-brand-gold-muted/35 text-brand-ink-soft'}`}>{st}</span>
        ))}
      </div>
      <Muted>Choose your species</Muted>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SPECIES.map(([name, meta]) => (
          <div key={name} className={`rounded-xl border bg-brand-cream px-3 py-2.5 ${name === 'Goliath' ? 'border-brand-gold shadow-[inset_0_0_0_1px_var(--color-brand-gold)]' : 'border-brand-gold-muted/35'}`}>
            <div className="font-display text-[15px] text-brand-ember">{name}</div>
            <div className="font-mono text-[10px] text-brand-ink-soft">{meta}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <Tag>Start at level 1–20</Tag>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-ink-soft">Step 1 of 10</span>
      </div>
    </Card>
  )
}

function SheetVignette() {
  return (
    <Card>
      <div className="mb-4 grid grid-cols-3 gap-2.5">
        {[['AC', '18'], ['Speed', '30'], ['Init', '+3']].map(([lbl, val]) => (
          <div key={lbl} className="rounded-xl border border-brand-gold-muted/35 bg-brand-cream p-2.5 text-center">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-ink-soft">{lbl}</div>
            <div className="font-display text-2xl leading-none text-brand-ember">{val}</div>
          </div>
        ))}
      </div>
      <Muted>Hit Points</Muted>
      <div className="mt-1 flex items-center justify-between">
        <span className="font-mono text-[13px] text-brand-leather">37 / 44</span>
        <Tag>+5 temp</Tag>
      </div>
      <HpBar pct={84} />
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        <Tag>Concentration: Bless</Tag>
        <Tag>Frightened</Tag>
        <Tag>Heroic Inspiration</Tag>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl border border-brand-gold-muted/35 bg-brand-cream px-3 py-2">
        <span className="text-[13px] text-brand-ember">Took 12 damage while concentrating</span>
        <span className="font-mono text-[11px] text-brand-gold-deep">CON save DC 10</span>
      </div>
    </Card>
  )
}

const SLOTS: [string, number, number][] = [['1st', 4, 3], ['2nd', 3, 3], ['3rd', 3, 2], ['4th', 2, 1]]
function SpellsVignette() {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <Muted>Spell slots</Muted>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-ink-soft">4 / 12 prepared</span>
      </div>
      <div className="flex flex-col gap-2">
        {SLOTS.map(([lvl, total, left]) => (
          <div key={lvl} className="flex items-center gap-3">
            <span className="w-8 font-mono text-[11px] uppercase text-brand-ink-soft">{lvl}</span>
            <span className="flex gap-1.5">{Array.from({ length: total }, (_, i) => <Pip key={i} filled={i < left} />)}</span>
            <span className="ml-auto font-mono text-[11px] text-brand-leather">{left}/{total}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {[['Bless', 'Conc.', 'Lvl 1'], ['Shield', 'Reaction', 'Lvl 1'], ['Aura of Vitality', 'Conc.', 'Lvl 3']].map(([name, a, b]) => (
          <div key={name} className="flex items-center justify-between rounded-xl border border-brand-gold-muted/35 bg-brand-cream px-3 py-2">
            <span className="text-[15px] text-brand-ember">{name}</span>
            <span className="flex gap-1.5"><Tag>{a}</Tag><Tag>{b}</Tag></span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-[13px] text-brand-leather">Attunement</span>
        <span className="flex items-center gap-1.5"><Pip filled /><Pip filled /><Pip filled={false} /><span className="ml-1 font-mono text-[11px] text-brand-ink-soft">2 / 3</span></span>
      </div>
    </Card>
  )
}

// A real exchange: Echo's own answer to this question (2026-12-14, Fighter with a longsword).
function EchoVignette() {
  return (
    <Card>
      <div className="flex flex-col gap-3">
        <div className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-brand-leather px-4 py-2.5 text-[15px] text-brand-cream">
          What does Sap do when I hit with my longsword?
        </div>
        <div className="max-w-[92%] self-start rounded-2xl rounded-bl-sm border border-brand-gold-muted/35 bg-brand-cream px-4 py-2.5 text-[15px] text-brand-ember">
          <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: ECHO }}><Sparkles size={11} /> Echo</div>
          Sap is a Weapon Mastery property: when you hit a creature with the Longsword, that creature has Disadvantage on its next attack roll before the start of your next turn.
        </div>
      </div>
    </Card>
  )
}

const PARTY = [
  { name: 'Theodore Fairbrook', meta: 'Human Wizard · Lvl 16', pct: 38 },
  { name: 'Falkar Ergot', meta: 'Goliath Paladin · Lvl 15', pct: 58 },
  { name: 'Figras Orcsblade', meta: 'Dwarf Barbarian · Lvl 15', pct: 92 },
  { name: 'Veil Harmona', meta: 'Tiefling Bard · Lvl 15', pct: 65 },
  { name: 'Bink Darkbottom', meta: 'Gnome Monk · Lvl 15', pct: 22 },
]
function PartyVignette() {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <Muted>Party overview</Muted>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-brand-gold-deep"><Crown size={11} /> DM</span>
      </div>
      <div className="flex flex-col gap-2">
        {PARTY.map((c) => (
          <div key={c.name} className="rounded-xl border border-brand-gold-muted/35 bg-brand-cream px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[15px] text-brand-ember">{c.name}</span>
              <span className="font-mono text-[10px] text-brand-ink-soft">{c.meta}</span>
            </div>
            <HpBar pct={c.pct} />
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Tag>Lore: everyone</Tag>
        <Tag>Lore: 2 players</Tag>
        <Tag>Lore: hidden</Tag>
      </div>
    </Card>
  )
}

// Screenshots were tried and dropped (2026-11-18): the hand-built vignettes stay on-brand.
const SECTIONS: { icon: typeof Wand2; title: string; blurb: string; chips: string[]; visual: ReactNode }[] = [
  {
    icon: Wand2,
    title: 'Build your character',
    blurb: 'A guided 2024 builder that walks you from species to spells. Squire fills in the numbers as you go, so your first sheet is right the first time.',
    chips: ['Species', 'Class & subclass', 'Background', 'Origin feats', 'Weapon mastery', 'Starting equipment', 'Start at any level'],
    visual: <BuilderVignette />,
  },
  {
    icon: HeartPulse,
    title: 'A sheet that plays along',
    blurb: 'Take damage, swap armor, cast Bless: the sheet keeps up. Conditions change your stats, concentration asks for its save, and Level Up lights up the moment you’ve earned it.',
    chips: ['Live HP & temp HP', 'AC from your armor', 'Conditions & buffs', 'Concentration prompts', 'Death saves', 'Short & long rests', 'Click-to-roll (adv / dis)', 'Heroic Inspiration', 'Dice roller', 'Light & dark themes'],
    visual: <SheetVignette />,
  },
  {
    icon: Scroll,
    title: 'Spells and gear, sorted',
    blurb: 'Prepared spells, slot tracking, and the 2024 spell list a search away. Browse magic items, track charges, and let Squire mind the attunement limit.',
    chips: ['Prepared spellcasting', 'Slot tracker', '2024 spell search', 'Magic-item browser', 'Charges & attunement', 'Export to PDF'],
    visual: <SpellsVignette />,
  },
  {
    icon: Sparkles,
    title: 'Meet Echo',
    blurb: 'Your very own rules-savvy assistant. Echo reads your sheet, your spells, and your items, and answers in plain language: what you can do right now, not a lecture.',
    chips: ['Reads your sheet', 'Knows your items', 'Plain-language rules', 'Session recaps', 'DM mode'],
    visual: <EchoVignette />,
  },
  {
    icon: Users,
    title: 'Run the table',
    blurb: 'One hub for the whole campaign. Invite your party with a code, keep an eye on their HP and XP, and reveal lore when the story’s ready: to everyone, a few players, or no one yet.',
    chips: ['Invite codes', 'Party overview', 'Award XP', 'Lore visibility', 'Live campaign chat', 'Quests', 'Session recaps', 'Bestiary & custom NPCs', 'DM notes'],
    visual: <PartyVignette />,
  },
]

// Built and flagged off for launch (see src/lib/flags.ts); listed honestly rather than advertised.
const IN_TESTING = ['Multiclassing', 'Character import (PDF & Squire file)', 'Combat tracker & battle maps']

export function FeaturesPage() {
  usePageMeta('Features — Squire', 'Everything Squire does for players and Game Masters: the 2024 character builder, a living sheet, spells and gear, the Echo AI assistant, and campaign tools.')

  return (
    <MarketingLayout>
      <MarketingPageHeader
        eyebrow="Features"
        title="One companion, the whole campaign."
        subtitle="From the first character to the final boss — Squire runs the numbers, the rules, and the table, so the story keeps moving."
      />

      <div className="bg-brand-cream text-brand-ember">
        {SECTIONS.map(({ icon: Icon, title, blurb, chips, visual }, i) => (
          <div key={title}>
            {i > 0 && (
              <div className="mx-auto flex max-w-5xl items-center gap-4 px-6">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent via-brand-gold-muted/50 to-transparent" />
                <Crest className="h-6 w-6 text-brand-leather" fill="var(--color-brand-cream)" />
                <span className="h-px flex-1 bg-gradient-to-r from-transparent via-brand-gold-muted/50 to-transparent" />
              </div>
            )}
            <section className={i % 2 === 1 ? 'bg-brand-cream-200' : ''}>
              <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-16 md:grid-cols-2">
                <div className={i % 2 === 1 ? 'md:order-2' : ''}>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold-deep"><Icon size={24} /></div>
                  <h2 className="font-display text-2xl text-brand-ember sm:text-3xl">{title}</h2>
                  <p className="mt-2 text-[16px] leading-relaxed text-brand-ink-soft">{blurb}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {chips.map((c) => <Chip key={c}>{c}</Chip>)}
                  </div>
                </div>
                <div className={i % 2 === 1 ? 'md:order-1' : ''}>{visual}</div>
              </div>
            </section>
          </div>
        ))}

        {/* In testing: built, flagged off for launch */}
        <section className="bg-brand-cream-200 px-6 py-12">
          <div className="mx-auto flex max-w-5xl flex-col items-start gap-4 rounded-2xl border border-brand-gold-muted/35 bg-brand-cream-50 px-6 py-5 sm:flex-row sm:items-center">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-gold/15 text-brand-gold-deep"><FlaskConical size={20} /></span>
            <div className="flex-1">
              <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand-gold-deep">In testing with our beta group</div>
              <p className="mt-1 text-[15px] leading-relaxed text-brand-ink-soft">
                Built and being tested, not switched on yet. They go live as they clear.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {IN_TESTING.map((f) => <Chip key={f}>{f}</Chip>)}
            </div>
          </div>
        </section>
      </div>

      <section className="bg-brand-ember px-6 py-16 text-center">
        <h2 className="font-display text-3xl text-brand-cream">Ready to try it?</h2>
        <div className="mt-6"><Link to="/login" className={ctaClassLg}>Log in / Sign up</Link></div>
        <p className="mt-6 text-sm text-brand-parchment">
          Questions? <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2 hover:text-brand-gold">{CONTACT_EMAIL}</a>
        </p>
      </section>
    </MarketingLayout>
  )
}
