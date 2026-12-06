-- Testgegevens uit de eind-tot-eindtest van de beheeromgeving (2-6 dec 2026) opruimen.
-- Alleen deze vaste ids; doet niets als ze al weg zijn.
do $$
begin
  begin
    delete from storage.objects where bucket_id = 'huisfotos' and name like '3f19f0e8-b0f2-4928-be3f-18e80e9e0f7a/%';
  exception when others then raise notice 'Testfoto niet verwijderd: %', sqlerrm; -- opslag mag dit soms niet via SQL
  end;
  delete from owners where id = '499eaa16-4bc6-4d6a-b403-068261d2bc7d' and name = 'Testeigenaar Beheer';
  delete from houses where id = '3f19f0e8-b0f2-4928-be3f-18e80e9e0f7a' and name = 'Testhuis Beheer';
  delete from profiles where id = '4d1d6493-90da-4594-8bdb-f7a133b8b5dc';
  delete from auth.users where id = '4d1d6493-90da-4594-8bdb-f7a133b8b5dc' and email = 'beheer-test@example.com';
end $$;
