-- Iemke (27 dec 2026, "Ja, zet alle zeven terug"): ook Appartementen Albir krijgt weer de oorspronkelijke indeling.
-- Het paneel "Maak hem van jou" blijft, want houses.opzet_nieuw blijft aan. De uitgeschreven teksten in content.opzet blijven bewaard.
update public.houses set content = content #- '{opzet,aan}'
 where id = 'b1904d42-824c-4a77-9c64-07628732f47e' and content->'opzet' ? 'aan';
