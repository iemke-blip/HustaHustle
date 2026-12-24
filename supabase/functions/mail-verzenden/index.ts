// Mails vanuit het CRM versturen via Resend, vanaf iemke@huusta.com (Iemke 11 dec).
// Waarom niet Gmail: de Gmail-koppeling maakt van elke link een google.com/url-omleiding.
//   voorbeeld  {id}                       -> {html, tekst} in de Huusta-opmaak (niets verstuurd)
//   verzenden  {id, onderwerp?, tekst?}   -> verstuurt, zet status 'verzonden', logt contact + event
// Alleen medewerkers (JWT met rol beheerder/verkoper/support). Secret: RESEND_API_KEY.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const FROM = Deno.env.get("MAIL_FROM") ?? "Iemke Roos <iemke@huusta.com>";
const REPLY_TO = Deno.env.get("MAIL_REPLY_TO") ?? "iemke@huusta.com";
const KOPIE = Deno.env.get("MAIL_KOPIE") ?? "iemke@huusta.com";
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

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Links in de tekst klikbaar maken, zonder omleiding. Kale domeinen (huusta.com/...) krijgen https://.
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

// Wie ons niet zelf benaderde, leest onderaan waar we de gegevens vonden (AVG art. 14, huusta.com/privacy).
type Herkomst = "huis" | "online" | "zelf";
async function herkomst(ownerId: string | null): Promise<Herkomst> {
  if (!ownerId) return "online";
  const { data: o } = await admin.from("owners").select("source, categorie").eq("id", ownerId).maybeSingle();
  if (!o || !["google", "marktplaats", "partner"].includes(o.source)) return "zelf";
  return (o.categorie ?? "eigenaar") === "eigenaar" ? "huis" : "online";
}

function opmaak(tekst: string, id: string, taal = "nl", van: Herkomst = "zelf") {
  const afmeld = `${SITE}/afmelden/#${id}`;
  const en = taal === "en";
  const payoff = en ? "A second home. Not a second job." : "Een tweede huis. Geen tweede baan.";
  const bv = en
    ? "Huusta is a trade name of Bath Valley B.V., Chamber of Commerce 32064498, Badlaan 42, 1399 GN Muiderberg, the Netherlands."
    : "Huusta is een handelsnaam van Bath Valley B.V., KvK 32064498, Badlaan 42, 1399 GN Muiderberg.";
  const af = en ? ["Prefer not to hear from Huusta?", "Unsubscribe", 'or reply with "unsubscribe".']
                : ["Liever geen mail meer van Huusta?", "Afmelden", 'of antwoord met "afmelden".'];
  const bron = en
    ? { huis: "We found your details online with your holiday home. ", online: "We found your details online. ", zelf: "" }[van] + "Read what we do with your details:"
    : { huis: "We vonden je gegevens bij je vakantiehuis online. ", online: "We vonden je gegevens online. ", zelf: "" }[van] + "Lees wat we met je gegevens doen:";
  const privacy = `${SITE}/privacy/${en ? "#english" : ""}`;
  const alineas = tekst.trim().split(/\n\s*\n/).map((a) =>
    `<p style="margin:0 0 14px">${a.split("\n").map(linkify).join("<br>")}</p>`).join("");
  const html = `<!doctype html><html lang="${en ? "en" : "nl"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff">
<div style="max-width:580px;padding:20px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#01292f">
${alineas}
<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top:22px;border-top:1px solid #dfcdbd;padding-top:14px"><tr><td style="padding-top:14px">
<a href="${SITE}/"><img src="${SITE}/assets/huusta/mail-logo.png" width="140" height="24" alt="Huusta" style="display:block;border:0"></a>
<div style="font-size:13px;color:#5b6660;margin-top:8px">${payoff} <a href="${SITE}/" style="color:#5b6660">huusta.com</a></div>
</td></tr></table>
<div style="font-size:11px;color:#8a938e;margin-top:18px;line-height:1.5">${bv}<br>
${bron} <a href="${privacy}" style="color:#8a938e">huusta.com/privacy</a>.<br>
${af[0]} <a href="${afmeld}" style="color:#8a938e">${af[1]}</a>, ${af[2]}</div>
</div></body></html>`;
  const platte = `${tekst.trim()}\n\n--\nHuusta\n${payoff}\nhttps://huusta.com\n${bv}\n${bron} ${privacy}\n${af[0]} ${af[1]}: ${afmeld}`;
  return { html, tekst: platte, afmeld };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Alleen POST" }, 405);
  let body: Record<string, string>;
  try { body = await req.json(); } catch { return json({ error: "Ongeldige aanvraag" }, 400); }

  const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
  const { data: who } = await admin.auth.getUser(jwt);
  if (!who?.user) return json({ error: "Niet ingelogd" }, 401);
  const { data: prof } = await admin.from("profiles").select("role").eq("id", who.user.id).maybeSingle();
  if (!prof || !["beheerder", "verkoper", "support"].includes(prof.role)) return json({ error: "Alleen voor medewerkers" }, 403);

  const { data: m } = await admin.from("mail_concepten").select("*").eq("id", body.id).maybeSingle();
  if (!m) return json({ error: "Concept niet gevonden" }, 404);
  const onderwerp = (body.onderwerp ?? m.onderwerp).trim();
  const tekst = body.tekst ?? m.tekst;

  if (body.actie === "voorbeeld") return json(opmaak(tekst, m.id, m.taal, await herkomst(m.owner_id)));
  if (body.actie !== "verzenden") return json({ error: "Onbekende actie" }, 400);

  if (m.status === "verzonden") return json({ error: "Deze mail is al verzonden" }, 409);
  // Nooit een lege mail versturen (13 dec ging er een zonder onderwerp en met alleen aanhef en groet de deur uit).
  const kern = (tekst || "").split("\n").map((r) => r.trim())
    .filter((r) => r && !/^(hoi|hallo|beste|dag|hi|hello|dear|liebe|lieber|sehr geehrte)\b/i.test(r) && !/^(groet|groeten|met vriendelijke groet|hartelijke groet|iemke|kind regards|best|viele grüße)\b/i.test(r))
    .join(" ");
  if (!onderwerp || kern.length < 20) return json({ error: "Onderwerp of tekst is leeg; niet verzonden." }, 400);
  const { data: geblokt } = await admin.from("suppression_list").select("id").ilike("email", m.aan).limit(1);
  if (geblokt?.length) return json({ error: `${m.aan} staat op de afmeldlijst; niet verzonden.` }, 409);

  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return json({ error: "De mailservice is nog niet gekoppeld (RESEND_API_KEY ontbreekt)." }, 503);

  const o = opmaak(tekst, m.id, m.taal, await herkomst(m.owner_id));
  const aan = m.aan_naam ? `${m.aan_naam.replace(/[<>",]/g, "")} <${m.aan}>` : m.aan;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": m.id },
    body: JSON.stringify({
      from: FROM, to: [aan], bcc: KOPIE ? [KOPIE] : undefined, reply_to: REPLY_TO,
      subject: onderwerp, html: o.html, text: o.tekst,
      headers: { "List-Unsubscribe": `<${o.afmeld}>, <mailto:${REPLY_TO}?subject=afmelden>` },
    }),
  });
  const res = await r.json().catch(() => ({}));
  if (!r.ok) {
    const fout = res?.message ?? `Mailservice gaf ${r.status}`;
    await admin.from("mail_concepten").update({ status: "fout", fout, updated_at: new Date().toISOString() }).eq("id", m.id);
    return json({ error: fout }, 502);
  }

  const nu = new Date().toISOString();
  await admin.from("mail_concepten").update({
    status: "verzonden", fout: null, provider_id: res.id, onderwerp, tekst,
    verzonden_door: who.user.id, verzonden_at: nu, updated_at: nu,
  }).eq("id", m.id);
  if (m.owner_id) {
    const stap = ["A", "B", "C", "D"].includes(m.stap ?? "") ? m.stap : null;
    await admin.from("contacts").insert({ owner_id: m.owner_id, channel: "mail", sequence_step: stap, subject: onderwerp, body: tekst, sent_by: who.user.id, sent_at: nu });
    await admin.from("events").insert({ owner_id: m.owner_id, actor: who.user.id, kind: "mail_verzonden", data: { stap: m.stap, onderwerp, via: "crm" } });
    await admin.from("owners").update({ status: "benaderd" }).eq("id", m.owner_id).eq("status", "gevonden");
  }
  // Open taak "versturen" voor deze mail (link .../#/mails?id=<mail>) is hiermee gedaan.
  await admin.from("tasks").update({ done_at: nu }).eq("soort", "versturen").is("done_at", null)
    .like("link", `%#/mails?id=${m.id}%`);
  return json({ ok: true, id: res.id });
});
