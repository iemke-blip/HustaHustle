-- Nieuwe verhuurders volgen: eigenaren die net met een advertentie op Marktplaats, Airbnb,
-- Booking of een gids staan. Invoer is handmatig (vanuit bewaarde zoekopdrachten), geen scraping.
alter table owners
  add column if not exists listing_platform text
    check (listing_platform in ('marktplaats', 'airbnb', 'booking', 'vrbo', 'gids', 'anders')),
  add column if not exists listing_url text,
  add column if not exists listing_first_seen date,
  add column if not exists listing_reviews int,                    -- aantal reviews bij eerste keer zien
  add column if not exists listing_new boolean not null default false; -- nieuwe advertentie (0 of weinig reviews)

create index if not exists owners_listing_new_idx on owners (listing_new) where listing_new;
