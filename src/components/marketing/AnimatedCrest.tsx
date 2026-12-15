import {
  SHIELD_OUTER, SHIELD_INNER, SCROLL_TRANSFORM, QUILL_TRANSFORM, HELM_TRANSFORM,
  Scroll, Quill, Helm, CREST_DARK_FILL,
} from '@/components/brand/Logo'

/**
 * The brand book's logo reveal ("09 · Motion — the reveal, in five beats"), as pure CSS so it
 * plays on the site without a runtime: the quill and scroll slide in and cross with a spark, the
 * helm drops and lands (squash + dust + a small screen shake), then the shield draws itself.
 * The wordmark and tagline beats are rendered by `IntroOverlay` beneath this crest.
 *
 * Timing is a compressed cut of the 8 s film (the site intro should get out of the way):
 *   0.00 quill & scroll slide in · 0.70 spark · 1.00 helm drops, lands at ~1.32 · 1.80 shield draws
 * `IntroOverlay` continues at 2.60 (wordmark) and 3.35 (tagline). Reduced motion → final state.
 */
export const REVEAL = {
  wordmark: 2600, // ms — first letter pops
  letterStep: 100,
  tagline: 3350,
  done: 4700, // overlay starts leaving
} as const

export function AnimatedCrest({ className = '', fill = CREST_DARK_FILL }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} style={{ overflow: 'visible' }} role="img" aria-label="Squire crest">
      <style>{`
        .ac-shake,.ac-slide,.ac-spark,.ac-dust,.ac-helm{transform-box:view-box}
        .ac-shake{transform-origin:100px 100px;animation:acShake .5s 1.32s linear both}
        .ac-slide{animation:acSlide .62s cubic-bezier(.2,.75,.2,1) both}
        .ac-quill{--from:-260px}
        .ac-scroll{--from:260px;animation-delay:.15s}
        .ac-spark{transform-origin:100px 102px;opacity:0;animation:acSpark .38s .7s ease-out both}
        .ac-helm{transform-origin:100px 142px;opacity:0;animation:acHelm .62s 1s both}
        .ac-dust{transform-origin:100px 142px;opacity:0;animation:acDust .5s 1.32s ease-out both}
        .ac-shield{stroke-dasharray:1;stroke-dashoffset:1;animation:acDraw .72s 1.8s cubic-bezier(.45,.05,.55,.95) forwards}
        .ac-shield-inner{animation-delay:1.95s}
        @keyframes acSlide{from{opacity:0;transform:translateX(var(--from))}25%{opacity:1}to{opacity:1;transform:none}}
        @keyframes acSpark{0%{opacity:0;transform:scale(.1)}15%{opacity:1}100%{opacity:0;transform:scale(1)}}
        @keyframes acHelm{
          0%{opacity:0;transform:translateY(-190px)}
          12%{opacity:1}
          52%{transform:translateY(0) scale(1,1)}
          66%{transform:scale(1.07,.9)}
          82%{transform:scale(.97,1.04)}
          100%{opacity:1;transform:none}
        }
        @keyframes acShake{
          0%{transform:translate(0,0)}12%{transform:translate(3px,1.5px)}24%{transform:translate(-2.6px,-1px)}
          40%{transform:translate(1.8px,.8px)}58%{transform:translate(-1px,-.5px)}76%{transform:translate(.5px,.2px)}100%{transform:translate(0,0)}
        }
        @keyframes acDust{0%{opacity:.8;transform:scale(.15)}100%{opacity:0;transform:scale(1)}}
        @keyframes acDraw{to{stroke-dashoffset:0}}
        @media (prefers-reduced-motion: reduce){
          .ac-shake,.ac-slide,.ac-spark,.ac-dust,.ac-helm,.ac-shield{animation:none!important;transform:none!important}
          .ac-slide,.ac-helm,.ac-shield{opacity:1!important;stroke-dashoffset:0!important}
          .ac-spark,.ac-dust{opacity:0!important}
        }
      `}</style>
      <g className="ac-shake">
        <path className="ac-shield" d={SHIELD_OUTER} pathLength={1} fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <path className="ac-shield ac-shield-inner" d={SHIELD_INNER} pathLength={1} fill="none" stroke="currentColor" strokeWidth="1.2" />
        {/* scroll and quill slide in along their own (rotated) axes */}
        <g transform="rotate(45 100 102)">
          <g className="ac-slide ac-scroll"><g transform={SCROLL_TRANSFORM}><Scroll fill={fill} /></g></g>
        </g>
        <g transform="rotate(-45 100 102)">
          <g className="ac-slide ac-quill"><g transform={QUILL_TRANSFORM}><Quill fill={fill} /></g></g>
        </g>
        {/* spark where they cross */}
        <g className="ac-spark">
          <circle cx="100" cy="102" r="30" fill="none" stroke="var(--color-brand-cream)" strokeWidth="1.2" />
          <circle cx="100" cy="102" r="7" fill="var(--color-brand-cream)" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line
              key={a}
              x1="100" y1="102"
              x2={100 + Math.cos((a * Math.PI) / 180) * 36}
              y2={102 + Math.sin((a * Math.PI) / 180) * 36}
              stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"
            />
          ))}
        </g>
        {/* dust ring when the helm lands */}
        <ellipse className="ac-dust" cx="100" cy="142" rx="78" ry="22" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <g className="ac-helm"><g transform={HELM_TRANSFORM}><Helm fill={fill} /></g></g>
      </g>
    </svg>
  )
}
