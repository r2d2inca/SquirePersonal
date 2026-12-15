import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  ChevronLeft, ChevronRight, ChevronUp, Dices, Globe, LogOut, Moon, ShieldCheck, Sun, UserCircle, Volume2, VolumeX,
  type LucideIcon,
} from 'lucide-react'
import { Crest, Wordmark } from '@/components/brand/Logo'
import { useThemeStore } from '@/stores/themeStore'
import { useDiceStore } from '@/stores/diceStore'
import { useSoundStore } from '@/stores/soundStore'
import { playSound } from '@/lib/sound'
import { useAuth } from '@/hooks/useAuth'
import { useProfile } from '@/hooks/useProfile'

/**
 * Shared pieces of the player and Game Master sidebars. The sidebar is always dark, whatever
 * the in-app theme, so it uses the fixed brand palette (ember / gold / cream) like the
 * marketing site and the sign-in screen.
 */

export const sidebarShellClass =
  'fixed left-0 top-0 h-full bg-brand-leather border-r border-brand-gold-muted/25 flex flex-col z-40 transition-all duration-300'

const focusRing = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-gold'

/** Crest + wordmark, linking home; the crest alone when the sidebar is collapsed. */
export function SidebarBrand({ open, tagline }: { open: boolean; tagline?: string }) {
  return (
    <Link to="/" title="Squire home" className={`flex items-center gap-3 border-b border-brand-gold-muted/25 px-4 py-4 ${focusRing}`}>
      {open ? (
        <span className="min-w-0">
          <Wordmark crestClassName="w-8 h-8 text-brand-gold" textClassName="text-xl text-brand-cream" />
          {tagline && <span className="ml-11 -mt-1 block font-body text-xs text-brand-parchment">{tagline}</span>}
        </span>
      ) : (
        <Crest className="h-8 w-8 text-brand-gold" />
      )}
    </Link>
  )
}

/** Who or what this sidebar is for: the character, or the campaign. */
export function SidebarSummary({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="border-b border-brand-gold-muted/25 px-4 py-3">
      <p className="truncate font-display text-sm text-brand-cream">{title}</p>
      <p className="truncate text-xs text-brand-parchment">{detail}</p>
    </div>
  )
}

export function SidebarNavButton({ icon: Icon, label, active, open, onClick }: {
  icon: LucideIcon; label: string; active: boolean; open: boolean; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      title={!open ? label : undefined}
      className={`flex w-full cursor-pointer items-center gap-3 border-l-2 px-4 py-2.5 text-left transition-colors ${focusRing} ${
        active
          ? 'border-brand-gold bg-brand-gold/10 text-brand-gold'
          : 'border-transparent text-brand-parchment hover:bg-brand-cream/5 hover:text-brand-cream'
      }`}
    >
      <Icon size={20} className="shrink-0" />
      {open && <span className="font-body text-base">{label}</span>}
    </button>
  )
}

function ToolButton({ icon: Icon, label, onClick, pressed }: { icon: LucideIcon; label: string; onClick: () => void; pressed?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      className={`grid h-10 w-10 cursor-pointer place-items-center rounded-md text-brand-parchment transition-colors hover:bg-brand-cream/5 hover:text-brand-cream ${focusRing}`}
    >
      <Icon size={20} />
    </button>
  )
}

/** One row of the account menu: a route, an outside page, or an action. */
export interface SidebarMenuItem {
  icon: LucideIcon
  label: string
  to?: string
  /** Opens in a new tab. */
  href?: string
  onClick?: () => void
}

const menuRowClass =
  `flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left font-body text-base text-brand-parchment hover:bg-brand-cream/5 hover:text-brand-cream ${focusRing}`

function MenuRow({ item, close }: { item: SidebarMenuItem; close: () => void }) {
  const body: ReactNode = <><item.icon size={18} className="shrink-0" />{item.label}</>
  if (item.to) return <Link to={item.to} role="menuitem" className={menuRowClass} onClick={close}>{body}</Link>
  if (item.href) return <a href={item.href} target="_blank" rel="noopener noreferrer" role="menuitem" className={menuRowClass} onClick={close}>{body}</a>
  return <button role="menuitem" className={menuRowClass} onClick={() => { close(); item.onClick?.() }}>{body}</button>
}

/**
 * Bottom of the sidebar. Three everyday tools stay one click away as icons (dice, theme,
 * sound); everything about the account and getting elsewhere lives in one menu, so the tabs
 * above keep the height.
 */
export function SidebarFooter({ open, onToggleOpen, menuItems, onLogout }: {
  open: boolean
  onToggleOpen: () => void
  /** Role-specific rows shown first, e.g. "Game Master hub" or "Join a campaign". */
  menuItems: SidebarMenuItem[]
  onLogout?: () => void
}) {
  const { theme, toggleTheme } = useThemeStore()
  const toggleDice = useDiceStore((s) => s.toggleOpen)
  const { enabled: soundEnabled, volume, toggleEnabled: toggleSound, setVolume } = useSoundStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()
  const { isAdmin } = useProfile(user?.id)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (e: PointerEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const close = () => setMenuOpen(false)
  const items: SidebarMenuItem[] = [
    { icon: UserCircle, label: 'Account settings', to: '/account' },
    ...menuItems,
    ...(isAdmin ? [{ icon: ShieldCheck, label: 'Account access (admin)', to: '/admin' }] : []),
    { icon: Globe, label: 'Squire website', to: '/' },
  ]

  return (
    <div className="border-t border-brand-gold-muted/25">
      <div className={`flex items-center gap-1 px-3 py-2 ${open ? 'justify-between' : 'flex-col'}`}>
        <ToolButton icon={Dices} label="Dice roller" onClick={toggleDice} />
        <ToolButton icon={theme === 'light' ? Moon : Sun} label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} onClick={toggleTheme} />
        <ToolButton icon={soundEnabled ? Volume2 : VolumeX} label={soundEnabled ? 'Mute sound' : 'Turn sound on'} onClick={toggleSound} pressed={!soundEnabled} />
        <ToolButton icon={open ? ChevronLeft : ChevronRight} label={open ? 'Collapse sidebar' : 'Expand sidebar'} onClick={onToggleOpen} />
      </div>

      <div ref={menuRef} className="relative border-t border-brand-gold-muted/25">
        {menuOpen && (
          <div
            role="menu"
            className={`absolute z-50 w-60 overflow-hidden rounded-lg border border-brand-gold-muted/40 bg-brand-ember py-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.6)] ${
              open ? 'bottom-full left-2 mb-2' : 'bottom-0 left-full ml-2'
            }`}
          >
            {items.map((item) => <MenuRow key={item.label} item={item} close={close} />)}
            {soundEnabled && (
              <label className="mt-1.5 block border-t border-brand-gold-muted/25 px-3 pb-2 pt-2.5 font-body text-sm text-brand-parchment">
                Sound volume
                <input
                  type="range" min={0} max={1} step={0.05} value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  onPointerUp={() => playSound('click')}
                  className="mt-1 block w-full cursor-pointer accent-brand-gold"
                />
              </label>
            )}
            {onLogout && (
              <div className="mt-1.5 border-t border-brand-gold-muted/25 pt-1.5">
                <MenuRow item={{ icon: LogOut, label: 'Log out', onClick: onLogout }} close={close} />
              </div>
            )}
          </div>
        )}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          title={!open ? 'Account and more' : undefined}
          className={`flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-brand-parchment transition-colors hover:bg-brand-cream/5 hover:text-brand-cream ${focusRing} ${menuOpen ? 'bg-brand-cream/5 text-brand-cream' : ''}`}
        >
          <UserCircle size={20} className="shrink-0" />
          {open && (
            <>
              <span className="flex-1 text-left font-body text-base">Account and more</span>
              <ChevronUp size={16} className={`shrink-0 transition-transform ${menuOpen ? '' : 'rotate-180'}`} />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
