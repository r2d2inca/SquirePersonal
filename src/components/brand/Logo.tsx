/**
 * Squire brand mark — the final crest from the brand book: a helm over a crossed quill and scroll,
 * inside a shield (source: "Squire Brand/02 Final Logo/SVG/squire-crest-gold-transparent.svg").
 *
 * SINGLE SOURCE for the logo: every placement (nav, footer, hero, intro, dividers) renders this.
 * The gold linework uses `currentColor`, so callers pick the variant with text colour:
 *   - Primary (gold on dark): `text-brand-gold`, default `fill`.
 *   - Light (ink on cream):   `text-brand-leather` + `fill="var(--color-brand-cream)"`.
 * `fill` is the solid colour behind the scroll and quill, and the helm's detail lines.
 */

interface CrestProps {
  className?: string
  title?: string
  /** Colour of the solid areas (scroll body, quill barb, helm detail). Brand dark fill by default. */
  fill?: string
  style?: React.CSSProperties
}

export const CREST_DARK_FILL = 'var(--color-brand-leather)'

/** Shield outlines (outer + inner), in the crest's 200×200 space. */
export const SHIELD_OUTER = 'M100 18 L166 36 V98 C166 140 134 168 100 186 C66 168 34 140 34 98 V36 Z'
export const SHIELD_INNER = 'M100 30 L155 45 V98 C155 134 128 158 100 173 C72 158 45 134 45 98 V45 Z'

/** Placement transforms for the three pieces (match the brand file exactly). */
export const SCROLL_TRANSFORM = 'translate(100 102) scale(0.76) translate(-100 -100)'
export const QUILL_TRANSFORM = 'translate(100 102) scale(0.76) translate(-100 -100)'
export const HELM_TRANSFORM = 'translate(100 104) scale(0.52) translate(-100 -112)'

export function Scroll({ fill = CREST_DARK_FILL }: { fill?: string }) {
  return (
    <g>
      <path d="M46 90 H154 C158 90 160 94 160 100 C160 106 158 110 154 110 H46 C42 110 40 106 40 100 C40 94 42 90 46 90 Z" fill={fill} stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <line x1="58" y1="97" x2="120" y2="97" stroke="currentColor" strokeWidth="1.4" />
      <line x1="58" y1="103" x2="136" y2="103" stroke="currentColor" strokeWidth="1.4" />
      <path d="M46 88 C36 86 30 92 30 100 C30 108 36 114 46 112 C40 110 38 106 38 100 C38 94 40 90 46 88 Z" fill={fill} stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M154 88 C164 86 170 92 170 100 C170 108 164 114 154 112 C160 110 162 106 162 100 C162 94 160 90 154 88 Z" fill={fill} stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M34 100 C34 96 36 94 40 94" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M166 100 C166 96 164 94 160 94" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </g>
  )
}

export function Quill({ fill = CREST_DARK_FILL }: { fill?: string }) {
  return (
    <g>
      <line x1="66" y1="100" x2="172" y2="100" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <rect x="62" y="95.5" width="7" height="9" rx="1" fill="currentColor" />
      <path d="M62 95.5 C52 94.5 42 97 26 100 C42 103 52 105.5 62 104.5 Z" fill="currentColor" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <line x1="26" y1="100" x2="48" y2="100" stroke={fill} strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="50" cy="100" r="1.5" fill={fill} />
      <path d="M80 100 C98 88 128 78 152 78 C166 78 176 82 180 90 C176 98 168 104 152 106 C130 110 100 108 80 100 Z" fill={fill} stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M100 100 L110 90 M114 100 L126 87 M128 100 L142 84 M142 100 L158 82 M104 100 L112 105 M118 100 L128 106 M134 100 L146 105" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

export function Helm({ fill = CREST_DARK_FILL }: { fill?: string }) {
  return (
    <g>
      <path d="M100 46 C130 50 154 70 154 98 V148 Q154 178 124 178 H76 Q46 178 46 148 V98 C46 70 70 50 100 46 Z" fill="currentColor" stroke={fill} strokeWidth="4" strokeLinejoin="round" />
      <line x1="100" y1="46" x2="100" y2="178" stroke={fill} strokeWidth="3" />
      <path d="M56 112 Q100 102 144 112" fill="none" stroke={fill} strokeWidth="2" />
      <rect x="58" y="120" width="34" height="9" rx="1.5" fill={fill} />
      <rect x="108" y="120" width="34" height="9" rx="1.5" fill={fill} />
      <line x1="66" y1="143" x2="92" y2="143" stroke={fill} strokeWidth="2.4" />
      <line x1="70" y1="153" x2="92" y2="153" stroke={fill} strokeWidth="2.4" />
      <line x1="76" y1="163" x2="92" y2="163" stroke={fill} strokeWidth="2.4" />
      <line x1="108" y1="143" x2="134" y2="143" stroke={fill} strokeWidth="2.4" />
      <line x1="108" y1="153" x2="130" y2="153" stroke={fill} strokeWidth="2.4" />
      <line x1="108" y1="163" x2="124" y2="163" stroke={fill} strokeWidth="2.4" />
    </g>
  )
}

export function Crest({ className = '', title = 'Squire crest', fill = CREST_DARK_FILL, style }: CrestProps) {
  return (
    <svg viewBox="0 0 200 200" className={className} style={style} role="img" aria-label={title}>
      <path d={SHIELD_OUTER} fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d={SHIELD_INNER} fill="none" stroke="currentColor" strokeWidth="1.2" />
      <g transform={`rotate(45 100 102) ${SCROLL_TRANSFORM}`}><Scroll fill={fill} /></g>
      <g transform={`rotate(-45 100 102) ${QUILL_TRANSFORM}`}><Quill fill={fill} /></g>
      <g transform={HELM_TRANSFORM}><Helm fill={fill} /></g>
    </svg>
  )
}

interface WordmarkProps {
  className?: string
  /** classes for the crest (set its size + color here, e.g. "w-9 h-9 text-brand-gold") */
  crestClassName?: string
  /** classes for the "SQUIRE" text (set its size + color here) */
  textClassName?: string
  /** solid-area colour for the crest (see `Crest`) */
  crestFill?: string
}

/** Horizontal lockup: crest + "SQUIRE" in MedievalSharp, all caps, 0.18em tracking (brand book). */
export function Wordmark({
  className = '',
  crestClassName = 'w-9 h-9 text-brand-gold',
  textClassName = 'text-2xl text-brand-cream',
  crestFill,
}: WordmarkProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Crest className={crestClassName} fill={crestFill} />
      <span className={`font-display tracking-[0.18em] ${textClassName}`}>SQUIRE</span>
    </span>
  )
}
