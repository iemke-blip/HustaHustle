-- Drie soorten leads in het CRM (Iemke 13 dec): eigenaren, makelaars en facility-bedrijven.
alter table owners add column if not exists categorie text not null default 'eigenaar'
  check (categorie in ('eigenaar', 'makelaar', 'facility'));
create index if not exists owners_categorie on owners (categorie);

-- Facility-bedrijven: herkenbaar aan het vondst-event van de sales-agent.
update owners set categorie = 'facility'
 where id in (select owner_id from events where kind = 'gevonden_door_agent' and data->>'categorie' = 'facility');

-- Landnamen gelijk trekken (enkele Marktplaats-leads kregen een landcode).
update owners set country = 'Oostenrijk' where country = 'AT';
update owners set country = 'Spanje' where country = 'ES';

-- Makelaars Second Home Beurs Utrecht 2027 als lead (bron partner), uit makelaars/beurs-utrecht-2027-makelaars.csv.
with mk(naam, website, land, email, telefoon, contact, taal) as (values
  ('Albania Invest', 'https://www.albania-invest.nl', 'Albanië', 'erik@albania-invest.nl', '+31616578353', 'Erik Olieman (CFO)', 'NL'),
  ('Albion Invest', 'https://albioninvest.nl/', 'Verenigd Koninkrijk', 'rdiekema@albioninvest.nl', null, 'Rick Diekema (Co-founder & Partner)', 'NL'),
  ('Alpendreams', 'http://www.alpendreams.eu', 'Kroatië', 'valentijn@alpendreams.eu', '+4369910658625', 'Valentijn Hubers (Eigenaar)', 'NL'),
  ('Atlas International Estates', 'http://www.atlasinternational.com', 'Spanje', 'uk@atlasinternational.com', '+34965715169', null, 'NL'),
  ('Azuma Developments', 'http://azumadevelopments.com', 'Indonesië', 'reggy@azumadevelopments.com', null, 'Reggy Maar (COO)', 'NL'),
  ('B&D France', 'http://www.bdfrance.nl', 'Frankrijk', 'info@bdfrance.nl', '+31628536127', null, 'NL'),
  ('B&L Promotions Costa Blanca', 'https://www.blpromotions.com/nl/', 'Spanje', 'info@blpromotions.com', '+34966764040', null, 'NL'),
  ('Basecamp Eco-resorts', 'https://www.basecamp-ecoresorts.com/', 'Indonesië', 'gertjan@basecamp-ecoresorts.com', '+31205312234', 'Gertjan Hoffer (Co-Founder)', 'NL'),
  ('Bel’maison', 'https://www.belmaison.immo/', 'Frankrijk', null, '+32472515630', null, null),
  ('Best Luxury Properties', 'https://www.bestluxuryproperties.ae', 'Verenigde Arabische Emiraten', 'info@bestluxuryproperties.ae', '+32474493268', null, 'NL'),
  ('Buitenhuis Partners', 'https://www.buitenhuispartners.nl', 'Kaapverdië', 'info@buitenhuispartners.nl', '+31183745201', null, 'NL'),
  ('Casali di Toscana', 'https://www.casaliditoscana.com', 'Italië', 'carole@casaliditoscana.com', null, null, 'NL'),
  ('CEG Group AG', 'https://www.ceg.ag/', 'Malediven', null, null, null, null),
  ('Circasa', 'https://www.circasa.nl/', 'Spanje', null, null, null, null),
  ('Clees & Vogel', 'https://www.cleesvogel.com', 'Spanje', 'sales@cleesvogel.com', '+62620366999', null, 'NL'),
  ('Coco Development', 'https://cocodevelopmentgroup.com', 'Indonesië', 'flaminia@cocodevelopmentgroup.com', null, 'Flaminia Buda (Partner, Property Advisor)', 'EN'),
  ('Corcoran Micasamo', 'https://www.corcoranmicasamo.com/', 'Spanje', 'darren@micasamo.com', '+34868482547', 'Darren Brown (CEO Founder)', 'EN'),
  ('Costa Group Estates', 'http://www.costablancawoningen.com/', 'Spanje', 'info@costagroupestates.com', null, null, 'NL'),
  ('Domisi Estates', 'https://domisi.group/', 'Dominicaanse Republiek', null, null, null, null),
  ('Dop Makelaars', 'http://www.dop.nl', 'Frankrijk', 'hdop@dop.nl', '+31320264175', 'Henk Dop (Owner)', 'NL'),
  ('Dormio Investments', 'https://www.dormioinvestments.nl', 'Curaçao', 'laurensbosscher@dormio.eu', '+31263537702', 'Laurens Bosscher (Sales Director)', 'NL'),
  ('Dubai-Property.nl', 'http://www.dubai-property.nl', 'Verenigde Arabische Emiraten', 'arja@dubai-property.nl', '+31853036574', null, 'NL'),
  ('Dunas de Barbate', 'http://www.barbatecosta.com', 'Spanje', null, null, null, null),
  ('DWM Vivir en España', 'https://dwmvivirenespana.com/', 'Spanje', null, '+34602006624', null, null),
  ('Ensar Estates', 'https://www.ensarestates.com', 'Verenigde Arabische Emiraten', 'info@ensarestates.com', null, null, 'NL'),
  ('Esmare Turkey', 'http://www.esmare-turkey.com', 'Turkije', null, '+31622404422', null, null),
  ('Esphouses', 'https://www.esphouses.nl/', 'Spanje', null, null, null, null),
  ('Galvez Real Estate', 'https://galvezspain.com/', 'Spanje', null, null, null, null),
  ('GeGe Group & Thuis in Hongarije Makelaardij', 'https://thuis-in-hongarije-makelaardij.nl/', 'Hongarije', null, null, null, null),
  ('Genius Property Spain', 'https://www.geniuspropertyspain.com/', 'Spanje', 'stewart.banks@geniuspropertyspain.com', null, 'Stewart Banks (Business Partner)', 'EN'),
  ('Green Village Homes', 'https://greenvillagehomes.be/', 'België', null, null, null, null),
  ('Grupo VAPF', 'https://www.vapf.com/', 'Spanje', 'dir.constructora@vapf.com', '+34965734017', 'Vicente Mallol Oliver (Director de Construcción)', 'EN'),
  ('Heerlijk Thuis in Spanje', 'https://www.mijnheerlijkthuis.nl', 'Spanje', 'info@mijnheerlijkthuis.nl', '+31103037271', null, 'NL'),
  ('Hibaroo', 'http://www.hibaroo.com', 'Spanje', 'rob@hibaroo.com', null, 'Rob Knops (Co-Founder)', 'NL'),
  ('Home Espana La Zenia', 'http://www.homeespana.com', 'Spanje', 'kieran@homeespana.com', '+34966821121', 'Kieran Byrne (Founder The HomeEspana Group)', 'EN'),
  ('Homes in Asia – Juwai IQI', 'http://www.homesinasia.nl', 'Saudi Arabië', 'info@homesinasia.com', null, null, 'NL'),
  ('Housing Marbella', 'https://www.housingmarbella.com/', 'Spanje', 'info@housingmarbella.com', '+34617435600', null, 'NL'),
  ('Huis Kopen Portugal', 'https://huiskopenportugal.nl/', 'Portugal', null, '+31640263472', null, null),
  ('Ikzoekeenhuisinspanje.nl', 'https://ikzoekeenhuisinspanje.nl/', 'Spanje', 'sales@ikzoekeenhuisinspanje.nl', '+34692583870', null, 'NL'),
  ('Immodelux', 'https://www.immodelux.com/', 'Spanje', 'alain@immodelux.com', null, 'Alain Gillet (Eigenaar)', 'NL'),
  ('Intermed Snc', 'http://www.intermedcasali.it', 'Italië', 'info@intermedcasali.com', null, null, 'NL'),
  ('IPM Spain', 'https://ipmspain.com/', 'Spanje', 'info@ipmspain.nl', '+34966280773', null, 'NL'),
  ('Isla Canela S.A.', 'https://www.islacanela.es/en/', 'Spanje', 'comercial@islacanela.es', '+34959479525', 'Jose San Roman (Director General)', 'EN'),
  ('ItaliaCasa', 'https://www.italiacasa.nl/', 'Italië', 'rhofsteede@italiacasa.nl', '+31713649732', 'Robert Hofsteede (Co Owner ItaliaCasa SRLs)', 'NL'),
  ('Jog Promotions and constructions', 'https://www.jogpromotions.com/es/', 'Spanje', null, null, null, null),
  ('Koop in Spanje – Nederlandse Makelaar in Spanje', 'http://www.koopinspanje.nl', 'Spanje', 'info@koopinspanje.nl', '+31413410044', null, 'NL'),
  ('Kuma Estates', 'https://kuma-estates.com/', 'Spanje', 'willeke@kumaholidayspaces.com', '+31619352492', 'Willeke Beerekamp (Owner)', 'NL'),
  ('La Dolce Casa', 'http://www.ladolcecasa.nl', 'Italië', 'esmee@ladolcecasa.nl', '+31612502583', null, 'NL'),
  ('LDR Group', 'https://www.ldrgroup.nl/', 'Indonesië', null, '+31855808210', null, null),
  ('Le Case di Dorrie', 'http://www.lecasedidorrie.com', 'Italië', 'lecasedidorrie@gmail.com', null, null, 'NL'),
  ('Luxhomes Portugal', 'https://luxhomes.pt', 'Portugal', 'info@luxhomes.pt', '+351922262572', null, 'NL'),
  ('Mambo Developers', 'https://www.mambodevelopers.com/', 'Curaçao', 'info@mambodevelopers.com', '+59995660707', null, 'NL'),
  ('MB Homes Zanzibar', 'https://mbhomes.tz', 'Tanzania', 'hello@mbhomes.tz', null, null, 'NL'),
  ('Medland Spanje', 'http://www.medlandspain.com', 'Spanje', 'richard.hart@medlandspain.com', '+34965033910', 'Richard Hart (Director Gerente)', 'EN'),
  ('Mi Casa Familie', 'https://www.micasafamilie.com', 'Spanje', 'info@micasafamilie.com', null, null, 'NL'),
  ('Moraga Immo', 'http://moraga.immo', 'Spanje', 'lisa@moraga.immo', '+34635963306', 'Lisa Moraga-Garcia (Mede-eigenaar)', 'NL'),
  ('MPC Group', 'https://mpc-group.es', 'Spanje', 'manuel.pertusa@mpc-group.es', '+34965055099', 'Manuel Pertusa (President/CEO)', 'EN'),
  ('MYBA Homes', 'https://www.mybuyeragent.nl', 'Spanje', null, null, null, null),
  ('NextHome', 'https://www.mynexthome.nl', 'Suriname', 'jeroen@mynexthome.nl', '+31252688030', 'Jeroen Van Der Werff (Managing Director and Co-owner)', 'NL'),
  ('Norcab', 'https://www.norcab.nl/', 'Noorwegen', 'johanna.vanriessen@norcab.nl', '+4917645171925', 'Johanna Van Riessen (Owner)', 'NL'),
  ('Nos llhas Real Estate', 'https://nosilhasrealestate.com/', 'Kaapverdië', 'fuat@nosilhasrealestate.com', '+2389976269', 'Fuat Pektok (Company Owner)', 'NL'),
  ('Novus Habitat', 'https://novushabitat.com/', 'Spanje', 'portals@novushabitat.es', '+3546203463', null, 'NL'),
  ('Oostenrijk Makelaar I Erik Zwart E.U.', 'https://oostenrijk-makelaar.nl/', 'Oostenrijk', 'info@de-oostenrijk-makelaar.at', '+4368181421535', null, 'NL'),
  ('Palmera Blue Holidays', 'https://www.palmerablue.com', 'Spanje', 'info@palmerablue.com', '+34865603794', null, 'NL'),
  ('Pinoso Villas', 'http://www.pinosovillas.com/', 'Spanje', 'elsje.vermeulen@outlook.com', '+34654901718', null, 'NL'),
  ('Polarhouse Oy', 'http://www.polarhouse.com/nl', 'Finland', 'ville.kongas@polarhouse.com', '+358207559070', 'Ville Kongas (Director Sales & Marketing)', 'EN'),
  ('Portula Noorwegen', 'http://www.portula-noorwegen.nl', 'Noorwegen', 'erikvanriessen@portula.nl', '+31555191968', 'Erik Van Riessen (Eigenaar Portula Noorwegen)', 'NL'),
  ('Property in Sicily', 'https://www.property-in-sicily.estate/', 'Italië', 'info@property-in-sicily.estate', '+393396097076', null, 'NL'),
  ('Real Estate South Africa', 'http://www.lodgeforyou.com', 'Zuid-Afrika', null, null, null, null),
  ('REMAX in Greece (Offices)', 'https://remax-creative.gr/home-26.html', 'Griekenland', null, null, null, null),
  ('Resort Papillon Rochefort', 'https://resort-papillonrochefort.be/', 'België', null, null, null, null),
  ('Ritamar Properties', 'https://ritamarproperties.com/', 'Spanje', 'info@ritamarproperties.com', null, null, 'NL'),
  ('RO Spain Real Estate', 'http://www.ro-spain.com', 'Spanje', 'info@ro-spain.com', '+34966276923', null, 'NL'),
  ('Seefeld Village Investments', 'https://www.seefeldvillage.com', 'Oostenrijk', 'invest@seefeldvillage.com', '+436641650224', null, 'NL'),
  ('Serena Bay', 'https://serena-bay.com/', 'Kaapverdië', 'info@serena-bay.com', null, null, 'NL'),
  ('Sonneil Homes', 'http://www.sonneil.com/nl', 'Spanje', 'dgarcia@sonneil.com', '+34965030870', 'David Garcia (Commercial Director)', 'EN'),
  ('Sud’Arrange', 'https://sudarrange.com', 'Frankrijk', 'gestion@sudarrange.com', '+33616108043', 'Felix Broeckx (CEO and Founder)', 'NL'),
  ('Sunbelt Realty', 'http://www.sunbeltbonaire.com/', 'Bonaire', 'arjan@sunbeltbonaire.com', '+5997176560', 'Arjan Kromhof (Director & Partner)', 'NL'),
  ('Sunset Realtors', 'https://sunset-realtors.com', 'Curaçao', 'jeroen@sunset-realtors.com', '+59996884809', 'Jeroen Spruit (Algemeen directeur)', 'NL'),
  ('TheBaliHouses', 'https://thebalihouses.com/', 'Indonesië', 'julius@thebalihouses.com', '+31613872968', 'Julius Sanders (Founder)', 'NL'),
  ('UrbanRise Developments', 'https://www.urbanrise.es', 'Spanje', 'info@urbanrise.es', null, null, 'NL'),
  ('Vakantiepark De Rimboe & De Woeste Hoogte', 'https://derimboe.nl/', 'Nederland', 'info@derimboe.nl', '+31553781793', null, 'NL'),
  ('Vakantierijk', 'https://www.vakantierijkwaarlandverkoop.nl', 'Nederland', 'info@vakantierijkwaarland.nl', '+31226561447', null, 'NL'),
  ('Vastgoed Portugal', 'https://www.vastgoed-portugal.nl/', 'Portugal', 'laurens@clover-homes.eu', '+351962848111', 'Laurens Beldman (Founder & CEO)', null),
  ('Villa Kroatie by Alpendreams', 'http://www.villakroatie.eu', 'Kroatië', 'daan@alpendreams.eu', null, null, null),
  ('Villages Collection', 'https://villagescollection.fr/', 'Frankrijk', 'contact@villagescollection.fr', null, null, 'NL'),
  ('Villas de Autor', 'https://villasdeautor.com/', 'Spanje', 'info@villasdeautor.com', null, null, 'NL'),
  ('ViVi Real Estate', 'https://vivi-realestate.com/nl/', 'Spanje', 'info@vivi-realestate.com', '+34951121068', null, 'NL'),
  ('VossenCasas', 'http://www.vossencasas.com', 'Spanje', 'henk@vossencasas.nl', null, 'Henk Vos (Directeur/Mede-eigenaar VossenCasas Makelaardij)', 'NL')
)
insert into owners (name, email, phone, phone_is_business, status, source, source_url, country, categorie)
select mk.naam || coalesce(' (' || mk.contact || ')', ''), lower(mk.email), mk.telefoon, mk.telefoon is not null,
       case when exists (select 1 from mail_concepten c where lower(c.aan) = lower(mk.email) and c.status = 'verzonden')
            then 'benaderd'::owner_status else 'gevonden'::owner_status end,
       'partner', mk.website, mk.land, 'makelaar'
  from mk
 where not exists (select 1 from owners o where (mk.email is not null and lower(o.email) = lower(mk.email)) or o.source_url = mk.website);

-- Makelaarsmails aan de juiste makelaar koppelen.
update mail_concepten c set owner_id = o.id
  from owners o
 where c.owner_id is null and o.categorie = 'makelaar' and lower(c.aan) = lower(o.email);

-- Voorbeeldsite van elke makelaar bij die makelaar zetten (zelfde domein als hun website).
update houses h set owner_id = o.id
  from owners o
 where h.owner_id = '02706d6d-169d-4683-8395-32bc564ccdc2' and o.categorie = 'makelaar'
   and regexp_replace(lower(h.existing_site_url), '^https?://(www\.)?([^/]+).*$', '\2')
     = regexp_replace(lower(o.source_url), '^https?://(www\.)?([^/]+).*$', '\2');
update owners set categorie = 'makelaar' where id = '02706d6d-169d-4683-8395-32bc564ccdc2';
