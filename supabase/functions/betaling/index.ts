// Betalingen Huusta via Mollie: offerte accepteren -> eerste betaling (machtiging) -> abonnement.
// Openbaar (verify_jwt uit), want klanten zijn niet ingelogd en Mollie roept de webhook aan.
// Veiligheid: acties werken alleen met een geldige offerte-token; de webhook vraagt de betaling
// zelf op bij Mollie en vertrouwt niets uit het verzoek behalve het betaal-id.
//
// Secrets: MOLLIE_API_KEY (test_... of live_...), SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.
//
// POST {action:"accepteer", token, naam, billing?}  -> {checkoutUrl}  (billing: klant kiest maand of jaar)
// POST {action:"status", token}           -> {status}
// POST id=tr_... (form, door Mollie)      -> webhook
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const SITE = "https://huusta.com";
const FN_URL = `${Deno.env.get("SUPABASE_URL")}/functions/v1/betaling`;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function mollie(method: string, path: string, body?: unknown) {
  const key = Deno.env.get("MOLLIE_API_KEY");
  if (!key) throw new Error("MOLLIE_API_KEY ontbreekt");
  const res = await fetch(`https://api.mollie.com/v2${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Mollie ${res.status}: ${data.detail || data.title || "fout"}`);
  return data;
}

const incl = (excl: number, vat: number) => Math.round(excl * (100 + vat)) / 100;
const money = (v: number) => ({ currency: "EUR", value: v.toFixed(2) });
const isoDate = (d: Date) => d.toISOString().slice(0, 10);
// Opzet in termijnen: gelijke vervolgtermijnen, de eerste vangt het afrondingsverschil op.
const termijn = (setup: number, terms: number) => Math.round((setup / terms) * 100) / 100;
const eersteTermijn = (setup: number, terms: number) =>
  terms > 1 ? Math.round((setup - termijn(setup, terms) * (terms - 1)) * 100) / 100 : setup;
function addMonths(d: Date, n: number) {
  const r = new Date(d);
  r.setUTCMonth(r.getUTCMonth() + n);
  return r;
}

async function loadOffer(token: string) {
  if (!/^[0-9a-f]{32}$/.test(token || "")) return null;
  const { data } = await db()
    .from("agreements")
    .select("*, owners(id, name, email, status)")
    .eq("token", token)
    .maybeSingle();
  if (!data) return null;
  const { data: pk } = await db().from("packages").select("name").eq("code", data.package).maybeSingle();
  return { ...data, packageName: pk?.name || data.package };
}

async function accepteer(req: Request, body: { token?: string; naam?: string; billing?: string }) {
  const a = await loadOffer(body.token || "");
  if (!a) return json({ error: "Offerte niet gevonden" }, 404);
  if (a.status === "betaald") return json({ status: "betaald" });
  if (["ingetrokken", "verlopen"].includes(a.status) || new Date(a.expires_at) < new Date()) {
    return json({ error: "Deze offerte is niet meer geldig. Neem contact op via hallo@huusta.com." }, 410);
  }
  const naam = (body.naam || "").trim().slice(0, 120);
  if (naam.length < 2) return json({ error: "Vul je naam in" }, 400);
  const owner = a.owners;
  if (!owner?.email) return json({ error: "Er ontbreekt een e-mailadres bij deze offerte. Neem contact op." }, 400);

  const s = db();
  // Klant kiest op de offerte zelf: per maand of het eerste jaar vooruit (met korting).
  if ((body.billing === "maand" || body.billing === "jaar") && body.billing !== a.billing && a.status !== "geaccepteerd") {
    const { data: pk } = await s.from("packages").select("first_year").eq("code", a.package).maybeSingle();
    if (pk) {
      a.billing = body.billing;
      a.first_amount = body.billing === "jaar"
        ? Number(pk.first_year)
        : eersteTermijn(Number(a.setup_price), Number(a.setup_terms || 1)) + Number(a.monthly_price);
      await s.from("agreements").update({ billing: a.billing, first_amount: a.first_amount }).eq("id", a.id);
    }
  }
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  await s.from("agreements").update({
    accepted_at: a.accepted_at ?? new Date().toISOString(), accepted_name: naam, accepted_ip: ip, status: "geaccepteerd",
  }).eq("id", a.id);
  if (!a.accepted_at) {
    await s.from("events").insert({ owner_id: owner.id, kind: "offerte_geaccepteerd", data: { naam, pakket: a.packageName } });
  }

  // Mollie-klant hergebruiken als die er al is (bijv. tweede poging)
  const { data: prev } = await s.from("subscriptions").select("mollie_customer_id").eq("owner_id", owner.id)
    .not("mollie_customer_id", "is", null).limit(1).maybeSingle();
  let customerId = prev?.mollie_customer_id as string | undefined;
  if (!customerId) {
    const c = await mollie("POST", "/customers", { name: owner.name || naam, email: owner.email, metadata: { owner_id: owner.id } });
    customerId = c.id;
  }

  const pkg = a.packageName;
  const terms = a.billing === "maand" ? Number(a.setup_terms || 1) : 1;
  const description = a.billing === "jaar"
    ? `Huusta ${pkg}: opzet + eerste 12 maanden`
    : terms > 1
    ? `Huusta ${pkg}: opzet termijn 1 van ${terms} + eerste maand`
    : `Huusta ${pkg}: opzet + eerste maand`;
  const amount = incl(Number(a.first_amount), Number(a.vat_rate));
  const p = await mollie("POST", "/payments", {
    amount: money(amount),
    description,
    customerId,
    sequenceType: "first",
    redirectUrl: `${SITE}/offerte/#${a.token}`,
    webhookUrl: FN_URL,
    metadata: { agreement_id: a.id, owner_id: owner.id, customer_id: customerId },
  });
  // Eerdere, afgebroken pogingen voor deze offerte opruimen (nog geen nummer, nooit betaald).
  await s.from("invoices").delete().eq("agreement_id", a.id).eq("kind", "eerste").eq("status", "open").is("number", null);
  // Factuur alvast aanmaken als 'open'; de webhook zet hem op betaald.
  const today = new Date();
  await s.from("invoices").insert({
    owner_id: owner.id, agreement_id: a.id, kind: "eerste", description, number: null,
    amount, amount_excl: a.first_amount, vat: Math.round((amount - Number(a.first_amount)) * 100) / 100,
    mollie_payment_id: p.id, status: "open",
    period_start: isoDate(today), period_end: isoDate(addMonths(today, a.billing === "jaar" ? 12 : 1)),
  });
  return json({ checkoutUrl: p._links.checkout.href });
}

async function status(body: { token?: string }) {
  const a = await loadOffer(body.token || "");
  if (!a) return json({ error: "Offerte niet gevonden" }, 404);
  const { data: inv } = await db().from("invoices").select("status").eq("agreement_id", a.id).eq("kind", "eerste")
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  return json({ status: a.status, payment: inv?.status ?? null });
}

// Eerste betaling gelukt: factuur, offerte, abonnement starten, onboarding starten.
async function eersteBetaald(p: any) {
  const s = db();
  const { data: inv } = await s.from("invoices").select("*").eq("mollie_payment_id", p.id).maybeSingle();
  if (!inv || inv.status === "betaald") return;
  const { data: a } = await s.from("agreements").select("*").eq("id", inv.agreement_id).single();
  const now = new Date();
  const { data: nr } = await s.rpc("next_invoice_number");
  await s.from("invoices").update({ status: "betaald", paid_at: now.toISOString(), number: nr }).eq("id", inv.id);
  await s.from("agreements").update({ status: "betaald", paid_at: now.toISOString() }).eq("id", a.id);

  // Abonnement: maand -> start over 1 maand; jaar -> start na 12 maanden, daarna per maand.
  const start = addMonths(now, a.billing === "jaar" ? 12 : 1);
  const monthlyIncl = incl(Number(a.monthly_price), Number(a.vat_rate));
  let subId: string | null = null;
  let subErr: string | null = null;
  try {
    const sub = await mollie("POST", `/customers/${p.customerId}/subscriptions`, {
      amount: money(monthlyIncl),
      interval: "1 month",
      startDate: isoDate(start),
      description: `Huusta ${a.package} maandabonnement (${a.id.slice(0, 8)})`,
      mandateId: p.mandateId,
      webhookUrl: FN_URL,
      metadata: { agreement_id: a.id, owner_id: a.owner_id },
    });
    subId = sub.id;
  } catch (e) {
    subErr = (e as Error).message;
  }
  await s.from("subscriptions").insert({
    owner_id: a.owner_id, agreement_id: a.id, package: a.package, amount: a.monthly_price, vat_rate: a.vat_rate,
    start_date: isoDate(start), mollie_customer_id: p.customerId, mollie_mandate_id: p.mandateId,
    mollie_subscription_id: subId, status: "actief",
  });
  await s.from("events").insert({
    owner_id: a.owner_id, kind: "betaling_ontvangen",
    data: { factuur: nr, bedrag: inv.amount, abonnement_vanaf: isoDate(start), ...(subErr ? { abonnement_fout: subErr } : {}) },
  });
  if (subErr) {
    await s.from("tasks").insert({ owner_id: a.owner_id, title: `Abonnement handmatig aanmaken in Mollie (${subErr})` });
  }

  // Opzet in termijnen (Plus/Premium): termijn 2..n maandelijks, gelijk met het maandabonnement.
  const terms = a.billing === "maand" ? Number(a.setup_terms || 1) : 1;
  if (terms > 1) {
    const t = termijn(Number(a.setup_price), terms);
    let tId: string | null = null;
    let tErr: string | null = null;
    try {
      const ts = await mollie("POST", `/customers/${p.customerId}/subscriptions`, {
        amount: money(incl(t, Number(a.vat_rate))),
        interval: "1 month",
        times: terms - 1,
        startDate: isoDate(start),
        description: `Huusta ${a.package} opzet, termijn 2 tot en met ${terms} (${a.id.slice(0, 8)})`,
        mandateId: p.mandateId,
        webhookUrl: FN_URL,
        metadata: { agreement_id: a.id, owner_id: a.owner_id, soort: "opzet_termijn" },
      });
      tId = ts.id;
    } catch (e) {
      tErr = (e as Error).message;
    }
    await s.from("subscriptions").insert({
      owner_id: a.owner_id, agreement_id: a.id, package: a.package, amount: t, vat_rate: a.vat_rate,
      start_date: isoDate(start), mollie_customer_id: p.customerId, mollie_mandate_id: p.mandateId,
      mollie_subscription_id: tId, status: "actief", soort: "opzet_termijn",
    });
    if (tErr) {
      await s.from("tasks").insert({ owner_id: a.owner_id, title: `Opzettermijnen handmatig aanmaken in Mollie (${tErr})` });
    }
  }

  // Onboarding starten en de eerste drie stappen afvinken.
  await s.rpc("onboarding_start", { p_owner: a.owner_id, p_package: a.package });
  await s.from("onboarding_steps").update({ status: "klaar" }).eq("owner_id", a.owner_id)
    .in("step", ["akkoord", "overeenkomst", "opzetbetaling"]);
  await s.from("tasks").insert({ owner_id: a.owner_id, title: "Nieuwe klant: intake plannen", due_at: addMonths(now, 0).toISOString() });
}

// Maandbetaling uit het abonnement (gelukt of mislukt).
async function abonnementBetaling(p: any) {
  const s = db();
  const { data: sub } = await s.from("subscriptions").select("*").eq("mollie_subscription_id", p.subscriptionId).maybeSingle();
  if (!sub) return;
  const paid = p.status === "paid";
  const failed = ["failed", "expired", "canceled"].includes(p.status);
  const chargedBack = Number(p.amountChargedBack?.value || 0) > 0;
  const { data: inv } = await s.from("invoices").select("*").eq("mollie_payment_id", p.id).maybeSingle();
  const amount = Number(p.amount.value);
  if (!inv) {
    const nr = paid ? (await s.rpc("next_invoice_number")).data : null;
    const today = new Date();
    await s.from("invoices").insert({
      owner_id: sub.owner_id, subscription_id: sub.id, agreement_id: sub.agreement_id,
      kind: sub.soort === "opzet_termijn" ? "termijn" : "maand",
      description: p.description, number: nr, amount, amount_excl: sub.amount,
      vat: Math.round((amount - Number(sub.amount)) * 100) / 100, mollie_payment_id: p.id,
      status: paid ? "betaald" : failed ? "mislukt" : "open", paid_at: paid ? today.toISOString() : null,
      period_start: isoDate(today), period_end: isoDate(addMonths(today, 1)),
    });
  } else if (chargedBack && inv.status !== "storno") {
    await s.from("invoices").update({ status: "storno" }).eq("id", inv.id);
  } else if (paid && inv.status !== "betaald") {
    const { data: nr } = await s.rpc("next_invoice_number");
    await s.from("invoices").update({ status: "betaald", paid_at: new Date().toISOString(), number: inv.number ?? nr }).eq("id", inv.id);
  } else if (failed && inv.status === "open") {
    await s.from("invoices").update({ status: "mislukt" }).eq("id", inv.id);
  }

  if (paid && !chargedBack) {
    if (sub.status === "achterstand") {
      await s.from("subscriptions").update({ status: "actief", failed_since: null }).eq("id", sub.id);
      await s.from("events").insert({ owner_id: sub.owner_id, kind: "achterstand_opgelost", data: { bedrag: amount } });
    }
  } else if (failed || chargedBack) {
    if (sub.status !== "achterstand") {
      await s.from("subscriptions").update({ status: "achterstand", failed_since: new Date().toISOString() }).eq("id", sub.id);
      await s.from("owners").update({ status: "achterstand" }).eq("id", sub.owner_id).eq("status", "live");
      await s.from("events").insert({ owner_id: sub.owner_id, kind: "betaling_mislukt", data: { bedrag: amount, mollie: p.status, storno: chargedBack } });
      await s.from("tasks").insert({ owner_id: sub.owner_id, title: "Maandbetaling mislukt: herinnering klaarzetten" });
    }
  }
}

async function webhook(id: string) {
  if (!/^tr_[A-Za-z0-9]+$/.test(id)) return new Response("ok");
  const p = await mollie("GET", `/payments/${id}`);
  if (p.subscriptionId) await abonnementBetaling(p);
  else if (p.sequenceType === "first" && p.status === "paid") await eersteBetaald(p);
  else if (p.sequenceType === "first" && ["failed", "expired", "canceled"].includes(p.status)) {
    await db().from("invoices").update({ status: "mislukt" }).eq("mollie_payment_id", p.id).eq("status", "open");
  }
  return new Response("ok");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ error: "Alleen POST" }, 405);
  try {
    const type = req.headers.get("content-type") || "";
    if (type.includes("application/x-www-form-urlencoded")) {
      const form = new URLSearchParams(await req.text());
      return await webhook(form.get("id") || "");
    }
    const body = await req.json().catch(() => ({}));
    if (body.action === "accepteer") return await accepteer(req, body);
    if (body.action === "status") return await status(body);
    return json({ error: "Onbekende actie" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Er ging iets mis bij het betalen. Probeer het opnieuw of mail hallo@huusta.com." }, 500);
  }
});
