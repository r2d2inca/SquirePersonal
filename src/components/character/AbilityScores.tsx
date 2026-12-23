import { StatBlock } from '@/components/ui/StatBlock'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ABILITY_SCORES, ABILITY_ABBREVIATIONS } from '@/lib/constants'
import type { Character, CharacterUpdate } from '@/lib/types/database'

interface AbilityScoresProps {
  character: Character
  onUpdate?: (updates: CharacterUpdate) => void
  /** What worn magic items are changing, one line each. */
  itemNotes?: string[]
}

export function AbilityScores({ character, onUpdate, itemNotes = [] }: AbilityScoresProps) {
  return (
    <div>
      <SectionHeader>Ability Scores</SectionHeader>
      <div className="grid grid-cols-3 gap-3">
        {ABILITY_SCORES.map((ability) => (
          <StatBlock
            key={ability}
            ability={ability}
            score={character[ability] as number}
            rollLabel={`${ABILITY_ABBREVIATIONS[ability]} Check`}
            onScoreChange={onUpdate ? (val) => onUpdate({ [ability]: val }) : undefined}
          />
        ))}
      </div>
      {itemNotes.length > 0 && (
        <div className="mt-3 rounded-lg border border-gold-300 bg-gold-100/50 p-2">
          <p className="font-display text-xs uppercase tracking-wider text-ink-500">From your items</p>
          <ul className="mt-1 space-y-0.5 text-xs text-ink-700">
            {itemNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </div>
      )}
    </div>
  )
}
