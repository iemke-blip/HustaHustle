-- Afleverstatus per verzonden mail (Iemke 13 dec): afgeleverd, gebounced, geopend. Geen klikmeting.
-- Gevuld door edge function resend-webhook (Resend-webhook, ondertekend met RESEND_WEBHOOK_SECRET).
alter table mail_concepten
  add column if not exists afgeleverd_at timestamptz,
  add column if not exists bounce_at timestamptz,
  add column if not exists bounce_reden text,
  add column if not exists klacht_at timestamptz,
  add column if not exists geopend_at timestamptz,
  add column if not exists laatst_geopend_at timestamptz,
  add column if not exists opens int not null default 0;

create index if not exists mail_concepten_provider_id on mail_concepten (provider_id);

-- Eén Resend-gebeurtenis verwerken. Bounce of klacht: adres op de suppression_list en reeks stoppen.
create or replace function mail_status_verwerk(p_provider_id text, p_type text, p_at timestamptz, p_reden text default null)
returns text language plpgsql security definer set search_path = public as $$
declare m mail_concepten;
begin
  select * into m from mail_concepten where provider_id = p_provider_id;
  if not found then return 'onbekend'; end if;
  if p_type = 'email.delivered' then
    update mail_concepten set afgeleverd_at = coalesce(afgeleverd_at, p_at) where id = m.id;
  elsif p_type = 'email.opened' then
    update mail_concepten set geopend_at = coalesce(geopend_at, p_at),
      laatst_geopend_at = greatest(coalesce(laatst_geopend_at, p_at), p_at), opens = opens + 1 where id = m.id;
    if m.geopend_at is null and m.owner_id is not null then
      insert into events (owner_id, kind, data) values (m.owner_id, 'mail_geopend', jsonb_build_object('mail', m.id, 'stap', m.stap));
    end if;
  elsif p_type in ('email.bounced', 'email.complained') then
    if p_type = 'email.bounced' then
      update mail_concepten set bounce_at = coalesce(bounce_at, p_at), bounce_reden = left(p_reden, 500) where id = m.id;
    else
      update mail_concepten set klacht_at = coalesce(klacht_at, p_at) where id = m.id;
    end if;
    if not exists (select 1 from suppression_list where lower(email) = lower(m.aan)) then
      insert into suppression_list (email, reason)
      values (lower(m.aan), case when p_type = 'email.bounced' then 'mail gebounced' else 'als spam gemeld' end);
    end if;
    if m.owner_id is not null then
      update sequence_enrollments set stopped_at = now(), stop_reason = case when p_type = 'email.bounced' then 'bounce' else 'spamklacht' end
       where owner_id = m.owner_id and stopped_at is null;
      insert into events (owner_id, kind, data) values (m.owner_id,
        case when p_type = 'email.bounced' then 'mail_gebounced' else 'mail_spamklacht' end,
        jsonb_build_object('mail', m.id, 'reden', p_reden));
    end if;
  else
    return 'genegeerd';
  end if;
  return 'ok';
end $$;
revoke execute on function mail_status_verwerk(text, text, timestamptz, text) from public, anon, authenticated;
