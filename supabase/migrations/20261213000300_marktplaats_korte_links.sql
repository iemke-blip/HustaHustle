-- Marktplaats-links zonder titelstuk (…/vakantiehuizen-spanje/m123) geven "niet gevonden".
-- De korte link link.marktplaats.nl/m123 werkt altijd (Iemke 13 dec: "links die niet werken").
update tasks set link = 'https://link.marktplaats.nl/' || substring(link from '/(m[0-9]+)(?:[-/?#]|$)')
 where link ~ 'marktplaats\.nl/v/.*/m[0-9]+' and substring(link from '/(m[0-9]+)(?:[-/?#]|$)') is not null;
update owners set listing_url = 'https://link.marktplaats.nl/' || substring(listing_url from '/(m[0-9]+)(?:[-/?#]|$)')
 where listing_url ~ 'marktplaats\.nl/v/.*/m[0-9]+$';
