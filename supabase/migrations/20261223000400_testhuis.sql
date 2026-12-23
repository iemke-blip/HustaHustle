-- Testhuis op testhuis.huusta.com: online boeken laten zien en uitproberen zonder echt huis of echt geld.
-- De eigenaar is is_test, dus het huis telt niet mee in de leadlijst en de signalen van het CRM.
-- Weghalen: CRM, Agents, testdata opruimen (of: delete from owners where id = 'a0000000-0000-4000-8000-000000000001').

-- Proefboekingen niet in de tijdlijn (en dus niet in cijfers op basis van events).
create or replace function bookings_tijdlijn() returns trigger
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  if new.source = 'blokkade' or new.hold_until is not null or new.is_test then return new; end if;
  if tg_op = 'UPDATE' and new.status is not distinct from old.status and old.hold_until is null then return new; end if;
  select owner_id into o from houses where id = new.house_id;
  insert into events (owner_id, kind, data) values (o, 'boeking', jsonb_build_object(
    'status', new.status, 'via', coalesce(new.ota_name, new.source), 'aankomst', new.arrival, 'vertrek', new.departure,
    'bedrag', new.amount));
  return new;
end;
$$;

-- Verlopen holds loslaten, en proefboekingen na 4 dagen wissen (voor de eerste betaalherinnering), zodat de
-- kalender van het testhuis leeg blijft en er geen gegevens van proefgasten blijven staan.
create or replace function siteboekingen_opruimen() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update bookings set status = 'geannuleerd', updated_at = now()
   where source = 'site' and status <> 'geannuleerd' and hold_until < now();
  get diagnostics n = row_count;
  delete from bookings where source = 'site' and is_test and created_at < now() - interval '4 days';
  return n;
end;
$$;
revoke execute on function siteboekingen_opruimen() from public, anon, authenticated;

insert into owners (id, name, email, status, source, is_test)
values ('a0000000-0000-4000-8000-000000000001', 'Testhuis Huusta', 'testhuis@huusta.com', 'live', 'website', true)
on conflict do nothing;

insert into houses (id, owner_id, name, country, region, sleeps, slug, site_status, live_at, template, languages, photos, content)
select 'a0000000-0000-4000-8000-000000000002', id, 'Testhuis Huusta', 'Oostenrijk', 'Salzburgerland', 8, 'testhuis', 'live', now(), 'alpenlicht', array['nl', 'de', 'en'],
  '[{"key":"hero","caption":"Houten chalet in de sneeuw"},{"key":"living","caption":"Woonkamer"},{"key":"kitchen","caption":"Keuken"},{"key":"bedroom","caption":"Slaapkamer"},{"key":"terrace","caption":"Terras"},{"key":"extra","caption":"Sauna"},{"key":"detail","caption":"Bij het raam"}]'::jsonb,
  jsonb_build_object(
    'fotomap', '/voorbeeld/almenruh/', 'place', 'Voorbeelddorp', 'guests', 8,
    'intro', 'Dit is een testhuis. Kies een periode en doe een proefboeking, zoals een gast dat zou doen. Er wordt niets echt geboekt of betaald.',
    'houseT', 'Probeer het uit', 'houseP', 'Het huis is verzonnen en de foto’s zijn met AI gemaakt. Alleen het boeken werkt echt: de dagen gaan dicht, je krijgt een mail en de eigenaar ziet je boeking. Proefboekingen worden na vier dagen gewist.',
    'ben', '[["Boek een periode","Kies aankomst en vertrek in de kalender en vul je gegevens in."],["Kijk in je mail","Je krijgt meteen de reservering met een voorbeeld van de rekeninggegevens."],["Maak niets over","Het rekeningnummer bestaat niet."]]'::jsonb,
    'pricing', '{"base":180,"weekend_pct":10,"min_nights":3,"clean":110,"tourist_tax":2.5}'::jsonb,
    'price', '{"from":180,"clean":110}'::jsonb,
    'i18n', '{"en":{"intro":"This is a test house. Pick your dates and make a trial booking, just like a guest would. Nothing is really booked or paid.","houseT":"Try it out","houseP":"The house is made up and the photos were made with AI. Only the booking works for real: the dates close, you get an email and the owner sees your booking. Trial bookings are deleted after four days.","ben":[["Book your dates","Pick arrival and departure in the calendar and fill in your details."],["Check your email","You get the reservation straight away, with sample bank details."],["Do not transfer anything","The account number does not exist."]]},"de":{"intro":"Das ist ein Testhaus. Wählen Sie einen Zeitraum und machen Sie eine Probebuchung, wie ein Gast. Es wird nichts wirklich gebucht oder bezahlt.","houseT":"Probieren Sie es aus","houseP":"Das Haus ist erfunden und die Fotos wurden mit KI erstellt. Nur das Buchen funktioniert wirklich: Die Tage werden belegt, Sie erhalten eine E-Mail und der Eigentümer sieht Ihre Buchung. Probebuchungen werden nach vier Tagen gelöscht.","ben":[["Zeitraum buchen","Wählen Sie An- und Abreise im Kalender und geben Sie Ihre Daten ein."],["E-Mails ansehen","Sie erhalten sofort die Reservierung mit Beispiel-Bankdaten."],["Nichts überweisen","Die Kontonummer gibt es nicht."]]}}'::jsonb)
  from owners where id = 'a0000000-0000-4000-8000-000000000001'
on conflict do nothing;

insert into boek_instellingen (house_id, online_aan, betaalwijze, iban, iban_naam, contact_email, adres, annuleren_dagen, borg, aankomst)
select id, true, 'overboeking', 'NL13TEST0123456789', 'TEST, niet overmaken', 'hallo@huusta.com', 'Voorbeeldweg 1, Voorbeelddorp', 30, 250,
  '{"nl":"Dit is een voorbeeld van je aankomstinformatie.\nParkeren: naast het huis.\nSleutel: in het kastje bij de deur, code 0000.\nWifi: Testhuis, wachtwoord voorbeeld.","en":"This is an example of your arrival information.\nParking: next to the house.\nKey: in the box by the door, code 0000.\nWifi: Testhuis, password example.","de":"Das ist ein Beispiel Ihrer Anreiseinformationen.\nParken: neben dem Haus.\nSchlüssel: im Kästchen an der Tür, Code 0000.\nWLAN: Testhuis, Passwort beispiel."}'::jsonb
  from houses where id = 'a0000000-0000-4000-8000-000000000002'
on conflict do nothing;
