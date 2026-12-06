// deno test supabase/functions/sales-agent/reviews_test.ts
import { assertEquals } from "jsr:@std/assert@1";
import { mergeReviews, normalizeReview, normalizeScore, reviewsFromJsonLd, toMonth } from "./reviews.ts";

Deno.test("datum naar JJJJ-MM", () => {
  assertEquals(toMonth("2025-08-14"), "2025-08");
  assertEquals(toMonth("augustus 2025"), "2025-08");
  assertEquals(toMonth("März 2024"), "2024-03");
  assertEquals(toMonth("08/2023"), "2023-08");
  assertEquals(toMonth("onbekend"), undefined);
});

Deno.test("geen teksten van platforms, wel van eigen site", () => {
  assertEquals(normalizeReview({ text: "Heerlijk huis, alles was schoon en de eigenaar hielp ons goed.", source: "Airbnb" }, "Eigen site"), null);
  const r = normalizeReview({ text: "Heerlijk huis, alles was schoon en de eigenaar hielp ons goed.", name: "Els", score: 4.5, scale: 5, date: "juli 2025" }, "Gastenboek");
  assertEquals(r?.source, "Gastenboek");
  assertEquals(r?.date, "2025-07");
  assertEquals(r?.score, 4.5);
  assertEquals(normalizeReview({ text: "Top!" }, "Eigen site"), null); // te kort
});

Deno.test("score alleen met link naar een bekend platform", () => {
  assertEquals(normalizeScore({ score: 9.1, count: 37, url: "https://www.booking.com/hotel/at/x.html" })?.source, "Booking.com");
  assertEquals(normalizeScore({ score: 4.9, count: 12, url: "https://www.airbnb.nl/rooms/123" })?.scale, 5);
  assertEquals(normalizeScore({ score: 9.1, count: 37, url: "https://example.com" }), null);
  assertEquals(normalizeScore({ score: 9.1, count: 0, url: "https://www.booking.com/x" }), null);
});

Deno.test("JSON-LD van de eigen site", () => {
  const html = `<script type="application/ld+json">{"@context":"https://schema.org","@type":"LodgingBusiness","name":"Huis",
    "review":[{"@type":"Review","author":{"@type":"Person","name":"Jan"},"datePublished":"2024-09-02","reviewBody":"Mooie plek met uitzicht op de bergen en een warme ontvangst.","reviewRating":{"@type":"Rating","ratingValue":5,"bestRating":5}}]}</script>`;
  const r = reviewsFromJsonLd(html, "https://huis.example/");
  assertEquals(r.length, 1);
  assertEquals(r[0].name, "Jan");
  assertEquals(r[0].scale, 5);
  assertEquals(r[0].date, "2024-09");
});

Deno.test("samenvoegen zonder dubbele", () => {
  const a = normalizeReview({ text: "Mooie plek met uitzicht op de bergen." }, "Eigen site")!;
  const b = normalizeReview({ text: "Mooie plek, met uitzicht op de bergen!" }, "Eigen site")!;
  const hidden = { ...a, hidden: true };
  const m = mergeReviews([hidden], [b]);
  assertEquals(m.added, 0);
  assertEquals(m.list[0].hidden, true); // verborgen blijft verborgen
});
