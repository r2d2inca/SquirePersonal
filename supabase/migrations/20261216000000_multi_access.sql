-- Multiple characters and campaigns for approved accounts.
--
-- Every account gets one character and one campaign (one it runs, and one it plays in).
-- Accounts with profiles.multi_access can keep a roster of characters, run several
-- campaigns, and play in several campaigns with a different character in each.
-- Access is granted from the in-app admin page.
--
-- The admin is whoever is signed in with an email listed in admin_emails; there is no
-- other way in. That account can also read any character, to export it for a player who
-- has lost access. After running this file, name the admin from the SQL editor:
--   insert into admin_emails (email) values ('<the admin sign-in email>');

alter table profiles add column if not exists multi_access boolean not null default false;

-- Readable and writable only from the SQL editor / service role: RLS is on with no policies.
create table if not exists admin_emails (
  email text primary key
);
alter table admin_emails enable row level security;

-- ─── Helpers ───

-- True when the account's confirmed sign-in email is on the admin list.
create or replace function public.is_admin_user(p_user uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from auth.users u
    join admin_emails a on lower(a.email) = lower(u.email)
    where u.id = p_user and u.email_confirmed_at is not null
  )
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select public.is_admin_user(auth.uid())
$$;

create or replace function public.has_multi_access(p_user uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select coalesce((select multi_access from profiles where id = p_user), false) or public.is_admin_user(p_user)
$$;

-- ─── Only the admin may change the access flag ───
-- The profiles policy lets a user write their own row, so without this anyone could
-- grant themselves access. Calls with no signed-in user (SQL editor, service role) pass.

create or replace function public.protect_profile_flags()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.multi_access := false;
  else
    new.multi_access := old.multi_access;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_flags on profiles;
create trigger trg_protect_profile_flags
before insert or update on profiles
for each row execute function public.protect_profile_flags();

-- ─── Admin page ───

create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  display_name text,
  multi_access boolean,
  is_admin boolean,
  character_count integer,
  campaign_count integer,
  created_at timestamptz
)
language plpgsql stable security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not allowed';
  end if;
  return query
    select p.id,
           u.email::text,
           p.display_name,
           p.multi_access,
           public.is_admin_user(p.id),
           (select count(*)::integer from characters c where c.user_id = p.id),
           (select count(*)::integer from campaigns g where g.user_id = p.id),
           p.created_at
    from profiles p
    join auth.users u on u.id = p.id
    order by p.created_at desc;
end;
$$;

create or replace function public.admin_set_multi_access(p_user uuid, p_enabled boolean)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not allowed';
  end if;
  update profiles set multi_access = p_enabled where id = p_user;
end;
$$;

revoke all on function public.is_admin_user(uuid) from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;
revoke all on function public.admin_list_users() from public, anon;
revoke all on function public.admin_set_multi_access(uuid, boolean) from public, anon;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_set_multi_access(uuid, boolean) to authenticated;

-- ─── Limit: one campaign run per account without access ───
-- Campaigns that already exist are untouched; only creating another is refused.

create or replace function public.enforce_campaign_limit()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and not public.has_multi_access(new.user_id)
     and exists (select 1 from campaigns where user_id = new.user_id) then
    raise exception 'Your account can run one campaign. Ask for multi-campaign access to create another.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_campaign_limit on campaigns;
create trigger trg_enforce_campaign_limit
before insert on campaigns
for each row execute function public.enforce_campaign_limit();

-- ─── Limit: one campaign joined per account without access ───

create or replace function public.join_campaign_by_code(code text)
returns uuid
language plpgsql security definer
set search_path = public
as $$
declare
  cid uuid;
  char_id uuid;
begin
  select id into cid from campaigns where invite_code = upper(code) and is_active = true;
  if cid is null then
    raise exception 'Invalid invite code';
  end if;

  if exists (select 1 from campaign_members where campaign_id = cid and user_id = auth.uid()) then
    raise exception 'Already a member of this campaign';
  end if;

  if not public.has_multi_access(auth.uid())
     and exists (
       select 1 from campaign_members cm
       join campaigns c on c.id = cm.campaign_id
       where cm.user_id = auth.uid() and cm.role = 'player'
     ) then
    raise exception 'Your account can play in one campaign at a time. Leave your current campaign first, or ask for multi-campaign access.';
  end if;

  -- The character being played right now joins the campaign
  select id into char_id from characters where user_id = auth.uid() and is_active = true limit 1;

  insert into campaign_members (campaign_id, user_id, character_id, role)
  values (cid, auth.uid(), char_id, 'player');

  return cid;
end;
$$;

-- ─── Each campaign remembers its own character ───
-- Without access a player has one character, so every membership follows whichever
-- character is active (as before). With access, a membership keeps the character it was
-- joined with; only memberships that have no character yet pick up the active one.

create or replace function public.sync_member_character()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if new.is_active then
    update campaign_members
    set character_id = new.id
    where user_id = new.user_id
      and role = 'player'
      and (character_id is null or not public.has_multi_access(new.user_id));
  end if;
  return new;
end;
$$;

-- A player chooses which of their characters plays in a campaign they belong to.
create or replace function public.set_membership_character(p_campaign uuid, p_character uuid)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not exists (select 1 from characters where id = p_character and user_id = auth.uid()) then
    raise exception 'That character is not yours';
  end if;
  update campaign_members
  set character_id = p_character
  where campaign_id = p_campaign and user_id = auth.uid() and role = 'player';
  if not found then
    raise exception 'You are not a player in that campaign';
  end if;
end;
$$;

revoke all on function public.set_membership_character(uuid, uuid) from public, anon;
grant execute on function public.set_membership_character(uuid, uuid) to authenticated;

-- ─── The admin can read any character, to export it for its owner ───
-- Read only. These sit beside the owners' own policies.

create policy "Admin can read all characters" on characters
  for select using ((select public.is_admin()));
create policy "Admin can read all spells" on spells
  for select using ((select public.is_admin()));
create policy "Admin can read all spell slots" on spell_slots
  for select using ((select public.is_admin()));
create policy "Admin can read all inventory" on inventory_items
  for select using ((select public.is_admin()));
create policy "Admin can read all active effects" on active_effects
  for select using ((select public.is_admin()));
create policy "Admin can read all notes" on notes
  for select using ((select public.is_admin()));
create policy "Admin can read all lore entries" on lore_entries
  for select using ((select public.is_admin()));
create policy "Admin can read all session logs" on session_logs
  for select using ((select public.is_admin()));
