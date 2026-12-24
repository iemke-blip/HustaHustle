// Gratis proefsite (huusta.com/proefsite, experiment E9, Iemke ja 19 dec): de eigenaar maakt zelf meteen een
// voorbeeldsite van zijn huis, in plaats van een aanvraagformulier en een werkdag wachten.
// Openbaar (--no-verify-jwt), multipart/form-data.
//
// Hoe de gegevens binnenkomen (geen scraping, sales-playbook regel 1):
//   - Foto's en beschrijving levert de eigenaar zelf aan (upload / plakken van zijn eigen tekst).
//   - Een link naar Airbnb, Booking, Marktplaats of een ander platform slaan we alleen op als link
//     (owners.listing_url); we halen er niets van af.
//   - Een link naar de EIGEN site van de eigenaar halen we wel op (titel, omschrijving, foto's), omdat de
//     eigenaar daar zelf om vraagt. Alleen om ontbrekende tekst of foto's aan te vullen.
//
// Vastlegging: lead in owners (bron proefsite, warm), huis met content/photos/template, preview (30 dagen),
// event 'proefsite_gemaakt', taak "Proefsite opvolgen" (1 werkdag) en een mail met de link (Resend, behalve testadressen).
// Misbruik beperken: honeypot, max. 3 proefsites per adres per dag en 30 per uur in totaal, afmeldlijst,
// alleen echte JPEG/PNG/WebP-bestanden van 15 kB tot 5 MB, max. 8 foto's.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const FROM = Deno.env.get("MAIL_FROM") ?? "Iemke Roos <iemke@huusta.com>";
const REPLY_TO = Deno.env.get("MAIL_REPLY_TO") ?? "iemke@huusta.com";
const SITE = "https://huusta.com";
const UA = "Mozilla/5.0 (compatible; HuustaPreview/1.0; +https://huusta.com)";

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

// Zelfde lijst als supabase/functions/sales-agent (bewust gekopieerd, functies worden los uitgerold).
const PLATFORMS = [
  "airbnb.", "booking.com", "vrbo.", "expedia.", "tripadvisor.", "holidu.", "hometogo.",
  "e-domizil.", "fewo-direkt.", "interhome.", "novasol.", "belvilla.", "natuurhuisje.",
  "huisjetehuur.", "marktplaats.", "facebook.", "instagram.", "youtube.", "pinterest.",
  "wikipedia.", "google.", "trivago.", "kayak.", "hotels.com", "agoda.", "tui.", "landal.",
  "roompot.", "center-parcs.", "vakantieparken.", "micazu.", "casamundo.", "atraveo.",
  "bungalow.net", "vakantiehuizen.nl", "linkedin.", "x.com", "twitter.", "tiktok.", "abnb.me", "goo.gl",
];
const isPlatform = (host: string) => PLATFORMS.some((s) => host.includes(s));
function platformNaam(host: string): string {
  if (host.includes("airbnb") || host.includes("abnb.me")) return "airbnb";
  if (host.includes("booking.com")) return "booking";
  if (host.includes("vrbo")) return "vrbo";
  if (host.includes("marktplaats")) return "marktplaats";
  return "anders";
}

const TEMPLATES = ["alpenlicht", "hutte", "raster", "zomerdal", "boutique", "spinnaker", "longboard"];
const FOTO_KEYS = ["hero", "living", "kitchen", "bedroom", "terrace", "extra", "detail", "sfeer1"];
const LANDEN: Record<string, string> = {
  "Spanje": "Europe/Madrid", "Frankrijk": "Europe/Paris", "Italië": "Europe/Rome", "Portugal": "Europe/Lisbon",
  "Oostenrijk": "Europe/Vienna", "Zwitserland": "Europe/Zurich", "Kroatië": "Europe/Zagreb", "Griekenland": "Europe/Athens",
  "Duitsland": "Europe/Berlin", "België": "Europe/Brussels", "Noorwegen": "Europe/Oslo", "Zweden": "Europe/Stockholm",
  "Nederland": "Europe/Amsterdam", "Anders": "Europe/Amsterdam",
};

const schoon = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/g, " ").trim().slice(0, max);
const regel = (v: unknown, max: number) => schoon(v, max).replace(/\s+/g, " ");
const getal = (v: unknown, min: number, max: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= min && n <= max ? n : null; };

function publicHttpUrl(u: string): URL | null {
  try {
    const url = new URL(u);
    if (!/^https?:$/.test(url.protocol)) return null;
    const h = url.hostname;
    if (h === "localhost" || /^(\d+\.){3}\d+$/.test(h) || h.endsWith(".internal") || !h.includes(".")) return null;
    return url;
  } catch {
    return null;
  }
}

// Bestandssoort aan de eerste bytes herkennen (niet op de naam of het opgegeven type vertrouwen).
function soort(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  return null;
}

const entities = (s: string) => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
  .replace(/&euro;/g, "€").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

// Eigen site van de eigenaar: titel, omschrijving en grote foto's (og:image eerst). Max. 6 s.
async function eigenSite(url: URL): Promise<{ naam: string; titel: string; omschrijving: string; fotos: string[] } | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Accept": "text/html" }, redirect: "follow", signal: AbortSignal.timeout(6000) });
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("html")) return null;
    const eind = publicHttpUrl(res.url);
    if (!eind || isPlatform(eind.hostname.toLowerCase())) return null; // doorgestuurd naar een platform: niets gebruiken
    const html = (await res.text()).slice(0, 1_500_000);
    const meta = (naam: string) => html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${naam}["'][^>]*content=["']([^"']*)`, "i"))?.[1]
      ?? html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${naam}["']`, "i"))?.[1] ?? "";
    const titel = entities(meta("og:title") || (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "")).replace(/\s+/g, " ").trim();
    const naam = entities(meta("og:site_name")).replace(/\s+/g, " ").trim();
    const omschrijving = entities(meta("og:description") || meta("description")).replace(/\s+/g, " ").trim();
    const abs = (u: string) => { try { return new URL(entities(u), res.url).href; } catch { return null; } };
    const fotos: string[] = [];
    const og = meta("og:image"); if (og) { const a = abs(og); if (a) fotos.push(a); }
    for (const m of html.matchAll(/<img[^>]+?(?:data-src|src)=["']([^"']+)["']/gi)) {
      const a = abs(m[1]);
      if (a && /^https?:/.test(a) && !/logo|icon|sprite|flag|avatar|\.svg|\.gif/i.test(a) && !fotos.includes(a)) fotos.push(a);
    }
    return { naam: naam.slice(0, 80), titel: titel.slice(0, 120), omschrijving: omschrijving.slice(0, 600), fotos: fotos.slice(0, 20) };
  } catch {
    return null;
  }
}

async function haalFoto(u: string): Promise<{ buf: Uint8Array; type: string } | null> {
  const url = publicHttpUrl(u);
  if (!url || isPlatform(url.hostname.toLowerCase())) return null;
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    const type = soort(buf);
    if (!type || buf.length < 25_000 || buf.length > 8_000_000) return null; // kleine plaatjes zijn meestal knoppen of logo's
    return { buf, type };
  } catch {
    return null;
  }
}

// ---- Mail: zelfde Huusta-opmaak als opbrengst-rapport ----
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function linkify(r: string) {
  const re = /(?<![@\w.\/-])((?:https?:\/\/|www\.)[^\s<]+)/gi;
  let uit = "", vanaf = 0;
  for (const m of r.matchAll(re)) {
    let url = m[0];
    const staart = url.match(/[.,;:!?)]+$/)?.[0] ?? "";
    if (staart) url = url.slice(0, -staart.length);
    const href = /^https?:\/\//i.test(url) ? url : "https://" + url;
    uit += esc(r.slice(vanaf, m.index)) + `<a href="${esc(href)}" style="color:#3f3a80">${esc(url)}</a>` + esc(staart);
    vanaf = m.index! + m[0].length;
  }
  return uit + esc(r.slice(vanaf));
}
function opmaak(tekst: string, id: string) {
  const afmeld = `${SITE}/afmelden/#${id}`;
  const bv = "Huusta is een handelsnaam van Bath Valley B.V., KvK 32064498, Badlaan 42, 1399 GN Muiderberg.";
  const alineas = tekst.trim().split(/\n\s*\n/).map((a) => `<p style="margin:0 0 14px">${a.split("\n").map(linkify).join("<br>")}</p>`).join("");
  const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff">
<div style="max-width:580px;padding:20px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#01292f">
${alineas}
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top:22px;border-top:1px solid #dfcdbd;padding-top:14px"><tr><td style="padding-top:14px">
<a href="${SITE}/"><img src="${SITE}/assets/huusta/mail-logo.png" width="140" height="24" alt="Huusta" style="display:block;border:0"></a>
<div style="font-size:13px;color:#5b6660;margin-top:8px">Een tweede huis. Geen tweede baan. <a href="${SITE}/" style="color:#5b6660">huusta.com</a></div>
</td></tr></table>
<div style="font-size:11px;color:#8a938e;margin-top:18px;line-height:1.5">${bv}<br>
Je krijgt deze mail omdat je een proefsite maakte op huusta.com/proefsite. Liever geen mail meer van Huusta? <a href="${afmeld}" style="color:#8a938e">Afmelden</a>, of antwoord met "afmelden". <a href="${SITE}/privacy/" style="color:#8a938e">Privacy</a></div>
</div></body></html>`;
  const platte = `${tekst.trim()}\n\n--\nHuusta\nEen tweede huis. Geen tweede baan.\nhttps://huusta.com\n${bv}\nJe krijgt deze mail omdat je een proefsite maakte op huusta.com/proefsite. Afmelden: ${afmeld}\nPrivacy: ${SITE}/privacy/`;
  return { html, tekst: platte, afmeld };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, error: "x" }, 405);
  let f: FormData;
  try { f = await req.formData(); } catch { return json({ ok: false, error: "x" }, 400); }
  if (schoon(f.get("website"), 200)) return json({ ok: true, token: null }); // honeypot: bot

  // ---- Invoer ----
  const email = regel(f.get("email"), 200).toLowerCase();
  const naam = regel(f.get("naam"), 120);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, error: "email" });
  if (naam.length < 2) return json({ ok: false, error: "naam" });
  const telefoon = regel(f.get("telefoon"), 40).replace(/[^\d+ ()-]/g, "") || null;
  let huisnaam = regel(f.get("huisnaam"), 80);
  const land = LANDEN[regel(f.get("land"), 40)] ? regel(f.get("land"), 40) : null;
  const plaats = regel(f.get("plaats"), 100);
  const gasten = getal(f.get("gasten"), 1, 40);
  const slaapkamers = getal(f.get("slaapkamers"), 0, 30);
  let beschrijving = schoon(f.get("beschrijving"), 4000).replace(/\r/g, "").replace(/\n{3,}/g, "\n\n");
  const template = TEMPLATES.includes(regel(f.get("template"), 20)) ? regel(f.get("template"), 20) : "alpenlicht";
  const toestemming = f.get("toestemming") === "true";
  const partner = /^[a-z0-9-]{2,40}$/.test(String(f.get("partner") ?? "")) ? String(f.get("partner")) : null;
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) { const v = regel(f.get(k), 100); if (v) utm[k] = v; }
  if (!land) return json({ ok: false, error: "land" });
  if (!gasten) return json({ ok: false, error: "gasten" });

  let link = regel(f.get("link"), 500);
  if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
  const linkUrl = link ? publicHttpUrl(link) : null;
  if (link && !linkUrl) return json({ ok: false, error: "link" });
  const linkHost = linkUrl?.hostname.replace(/^www\./, "").toLowerCase() ?? "";
  const platform = linkUrl && isPlatform(linkHost) ? platformNaam(linkHost) : null;
  const eigenUrl = linkUrl && !platform ? linkUrl.origin + linkUrl.pathname.replace(/\/+$/, "") : null;

  const bestanden = f.getAll("fotos").filter((x): x is File => x instanceof File).slice(0, FOTO_KEYS.length);
  const fotos: { buf: Uint8Array; type: string; bron: string }[] = [];
  for (const b of bestanden) {
    if (b.size < 15_000 || b.size > 5_000_000) continue;
    const buf = new Uint8Array(await b.arrayBuffer());
    const type = soort(buf);
    if (type) fotos.push({ buf, type, bron: "upload eigenaar" });
  }
  if (!fotos.length && !eigenUrl) return json({ ok: false, error: "fotos" });

  // ---- Remmen ----
  const dag = new Date(Date.now() - 864e5).toISOString(), uur = new Date(Date.now() - 36e5).toISOString();
  const { count: perAdres } = await admin.from("events").select("id", { count: "exact", head: true })
    .eq("kind", "proefsite_gemaakt").eq("data->>email", email).gte("created_at", dag);
  const { count: totaal } = await admin.from("events").select("id", { count: "exact", head: true })
    .eq("kind", "proefsite_gemaakt").gte("created_at", uur);
  if ((perAdres ?? 0) >= 3 || (totaal ?? 0) >= 30) return json({ ok: false, error: "te_vaak" });
  const { data: geblokt } = await admin.from("suppression_list").select("id").ilike("email", email).limit(1);
  if (geblokt?.length) return json({ ok: false, error: "afgemeld" });

  // ---- Eigen site aanvullen (alleen als de eigenaar zijn eigen site opgaf) ----
  let site: Awaited<ReturnType<typeof eigenSite>> = null;
  if (eigenUrl) {
    site = await eigenSite(new URL(eigenUrl));
    if (site) {
      // Naam van het huis: og:site_name, anders het eerste deel van de titel. Lange reclametitels niet als naam.
      const kandidaat = (site.naam || site.titel.split(/\s[|–—-]\s/)[0]).trim();
      if (!huisnaam && kandidaat.length <= 40) huisnaam = kandidaat;
      if (!beschrijving && site.omschrijving) beschrijving = site.omschrijving;
      for (const u of site.fotos) {
        if (fotos.length >= 5) break; // genoeg voor hoofdfoto + raster
        const r = await haalFoto(u);
        if (r) fotos.push({ ...r, bron: u });
      }
    }
    if (!fotos.length) return json({ ok: false, error: "fotos_site" });
  }

  // ---- Lead ----
  const test = email.endsWith("@test.huusta.com") || email.endsWith("@resend.dev") || email.endsWith("@example.com");
  const nu = new Date().toISOString();
  let { data: owner } = await admin.from("owners").select("id, consent_at, interest, status, phone").ilike("email", email).maybeSingle();
  let nieuw = false;
  if (!owner) {
    const { data, error } = await admin.from("owners").insert({
      name: naam, email, phone: telefoon, source: partner && !utm.utm_source ? "doorverwijzing" : "proefsite",
      source_url: link || null, status: "preview_bekeken", interest: "warm",
      country: land === "Anders" ? null : land, region: plaats || null, consent_at: toestemming ? nu : null,
      listing_platform: platform, listing_url: platform ? link : null, listing_first_seen: platform ? nu.slice(0, 10) : null,
      utm_source: utm.utm_source ?? null, utm_medium: utm.utm_medium ?? null, utm_campaign: utm.utm_campaign ?? null, utm_content: utm.utm_content ?? null,
      partner_code: partner, is_test: test,
    }).select("id, consent_at, interest, status, phone").single();
    if (error) return json({ ok: false, error: "x", detail: error.message }, 500);
    owner = data; nieuw = true;
  } else {
    const upd: Record<string, unknown> = { updated_at: nu };
    if (toestemming && !owner.consent_at) upd.consent_at = nu;
    if (["geen", "lauw"].includes(owner.interest)) upd.interest = "warm";
    if (["gevonden", "benaderd", "geen_reactie"].includes(owner.status)) upd.status = "preview_bekeken";
    if (telefoon && !owner.phone) upd.phone = telefoon;
    await admin.from("owners").update(upd).eq("id", owner.id);
  }

  // ---- Huis + inhoud (alleen eigen tekst van de eigenaar, niets verzonnen) ----
  const alineas = beschrijving.split(/\n\s*\n/).map((a) => a.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
  const eersteZin = (alineas[0] ?? "").match(/^.{20,180}?[.!?](?=\s|$)/)?.[0] ?? (alineas[0] ?? "").slice(0, 160);
  const size = [slaapkamers ? `${slaapkamers} ${slaapkamers === 1 ? "slaapkamer" : "slaapkamers"}` : "", `voor maximaal ${gasten} ${gasten === 1 ? "persoon" : "personen"}`].filter(Boolean).join(", ");
  const content: Record<string, unknown> = {
    season: "zomer", guests: gasten, size,
    intro: eersteZin || `Vakantiehuis${plaats ? " in " + plaats : ""}${land && land !== "Anders" ? ", " + land : ""}`,
    houseT: huisnaam ? `Welkom in ${huisnaam}` : "Welkom",
    houseP: alineas.join("\n\n"),
    owner: { name: naam.split(/\s+/)[0], intro: "" },
    price: { note: "Huurprijzen volgen: die bepaalt de eigenaar straks zelf." },
    tz: LANDEN[land], place: plaats || "",
    proef: { datum: nu.slice(0, 10), link: link || null, platform, eigen_site: eigenUrl, bron: "huusta.com/proefsite" },
  };
  const huis = {
    // Plaats alleen in content.place: met dezelfde waarde ook in region toont de site "Jávea · Jávea · Spanje".
    owner_id: owner!.id, name: huisnaam || null, country: land === "Anders" ? null : land, region: null,
    listing_urls: platform && link ? [link] : [], sleeps: gasten, template, languages: ["nl", "en", "de"], content,
  };
  let { data: house, error: hErr } = await admin.from("houses").insert({ ...huis, existing_site_url: eigenUrl }).select("id").single();
  if (hErr && eigenUrl && /duplicate|unique/i.test(hErr.message)) {
    // Deze site hoort al bij een (andere) lead: proefsite toch maken, de dubbele site staat in de proef-gegevens.
    ({ data: house, error: hErr } = await admin.from("houses").insert({ ...huis, existing_site_url: null }).select("id").single());
  }
  if (hErr || !house) return json({ ok: false, error: "x", detail: hErr?.message }, 500);

  const photos: { key: string; v: number; caption: string; bron: string }[] = [];
  for (let i = 0; i < fotos.length && i < FOTO_KEYS.length; i++) {
    const key = FOTO_KEYS[i];
    const { error } = await admin.storage.from("huisfotos").upload(`${house.id}/img/${key}.jpg`, fotos[i].buf, { upsert: true, contentType: fotos[i].type, cacheControl: "60" });
    if (!error) photos.push({ key, v: Date.now(), caption: "", bron: fotos[i].bron });
  }
  if (!photos.some((p) => p.key === "hero")) return json({ ok: false, error: "fotos" }, 500);
  await admin.from("houses").update({ photos, updated_at: nu }).eq("id", house.id);

  const { data: preview, error: pErr } = await admin.from("previews").insert({ house_id: house.id }).select("token, expires_at").single();
  if (pErr || !preview) return json({ ok: false, error: "x", detail: pErr?.message }, 500);
  const url = `${SITE}/p/#${preview.token}`;

  await admin.from("events").insert({ owner_id: owner!.id, kind: "proefsite_gemaakt", data: {
    email, nieuw, toestemming, house_id: house.id, token: preview.token, template, fotos: photos.length,
    eigen_fotos: fotos.filter((x) => x.bron === "upload eigenaar").length, link: link || null, platform, eigen_site: !!eigenUrl,
    site_opgehaald: !!site, partner, utm,
  } });
  if (!test) {
    const { data: open } = await admin.from("tasks").select("id").eq("owner_id", owner!.id).is("done_at", null).like("title", "Proefsite opvolgen%").limit(1);
    if (!open?.length) {
      await admin.from("tasks").insert({ owner_id: owner!.id, title: `Proefsite opvolgen: ${naam}${huisnaam ? " (" + huisnaam + ")" : ""}`, due_at: new Date(Date.now() + 864e5).toISOString() });
    }
  }

  // ---- Link per mail (de eigenaar vroeg zelf om de site; testadressen krijgen niets) ----
  const key = Deno.env.get("RESEND_API_KEY");
  if (key && !test) {
    const voornaam = naam.split(/\s+/)[0];
    const onderwerp = `Je proefsite${huisnaam ? " van " + huisnaam : ""} staat klaar`;
    const tekst = `Hoi ${voornaam},

Je proefsite staat klaar. Bekijk hem hier, ook op je telefoon:
${url}

De link blijft 30 dagen werken en is alleen voor jou: zoekmachines zien hem niet.

Wat je ziet is een voorbeeld met jouw eigen foto's en tekst. Blokken die nog leeg zijn (omgeving, prijzen, reviews) laten zien wat Huusta voor je invult. Wil je dat we hem verder afmaken, of heb je een vraag? Antwoord gewoon op deze mail, of plan een kort gesprek.

Live zetten kan wanneer je wilt, met je eigen webadres. De pakketten staan op ${SITE}/#pakketten

Hartelijke groet,
Iemke Roos
Huusta`;
    const { data: mail } = await admin.from("mail_concepten").insert({
      owner_id: owner!.id, aan: email, aan_naam: naam, onderwerp, tekst, taal: "nl", stap: "proefsite", bron: "proefsite", status: "concept",
    }).select("id").single();
    if (mail) {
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
      const t = new Date().toISOString();
      if (r.ok) {
        await admin.from("mail_concepten").update({ status: "verzonden", provider_id: res.id, verzonden_at: t, updated_at: t }).eq("id", mail.id);
        await admin.from("contacts").insert({ owner_id: owner!.id, channel: "mail", subject: onderwerp, body: tekst, sent_at: t });
      } else {
        await admin.from("mail_concepten").update({ status: "fout", fout: res?.message ?? `Mailservice gaf ${r.status}`, updated_at: t }).eq("id", mail.id);
      }
    }
  }

  return json({ ok: true, token: preview.token, url, expires_at: preview.expires_at, fotos: photos.length });
});
