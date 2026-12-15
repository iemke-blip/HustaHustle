// Gasteninbox: berichten en reviews van Airbnb, Booking.com en Expedia via de Channex
// "Messaging & Reviews"-app. Channex stuurt nieuwe berichten en reviews als webhook; de eigenaar kan
// ook zelf verversen. Antwoorden gaan via Channex terug naar het platform van de gast.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.49.4";
import { channexConfig, cx, cxAll, ChannexError } from "./api.ts";

type Ctx = { admin: SupabaseClient };

const AFZENDER: Record<string, string> = { guest: "gast", property: "eigenaar", system: "systeem" };
export const PROVIDER: Record<string, string> = {
  Airbnb: "Airbnb", AirBNB: "Airbnb", BookingCom: "Booking.com", Expedia: "Expedia",
};

const nu = () => new Date().toISOString();
const tijd = (t?: string | null) => (t ? (/[zZ]|[+-]\d\d:?\d\d$/.test(t) ? t : `${t}Z`) : null); // Channex: UTC zonder zone

// Bijlagen hebben een relatieve URL; maak er een volledige link van.
function bijlagen(lijst: unknown): unknown[] {
  if (!Array.isArray(lijst)) return [];
  const { base } = channexConfig();
  return lijst.map((b: any) => {
    const url = typeof b === "string" ? b : b?.url ?? b?.file_url ?? null;
    const volledig = url && !/^https?:\/\//.test(url) ? `${base}/${String(url).replace(/^\//, "")}` : url;
    return typeof b === "string" ? { url: volledig } : { ...b, url: volledig };
  });
}

// De Messages-app moet per property geïnstalleerd zijn; anders geeft Channex 403 op berichten en reviews.
export async function zorgVoorBerichtenApp(propertyId: string) {
  const geinstalleerd = await cxAll("/applications/installed");
  if (geinstalleerd.some((a) => a.attributes?.property_id === propertyId && a.attributes?.application_code === "channex_messages")) {
    return "al aan";
  }
  await cx("POST", "/applications/install", {
    application_installation: { property_id: propertyId, application_code: "channex_messages" },
  });
  return "aangezet";
}

async function huisVanProperty(ctx: Ctx, propertyId?: string | null) {
  if (!propertyId) return null;
  const { data } = await ctx.admin.from("houses").select("id, name, owner_id").eq("channex_property_id", propertyId).maybeSingle();
  return data;
}

// ---------------------------------------------------------------------------
// Gesprekken
// ---------------------------------------------------------------------------

async function bewaarGesprek(ctx: Ctx, houseId: string, t: any) {
  const a = t.attributes ?? {};
  const laatste = a.last_message ?? {};
  const laatsteAt = tijd(a.last_message_received_at ?? laatste.inserted_at ?? a.updated_at);
  const { data: oud } = await ctx.admin.from("gast_gesprekken").select("id, laatste_at, ongelezen")
    .eq("channex_thread_id", t.id).maybeSingle();
  // Nieuw bericht van de gast sinds we het gesprek het laatst zagen: markeer als ongelezen.
  const nieuwVanGast = laatste.sender === "guest" && (!oud || (laatsteAt && (!oud.laatste_at || laatsteAt > oud.laatste_at)));
  const rij = {
    house_id: houseId, channex_thread_id: t.id,
    channex_booking_id: t.relationships?.booking?.data?.id ?? null,
    provider: PROVIDER[a.provider] ?? a.provider ?? null,
    titel: a.title ?? null,
    laatste_bericht: laatste.message ?? (laatste.attachments?.length ? "(bijlage)" : null),
    laatste_afzender: AFZENDER[laatste.sender] ?? null,
    laatste_at: laatsteAt, gesloten: !!a.is_closed, updated_at: nu(),
    ...(nieuwVanGast ? { ongelezen: Math.max(1, oud?.ongelezen ?? 0) } : {}),
  };
  const { data, error } = await ctx.admin.from("gast_gesprekken").upsert(rij, { onConflict: "channex_thread_id" }).select("*").single();
  if (error) throw new Error(`Gesprek opslaan mislukt: ${error.message}`);
  return data;
}

async function bewaarBericht(ctx: Ctx, gesprekId: string, m: any, extra: Record<string, unknown> = {}) {
  const a = m.attributes ?? m;
  const rij = {
    gesprek_id: gesprekId, channex_message_id: m.id ?? a.id,
    afzender: AFZENDER[a.sender] ?? "systeem",
    tekst: a.message ?? null, bijlagen: bijlagen(a.attachments),
    verzonden_at: tijd(a.inserted_at) ?? nu(), ...extra,
  };
  const { error } = await ctx.admin.from("gast_berichten").upsert(rij, { onConflict: "channex_message_id", ignoreDuplicates: true });
  if (error) throw new Error(`Bericht opslaan mislukt: ${error.message}`);
}

// Alle gesprekken van een huis bij Channex ophalen (de nieuwste eerst).
export async function verversGesprekken(ctx: Ctx, houseId: string, propertyId: string) {
  const r = await cx("GET", `/message_threads?filter[property_id]=${propertyId}&pagination[limit]=100`);
  for (const t of r.data ?? []) await bewaarGesprek(ctx, houseId, t);
  return (r.data ?? []).length;
}

// Berichten van één gesprek ophalen en het gesprek als gelezen markeren.
export async function openGesprek(ctx: Ctx, houseId: string, gesprekId: string) {
  const { data: g } = await ctx.admin.from("gast_gesprekken").select("*").eq("id", gesprekId).eq("house_id", houseId).maybeSingle();
  if (!g) throw new ChannexError(404, null, "Gesprek niet gevonden");
  const berichten: any[] = [];
  for (let page = 1; page < 20; page++) {
    const r = await cx("GET", `/message_threads/${g.channex_thread_id}/messages?pagination[page]=${page}&pagination[limit]=100`);
    berichten.push(...(r.data ?? []));
    if ((r.data ?? []).length < 100) break;
  }
  for (const m of berichten) await bewaarBericht(ctx, g.id, m);
  await ctx.admin.from("gast_gesprekken").update({ ongelezen: 0 }).eq("id", g.id);
  const { data } = await ctx.admin.from("gast_berichten").select("*").eq("gesprek_id", g.id).order("verzonden_at");
  return { gesprek: { ...g, ongelezen: 0 }, berichten: data ?? [] };
}

export async function stuurBericht(ctx: Ctx, houseId: string, gesprekId: string, tekst: string, userId: string) {
  tekst = (tekst ?? "").trim();
  if (!tekst) throw new ChannexError(400, null, "Leeg bericht");
  if (tekst.length > 5000) throw new ChannexError(400, null, "Bericht is te lang (max 5000 tekens)");
  const { data: g } = await ctx.admin.from("gast_gesprekken").select("*").eq("id", gesprekId).eq("house_id", houseId).maybeSingle();
  if (!g) throw new ChannexError(404, null, "Gesprek niet gevonden");
  const r = await cx("POST", `/message_threads/${g.channex_thread_id}/messages`, { message: { message: tekst } });
  const m = r.data ?? { id: crypto.randomUUID(), attributes: { message: tekst, sender: "property" } };
  await bewaarBericht(ctx, g.id, m, { afzender: "eigenaar", verstuurd_door: userId });
  await ctx.admin.from("gast_gesprekken").update({
    laatste_bericht: tekst, laatste_afzender: "eigenaar", laatste_at: nu(), ongelezen: 0, updated_at: nu(),
  }).eq("id", g.id);
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

async function bewaarReview(ctx: Ctx, houseId: string, rv: any) {
  const a = rv.attributes ?? rv;
  const id = rv.id ?? a.id;
  const antwoord = typeof a.reply === "string" ? a.reply : a.reply?.reply ?? a.reply?.content ?? null;
  const rij = {
    house_id: houseId, channex_review_id: id,
    channex_booking_id: a.booking_id ?? rv.relationships?.booking?.data?.id ?? null,
    ota: PROVIDER[a.ota] ?? a.ota ?? null,
    gast_naam: a.reviewer_name ?? a.guest_name ?? null,
    score: a.overall_score ?? a.ota_overall_score ?? null,
    inhoud: typeof a.content === "string" ? a.content : a.content ? JSON.stringify(a.content) : null,
    antwoord, beantwoord: !!(a.is_replied || antwoord),
    antwoord_fout: a.reply_error ?? null,
    verborgen: !!a.is_hidden,
    verloopt_at: tijd(a.expired_at), ontvangen_at: tijd(a.received_at ?? a.inserted_at),
    raw: a, updated_at: nu(),
  };
  const { error } = await ctx.admin.from("platform_reviews").upsert(rij, { onConflict: "channex_review_id" });
  if (error) throw new Error(`Review opslaan mislukt: ${error.message}`);
}

export async function verversReviews(ctx: Ctx, houseId: string, propertyId: string) {
  const lijst = await cxAll(`/reviews?filter[property_id]=${propertyId}`);
  for (const rv of lijst) await bewaarReview(ctx, houseId, rv);
  return lijst.length;
}

export async function beantwoordReview(ctx: Ctx, houseId: string, reviewId: string, tekst: string) {
  tekst = (tekst ?? "").trim();
  if (!tekst) throw new ChannexError(400, null, "Leeg antwoord");
  const { data: rv } = await ctx.admin.from("platform_reviews").select("*").eq("id", reviewId).eq("house_id", houseId).maybeSingle();
  if (!rv) throw new ChannexError(404, null, "Review niet gevonden");
  await cx("POST", `/reviews/${rv.channex_review_id}/reply`, { reply: { reply: tekst } });
  await ctx.admin.from("platform_reviews").update({ antwoord: tekst, beantwoord: true, antwoord_fout: null, updated_at: nu() }).eq("id", rv.id);
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Webhook van Channex
// ---------------------------------------------------------------------------

export const BERICHT_EVENTS = ["message", "inquiry", "message_failed", "review", "updated_review"];

export async function berichtWebhook(ctx: Ctx, body: any, melden: (houseId: string, wat: Melding) => Promise<void>) {
  const ev = body.event as string;
  const p = body.payload ?? {};
  const house = await huisVanProperty(ctx, body.property_id ?? p.property_id);
  if (!house) return { ok: true, genegeerd: "onbekende property" };

  if (ev === "review" || ev === "updated_review") {
    let rv = p;
    if (p.id && !p.overall_score && !p.content) {
      try { rv = (await cx("GET", `/reviews/${p.id}`)).data; } catch { /* payload gebruiken */ }
    }
    await bewaarReview(ctx, house.id, rv);
    if (ev === "review") await melden(house.id, { soort: "review", ota: PROVIDER[rv.attributes?.ota ?? rv.ota] ?? "", gast: rv.attributes?.reviewer_name ?? rv.reviewer_name ?? null });
    return { ok: true };
  }

  if (ev === "message_failed") {
    const id = p.message_id ?? p.id;
    if (id) await ctx.admin.from("gast_berichten").update({ status: "mislukt" }).eq("channex_message_id", id);
    return { ok: true };
  }

  // message / inquiry: gesprek ophalen (kan nieuw zijn) en het bericht opslaan.
  const threadId = p.message_thread_id ?? p.thread_id;
  if (!threadId) { await verversGesprekken(ctx, house.id, body.property_id); return { ok: true }; }
  const { data: oud } = await ctx.admin.from("gast_gesprekken").select("ongelezen").eq("channex_thread_id", threadId).maybeSingle();
  const t = await cx("GET", `/message_threads/${threadId}`);
  const g = await bewaarGesprek(ctx, house.id, t.data);
  if (p.id && (p.message || p.attachments?.length)) {
    await bewaarBericht(ctx, g.id, { id: p.id, attributes: { ...p, inserted_at: p.inserted_at ?? body.timestamp } });
  }
  if ((p.sender ?? "guest") === "guest") {
    await ctx.admin.from("gast_gesprekken").update({ ongelezen: (oud?.ongelezen ?? 0) + 1 }).eq("id", g.id);
    await melden(house.id, { soort: "bericht", ota: g.provider ?? "", gast: g.titel, tekst: p.message ?? null });
  }
  return { ok: true };
}

export type Melding = { soort: "bericht" | "review"; ota: string; gast: string | null; tekst?: string | null };

// Mail aan de eigenaar bij een nieuw bericht of een nieuwe review (Resend, alleen als de sleutel er is).
export function mailMelder(ctx: Ctx) {
  return async (houseId: string, m: Melding) => {
    const key = Deno.env.get("RESEND_API_KEY");
    if (!key) return;
    const { data: h } = await ctx.admin.from("houses").select("name, owners(email, name, customer_user_id)").eq("id", houseId).maybeSingle();
    const o: any = (h as any)?.owners;
    let aan: string | null = null;
    if (o?.customer_user_id) {
      const { data } = await ctx.admin.auth.admin.getUserById(o.customer_user_id).catch(() => ({ data: null as any }));
      aan = data?.user?.email ?? null;
    }
    aan = aan ?? o?.email ?? null;
    if (!aan) return;
    const huis = h?.name ?? "je huis";
    const wie = m.gast ? ` van ${m.gast}` : "";
    const onderwerp = m.soort === "bericht"
      ? `Nieuw bericht${wie} via ${m.ota || "een platform"} (${huis})`
      : `Nieuwe review${wie} op ${m.ota || "een platform"} (${huis})`;
    const knip = m.tekst ? (m.tekst.length > 400 ? m.tekst.slice(0, 400) + "…" : m.tekst) : "";
    const tekst = [
      `Hoi${o?.name ? " " + String(o.name).split(" ")[0] : ""},`,
      m.soort === "bericht" ? `Er is een nieuw bericht${wie} binnengekomen voor ${huis}.` : `Er is een nieuwe review${wie} geplaatst voor ${huis}.`,
      knip ? `"${knip}"` : "",
      `Lees en beantwoord het in je inbox: https://mijn.huusta.com/#/inbox`,
      "Groet,\nHuusta",
    ].filter(Boolean).join("\n\n");
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: Deno.env.get("MELDING_FROM") ?? "Huusta <hallo@huusta.com>", to: [aan], subject: onderwerp, text: tekst }),
    }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }) as any);
    if (!res.ok) console.error("Melding niet verstuurd", res.status, await res.text());
  };
}
