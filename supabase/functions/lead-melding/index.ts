// Meteen een mail aan Iemke als een eigenaar op de voorbeeldsite een offerte vraagt of een opmerking stuurt ("Maak hem van jou").
//   POST { event: <id> } + x-huusta-secret   aangeroepen door preview_ontwerp via huusta_roep (alleen intern)
// Gaat nooit naar de eigenaar zelf. Elke inzending wordt één keer gemeld (events.data.gemeld).
// Secrets: HUUSTA_INTERN_SECRET, RESEND_API_KEY. Deploy met --no-verify-jwt.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const AAN = Deno.env.get("MAIL_KOPIE") ?? "iemke@huusta.com";
const antwoord = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const intern = Deno.env.get("HUUSTA_INTERN_SECRET");
  if (!intern || req.headers.get("x-huusta-secret") !== intern) return antwoord({ error: "Geen toegang" }, 401);
  const { event } = await req.json().catch(() => ({}));
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: e } = await admin.from("events").select("id, kind, data, owner_id, owners(name, email, is_test)").eq("id", Number(event) || 0).maybeSingle();
  if (!e || e.kind !== "ontwerp_gekozen") return antwoord({ error: "Onbekende inzending" }, 404);
  const d = (e.data ?? {}) as Record<string, any>;
  if (d.gemeld) return antwoord({ ok: true, al: true });
  const o = e.owners as any, naam = o?.name ?? "Een eigenaar";
  const onderwerp = `${o?.is_test ? "TEST: " : ""}${naam} ${d.akkoord ? `vraagt een offerte${d.pakket ? ` (${d.pakket})` : ""}` : "heeft een vraag over de voorbeeldsite"}`;
  const tekst = [
    d.akkoord ? `${naam} heeft op de voorbeeldsite een ontwerp gekozen en vraagt een offerte${d.pakket ? ` voor ${d.pakket}` : ""}.` : `${naam} heeft op de voorbeeldsite iets gevraagd of opgemerkt.`,
    d.reactie ? `"${d.reactie}"` : "",
    `E-mailadres: ${d.email || o?.email || "niet bekend"}`,
    `Alle keuzes en antwoorden staan in het CRM: https://crm.huusta.com/#/lead/${e.owner_id}`,
  ].filter(Boolean).join("\n\n");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json", "Idempotency-Key": `lead-melding-${e.id}` },
    body: JSON.stringify({ from: "Huusta <hallo@huusta.com>", to: [AAN], subject: onderwerp, text: tekst }),
  });
  if (!r.ok) { console.error("Melding niet verstuurd", r.status, await r.text()); return antwoord({ error: "Versturen mislukt" }, 502); }
  await admin.from("events").update({ data: { ...d, gemeld: new Date().toISOString() } }).eq("id", e.id);
  return antwoord({ ok: true });
});
