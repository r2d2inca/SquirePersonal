/** Metadata and helpers for D&D 5e class-specific choices — derives from phbData */

import { getClassChoiceData, type ClassFeatureChoice, type LocalFeatureOption } from './phbData'
import { getClassLevel as getMulticlassLevel } from './multiclass'
import type { Feature } from './types/database'

export interface FeatureChoiceMeta {
  id: string
  label: string
  featureIndex: string
  minLevel: number
}

/** Returns the flavor name for a class's subclass (e.g. "Divine Domain" for Cleric) */
export function getSubclassLabel(classIndex: string): string {
  const data = getClassChoiceData(classIndex)
  return data?.subclassLabel || 'Subclass'
}

/** Returns the level at which a class chooses their subclass */
export function getSubclassLevel(classIndex: string): number {
  const data = getClassChoiceData(classIndex)
  return data?.subclassLevel || 3
}

/** Returns available feature choices (fighting styles, etc.) for a class at a given level */
export function getAvailableFeatureChoices(classIndex: string, level: number): FeatureChoiceMeta[] {
  const data = getClassChoiceData(classIndex)
  if (!data) return []

  return data.featureChoices
    .filter((fc) => level >= fc.minLevel)
    .map((fc) => ({
      id: fc.id,
      label: fc.label,
      featureIndex: fc.featureIndex,
      minLevel: fc.minLevel,
    }))
}

// ─── Multi-pick choices (Metamagic, Eldritch Invocations) ───

/** How many options of this choice a character of the given class level knows in total. */
export function getPicksAllowed(choice: ClassFeatureChoice, classLevel: number): number {
  if (classLevel < choice.minLevel) return 0
  if (!choice.picksByLevel) return 1
  let total = 0
  for (const [lvl, count] of choice.picksByLevel) {
    if (classLevel >= lvl) total = count
  }
  return total
}

/** How many picks a choice needs in this step. */
export function picksNeeded(
  choice: ClassFeatureChoice,
  classLevel: number,
  picksOverride?: Record<string, number>,
): number {
  return picksOverride?.[choice.id] ?? getPicksAllowed(choice, classLevel)
}

/** True when a saved feature is a pick of this option ("Agonizing Blast (Eldritch Blast)" counts). */
export function featureIsOption(feature: Feature, option: LocalFeatureOption): boolean {
  return feature.name === option.name || feature.name.startsWith(`${option.name} (`)
}

/** The character's saved features that are picks from this choice list. */
export function getOwnedPicks(features: Feature[], choice: ClassFeatureChoice): Feature[] {
  return features.filter(f => f.source !== 'Feat' && choice.options.some(o => featureIsOption(f, o)))
}

/**
 * Whether an option can be taken now: class level and prerequisite option are met, and it
 * isn't already known (unless repeatable). `ownedIndexes` is the set of option indexes
 * already known or selected in the current picker.
 */
export function optionUnavailableReason(
  option: LocalFeatureOption,
  classLevel: number,
  ownedIndexes: Set<string>,
  allOptions: LocalFeatureOption[],
): string | null {
  if (option.minLevel && classLevel < option.minLevel) return `Requires level ${option.minLevel}`
  if (option.requires && !ownedIndexes.has(option.requires)) {
    const req = allOptions.find(o => o.index === option.requires)
    return `Requires ${req?.name ?? option.requires}`
  }
  return null
}

/** Option indexes a character already knows for a choice. */
export function ownedOptionIndexes(features: Feature[], choice: ClassFeatureChoice): Set<string> {
  const owned = new Set<string>()
  for (const o of choice.options) {
    if (features.some(f => f.source !== 'Feat' && featureIsOption(f, o))) owned.add(o.index)
  }
  return owned
}

/** The class names a character has levels in, lower-cased ("Fighter 5 / Sorcerer 3" → both). */
export function characterClassIndexes(character: { class: string }): string[] {
  return character.class.split(' / ').map(c => c.replace(/\s+\d+$/, '').trim().toLowerCase()).filter(Boolean)
}

/** A character's level in one class (their full level when single-classed in it). */
export function classLevelOf(
  character: { class: string; level: number; subclass: string | null; appearance: string },
  classIndex: string,
): number {
  return getMulticlassLevel(character, classIndex)
}

export interface ChoiceProgress {
  classIndex: string
  className: string
  choice: ClassFeatureChoice
  classLevel: number
  allowed: number
  owned: number
}

/** Pick counts for every multi-pick choice (and unfilled single picks) the character has. */
export function getChoiceProgress(
  character: { class: string; level: number; subclass: string | null; appearance: string; features: Feature[] },
): ChoiceProgress[] {
  const out: ChoiceProgress[] = []
  for (const classIndex of characterClassIndexes(character)) {
    const data = getClassChoiceData(classIndex)
    if (!data) continue
    const classLevel = classLevelOf(character, classIndex)
    for (const choice of data.featureChoices) {
      if (choice.options.length === 0) continue
      const allowed = getPicksAllowed(choice, classLevel)
      if (allowed === 0) continue
      out.push({
        classIndex,
        className: classIndex.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('-'),
        choice,
        classLevel,
        allowed,
        owned: getOwnedPicks(character.features, choice).length,
      })
    }
  }
  return out
}
