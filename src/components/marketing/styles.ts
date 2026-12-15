/** Shared link-button styles for marketing CTAs (Button is a <button>; CTAs need to navigate).
 *  Brand book: gold is the only accent — primary actions are solid gold with ember text. */
export const ctaClass =
  'inline-block font-display uppercase tracking-wider text-sm rounded-sm px-5 py-2.5 border border-brand-gold-muted ' +
  'bg-brand-gold text-brand-ember transition-all ' +
  'shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_8px_rgba(0,0,0,0.35)] hover:brightness-110'

export const ctaClassLg = ctaClass + ' sm:px-7 sm:py-3.5 sm:text-base'

export const ghostClass =
  'inline-block font-display uppercase tracking-wider text-sm rounded-sm px-5 py-2.5 border border-brand-gold-muted ' +
  'text-brand-gold transition-colors hover:border-brand-gold hover:text-brand-cream'

export const ghostClassLg = ghostClass + ' sm:px-7 sm:py-3.5 sm:text-base'
