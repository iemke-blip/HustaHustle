-- Casa Sette Cipressi (Iemke 13 dec): hun eigen weekprijzen als prijsregels, zodat de voorbeeldsite per periode rekent.
-- Bron: hun eigen prijstekst (price.note). Middenseizoen 3 apr t/m 3 jul en 4 sep t/m 30 okt 2027: € 2.150 per week
-- voor Casa (6 p.) = € 307 per nacht. Hoogseizoen 3 jul t/m 4 sep 2027: alleen het hele huis (10 p.), € 3.650 per week
-- = € 521 per nacht. Alleen per week te huur (min. 7 nachten). Buiten die periodes noemen ze geen prijs: dan geen prijs.
-- Casetta heeft geen losse prijs (alleen samen met Casa), dus daar geen prijs per periode.
update houses set content = jsonb_set(
    content || jsonb_build_object('pricing', '{"seasons":[
      {"name":"middenseizoen","from":"2027-04-03","to":"2027-07-02","price":307,"min_nights":7},
      {"name":"hoogseizoen (hele huis)","from":"2027-07-03","to":"2027-09-03","price":521,"min_nights":7},
      {"name":"middenseizoen","from":"2027-09-04","to":"2027-10-30","price":307,"min_nights":7}],
      "min_nights":7,"clean":200,"bron":"eigen prijstekst"}'::jsonb),
    '{units,0,from}', '307')
where id = '8225cdc3-b898-41ef-b23a-9d861c49052e'
  and (content->'pricing' is null or content->'pricing' = 'null'::jsonb)
  and content->'units'->0->>'name' = 'Casa';
