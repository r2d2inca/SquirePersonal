import type { ReactNode } from 'react'
import { MarketingNav } from './MarketingNav'
import { MarketingFooter } from './MarketingFooter'

/** Public marketing shell (separate from the app's AppShell/DmShell). Fixed dark palette so the
 *  landing looks the same for everyone, independent of the in-app light/dark theme toggle. */
export function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-ember text-brand-cream">
      {/* Scoped marketing animations (staggered via inline animation-delay); disabled for reduced motion. */}
      <style>{`
        @keyframes mkt-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        .mkt-rise { animation: mkt-rise .9s ease-out both; }
        @keyframes mkt-pop { from { opacity: 0; transform: translateY(40px) scale(.7); } to { opacity: 1; transform: none; } }
        .mkt-pop { display: inline-block; opacity: 0; transform-origin: 50% 80%; animation: mkt-pop .45s cubic-bezier(.2,1.4,.4,1) both; }
        @media (prefers-reduced-motion: reduce) {
          .mkt-rise { animation: none; }
          .mkt-pop { animation: none; opacity: 1; transform: none; }
        }
      `}</style>
      <MarketingNav />
      <main>{children}</main>
      <MarketingFooter />
    </div>
  )
}
