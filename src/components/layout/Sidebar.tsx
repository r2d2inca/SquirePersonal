import { ScrollText, Backpack, MessageCircle, BookOpen, Map, StickyNote, Shield, Crown, Users, Compass } from 'lucide-react'
import { useUIStore, type TabId } from '@/stores/uiStore'
import { playSound } from '@/lib/sound'
import {
  SidebarBrand, SidebarFooter, SidebarNavButton, SidebarSummary, sidebarShellClass, type SidebarMenuItem,
} from './SidebarChrome'

const NAV_ITEMS: { id: TabId; label: string; icon: typeof ScrollText }[] = [
  { id: 'character', label: 'Character', icon: Shield },
  { id: 'spells', label: 'Spells & Magic', icon: ScrollText },
  { id: 'inventory', label: 'Inventory', icon: Backpack },
  { id: 'ai', label: 'AI Assistant', icon: MessageCircle },
  { id: 'sessions', label: 'Session Logs', icon: BookOpen },
  { id: 'lore', label: 'Lore Tracker', icon: Map },
  { id: 'notes', label: 'Notes', icon: StickyNote },
  { id: 'campaign', label: 'Campaign', icon: Compass },
]

interface SidebarProps {
  characterName?: string
  characterClass?: string
  characterLevel?: number
  onLogout?: () => void
  onJoinCampaign?: () => void
  /** Shown only for accounts allowed several characters. */
  onOpenCharacters?: () => void
}

export function Sidebar({ characterName, characterClass, characterLevel, onLogout, onJoinCampaign, onOpenCharacters }: SidebarProps) {
  const { activeTab, setActiveTab, sidebarOpen, toggleSidebar } = useUIStore()

  const menuItems: SidebarMenuItem[] = [
    ...(onOpenCharacters ? [{ icon: Shield, label: 'My characters', onClick: onOpenCharacters }] : []),
    { icon: Crown, label: 'Game Master hub', to: '/dm' },
    ...(onJoinCampaign ? [{ icon: Users, label: 'Join a campaign', onClick: onJoinCampaign }] : []),
  ]

  return (
    <aside className={`${sidebarShellClass} ${sidebarOpen ? 'w-64' : 'w-16'}`}>
      <SidebarBrand open={sidebarOpen} />
      {characterName && sidebarOpen && (
        <SidebarSummary title={characterName} detail={`Level ${characterLevel} ${characterClass}`} />
      )}

      <nav className="flex-1 overflow-y-auto py-2" aria-label="Character">
        {NAV_ITEMS.map(({ id, label, icon }) => (
          <SidebarNavButton
            key={id}
            icon={icon}
            label={label}
            open={sidebarOpen}
            active={activeTab === id}
            onClick={() => {
              playSound('click')
              setActiveTab(id)
            }}
          />
        ))}
      </nav>

      <SidebarFooter open={sidebarOpen} onToggleOpen={toggleSidebar} menuItems={menuItems} onLogout={onLogout} />
    </aside>
  )
}
