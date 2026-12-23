import { useState } from 'react'
import { Crown, Pencil, Shield } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { memberDisplayName, type MemberProfile } from '@/hooks/useCampaignMembers'
import { DmProfileModal } from './DmProfileModal'
import type { CampaignMember } from '@/lib/types/database'

interface CampaignMembersSectionProps {
  members: CampaignMember[]
  /** With onSaveProfile, lets this user edit their own DM card. */
  currentUserId?: string
  onSaveProfile?: (memberId: string, profile: MemberProfile) => Promise<void>
}

export function CampaignMembersSection({ members, currentUserId, onSaveProfile }: CampaignMembersSectionProps) {
  const [editing, setEditing] = useState<CampaignMember | null>(null)

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl text-ink-900">Party Members</h2>

      {members.length === 0 ? (
        <p className="text-ink-500 text-sm">No members in this campaign yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => {
            const char = member.characters
            const isDM = member.role === 'dm'
            const portrait = (isDM && member.profile_portrait_url) || char?.portrait_url
            const name = memberDisplayName(member)
            const canEdit = isDM && !!onSaveProfile && member.user_id === currentUserId
            const hasProfile = !!(member.profile_name || member.profile_bio || member.profile_portrait_url)
            return (
              <Card key={member.id}>
                <div className="flex items-start gap-3">
                  {portrait ? (
                    <img
                      src={portrait}
                      alt={name}
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-parchment-400"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-leather-700 flex items-center justify-center shrink-0">
                      {isDM ? (
                        <Crown size={18} className="text-gold-400" />
                      ) : (
                        <Shield size={18} className="text-parchment-200" />
                      )}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm text-ink-900 truncate">
                        {name}
                      </span>
                      {isDM && <Badge variant="gold">DM</Badge>}
                      {canEdit && (hasProfile || !!char) && (
                        <button
                          type="button"
                          onClick={() => setEditing(member)}
                          title="Edit your profile"
                          className="ml-auto p-1 text-ink-300 hover:text-gold-600 transition-colors cursor-pointer"
                        >
                          <Pencil size={14} />
                        </button>
                      )}
                    </div>
                    {isDM && member.profile_bio && (
                      <p className="text-sm text-ink-700 mt-1 whitespace-pre-line break-words">{member.profile_bio}</p>
                    )}
                    {isDM && !char ? (
                      canEdit && !hasProfile ? (
                        <button
                          type="button"
                          onClick={() => setEditing(member)}
                          className="mt-1 text-sm text-gold-600 hover:text-gold-500 underline underline-offset-2 cursor-pointer"
                        >
                          Set up your profile
                        </button>
                      ) : null
                    ) : char ? (
                      <>
                        <p className="text-sm text-ink-700 mt-0.5">
                          {char.race} {char.class}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-ink-500">
                          <span>Lvl {char.level}</span>
                          <span>HP {char.current_hp}/{char.max_hp}</span>
                          <span>AC {char.armor_class}</span>
                        </div>
                        {char.max_hp > 0 && (
                          <div className="mt-2 h-1.5 w-full rounded-full bg-parchment-300 overflow-hidden">
                            <div
                              className="h-1.5 rounded-full bg-health transition-all"
                              style={{ width: `${Math.min(100, (char.current_hp / char.max_hp) * 100)}%` }}
                            />
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-xs text-ink-300 mt-1">No character linked</p>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {editing && onSaveProfile && (
        <DmProfileModal
          open
          onClose={() => setEditing(null)}
          member={editing}
          onSave={(profile) => onSaveProfile(editing.id, profile)}
        />
      )}
    </div>
  )
}
