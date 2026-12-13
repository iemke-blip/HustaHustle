-- Jávea Stays (Iemke 13 dec): de advertentie noemt twee gelijke appartementen (elk 2 slaapkamers, 2 badkamers,
-- max. 4 personen). Op de voorbeeldsite nu als twee eenheden om uit te kiezen. Geen eigen namen in de advertentie,
-- dus neutraal "Appartement 1" en "Appartement 2"; teksten alleen uit hun advertentie. Foto's per appartement
-- zijn niet bekend, dus beide tonen dezelfde foto's.
update houses set content = content || jsonb_build_object('units', '[
  {"name":"Appartement 1","max":4,"beds":"2 slaapkamers","bath":"2 badkamers","extra":"Open keuken met woonkamer, airco, ruim terras met uitzicht op de bergen, eigen parkeerplaats in de garage","photo":"living","photos":["living","bedroom","terrace","extra"]},
  {"name":"Appartement 2","max":4,"beds":"2 slaapkamers","bath":"2 badkamers","extra":"Open keuken met woonkamer, airco, ruim terras met uitzicht op de bergen, eigen parkeerplaats in de garage","photo":"terrace","photos":["terrace","living","bedroom","extra"]}
]'::jsonb)
where id = 'c797b012-3b2f-469b-afba-003bdebd330f' and not (content ? 'units');
