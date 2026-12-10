import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Check, Lock } from 'lucide-react'
import { picksNeeded, optionUnavailableReason } from '@/lib/classChoices'
import type { ClassFeatureChoice } from '@/lib/phbData'

interface FeatureChoicesStepProps {
  choices: ClassFeatureChoice[]
  selections: Record<string, string[]>
  onSelectionsChange: (selections: Record<string, string[]>) => void
  /** Level in the class these choices belong to. Sets how many picks each choice gets. */
  classLevel: number
  /** Per-choice pick count override (level-up: only the newly gained picks). */
  picksOverride?: Record<string, number>
  /** Option indexes already known, per choice: hidden from the list, but they satisfy prerequisites. */
  alreadyOwned?: Record<string, string[]>
}

export function FeatureChoicesStep({
  choices,
  selections,
  onSelectionsChange,
  classLevel,
  picksOverride,
  alreadyOwned,
}: FeatureChoicesStepProps) {
  function toggleOption(choice: ClassFeatureChoice, optionIndex: string, max: number) {
    const current = selections[choice.id] ?? []
    if (current.includes(optionIndex)) {
      // Deselecting an option also drops anything that depended on it.
      const next = current.filter(s => s !== optionIndex)
        .filter(s => choice.options.find(o => o.index === s)?.requires !== optionIndex
          || (alreadyOwned?.[choice.id] ?? []).includes(optionIndex))
      onSelectionsChange({ ...selections, [choice.id]: next })
    } else if (max === 1) {
      onSelectionsChange({ ...selections, [choice.id]: [optionIndex] })
    } else if (current.length < max) {
      onSelectionsChange({ ...selections, [choice.id]: [...current, optionIndex] })
    }
  }

  return (
    <div className="space-y-4">
      {choices.map(choice => {
        if (choice.options.length === 0) {
          return (
            <Card key={choice.id} hover={false}>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="gold">Lvl {choice.minLevel}</Badge>
                <span className="font-display text-sm text-ink-900">{choice.label}</span>
              </div>
              <p className="text-xs text-ink-500">You'll configure this from the character sheet.</p>
            </Card>
          )
        }

        const selected = selections[choice.id] ?? []
        const owned = alreadyOwned?.[choice.id] ?? []
        const max = picksNeeded(choice, classLevel, picksOverride)
        const known = new Set([...owned, ...selected])
        const atMax = selected.length >= max
        const visible = choice.options.filter(o => o.repeatable || !owned.includes(o.index))

        return (
          <Card key={choice.id} hover={false}>
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <Badge variant="gold">Lvl {choice.minLevel}</Badge>
              <span className="font-display text-sm text-ink-900">{choice.label}</span>
              <Badge variant={selected.length === max ? 'gold' : 'default'}>
                {selected.length}/{max} selected
              </Badge>
            </div>
            {max > 1 && (
              <p className="text-xs text-ink-500 mb-3">Choose {max}.</p>
            )}
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {visible.map(option => {
                const isSelected = selected.includes(option.index)
                const lockedReason = optionUnavailableReason(option, classLevel, known, choice.options)
                const disabled = !isSelected && (!!lockedReason || (atMax && max > 1))
                return (
                  <button
                    key={option.index}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleOption(choice, option.index, max)}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                      isSelected
                        ? 'border-gold-400 bg-gold-100/50 cursor-pointer'
                        : disabled
                          ? 'border-parchment-300 opacity-50 cursor-not-allowed'
                          : 'border-parchment-300 hover:border-parchment-400 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display text-sm text-ink-900">{option.name}</span>
                      {isSelected && <Check size={14} className="text-gold-500" />}
                      {lockedReason && !isSelected && (
                        <span className="flex items-center gap-1 text-xs text-ink-500">
                          <Lock size={11} /> {lockedReason}
                        </span>
                      )}
                      {!lockedReason && option.prerequisite && (
                        <span className="text-xs text-ink-400">{option.prerequisite}</span>
                      )}
                    </div>
                    <p className="text-xs text-ink-600 mt-1 whitespace-pre-wrap">{option.description}</p>
                  </button>
                )
              })}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
