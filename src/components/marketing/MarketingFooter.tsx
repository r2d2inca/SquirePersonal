import { Link } from 'react-router'
import { Wordmark } from '@/components/brand/Logo'

export function MarketingFooter() {
  return (
    <footer className="border-t border-brand-gold-muted/30 bg-brand-ember px-6 py-12 text-brand-parchment">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div>
          <Wordmark crestClassName="w-9 h-9 text-brand-gold" textClassName="text-2xl text-brand-cream" />
          <p className="mt-3 font-body italic text-brand-parchment">Every hero needs a Squire.</p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-3">
          <Link to="/" className="font-display text-sm uppercase tracking-wider hover:text-brand-gold">Home</Link>
          <Link to="/features" className="font-display text-sm uppercase tracking-wider hover:text-brand-gold">Features</Link>
          <Link to="/about" className="font-display text-sm uppercase tracking-wider hover:text-brand-gold">About</Link>
          <Link to="/beta" className="font-display text-sm uppercase tracking-wider hover:text-brand-gold">Beta</Link>
          <Link to="/login" className="font-display text-sm uppercase tracking-wider hover:text-brand-gold">Log in</Link>
        </nav>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-brand-gold-muted/30 pt-6 text-xs text-brand-parchment/75">
        <p>
          © {new Date().getFullYear()} Squire. Taking the drag out of your tabletop nights.
          {' '}Questions? <a href="mailto:info@onsquire.com" className="underline underline-offset-2 hover:text-brand-gold">info@onsquire.com</a>
        </p>
        <p className="mt-1">
          Squire is compatible with fifth edition. Independent product, not affiliated with or endorsed by Wizards of the Coast LLC.
        </p>
      </div>
    </footer>
  )
}
