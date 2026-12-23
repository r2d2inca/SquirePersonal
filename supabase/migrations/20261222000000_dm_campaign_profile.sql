-- A DM has no character in their own campaign, so their card on the Members tab
-- was blank. These let the DM give themselves a name, a short blurb and a picture
-- for one campaign. They live on the DM's own campaign_members row: the existing
-- "DMs can manage campaign members" policy already lets the DM write it and
-- "Campaign members can view fellow members" already lets the party read it.
alter table campaign_members
  add column if not exists profile_name text,
  add column if not exists profile_bio text,
  add column if not exists profile_portrait_url text;
