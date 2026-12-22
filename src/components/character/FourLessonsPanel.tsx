import type { ReactNode } from 'react'
import { create } from 'zustand'
import { Flame, RotateCcw, Snowflake, Sprout, Wind, Zap } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { abilityModifier, proficiencyBonus } from '@/lib/calculations'
import { getClassLevel, getClassSubclass } from '@/lib/multiclass'
import { useDiceStore, type DiceRoll } from '@/stores/diceStore'
import { playSound } from '@/lib/sound'
import type { Character, CharacterUpdate } from '@/lib/types/database'

const SUBCLASS = 'Warrior of the Four Lessons'

type ArmKey = 'storm' | 'magma' | 'tide' | 'root'

const ARMS: { key: ArmKey; name: string; damage: string; cantrips: string; icon: typeof Zap; effect: (dc: number) => string }[] = [
  { key: 'storm', name: 'Storm Arm', damage: 'Lightning', cantrips: 'Mage Hand, Shocking Grasp', icon: Zap,
    effect: () => "Target can't make Opportunity Attacks until the start of its next turn." },
  { key: 'magma', name: 'Magma Arm', damage: 'Fire', cantrips: 'Produce Flame, Resistance', icon: Flame,
    effect: () => 'If the target is Large or smaller, push it up to 10 feet straight away from you.' },
  { key: 'tide', name: 'Tide Arm', damage: 'Cold', cantrips: 'Mending, Ray of Frost', icon: Snowflake,
    effect: () => 'Target has Disadvantage on its next attack roll before the start of your next turn.' },
  { key: 'root', name: 'Root Arm', damage: 'Piercing', cantrips: 'Guidance, Thorn Whip', icon: Sprout,
    effect: (dc) => `Target makes a DC ${dc} Strength save. On a failure its Speed is 0 until the start of your next turn.` },
]

/**
 * What has happened this turn. Kept outside the component so it survives switching tabs;
 * it is deliberately not saved to the character, since it only matters for one turn.
 */
interface TurnState {
  characterId: string | null
  armsUsed: ArmKey[]
  frozenRiver: boolean
  heronActive: boolean
  log: string[]
  set: (patch: Partial<Omit<TurnState, 'set'>>) => void
}

const useTurnStore = create<TurnState>((set) => ({
  characterId: null,
  armsUsed: [],
  frozenRiver: false,
  heronActive: false,
  log: [],
  set: (patch) => set(patch),
}))

function martialArtsDie(monkLevel: number): number {
  if (monkLevel >= 17) return 12
  if (monkLevel >= 11) return 10
  if (monkLevel >= 5) return 8
  return 6
}

/** Rolls dice into the shared dice history and returns the total. */
function roll(count: number, sides: number, modifier: number, label: string): DiceRoll {
  const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
  const result: DiceRoll = {
    id: crypto.randomUUID(),
    die: `d${sides}`,
    count,
    modifier,
    rolls,
    total: rolls.reduce((a, b) => a + b, 0) + modifier,
    timestamp: Date.now(),
    label,
  }
  useDiceStore.getState().addRoll(result)
  playSound('diceRoll')
  return result
}

function describe(r: DiceRoll): string {
  const mod = r.modifier === 0 ? '' : r.modifier > 0 ? ` + ${r.modifier}` : ` − ${Math.abs(r.modifier)}`
  return `${r.total} (${r.rolls.join(' + ')}${mod})`
}

function Section({ level, title, children }: { level: number; title: string; children: ReactNode }) {
  return (
    <div className="border-t border-parchment-300 pt-3">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h4 className="font-display text-base text-ink-900">{title}</h4>
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-400">Level {level}</span>
      </div>
      {children}
    </div>
  )
}

interface FourLessonsPanelProps {
  character: Character
  onUpdate: (updates: CharacterUpdate) => void
}

/** Click-to-track controls for the Warrior of the Four Lessons monk subclass. */
export function FourLessonsPanel({ character, onUpdate }: FourLessonsPanelProps) {
  const turn = useTurnStore()
  const monkLevel = getClassLevel(character, 'Monk')
  const isFourLessons = getClassSubclass(character, 'Monk') === SUBCLASS || (monkLevel > 0 && character.subclass === SUBCLASS)
  if (!isFourLessons || monkLevel < 3) return null

  // A different character on the sheet starts with a clean turn.
  const fresh = turn.characterId !== character.id
  const armsUsed = fresh ? [] : turn.armsUsed
  const frozenRiver = fresh ? false : turn.frozenRiver
  const heronActive = fresh ? false : turn.heronActive
  const log = fresh ? [] : turn.log

  const die = martialArtsDie(monkLevel)
  const wis = abilityModifier(character.wisdom)
  const prof = proficiencyBonus(character.level)
  const saveDC = 8 + prof + wis
  const spellAttack = prof + wis
  const wisText = wis === 0 ? '' : wis > 0 ? ` + ${wis}` : ` − ${Math.abs(wis)}`

  const focus = character.features.find((f) => f.name === 'Focus Points' || f.name === 'Ki Points')
  const focusLeft = focus ? (focus.usesRemaining ?? focus.usesMax ?? 0) : 0
  const focusMax = focus?.usesMax ?? 0

  function withFocus(delta: number) {
    const next = Math.max(0, Math.min(focusMax, focusLeft + delta))
    return character.features.map((f) =>
      f.name === 'Focus Points' || f.name === 'Ki Points' ? { ...f, usesRemaining: next } : f
    )
  }

  function note(patch: Partial<Omit<TurnState, 'set'>>, line?: string) {
    turn.set({ characterId: character.id, armsUsed, frozenRiver, heronActive, ...patch, log: line ? [line, ...log].slice(0, 6) : log })
  }

  function markArm(key: ArmKey) {
    if (armsUsed.includes(key)) {
      // Clicked by mistake: take it back. Rewards already granted are left alone.
      note({ armsUsed: armsUsed.filter((a) => a !== key) })
      return
    }
    const next = [...armsUsed, key]
    const arm = ARMS.find((a) => a.key === key)!
    const updates: CharacterUpdate = {}
    let line = `${arm.name}: ${arm.effect(saveDC)}`

    if (next.length === 3) {
      const r = roll(1, die, wis, 'In Balance: Temporary HP')
      const gained = Math.max(0, r.total)
      // Temporary Hit Points don't stack; keep whichever pool is larger.
      if (gained > character.temp_hp) updates.temp_hp = gained
      line = `In Balance (three arms): ${describe(r)} Temporary HP${gained > character.temp_hp ? ', applied' : `, kept your current ${character.temp_hp}`}.`
      if (monkLevel >= 17) line += ` Hold the Hill: each creature you choose within 30 feet also gains ${gained}.`
    }
    if (next.length === 4) {
      if (focus && focusLeft < focusMax) {
        updates.features = withFocus(1)
        line = 'In Balance (all four arms): regained 1 Focus Point.'
      } else {
        line = 'In Balance (all four arms): no expended Focus Point to regain.'
      }
    }
    if (Object.keys(updates).length > 0) onUpdate(updates)
    note({ armsUsed: next }, line)
  }

  function newTurn() {
    turn.set({ characterId: character.id, armsUsed: [], frozenRiver: false, heronActive: false, log: [] })
  }

  function spendHeron() {
    if (focusLeft < 1) return
    onUpdate({ features: withFocus(-1) })
    note({ heronActive: true }, `Lesson of the Heron: teleported up to ${monkLevel >= 11 ? 60 : 30} feet. Advantage on your next Unarmed Strike this turn.`)
  }

  function rollHeronDamage() {
    const r = roll(1, die, 0, 'Lesson of the Heron: Lightning')
    note({ heronActive: false }, `Heron strike: ${describe(r)} extra Lightning damage. You can teleport back to where you started.`)
  }

  function spendBurnedForest() {
    if (focusLeft < 2) return
    const damage = roll(3, die, 0, 'Burned Forest: damage')
    const heal = roll(1, die, wis, 'Burned Forest: healing')
    const healed = Math.max(0, heal.total)
    onUpdate({
      features: withFocus(-2),
      current_hp: Math.min(character.max_hp, character.current_hp + healed),
    })
    note({}, `Burned Forest: DC ${saveDC} Dexterity save, ${describe(damage)} Cold, Fire or Lightning damage (${Math.floor(damage.total / 2)} on a success). You and each ally you choose regain ${describe(heal)} HP; yours is applied.`)
  }

  function spendFrozenRiver() {
    if (focusLeft < 1) return
    onUpdate({ features: withFocus(-1) })
    note({ frozenRiver: true }, 'The Frozen River: Patient Defense used. Resistance to Bludgeoning, Piercing and Slashing; you can\'t be moved or knocked Prone until your next turn.')
  }

  const armsLeftForReward = armsUsed.length < 3 ? `${3 - armsUsed.length} more for Temporary HP` : armsUsed.length === 3 ? '1 more to regain a Focus Point' : 'All four used'

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wind size={16} className="text-gold-500" />
          <span className="font-display text-sm uppercase text-ink-500">Warrior of the Four Lessons</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-ink-700">
          <span>Focus {focusLeft}/{focusMax}</span>
          <span>Martial Arts d{die}</span>
          <span>Save DC {saveDC}</span>
        </div>
      </div>

      {/* The Four Arms */}
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h4 className="font-display text-base text-ink-900">The Four Arms</h4>
        <button
          onClick={newTurn}
          className="inline-flex items-center gap-1 rounded-full border border-parchment-400 px-3 py-1 font-display text-xs uppercase tracking-wider text-ink-700 hover:border-gold-500 hover:text-ink-900 cursor-pointer"
        >
          <RotateCcw size={12} /> New turn
        </button>
      </div>
      <p className="mb-2 text-sm text-ink-500">
        When an Unarmed Strike hits, click the arm you use. Each arm works once per turn and costs nothing. {armsLeftForReward}.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {ARMS.map((arm) => {
          const used = armsUsed.includes(arm.key)
          const Icon = arm.icon
          return (
            <button
              key={arm.key}
              onClick={() => markArm(arm.key)}
              aria-pressed={used}
              className={`rounded-lg border-2 p-3 text-left transition-colors cursor-pointer ${
                used ? 'border-parchment-300 bg-parchment-200/60 opacity-60' : 'border-gold-400 bg-gold-100/40 hover:bg-gold-100'
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-display text-sm text-ink-900"><Icon size={14} /> {arm.name}</span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-500">{used ? 'Used' : arm.damage}</span>
              </span>
              <span className="mt-1 block text-xs text-ink-700">{arm.effect(saveDC)}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-ink-500">
        In Balance: the third arm in a turn gives Temporary HP of 1d{die}{wisText}; the fourth also returns 1 Focus Point.
      </p>

      {(frozenRiver || heronActive) && (
        <div className="mt-3 space-y-1 rounded-lg border border-gold-400 bg-gold-100/50 p-2 text-xs text-ink-900">
          {heronActive && <p><strong>Heron:</strong> Advantage on your next Unarmed Strike this turn.</p>}
          {frozenRiver && <p><strong>Frozen River:</strong> Resistance to Bludgeoning, Piercing and Slashing; can't be moved or knocked Prone until your next turn.</p>}
        </div>
      )}

      {log.length > 0 && (
        <ul className="mt-3 space-y-1 rounded-lg bg-parchment-200/60 p-2 text-xs text-ink-700" aria-live="polite">
          {log.map((line, i) => <li key={i} className={i === 0 ? 'text-ink-900' : ''}>{line}</li>)}
        </ul>
      )}

      <div className="mt-4 space-y-3">
        <Section level={3} title="Understanding of the Elements">
          <p className="text-sm text-ink-700">
            Cast one of these in place of one attack of your Attack action. Spell attack +{spellAttack}, save DC {saveDC}.
          </p>
          <ul className="mt-1 grid gap-x-4 text-xs text-ink-700 sm:grid-cols-2">
            {ARMS.map((arm) => <li key={arm.key}><strong>{arm.name}:</strong> {arm.cantrips}</li>)}
          </ul>
        </Section>

        {monkLevel >= 6 && (
          <Section level={6} title="Lesson of the Heron">
            <p className="text-sm text-ink-700">
              Bonus Action: teleport up to {monkLevel >= 11 ? 60 : 30} feet, gain Advantage on your next Unarmed Strike this turn, deal +1d{die} Lightning if it hits, then you can teleport back.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button size="sm" onClick={spendHeron} disabled={focusLeft < 1}>Teleport · 1 Focus</Button>
              <Button size="sm" variant="secondary" onClick={rollHeronDamage}>Strike hit · roll 1d{die}</Button>
            </div>
          </Section>
        )}

        {monkLevel >= 11 && (
          <Section level={11} title="Sir Stilts' Gift">
            <p className="text-sm text-ink-700">
              Always on. Fly Speed {character.speed} ft. and Swim Speed {character.speed} ft., equal to your Speed.
            </p>
          </Section>
        )}

        {monkLevel >= 11 && (
          <Section level={11} title="Lesson of the Burned Forest">
            <p className="text-sm text-ink-700">
              Magic action, 20-foot Emanation. Creatures you choose make a DC {saveDC} Dexterity save and take 3d{die} Cold, Fire or Lightning damage (half on a success). You and allies you choose regain 1d{die}{wisText} HP.
            </p>
            <div className="mt-2">
              <Button size="sm" onClick={spendBurnedForest} disabled={focusLeft < 2}>Release · 2 Focus</Button>
            </div>
          </Section>
        )}

        {monkLevel >= 17 && (
          <Section level={17} title="Lesson of the Frozen Roots">
            <p className="text-sm text-ink-700">
              Always on: Resistance to Cold, Fire and Lightning damage. When In Balance gives you Temporary HP, creatures you choose within 30 feet gain the same amount.
            </p>
            <p className="mt-1 text-sm text-ink-700">
              The Frozen River: when you spend a Focus Point on Patient Defense, you also gain Resistance to Bludgeoning, Piercing and Slashing and can't be moved or knocked Prone until your next turn.
            </p>
            <div className="mt-2">
              <Button size="sm" onClick={spendFrozenRiver} disabled={focusLeft < 1 || frozenRiver}>Patient Defense · 1 Focus</Button>
            </div>
          </Section>
        )}
      </div>
    </Card>
  )
}
