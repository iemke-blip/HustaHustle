-- Voorbeeldsites toonden een week- of 10-dagenprijs als prijs per nacht (24 dec 2026).
-- price.from en price.top zijn altijd per nacht: weekprijs / 7, afgerond. Per huis nagelezen in de tekst van de eigenaar
-- (eigen site of Marktplaats-advertentie, 24 dec 2026). Alleen als de oude, foute waarde er nog staat.
-- Terugdraaien: de oude from staat per regel in de where.

-- Eenheid klopt met de prijstekst: alleen from en top omrekenen.
update houses h set content = jsonb_set(h.content, '{price}', (h.content->'price') || jsonb_build_object('from', v.van, 'top', v.tot))
from (values
  ('04fea522-ddce-44c6-a149-0631fbdf750e'::uuid,  750, 107, 150),  -- Casa Il Piccolo Principe: 750 tot 1.050 per week
  ('697ca785-f7d3-4911-a17b-e1bbf438d215'::uuid,  995, 142, 197),  -- Maison de Caballero: 995 tot 1.380 per week
  ('c102e4c1-2767-43fc-b419-2b0cb981a672'::uuid,  695,  99, 185),  -- Le Moulin de Lande: 695 tot 1.295 per week
  ('711ea73c-b60a-4a14-8dae-44a76d9bcbdc'::uuid, 1325, 189, 318),  -- Casa Torre: 1.325 (2 pers.) tot 2.225 per week
  ('b64487c5-3ba9-4c09-a68f-bd32a0736ab1'::uuid,  500,  71, 214),  -- Villa Rêvelot: 500 tot 1.500 per week
  ('05849256-c8a5-40a2-8220-ea615fd0fb3c'::uuid,  650,  93, 228),  -- Petit Olympe: 650 tot 1.595 per week
  ('4ca9909f-be2e-42be-b3cb-bc51ddb9d29d'::uuid,  775, 111, 111)   -- Appartement Cumbre del Sol: 775 per week (juli en augustus)
) as v(id, oud, van, tot)
where h.id = v.id and (h.content->'price'->>'from')::numeric = v.oud;

-- Drie huizen waarvan ook de prijstekst anders is dan wat de eigenaar nu schrijft.
create temp table prijs_tekst (id uuid, oud numeric, price jsonb, nl text, en text, de text);
insert into prijs_tekst values
  ('cd98a1e9-e222-4c6d-a6bd-e0e8e1527f44', 550, '{"from":55,"top":75}',
   'Per nacht: december t/m maart € 55, april, mei en september t/m november € 65, juni t/m augustus € 75. Na 7 dagen € 10 per nacht minder.',
   'Per night: December to March € 55, April, May and September to November € 65, June to August € 75. After 7 days € 10 less per night.',
   'Pro Nacht: Dezember bis März € 55, April, Mai und September bis November € 65, Juni bis August € 75. Nach 7 Tagen € 10 weniger pro Nacht.'),
  ('dacfc77c-1f73-4546-871f-df201a0d36d5', 1000, '{"from":154,"top":283}',
   'Per week (2027): Le Verger € 1.080 tot € 1.780, La Vallée € 1.280 tot € 1.980. In voor- en naseizoen ook per nacht, minimaal 3 nachten: Le Verger € 200, La Vallée € 230. Inclusief eindschoonmaak en linnen.',
   'Per week (2027): Le Verger € 1,080 to € 1,780, La Vallée € 1,280 to € 1,980. In spring and autumn also per night, minimum 3 nights: Le Verger € 200, La Vallée € 230. Including final cleaning and linen.',
   'Pro Woche (2027): Le Verger € 1.080 bis € 1.780, La Vallée € 1.280 bis € 1.980. In der Vor- und Nachsaison auch pro Nacht, mindestens 3 Nächte: Le Verger € 200, La Vallée € 230. Inklusive Endreinigung und Wäsche.'),
  -- Haus Arlberg: € 735 is per persoon voor 7 nachten (groepen van 11 tot 26). Geen prijs per nacht voor het huis, dus from weg.
  ('bc0c875e-da73-4711-a2e8-15332cdc0a48', 735, '{"from":null}',
   '7 nachten vanaf € 735 per persoon (februari 2027), zoals vermeld op de eigen site.',
   '7 nights from € 735 per person (February 2027), as listed on the owner’s own site.',
   '7 Nächte ab € 735 pro Person (Februar 2027), laut eigener Website.');

update houses h set content = jsonb_set(jsonb_set(jsonb_set(jsonb_set(h.content,
    '{price}', jsonb_strip_nulls((h.content->'price') || t.price || jsonb_build_object('note', t.nl))),
    '{i18n,src,priceNote}', to_jsonb(t.nl)),
    '{i18n,en,priceNote}', to_jsonb(t.en)),
    '{i18n,de,priceNote}', to_jsonb(t.de))
from prijs_tekst t
where h.id = t.id and (h.content->'price'->>'from')::numeric = t.oud;

-- Le Veau Vert: twee gîtes met elk een eigen prijs.
update houses set content = jsonb_set(jsonb_set(content,
    '{units,0}', (content->'units'->0) || '{"from":183,"top":283}'),
    '{units,1}', (content->'units'->1) || '{"from":154,"top":254}')
where id = 'dacfc77c-1f73-4546-871f-df201a0d36d5'
  and content->'units'->0->>'name' = 'La Vallée' and content->'units'->1->>'name' = 'Le Verger'
  and not (content->'units'->0 ? 'from');

drop table if exists prijs_tekst;
