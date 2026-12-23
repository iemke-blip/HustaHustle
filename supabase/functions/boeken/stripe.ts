// Betaaldienst: Stripe Connect. De betaling staat op het account van de eigenaar zelf (direct charge);
// Stripe rekent zijn kosten met de eigenaar af en betaalt rechtstreeks aan hem uit. Huusta vraagt geen commissie
// en stuurt dus nooit een application fee mee.
// Accountinstelling: geen Stripe-dashboard voor de eigenaar. Alleen dan mogen particulieren in Nederland zonder
// KvK meedoen (docs.stripe.com/connect/upcoming-requirements-updates, sinds 14 mei 2026). De eigenaar regelt alles
// op mijn.huusta.com met de ingebouwde onderdelen van Stripe.
// Testeigenaren (owners.is_test) gebruiken de testsleutels: nooit echt geld.
//
// index.ts gebruikt alleen wat hier geëxporteerd wordt; een tweede betaaldienst kan dezelfde functies krijgen.
// Secrets: STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY, STRIPE_TEST_SECRET_KEY, STRIPE_TEST_PUBLISHABLE_KEY.
// deno-lint-ignore no-explicit-any
type Any = any;
const API = () => Deno.env.get("STRIPE_API_BASE") ?? "https://api.stripe.com";
const geheim = (test: boolean) => Deno.env.get(test ? "STRIPE_TEST_SECRET_KEY" : "STRIPE_SECRET_KEY") ?? "";
export const openbareSleutel = (test: boolean) => Deno.env.get(test ? "STRIPE_TEST_PUBLISHABLE_KEY" : "STRIPE_PUBLISHABLE_KEY") ?? "";
// Een testsleutel op de plek van de echte (of andersom) telt als niet ingesteld.
export const ingesteld = (test: boolean) => new RegExp(`^(sk|rk)_${test ? "test" : "live"}_`).test(geheim(test)) && !!openbareSleutel(test);

export class DienstFout extends Error {
  constructor(public status: number, msg: string) { super(msg); }
}

// Stripe wil geneste velden als a[b][c]=waarde.
export function formulier(v: Any, voor = "", uit = new URLSearchParams()) {
  for (const [k, w] of Object.entries(v ?? {})) {
    if (w === undefined || w === null) continue;
    const naam = voor ? `${voor}[${k}]` : k;
    if (typeof w === "object") formulier(w, naam, uit); else uit.append(naam, String(w));
  }
  return uit;
}
async function stripe(test: boolean, method: string, path: string, body?: Any, o: { account?: string; sleutel?: string } = {}): Promise<Any> {
  const f = body ? formulier(body).toString() : "";
  const res = await fetch(API() + "/v1" + path + (method === "GET" && f ? "?" + f : ""), {
    method,
    headers: {
      Authorization: `Bearer ${geheim(test)}`, "Stripe-Version": "2024-06-20",
      ...(o.account ? { "Stripe-Account": o.account } : {}), ...(o.sleutel ? { "Idempotency-Key": o.sleutel } : {}),
      ...(method === "GET" ? {} : { "Content-Type": "application/x-www-form-urlencoded" }),
    },
    body: method === "GET" ? undefined : f,
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new DienstFout(res.status, `Stripe ${res.status}: ${d.error?.message ?? "fout"}`);
  return d;
}

export type Stand = { kan_ontvangen: boolean; methoden: string[]; te_doen: number };
const METHODEN = ["card", "ideal", "bancontact"];
function stand(a: Any): Stand {
  const c = a.capabilities ?? {};
  return {
    kan_ontvangen: !!a.charges_enabled && c.card_payments === "active",
    methoden: METHODEN.filter((m) => c[`${m}_payments`] === "active"),
    te_doen: new Set([...(a.requirements?.currently_due ?? []), ...(a.requirements?.past_due ?? [])]).size,
  };
}

export async function maakAccount(test: boolean, o: { land: string; soort: "individual" | "company"; email: string | null; url: string; naam: string; owner_id: string }) {
  const a = await stripe(test, "POST", "/accounts", {
    country: o.land, business_type: o.soort, email: o.email ?? undefined,
    controller: { stripe_dashboard: { type: "none" }, losses: { payments: "stripe" }, fees: { payer: "account" }, requirement_collection: "stripe" },
    capabilities: { card_payments: { requested: true }, transfers: { requested: true }, ideal_payments: { requested: true }, bancontact_payments: { requested: true } },
    business_profile: { name: o.naam, url: o.url, mcc: "7011", product_description: "Verhuur van een vakantiehuis aan gasten" },
    metadata: { huusta_owner: o.owner_id },
  }, { sleutel: `account-${o.owner_id}-${o.land}-${o.soort}` });
  return { account_id: a.id as string, ...stand(a) };
}
export const leesAccount = async (test: boolean, account: string) => stand(await stripe(test, "GET", `/accounts/${account}`));

// Sessie voor de ingebouwde Stripe-onderdelen op mijn.huusta.com. Terugbetalen loopt via Huusta (annuleren),
// zodat boeking en betaling gelijk blijven.
export async function schermSessie(test: boolean, account: string) {
  const s = await stripe(test, "POST", "/account_sessions", {
    account, components: {
      account_onboarding: { enabled: true }, account_management: { enabled: true }, notification_banner: { enabled: true },
      payments: { enabled: true, features: { refund_management: false, dispute_management: true, capture_payments: false } },
      payouts: { enabled: true },
    },
  });
  return s.client_secret as string;
}

export type Sessie = { id: string; stand: "open" | "bezig" | "betaald" | "mislukt"; url: string | null; betaling_id: string | null; terugbetaald: number; betaald_at: string | null };
function sessie(s: Any): Sessie {
  const pi = typeof s.payment_intent === "object" ? s.payment_intent : null, ch = pi?.latest_charge;
  return {
    id: s.id, url: s.url ?? null, betaling_id: pi?.id ?? (typeof s.payment_intent === "string" ? s.payment_intent : null),
    stand: s.payment_status === "paid" ? "betaald" : s.status === "open" ? "open" : s.status === "complete" ? "bezig" : "mislukt",
    terugbetaald: (ch?.amount_refunded ?? 0) / 100, betaald_at: ch?.created ? new Date(ch.created * 1000).toISOString() : null,
  };
}
export const leesSessie = async (test: boolean, account: string, id: string) =>
  sessie(await stripe(test, "GET", `/checkout/sessions/${id}`, { expand: { 0: "payment_intent.latest_charge" } }, { account }));

export const SESSIE_MINUTEN = 31; // Stripe: minimaal 30
export async function maakSessie(test: boolean, account: string, o: { bedrag: number; tekst: string; email: string; lang: string; terug: string; verwijzing: string }) {
  return sessie(await stripe(test, "POST", "/checkout/sessions", {
    mode: "payment", locale: o.lang, customer_email: o.email, client_reference_id: o.verwijzing,
    success_url: o.terug, cancel_url: o.terug, expires_at: Math.floor(Date.now() / 1000) + SESSIE_MINUTEN * 60,
    line_items: { 0: { quantity: 1, price_data: { currency: "eur", unit_amount: Math.round(o.bedrag * 100), product_data: { name: o.tekst } } } },
    payment_intent_data: { description: o.tekst, metadata: { betaling: o.verwijzing } }, metadata: { betaling: o.verwijzing },
  }, { account, sleutel: `sessie-${o.verwijzing}` }));
}
export const stopSessie = (test: boolean, account: string, id: string) => stripe(test, "POST", `/checkout/sessions/${id}/expire`, {}, { account });

export const stortTerug = (test: boolean, account: string, betaling_id: string, bedrag: number, sleutel: string) =>
  stripe(test, "POST", "/refunds", { payment_intent: betaling_id, amount: Math.round(bedrag * 100) }, { account, sleutel });
