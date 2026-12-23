/**
 * Stat changes from worn magic items: ability scores, saving throws, ability checks and
 * spellcasting numbers. (Armor Class is handled separately by calculateAC via ac_bonus.)
 *
 * Nothing here is saved. The stored character keeps its own scores; the sheet shows the
 * result of applying whatever is equipped or attuned right now, so taking an item off
 * puts the numbers back.
 */

import { ABILITY_SCORES, type AbilityScore } from '@/lib/constants'
import { abilityModifier } from '@/lib/calculations'
import type { Character, InventoryItem } from '@/lib/types/database'

type BonusItem = Pick<InventoryItem, 'name' | 'description' | 'is_equipped' | 'is_attuned'>

interface ItemEffect {
  /** "Your score is N while you wear this" — no effect if the score is already higher. */
  set?: Partial<Record<AbilityScore, number>>
  /** "+N to the score, to a maximum of M". */
  add?: Partial<Record<AbilityScore, { amount: number; max: number }>>
  saves?: number
  checks?: number
  spellAttack?: number
  spellDC?: number
}

export interface ItemBonuses {
  /** Scores after items, for every ability. */
  scores: Record<AbilityScore, number>
  /** Added to every saving throw. */
  saves: number
  /** Added to every ability check (skills included). */
  checks: number
  spellAttack: number
  spellDC: number
  /** One readable line per item that changed something, e.g. "Headband of Intellect: Intelligence 19". */
  notes: string[]
}

const GIANT_BELTS: Record<string, number> = { hill: 21, stone: 23, frost: 23, fire: 25, cloud: 27, storm: 29 }

const IOUN_STONES: Record<string, AbilityScore> = {
  strength: 'strength',
  agility: 'dexterity',
  fortitude: 'constitution',
  intellect: 'intelligence',
  insight: 'wisdom',
  leadership: 'charisma',
}

function normalize(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim()
}

/** Items recognised by name. */
function knownEffect(name: string): ItemEffect | null {
  const n = normalize(name)
  if (n.includes('headband of intellect')) return { set: { intelligence: 19 } }
  if (n.includes('gauntlets of ogre power')) return { set: { strength: 19 } }
  if (n.includes('amulet of health')) return { set: { constitution: 19 } }
  if (n.includes('giant strength')) {
    const kind = Object.keys(GIANT_BELTS).find((k) => n.includes(k))
    if (kind) return { set: { strength: GIANT_BELTS[kind] } }
  }
  if (n.includes('cloak of protection') || n.includes('ring of protection')) return { saves: 1 }
  if (n.includes('stone of good luck') || n.includes('luckstone')) return { saves: 1, checks: 1 }
  if (n.includes('robe of the archmagi')) return { spellAttack: 2, spellDC: 2 }
  if (n.includes('ioun stone')) {
    const kind = Object.keys(IOUN_STONES).find((k) => n.includes(k))
    if (kind) return { add: { [IOUN_STONES[kind]]: { amount: 2, max: 20 } } }
  }
  return null
}

/** Anything else, including homebrew, read from the usual wording in its description. */
function describedEffect(description: string): ItemEffect | null {
  const effect: ItemEffect = {}
  const setMatch = description.matchAll(/\byour (strength|dexterity|constitution|intelligence|wisdom|charisma) score is (\d+)\b/gi)
  for (const m of setMatch) {
    effect.set = { ...effect.set, [m[1].toLowerCase() as AbilityScore]: parseInt(m[2], 10) }
  }
  const saves = description.match(/\+(\d+) bonus to (?:(?:your )?(?:armor class|ac) and )?(?:all )?saving throws/i)
  if (saves) effect.saves = parseInt(saves[1], 10)
  return Object.keys(effect).length > 0 ? effect : null
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Works out what the character's worn items change. Items count when equipped or attuned. */
export function computeItemBonuses(
  base: Record<AbilityScore, number>,
  items: BonusItem[],
): ItemBonuses {
  const scores = { ...base }
  const result: ItemBonuses = { scores, saves: 0, checks: 0, spellAttack: 0, spellDC: 0, notes: [] }
  const seen = new Set<string>()

  const active = items.filter((i) => i.is_equipped || i.is_attuned)
  const effects: { name: string; effect: ItemEffect }[] = []
  for (const item of active) {
    // Two copies of the same item don't stack.
    const key = normalize(item.name)
    if (seen.has(key)) continue
    seen.add(key)
    const effect = knownEffect(item.name) ?? describedEffect(item.description ?? '')
    if (effect) effects.push({ name: item.name, effect })
  }

  // Increases first, then "your score is N", so a fixed score isn't pushed past its number.
  for (const { name, effect } of effects) {
    for (const ability of ABILITY_SCORES) {
      const add = effect.add?.[ability]
      if (!add) continue
      const next = Math.max(scores[ability], Math.min(add.max, scores[ability] + add.amount))
      if (next !== scores[ability]) {
        scores[ability] = next
        result.notes.push(`${name}: ${capitalize(ability)} ${next}`)
      }
    }
  }
  for (const { name, effect } of effects) {
    for (const ability of ABILITY_SCORES) {
      const value = effect.set?.[ability]
      if (value == null || value <= scores[ability]) continue
      scores[ability] = value
      result.notes.push(`${name}: ${capitalize(ability)} ${value}`)
    }
    const parts: string[] = []
    if (effect.saves) { result.saves += effect.saves; parts.push(`+${effect.saves} to saving throws`) }
    if (effect.checks) { result.checks += effect.checks; parts.push(`+${effect.checks} to ability checks`) }
    if (effect.spellAttack) { result.spellAttack += effect.spellAttack; parts.push(`+${effect.spellAttack} to spell attacks`) }
    if (effect.spellDC) { result.spellDC += effect.spellDC; parts.push(`+${effect.spellDC} to spell save DC`) }
    if (parts.length > 0) result.notes.push(`${name}: ${parts.join(', ')}`)
  }
  return result
}

/**
 * The character as the sheet should show it: scores after items, and spell numbers moved
 * by any change to the spellcasting ability. Use it for display and rolls only; never
 * write it back, or the item's bonus would be saved into the character.
 */
export function applyItemBonuses<C extends Character>(character: C, items: BonusItem[]): { character: C; bonuses: ItemBonuses } {
  const base = Object.fromEntries(ABILITY_SCORES.map((a) => [a, character[a] as number])) as Record<AbilityScore, number>
  const bonuses = computeItemBonuses(base, items)
  if (bonuses.notes.length === 0) return { character, bonuses }

  const ability = (character.spellcasting_ability ?? '').toLowerCase() as AbilityScore
  const castingShift = ABILITY_SCORES.includes(ability)
    ? abilityModifier(bonuses.scores[ability]) - abilityModifier(base[ability])
    : 0

  return {
    character: {
      ...character,
      ...bonuses.scores,
      spell_save_dc: character.spell_save_dc == null ? null : character.spell_save_dc + castingShift + bonuses.spellDC,
      spell_attack_bonus: character.spell_attack_bonus == null ? null : character.spell_attack_bonus + castingShift + bonuses.spellAttack,
    },
    bonuses,
  }
}
