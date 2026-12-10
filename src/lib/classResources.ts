/**
 * Class resource pools that live on the character as tracked features
 * (the same shape Monk Focus Points use): a feature with usesMax / usesRemaining.
 */

import { classLevelOf } from './classChoices'
import type { Feature } from './types/database'

export const SORCERY_POINTS = 'Sorcery Points'
export const SORCEROUS_RESTORATION = 'Sorcerous Restoration'

const SORCERY_POINTS_DESC = (level: number) =>
  `You have ${level} Sorcery Points. Spend them on Metamagic, or convert them to and from spell slots with Font of Magic. You regain all expended Sorcery Points when you finish a Long Rest.`

const SORCEROUS_RESTORATION_DESC =
  'When you finish a Short Rest, you can regain expended Sorcery Points, but no more than a number equal to half your Sorcerer level (round down). Once you use this feature, you can\'t do so again until you finish a Long Rest.'

/** Sorcery Points a sorcerer of this level has (none before level 2). */
export function sorceryPointsMax(sorcererLevel: number): number {
  return sorcererLevel >= 2 ? sorcererLevel : 0
}

/** Points Sorcerous Restoration gives back: half the Sorcerer level, rounded down. */
export function sorcerousRestorationAmount(sorcererLevel: number): number {
  return Math.floor(sorcererLevel / 2)
}

/**
 * Make sure a sorcerer's features carry a correctly sized Sorcery Points pool and, from
 * level 5, a once-per-Long-Rest Sorcerous Restoration use. Idempotent. When the pool
 * grows, the newly gained points arrive unspent.
 */
export function applySorcererResources(
  features: Feature[],
  sorcererLevel: number,
): { features: Feature[]; changed: boolean } {
  const max = sorceryPointsMax(sorcererLevel)
  if (max === 0) return { features, changed: false }

  let changed = false
  let next = features

  const poolIdx = next.findIndex(f => f.name === SORCERY_POINTS)
  if (poolIdx === -1) {
    next = [...next, {
      name: SORCERY_POINTS,
      description: SORCERY_POINTS_DESC(sorcererLevel),
      source: 'Sorcerer',
      usesMax: max,
      usesRemaining: max,
      rechargeOn: 'long_rest',
    }]
    changed = true
  } else {
    const pool = next[poolIdx]
    if (pool.usesMax !== max || pool.rechargeOn !== 'long_rest') {
      const gained = max - (pool.usesMax ?? 0)
      const remaining = Math.max(0, Math.min(max, (pool.usesRemaining ?? pool.usesMax ?? 0) + Math.max(0, gained)))
      next = next.map((f, i) => i === poolIdx
        ? { ...f, description: SORCERY_POINTS_DESC(sorcererLevel), usesMax: max, usesRemaining: remaining, rechargeOn: 'long_rest' as const }
        : f)
      changed = true
    }
  }

  if (sorcererLevel >= 5) {
    const srIdx = next.findIndex(f => f.name === SORCEROUS_RESTORATION && f.source !== 'Feat')
    if (srIdx === -1) {
      next = [...next, {
        name: SORCEROUS_RESTORATION,
        description: SORCEROUS_RESTORATION_DESC,
        source: 'Sorcerer',
        usesMax: 1,
        usesRemaining: 1,
        rechargeOn: 'long_rest',
      }]
      changed = true
    } else if (next[srIdx].usesMax !== 1 || next[srIdx].rechargeOn !== 'long_rest') {
      next = next.map((f, i) => i === srIdx
        ? { ...f, usesMax: 1, usesRemaining: f.usesRemaining ?? 1, rechargeOn: 'long_rest' as const }
        : f)
      changed = true
    }
  }

  return { features: next, changed }
}

/** Bring every class resource pool on a character in line with its class levels. */
export function syncClassResources(
  character: { class: string; level: number; subclass: string | null; appearance: string; features: Feature[] },
  features: Feature[] = character.features,
): { features: Feature[]; changed: boolean } {
  return applySorcererResources(features, classLevelOf(character, 'sorcerer'))
}
