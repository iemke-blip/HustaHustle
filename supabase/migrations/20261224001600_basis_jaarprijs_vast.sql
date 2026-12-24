-- Eerste jaar Basis is € 699 (besluit Iemke, 15 dec; staat zo op huusta.com). Drie migraties deelden hun versienummer met een
-- andere, werden daardoor nooit als toegepast genoteerd en draaiden bij elke uitrol opnieuw. pakketten_dec zette de prijs
-- zo telkens terug op € 745. Die drie hebben nu een eigen nummer; supabase-deploy.sh weigert dubbele nummers.
update packages set first_year = 699 where code = 'basis';
