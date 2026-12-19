-- Gratis proefsite (huusta.com/proefsite, experiment E9, 19 dec): eigenaren maken zelf een voorbeeldsite.
-- Leads uit die route krijgen een eigen bron, zodat het experiment in het CRM te meten is.
alter type lead_source add value if not exists 'proefsite';
