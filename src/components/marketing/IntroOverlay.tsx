import { useEffect, useState } from 'react'
import { AnimatedCrest, REVEAL } from './AnimatedCrest'

const WORDMARK = 'SQUIRE'
const TAGLINE = 'Every hero needs a Squire.'

/**
 * Full-screen first-visit intro — the brand book's five-beat logo reveal: the crest assembles
 * (quill, scroll, helm, shield; see `AnimatedCrest`), then the wordmark chimes in letter by
 * letter and the tagline fades up. The panel then swipes up to reveal the site. Auto-leaves after
 * the animation, or immediately on any interaction (skip). Rendered by LandingPage only when it
 * should play (once per session, not under reduced motion); `onDone` unmounts it and restores
 * scrolling.
 */
export function IntroOverlay({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const leave = () => setLeaving(true)
    const t = setTimeout(leave, REVEAL.done)
    window.addEventListener('pointerdown', leave)
    window.addEventListener('keydown', leave)
    window.addEventListener('wheel', leave, { passive: true })
    window.addEventListener('touchstart', leave, { passive: true })
    return () => {
      clearTimeout(t)
      window.removeEventListener('pointerdown', leave)
      window.removeEventListener('keydown', leave)
      window.removeEventListener('wheel', leave)
      window.removeEventListener('touchstart', leave)
    }
  }, [])

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-brand-ember px-6 text-center transition-transform duration-700 ease-in-out ${leaving ? '-translate-y-full' : ''}`}
      onTransitionEnd={() => { if (leaving) onDone() }}
      aria-hidden="true"
    >
      {/* candlelight bloom behind the crest */}
      <div
        className="mkt-rise pointer-events-none absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-[58%] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(201,164,74,.26), rgba(201,164,74,0) 60%)', animationDuration: '1.4s' }}
      />
      <div className="relative">
        <AnimatedCrest className="h-44 w-44 text-brand-gold sm:h-60 sm:w-60" />
      </div>
      <div className="relative mt-6 flex font-display text-6xl leading-none tracking-[0.18em] text-brand-cream sm:mt-8 sm:text-8xl" style={{ paddingLeft: '0.18em' }}>
        {WORDMARK.split('').map((ch, i) => (
          <span key={i} className="mkt-pop" style={{ animationDelay: `${REVEAL.wordmark + i * REVEAL.letterStep}ms` }}>{ch}</span>
        ))}
      </div>
      <p
        className="mkt-rise relative mt-5 font-body text-xl italic text-brand-parchment sm:text-2xl"
        style={{ animationDelay: `${REVEAL.tagline}ms`, animationDuration: '.6s' }}
      >
        {TAGLINE}
      </p>
    </div>
  )
}
