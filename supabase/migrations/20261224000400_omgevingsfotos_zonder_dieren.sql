-- Omgevingsfoto's op voorbeeldsites (24 dec 2026): foto's van dieren, planten en mensen in plaats van de plek weghalen.
-- Alleen deze foto's (op hun Commons-pagina) verdwijnen; de rest en de volgorde blijven. Een lege lijst verbergt het fotoblok.
-- Eerst Casa Gialla: de hagedis wordt een foto van het dorp Sonnino.
update public.houses set content = jsonb_set(content, '{areaPics}', (
  select jsonb_agg(case when e->>4 = 'https://commons.wikimedia.org/wiki/File:Podarcis_siculus_10_2015_02.jpg' then '["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Sonnino_dall%27alto_-_particolare_del_centro_storico.jpg/960px-Sonnino_dall%27alto_-_particolare_del_centro_storico.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail", "Het oude centrum van Sonnino", "Noce09", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Sonnino_dall%27alto_-_particolare_del_centro_storico.jpg"]'::jsonb else e end order by i)
  from jsonb_array_elements(content->'areaPics') with ordinality x(e, i)))
where name = 'Casa Gialla' and jsonb_typeof(content->'areaPics') = 'array'
  and exists (select 1 from jsonb_array_elements(content->'areaPics') e where e->>4 = 'https://commons.wikimedia.org/wiki/File:Podarcis_siculus_10_2015_02.jpg');

with weg(url) as (values
  ('https://commons.wikimedia.org/wiki/File:Date_Palm_(Palma_Datilera)_(Phoenix_dactylifera)_-_Guardamar_del_Segura,_Spain_2024-02-04_(01).jpg'),
  ('https://commons.wikimedia.org/wiki/File:Cigue%C3%B1uela_San_Pedro.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Herryz1.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Marmaronetta_angustirostris,_Clot-de-Galvany,_Alicante_5.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Marmaronetta_angustirostris,_Clot-de-Galvany,_Alicante_2.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Isla_Tropicalia_Tabarca.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Waiting_for_the_fishing_boats_(4042569928).jpg'),
  ('https://commons.wikimedia.org/wiki/File:Falerone_Roverella_Teatro_Romano_07.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Falerone_Roverella_Teatro_Romano_05.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Goldentail_Moray_on_Calabas_Reef_(148490875).jpg'),
  ('https://commons.wikimedia.org/wiki/File:Bonaire_M0010461_(2085014077).jpg'),
  ('https://commons.wikimedia.org/wiki/File:Dutch_Miss_Universe_-_1994_(3582404517).jpg'),
  ('https://commons.wikimedia.org/wiki/File:Metrioptera_bicolor_female_(31838930366).jpg'),
  ('https://commons.wikimedia.org/wiki/File:Red-rumped_swallow_in_Calpe,_Spain_-_May_2018_01.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Parasito%C3%AFd_of_Dryocosmus_kuriphilus_(31992291792).jpg'),
  ('https://commons.wikimedia.org/wiki/File:Gall_of_Dryocosmus_kuriphilus_(32022324331).jpg'),
  ('https://commons.wikimedia.org/wiki/File:Rana_en_Rambla_de_las_Estacas.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Flores_espirituales_-_Flickr_-_SergioTudela.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Podarcis_siculus_10_2015_02.jpg'))
update public.houses h set content = jsonb_set(h.content, '{areaPics}', coalesce((
  select jsonb_agg(e order by i) from jsonb_array_elements(h.content->'areaPics') with ordinality x(e, i)
  where not exists (select 1 from weg where url = e->>4)), '[]'::jsonb))
where jsonb_typeof(h.content->'areaPics') = 'array'
  and exists (select 1 from jsonb_array_elements(h.content->'areaPics') e join weg on url = e->>4);
