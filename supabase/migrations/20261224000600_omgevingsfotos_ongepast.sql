-- Omgevingsfoto's op voorbeeldsites (24 dec 2026): zes foto's die geen uitnodigende plek laten zien weghalen
-- (oorlogsmonument, museumwand, autosloperij, tankstation, ambulance, Stolperstein). Liever geen foto dan een foute.
with weg(url) as (values
  ('https://commons.wikimedia.org/wiki/File:Stolperstein_f%C3%BCr_Gaddo_Morpurgo_(Ostra).jpg'),
  ('https://commons.wikimedia.org/wiki/File:La_Puebla_De_Castro_-_Chatarreria_Desguace.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Ford_ambulance,_Aruba.JPG'),
  ('https://commons.wikimedia.org/wiki/File:Station-service_TotalEnergies_de_Montaigut-en-Combraille_2023-03-12.JPG'),
  ('https://commons.wikimedia.org/wiki/File:Monumento_alle_vittime_di_guerra.jpg'),
  ('https://commons.wikimedia.org/wiki/File:Museo_delle_terre_di_confine.jpg'))
update public.houses h set content = jsonb_set(h.content, '{areaPics}', coalesce((
  select jsonb_agg(e order by i) from jsonb_array_elements(h.content->'areaPics') with ordinality x(e, i)
  where not exists (select 1 from weg where url = e->>4)), '[]'::jsonb))
where jsonb_typeof(h.content->'areaPics') = 'array'
  and exists (select 1 from jsonb_array_elements(h.content->'areaPics') e join weg on url = e->>4);
