import { Crown, Users, Skull, Ghost, StickyNote, BookOpen, MessageCircle, Shield, Swords, Compass, ClipboardList, Flag } from 'lucide-react'
import { useDmStore, type DmTabId } from '@/stores/dmStore'
import { useUIStore } from '@/stores/uiStore'
import { playSound } from '@/lib/sound'
import {
  SidebarBrand, SidebarFooter, SidebarNavButton, SidebarSummary, sidebarShellClass, type SidebarMenuItem,
} from './SidebarChrome'

const NAV_ITEMS: { id: DmTabId; label: string; icon: typeof Crown }[] = [
  { id: 'campaigns', label: 'Campaigns', icon: Crown },
  { id: 'party', label: 'Party Overview', icon: Users },
  { id: 'planner', label: 'Session Planner', icon: ClipboardList },
  { id: 'encounters', label: 'Encounter Planner', icon: Flag },
  { id: 'combat', label: 'Combat Tracker', icon: Swords },
  { id: 'monsters', label: 'Monster Manual', icon: Skull },
  { id: 'npcs', label: 'Custom NPCs', icon: Ghost },
  { id: 'notes', label: 'DM Notes', icon: StickyNote },
  { id: 'sessions', label: 'Session Recaps', icon: BookOpen },
  { id: 'hub', label: 'Campaign Hub', icon: Compass },
  { id: 'ai', label: 'AI Assistant', icon: MessageCircle },
]

interface DmSidebarProps {
  campaignName?: string
  memberCount?: number
  onLogout?: () => void
}

const MENU_ITEMS: SidebarMenuItem[] = [{ icon: Shield, label: 'Player view', to: '/dashboard' }]

export function DmSidebar({ campaignName, memberCount, onLogout }: DmSidebarProps) {
  const { activeDmTab, setActiveDmTab } = useDmStore()
  const { sidebarOpen, toggleSidebar } = useUIStore()

  return (
    <aside className={`${sidebarShellClass} ${sidebarOpen ? 'w-64' : 'w-16'}`}>
      <SidebarBrand open={sidebarOpen} tagline="Game Master hub" />
      {campaignName && sidebarOpen && (
        <SidebarSummary
          title={campaignName}
          detail={memberCount === undefined ? 'Campaign' : `${memberCount} ${memberCount === 1 ? 'member' : 'members'}`}
        />
      )}

      <nav className="flex-1 overflow-y-auto py-2" aria-label="Game Master">
        {NAV_ITEMS.map(({ id, label, icon }) => (
          <SidebarNavButton
            key={id}
            icon={icon}
            label={label}
            open={sidebarOpen}
            active={activeDmTab === id}
            onClick={() => {
              playSound('click')
              setActiveDmTab(id)
            }}
          />
        ))}
      </nav>

      <SidebarFooter open={sidebarOpen} onToggleOpen={toggleSidebar} menuItems={MENU_ITEMS} onLogout={onLogout} />
    </aside>
  )
}
