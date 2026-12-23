import { useRef, useState } from 'react'
import { Camera, Crown, Loader2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { supabase } from '@/lib/supabase'
import type { MemberProfile } from '@/hooks/useCampaignMembers'
import type { CampaignMember } from '@/lib/types/database'

interface DmProfileModalProps {
  open: boolean
  onClose: () => void
  member: CampaignMember
  onSave: (profile: MemberProfile) => Promise<void>
}

/** Lets the DM fill in their own card for a campaign: a name, a picture and a few lines about them. */
export function DmProfileModal({ open, onClose, member, onSave }: DmProfileModalProps) {
  const [name, setName] = useState(member.profile_name ?? member.profiles?.display_name ?? '')
  const [bio, setBio] = useState(member.profile_bio ?? '')
  const [portraitUrl, setPortraitUrl] = useState(member.profile_portrait_url ?? '')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB.')
      return
    }
    setError(null)
    setUploading(true)
    try {
      const ext = file.type.split('/')[1].replace('jpeg', 'jpg')
      // Same bucket as character portraits; its policy only allows a user's own folder.
      const path = `${member.user_id}/dm-${member.campaign_id}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('character-portraits')
        .upload(path, file, { upsert: true, contentType: file.type })
      if (uploadError) throw uploadError
      const { data } = supabase.storage.from('character-portraits').getPublicUrl(path)
      // The path is reused on re-upload, so add a stamp or the old picture stays cached.
      setPortraitUrl(`${data.publicUrl}?v=${Date.now()}`)
    } catch (err) {
      console.error(err)
      setError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      await onSave({
        profile_name: name.trim() || null,
        profile_bio: bio.trim() || null,
        profile_portrait_url: portraitUrl || null,
      })
      onClose()
    } catch (err) {
      console.error(err)
      setError('Could not save your profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Your DM Profile" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-ink-500">
          This is how you appear to your players on the Members tab of this campaign.
        </p>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            title="Upload picture"
            className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-parchment-300 bg-leather-700 flex items-center justify-center group cursor-pointer hover:border-gold-500 transition-colors shrink-0"
          >
            {uploading ? (
              <Loader2 size={20} className="animate-spin text-parchment-200" />
            ) : portraitUrl ? (
              <img src={portraitUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <Crown size={24} className="text-gold-400" />
            )}
            {!uploading && (
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera size={16} className="text-white" />
              </div>
            )}
          </button>
          <div className="flex flex-col items-start gap-1">
            <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
              {portraitUrl ? 'Change picture' : 'Upload picture'}
            </Button>
            {portraitUrl && (
              <button
                type="button"
                onClick={() => setPortraitUrl('')}
                className="text-xs text-ink-400 hover:text-danger cursor-pointer"
              >
                Remove picture
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <Input
          id="dm-profile-name"
          label="Name"
          value={name}
          maxLength={60}
          placeholder="What your players call you"
          onChange={(e) => setName(e.target.value)}
        />

        <Textarea
          id="dm-profile-bio"
          label="About"
          value={bio}
          rows={4}
          maxLength={500}
          placeholder="A few lines for your players: your style, how to reach you, table expectations."
          onChange={(e) => setBio(e.target.value)}
        />

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving || uploading}>
            {saving ? 'Saving…' : 'Save profile'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
