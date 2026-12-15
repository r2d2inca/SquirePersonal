import { Link } from 'react-router'
import { Crest } from '@/components/brand/Logo'
import { ctaClass } from '@/components/marketing/styles'
import { usePageMeta } from '@/hooks/usePageMeta'

export function NotFoundPage() {
  usePageMeta('Page not found — Squire')

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-parchment-100 px-6 py-16 text-center text-ink-700">
      <Crest className="mb-6 h-12 w-12 text-gold-600" />
      <p className="font-mono text-xs uppercase tracking-[0.42em] text-gold-700">404</p>
      <h1 className="mt-3 font-display text-4xl text-ink-900 sm:text-5xl">This page wandered off the map.</h1>
      <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-500">
        The page you were looking for does not exist, or has moved somewhere we have not charted yet.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link to="/dashboard" className={ctaClass}>Back to dashboard</Link>
        <Link to="/" className="font-display text-sm uppercase tracking-wider text-ink-500 underline-offset-4 hover:text-gold-700 hover:underline">
          Go to the homepage
        </Link>
      </div>
    </div>
  )
}
