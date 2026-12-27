-- Iemke (27 dec 2026, "Ja, zet alle zeven terug"): ook Appartementen Albir krijgt weer de oorspronkelijke indeling.
-- Het paneel "Maak hem van jou" blijft, want houses.opzet_nieuw blijft aan. De uitgeschreven teksten in content.opzet blijven bewaard.
update public.houses set content = content #- '{opzet,aan}'
 where id = 'b1904d42-824c-4a77-9c64-07628732f47e' and content->'opzet' ? 'aan';

-- De links van vier van de zes testeigenaren (E12) verliepen tussen 3 en 9 januari, vóór de controle op 21 januari. Ze blijven werken tot 31 januari.
update public.previews set expires_at = '2027-01-31 23:00+00'
 where token in ('4484565ab98ad87f45cf4040', '4ac8e4840e7bf38a583c9fe1', '365327ef00576bca7a7021b5', 'f870831bb2499d71e3868f0e')
   and expires_at > now() and expires_at < '2027-01-31 23:00+00';
