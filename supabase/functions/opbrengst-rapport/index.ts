// Opbrengstcalculator (huusta.com/opbrengst): de uitkomst meteen als kort rapport per mail (Iemke 18 dec).
// Openbaar (--no-verify-jwt). De bezoeker vraagt het rapport zelf aan; vervolgmails alleen met vinkje (consent_at).
// Vastlegging: lead in owners (bron website of doorverwijzing), contact, event 'opbrengst_rapport',
// de mail in mail_concepten (status verzonden, voor afmeldlink en Resend-webhook) en een taak
// "berekening op maat" als de bezoeker een plaats of link gaf.
// Misbruik beperken: honeypot, alleen getallen en vaste keuzes uit de calculator in een vaste tekst,
// max. 2 rapporten per adres per dag en 40 per uur in totaal, afmeldlijst. Secret: RESEND_API_KEY.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const FROM = Deno.env.get("MAIL_FROM") ?? "Iemke Roos <iemke@huusta.com>";
const REPLY_TO = Deno.env.get("MAIL_REPLY_TO") ?? "iemke@huusta.com";
const SITE = "https://huusta.com";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

// ---- Opmaak: zelfde Huusta-mail als supabase/functions/mail-verzenden (bewust gekopieerd, functies worden los uitgerold) ----
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function linkify(regel: string) {
  const re = /(?<![@\w.\/-])((?:https?:\/\/|www\.)[^\s<]+|huusta\.com(?:\/[^\s<]*)?)/gi;
  let uit = "", vanaf = 0;
  for (const m of regel.matchAll(re)) {
    let url = m[0];
    const staart = url.match(/[.,;:!?)]+$/)?.[0] ?? "";
    if (staart) url = url.slice(0, -staart.length);
    const href = /^https?:\/\//i.test(url) ? url : "https://" + url;
    uit += esc(regel.slice(vanaf, m.index)) + `<a href="${esc(href)}" style="color:#3f3a80">${esc(url)}</a>` + esc(staart);
    vanaf = m.index! + m[0].length;
  }
  return uit + esc(regel.slice(vanaf));
}
function opmaak(tekst: string, id: string) {
  const afmeld = `${SITE}/afmelden/#${id}`;
  const bv = "Huusta is een handelsnaam van Bath Valley B.V., KvK 32064498, Badlaan 42, 1399 GN Muiderberg.";
  const alineas = tekst.trim().split(/\n\s*\n/).map((a) =>
    `<p style="margin:0 0 14px">${a.split("\n").map(linkify).join("<br>")}</p>`).join("");
  const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff">
<div style="max-width:580px;padding:20px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#01292f">
${alineas}
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top:22px;border-top:1px solid #dfcdbd;padding-top:14px"><tr><td style="padding-top:14px">
<a href="${SITE}/"><img src="${SITE}/assets/huusta/mail-logo.png" width="140" height="24" alt="Huusta" style="display:block;border:0"></a>
<div style="font-size:13px;color:#5b6660;margin-top:8px">Een tweede huis. Geen tweede baan. <a href="${SITE}/" style="color:#5b6660">huusta.com</a></div>
</td></tr></table>
<div style="font-size:11px;color:#8a938e;margin-top:18px;line-height:1.5">${bv}<br>
Je krijgt deze mail omdat je dit rapport aanvroeg op huusta.com/opbrengst. Liever geen mail meer van Huusta? <a href="${afmeld}" style="color:#8a938e">Afmelden</a>, of antwoord met "afmelden". <a href="${SITE}/privacy/" style="color:#8a938e">Privacy</a></div>
</div></body></html>`;
  const platte = `${tekst.trim()}\n\n--\nHuusta\nEen tweede huis. Geen tweede baan.\nhttps://huusta.com\n${bv}\nJe krijgt deze mail omdat je dit rapport aanvroeg op huusta.com/opbrengst. Afmelden: ${afmeld}\nPrivacy: ${SITE}/privacy/`;
  return { html, tekst: platte, afmeld };
}

// ---- Invoer controleren: alleen bekende keuzes en getallen ----
const LANDEN = ["Spanje", "Frankrijk", "Italië", "Portugal", "Oostenrijk", "Zwitserland", "Kroatië", "Griekenland", "Duitsland", "België", "Noorwegen", "Zweden", "Anders"];
const LIGGING: Record<string, string> = { kust: "aan of bij de kust", land: "platteland of meer", bergen: "bergen en ski", noorden: "Scandinavië" };
const NIVEAU: Record<string, string> = { "0.85": "eenvoudig", "1": "comfortabel", "1.3": "luxe" };
const MND = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const getal = (v: unknown, max = 1e6, min = 0) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
const eur = (v: number) => "€ " + Math.round(v).toLocaleString("nl-NL");
const r100 = (v: number) => Math.round(v / 100) * 100;
const schoon = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, max);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "x" }, 405);
  // deno-lint-ignore no-explicit-any
  let b: any;
  try { b = await req.json(); } catch { return json({ ok: false, error: "x" }, 400); }
  if (schoon(b.website, 200)) return json({ ok: true }); // honeypot: bot

  const email = schoon(b.email, 200).toLowerCase();
  const naam = schoon(b.naam, 120);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, error: "email" });
  if (naam.length < 2) return json({ ok: false, error: "naam" });
  const toestemming = b.toestemming === true;
  const plaats = schoon(b.plaats, 200);
  let link = schoon(b.link, 500);
  if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
  const partner = /^[a-z0-9-]{2,40}$/.test(String(b.partner ?? "")) ? String(b.partner) : null;
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) if (b.utm?.[k]) utm[k] = schoon(b.utm[k], 100);

  const i = b.invoer ?? {}, u = b.uitkomst ?? {}, n = u.netto ?? {};
  const land = LANDEN.includes(i.land) ? i.land : null;
  const ligging = LIGGING[i.ligging] ? i.ligging : null;
  const niveau = NIVEAU[String(i.niveau)] ? String(i.niveau) : null;
  const gasten = getal(i.gasten, 20), eigen = getal(i.eigen, 26), direct = getal(i.direct, 80), extra = getal(i.extra, 25);
  const bruto = getal(u.bruto), laag = getal(u.laag), hoog = getal(u.hoog), nachten = getal(u.nachten, 366), prijs = getal(u.prijs, 10000), vanaf = getal(u.vanaf, 10000);
  const maanden = Array.isArray(u.maanden) && u.maanden.length === 12 ? u.maanden.map((x: { mi: unknown; omzet: unknown }) => ({ mi: getal(x?.mi, 11), omzet: getal(x?.omzet) })) : null;
  const netto = ["bureau", "platform", "basis", "plus", "premium"].map((k) => getal(n[k], 1e6, -1e5));
  if (!land || !ligging || !niveau || [gasten, eigen, direct, extra, bruto, laag, hoog, nachten, prijs, vanaf, ...netto].some((x) => x === null)
      || !maanden || maanden.some((m: { mi: number | null; omzet: number | null }) => m.mi === null || m.omzet === null)) {
    return json({ ok: false, error: "invoer" });
  }

  // Remmen
  const dag = new Date(Date.now() - 864e5).toISOString(), uur = new Date(Date.now() - 36e5).toISOString();
  const { count: perAdres } = await admin.from("events").select("id", { count: "exact", head: true })
    .eq("kind", "opbrengst_rapport").eq("data->>email", email).gte("created_at", dag);
  const { count: totaal } = await admin.from("events").select("id", { count: "exact", head: true })
    .eq("kind", "opbrengst_rapport").gte("created_at", uur);
  if ((perAdres ?? 0) >= 2 || (totaal ?? 0) >= 40) return json({ ok: false, error: "te_vaak" });
  const { data: geblokt } = await admin.from("suppression_list").select("id").ilike("email", email).limit(1);
  if (geblokt?.length) return json({ ok: false, error: "afgemeld" });
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return json({ ok: false, error: "mail" }, 503);

  // Lead
  const test = email.endsWith("@test.huusta.com") || email.endsWith("@resend.dev");
  let { data: owner } = await admin.from("owners").select("id, consent_at, interest").ilike("email", email).maybeSingle();
  let nieuw = false;
  if (!owner) {
    const { data, error } = await admin.from("owners").insert({
      name: naam, email, source: partner && !utm.utm_source ? "doorverwijzing" : "website", status: "gevonden", interest: "warm",
      country: land === "Anders" ? null : land, region: plaats || null, consent_at: toestemming ? new Date().toISOString() : null,
      utm_source: utm.utm_source ?? null, utm_medium: utm.utm_medium ?? null, utm_campaign: utm.utm_campaign ?? null, utm_content: utm.utm_content ?? null,
      partner_code: partner, is_test: test,
    }).select("id, consent_at, interest").single();
    if (error) return json({ ok: false, error: "x", detail: error.message }, 500);
    owner = data; nieuw = true;
    if (plaats || link) await admin.from("houses").insert({ owner_id: owner!.id, country: land === "Anders" ? null : land, region: plaats || null, listing_urls: link ? [link] : [], sleeps: gasten });
  } else {
    const upd: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (toestemming && !owner.consent_at) upd.consent_at = new Date().toISOString();
    if (["geen", "lauw"].includes(owner.interest)) upd.interest = "warm";
    await admin.from("owners").update(upd).eq("id", owner.id);
  }

  // Rapporttekst (vaste opbouw, alleen gecontroleerde waarden)
  const deeplink = `${SITE}/opbrengst/?` + new URLSearchParams({
    land, ligging, gasten: String(gasten), niveau, eigen: String(eigen), wanneer: i.wanneer === "laag" ? "laag" : "hoog",
    direct: String(direct), extra: String(extra), ...(partner ? { partner } : {}),
  }).toString();
  const [bur, plat, bas, plus, prem] = netto as number[];
  const verschil = (x: number) => (x >= plat ? "+ " : "− ") + eur(r100(Math.abs(x - plat)));
  const voornaam = naam.split(/\s+/)[0];
  const tekst = `Hoi ${voornaam},

Hier is je rekenvoorbeeld van de opbrengstcalculator op huusta.com. Het is een indicatie, geen garantie: hoe we rekenen staat onderaan de calculator.

JE HUIS
${land}, ${LIGGING[ligging]}, ${gasten} gasten, ${NIVEAU[niveau]}. Zelf in het huis: ${eigen} ${eigen === 1 ? "week" : "weken"} per jaar (${i.wanneer === "laag" ? "buiten het hoogseizoen" : "in het hoogseizoen"}).

VERWACHTE HUUROPBRENGST
${eur(r100(bruto!))} bruto per jaar (bandbreedte ${eur(r100(laag!))} tot ${eur(r100(hoog!))}).
Ongeveer ${Math.round(nachten!)} verhuurde nachten, gemiddeld ${eur(prijs!)} per nacht. In een rustige week rond ${eur(vanaf!)} per nacht.

PER MAAND
${maanden.map((m: { mi: number; omzet: number }) => `${MND[m.mi]}: ${eur(r100(m.omzet))}`).join("\n")}

WAT JE OVERHOUDT PER JAAR
Via een verhuurbureau (ca. 28%): ${eur(r100(bur))}
Alleen Airbnb en Booking.com (ca. 15%): ${eur(r100(plat))}
Huusta Basis (€ 49 p/m): ${eur(r100(bas))} (${verschil(bas)})
Huusta Plus (€ 99 p/m): ${eur(r100(plus))} (${verschil(plus)})
Huusta Premium (€ 149 p/m, binnenkort): ${eur(r100(prem))} (${verschil(prem)})
Met eigen site gerekend met ${extra}% extra boekingen en ${direct}% directe boekingen, zelfde prijs als op de platforms. Eenmalige opzet, schoonmaak, toeristenbelasting en belasting zijn niet meegerekend.

Je berekening bekijken of aanpassen: ${deeplink}

${plaats || link
    ? "Je gaf ook de plek van je huis door. Binnen twee werkdagen krijg je van ons een berekening op maat, met echte vergelijkbare huizen in jouw buurt."
    : "Wil je het preciezer weten? Antwoord op deze mail met de plaats van je huis (of een link naar je advertentie), dan rekenen we het door met echte vergelijkbare huizen in jouw buurt. Gratis."}

Hartelijke groet,
Iemke Roos
Huusta`;
  const onderwerp = `Je opbrengstrapport: ${eur(r100(bruto!))} per jaar (rekenvoorbeeld)`;

  const { data: mail, error: mErr } = await admin.from("mail_concepten").insert({
    owner_id: owner!.id, aan: email, aan_naam: naam, onderwerp, tekst, taal: "nl", stap: "opbrengstrapport", bron: "opbrengst-calculator", status: "concept",
  }).select("id").single();
  if (mErr) return json({ ok: false, error: "x", detail: mErr.message }, 500);

  const o = opmaak(tekst, mail.id);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": mail.id },
    body: JSON.stringify({
      from: FROM, to: [`${naam.replace(/[<>",]/g, "")} <${email}>`], reply_to: REPLY_TO, subject: onderwerp, html: o.html, text: o.tekst,
      headers: { "List-Unsubscribe": `<${o.afmeld}>, <mailto:${REPLY_TO}?subject=afmelden>` },
    }),
  });
  const res = await r.json().catch(() => ({}));
  const nu = new Date().toISOString();
  if (!r.ok) {
    await admin.from("mail_concepten").update({ status: "fout", fout: res?.message ?? `Mailservice gaf ${r.status}`, updated_at: nu }).eq("id", mail.id);
    return json({ ok: false, error: "mail" }, 502);
  }
  await admin.from("mail_concepten").update({ status: "verzonden", provider_id: res.id, verzonden_at: nu, updated_at: nu }).eq("id", mail.id);
  await admin.from("contacts").insert({ owner_id: owner!.id, channel: "mail", subject: onderwerp, body: tekst, sent_at: nu });
  await admin.from("events").insert({ owner_id: owner!.id, kind: "opbrengst_rapport", data: {
    email, nieuw, toestemming, plaats: plaats || null, link: link || null, partner, utm, bruto: r100(bruto!), deeplink,
  } });
  if ((plaats || link) && !test) {
    const titel = `Berekening op maat (opbrengstrapport): ${naam}`;
    const { data: open } = await admin.from("tasks").select("id").eq("owner_id", owner!.id).is("done_at", null).like("title", "Berekening op maat%").limit(1);
    if (!open?.length) await admin.from("tasks").insert({ owner_id: owner!.id, title: titel, due_at: new Date(Date.now() + 2 * 864e5).toISOString() });
  }
  return json({ ok: true });
});
