import { Sparkles, RotateCcw } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { classLevelOf } from '@/lib/classChoices'
import { SORCERY_POINTS, SORCEROUS_RESTORATION, sorcerousRestorationAmount } from '@/lib/classResources'
import type { Character, CharacterUpdate } from '@/lib/types/database'

interface SorceryPointsTrackerProps {
  character: Character
  onUpdate: (updates: CharacterUpdate) => void
}

export function SorceryPointsTracker({ character, onUpdate }: SorceryPointsTrackerProps) {
  const pool = character.features.find(f => f.name === SORCERY_POINTS)
  if (!pool || pool.usesMax == null) return null

  const total = pool.usesMax
  const remaining = pool.usesRemaining ?? total
  const sorcererLevel = classLevelOf(character, 'sorcerer')

  const restoration = character.features.find(f => f.name === SORCEROUS_RESTORATION && f.usesMax != null)
  const restorationReady = !!restoration && (restoration.usesRemaining ?? restoration.usesMax ?? 0) > 0
  const restorationAmount = Math.min(sorcerousRestorationAmount(sorcererLevel), total - remaining)

  function setPoints(next: number) {
    const clamped = Math.max(0, Math.min(total, next))
    onUpdate({
      features: character.features.map(f => f.name === SORCERY_POINTS ? { ...f, usesRemaining: clamped } : f),
    })
  }

  function useSorcerousRestoration() {
    if (!restorationReady || restorationAmount <= 0) return
    onUpdate({
      features: character.features.map(f => {
        if (f.name === SORCERY_POINTS) return { ...f, usesRemaining: remaining + restorationAmount }
        if (f === restoration) return { ...f, usesRemaining: 0 }
        return f
      }),
    })
  }

  return (
    <Card hover={false}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-arcane-500" />
          <span className="font-display text-sm uppercase text-ink-500">Sorcery Points</span>
        </div>
        <span className="font-mono text-sm text-ink-700">{remaining}/{total}</span>
      </div>

      {/* One pip per point: click a filled pip to spend, an empty one to regain */}
      <div className="flex items-center gap-1.5 flex-wrap mb-3">
        {Array.from({ length: total }, (_, i) => {
          const isFilled = i < remaining
          return (
            <button
              key={i}
              type="button"
              onClick={() => setPoints(isFilled ? remaining - 1 : remaining + 1)}
              className={`w-6 h-6 rounded-full border-2 transition-colors cursor-pointer ${
                isFilled
                  ? 'bg-arcane-500 border-arcane-500 hover:opacity-80'
                  : 'bg-transparent border-parchment-400 hover:border-arcane-500'
              }`}
              title={isFilled ? 'Spend a Sorcery Point' : 'Regain a Sorcery Point'}
              aria-label={isFilled ? 'Spend a Sorcery Point' : 'Regain a Sorcery Point'}
            />
          )
        })}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setPoints(remaining - 1)}
          disabled={remaining <= 0}
          className="px-3 py-1 rounded text-xs font-display uppercase bg-parchment-200 text-ink-700 hover:bg-parchment-300 cursor-pointer disabled:opacity-30 disabled:cursor-default transition-colors"
        >
          Spend 1
        </button>
        <button
          type="button"
          onClick={() => setPoints(remaining + 1)}
          disabled={remaining >= total}
          className="px-3 py-1 rounded text-xs font-display uppercase bg-parchment-200 text-ink-700 hover:bg-parchment-300 cursor-pointer disabled:opacity-30 disabled:cursor-default transition-colors"
        >
          Regain 1
        </button>
        {restoration && (
          <button
            type="button"
            onClick={useSorcerousRestoration}
            disabled={!restorationReady || restorationAmount <= 0}
            className="flex items-center gap-1 px-3 py-1 rounded text-xs font-display uppercase bg-gold-200 text-gold-700 hover:bg-gold-300 cursor-pointer disabled:opacity-40 disabled:cursor-default transition-colors"
            title={`After a Short Rest, regain up to ${sorcerousRestorationAmount(sorcererLevel)} Sorcery Points. Once per Long Rest.`}
          >
            <RotateCcw size={12} /> Sorcerous Restoration
          </button>
        )}
      </div>

      {restoration && (
        <p className="text-xs text-ink-500 mt-2">
          {restorationReady
            ? remaining >= total
              ? `Sorcerous Restoration is ready (up to ${sorcerousRestorationAmount(sorcererLevel)} points after a Short Rest).`
              : `Sorcerous Restoration will regain ${restorationAmount} point${restorationAmount !== 1 ? 's' : ''}. Use it when you finish a Short Rest.`
            : 'Sorcerous Restoration used. It comes back when you finish a Long Rest.'}
        </p>
      )}
    </Card>
  )
}
