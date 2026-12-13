-- A/B-test eerste bericht (Iemke 13 dec): 'kort' (huidige tekst) of 'verhaal' (inspirerend, lijn van mail D).
alter table public.mail_concepten add column if not exists variant text;
alter table public.tasks add column if not exists variant text;
comment on column public.mail_concepten.variant is 'A/B-variant van het eerste bericht: kort of verhaal';
comment on column public.tasks.variant is 'A/B-variant van een Marktplaats-/contactformulierbericht: kort of verhaal';
-- Alles wat al klaarstaat of verstuurd is, is de korte variant.
update public.mail_concepten set variant = 'kort' where stap = 'A' and variant is null;
update public.tasks set variant = 'kort' where variant is null and (title like 'Marktplaats-bericht:%' or title like 'Contactformulier:%');
