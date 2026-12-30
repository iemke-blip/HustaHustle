// AI-hulp in de beheeromgeving van eigenaren (mijn.huusta.com).
// Alleen voor ingelogde eigenaren (of medewerkers); maximaal 40 opdrachten per eigenaar per dag.
// De sleutel staat als Supabase-secret ANTHROPIC_API_KEY en komt nooit in de browser.
// Alle uitkomsten zijn voorstellen: de eigenaar past ze aan en slaat zelf op.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import Anthropic from "npm:@anthropic-ai/sdk@1.16.0";
import { betaZodOutputFormat } from "npm:@anthropic-ai/sdk@1.16.0/helpers/beta/zod";
import { z } from "npm:zod@4.6.7";

const MODEL = "claude-opus-5-5";
const PER_DAG = 40;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const SYSTEM = `Je helpt eigenaren van een vakantiehuis in het buitenland met hun eigen boekingssite (Huusta).
Gasten zijn vooral Nederlanders. Schrijf warm, concreet en eerlijk, in gewone taal, zonder clichés als "oase van rust" of "verborgen parel".
Verzin geen voorzieningen, afstanden, prijzen of feiten die niet in de gegevens staan. Weet je iets niet zeker, laat het weg of zeg dat het gecontroleerd moet worden.
Geen beloftes als "altijd beschikbaar" of "goedkoopste prijs".`;

const PLACE = z.object({
  name: z.string(), category: z.string().describe("bijv. Restaurant, Skischool, Wandelroute, Zwemmeer, Wildpark"),
  cat: z.enum(["Eten en drinken", "Skiën", "Wandelen en fietsen", "Met kinderen", "Cultuur", "Boodschappen", "Water", "Safari en natuur"]),
  distance: z.string().describe("geschatte afstand, bijv. '5 km'; leeg als onbekend"),
  why: z.string().describe("één zin waarom gasten hier heen willen"),
});

const TOOLS: Record<string, { schema: z.ZodType; prompt: (i: Record<string, unknown>, ctx: string) => string; max: number }> = {
  schrijf: {
    schema: z.object({ intro: z.string(), houseT: z.string(), houseP: z.string() }),
    max: 2000,
    prompt: (i, ctx) => `Schrijf de basisteksten voor de website van dit huis.
- intro: één zin onder de naam (max 120 tekens) die zegt voor wie het huis is en wat het bijzonder maakt.
- houseT: korte kop boven de beschrijving (max 60 tekens).
- houseP: beschrijving van 80 tot 140 woorden in 2 alinea's.
Toon: ${i.toon || "warm en persoonlijk"}.
Aantekeningen van de eigenaar: ${i.notities || "(geen)"}

Gegevens van het huis:
${ctx}`,
  },
  verbeter: {
    schema: z.object({ tekst: z.string(), uitleg: z.string().describe("in één zin wat je veranderd hebt") }),
    max: 2000,
    prompt: (i, ctx) => `Verbeter deze tekst voor de website (${i.doel || "beschrijving"}). Houd de feiten gelijk, maak hem duidelijker en uitnodigender, ongeveer even lang.
Tekst:
"""${i.tekst}"""

Achtergrond van het huis:
${ctx}`,
  },
  vertaal: {
    schema: z.object({ velden: z.record(z.string(), z.string()) }),
    max: 4000,
    prompt: (i) => `Vertaal deze teksten van een vakantiehuiswebsite naar het ${i.taal === "de" ? "Duits (zoals in Oostenrijk en Duitsland gangbaar, met Sie)" : "Engels (Brits)"}.
Vertaal natuurlijk, niet woord voor woord. Houd plaatsnamen en namen gelijk. Geef dezelfde sleutels terug.
${JSON.stringify(i.velden ?? {}, null, 1)}`,
  },
  omgeving: {
    schema: z.object({ places: z.array(PLACE), let_op: z.string() }),
    max: 3000,
    prompt: (i, ctx) => `Stel 6 tot 10 plekken in de buurt voor die gasten van dit huis leuk vinden: ${i.soort || "restaurants, activiteiten, skischolen of wandelroutes, uitstapjes met kinderen, of safari's en wildparken als het huis daar ligt"}.
Noem alleen plekken die je met redelijke zekerheid kent en die echt bestaan. In let_op: één zin dat de eigenaar namen en afstanden moet nalopen.
${ctx}`,
  },
  evenementen: {
    schema: z.object({
      events: z.array(z.object({
        title: z.string(), from: z.string().describe("YYYY-MM-DD"), to: z.string().describe("YYYY-MM-DD"),
        kind: z.enum(["schoolvakantie", "feestdag", "evenement", "beurs of congres", "sport"]),
        uplift: z.number().describe("voorgestelde prijsverhoging in procenten, 0 tot 40"),
        why: z.string(),
      })),
      let_op: z.string(),
    }),
    max: 4000,
    prompt: (i, ctx) => `Maak voor dynamic pricing een lijst van drukke periodes voor dit huis van ${i.van || "nu"} tot ${i.tot || "over 12 maanden"}:
schoolvakanties in Nederland, Duitsland en België, feestdagen en jaarlijks terugkerende evenementen, beurzen of wedstrijden in de regio die extra vraag geven.
Geef alleen periodes waarvan je de datum met redelijke zekerheid weet; zeg in let_op dat de eigenaar de data moet controleren.
${ctx}`,
  },
  // Antwoordvoorstel in de gasteninbox (bericht of review). De eigenaar past het aan en verstuurt zelf.
  gastantwoord: {
    schema: z.object({
      tekst: z.string(),
      taal: z.string().describe("taal van het antwoord, bijv. Duits"),
      let_op: z.string().describe("wat de eigenaar moet nakijken of aanvullen; leeg als niets"),
    }),
    max: 1500,
    prompt: (i, ctx) => {
      const review = i.soort === "review";
      const gesprek = Array.isArray(i.berichten)
        ? (i.berichten as { afzender?: string; tekst?: string }[]).slice(-15)
          .map((b) => `${b.afzender === "gast" ? "Gast" : b.afzender === "eigenaar" ? "Eigenaar" : "Systeem"}: ${b.tekst ?? ""}`).join("\n")
        : "";
      return `${review
        ? `Schrijf een kort openbaar antwoord van de eigenaar op deze review op ${i.platform || "het boekingsplatform"} (score ${i.score ?? "onbekend"} van 10). Bedank de gast, ga in op wat de gast noemt, blijf vriendelijk en zakelijk bij kritiek, en geef geen excuses voor dingen die niet in de review staan. Maximaal 80 woorden.
Review van ${i.gast || "de gast"}:
"""${i.tekst ?? ""}"""`
        : `Schrijf een antwoord van de eigenaar op het laatste bericht van de gast (via ${i.platform || "het boekingsplatform"}). Beantwoord de vraag concreet als het antwoord in de gegevens van het huis staat; staat het er niet in, schrijf dan dat de eigenaar het navraagt en zet in let_op wat er nog ingevuld moet worden. Kort en hartelijk, geen ondertekening met een naam.
Deel geen telefoonnummer, mailadres of links naar buiten het platform (dat staan Airbnb en Booking niet toe) en beloof geen kortingen, terugbetalingen of andere data.
Gesprek tot nu toe:
${gesprek}`}
Schrijf in dezelfde taal als de gast. ${i.aanwijzing ? `Aanwijzing van de eigenaar: ${i.aanwijzing}` : ""}

Gegevens van het huis:
${ctx}`;
    },
  },
  social: {
    schema: z.object({ posts: z.array(z.object({ kanaal: z.string(), tekst: z.string(), hashtags: z.array(z.string()) })) }),
    max: 2500,
    prompt: (i, ctx) => `Schrijf 3 korte social posts (${i.kanaal || "Instagram en Facebook"}) voor dit huis${i.onderwerp ? ` over: ${i.onderwerp}` : ""}.
${i.aanbieding ? `Noem deze aanbieding: ${i.aanbieding}.` : ""} Sluit af met een oproep om direct te boeken via de eigen site. Maximaal 5 hashtags per post.
${ctx}`,
  },
};

function context(h: Record<string, unknown>): string {
  const c = (h.content ?? {}) as Record<string, unknown>;
  const pick = (k: string) => (c[k] === undefined || c[k] === "" ? "" : `${k}: ${JSON.stringify(c[k])}`);
  return [
    `naam: ${h.name ?? ""}`, `land: ${h.country ?? ""}`, `regio: ${h.region ?? ""}`, `max gasten: ${c.guests ?? h.sleeps ?? ""}`,
    ...["place", "size", "intro", "houseT", "houseP", "pills", "rooms", "amenities", "coords"].map(pick),
    // Voor antwoorden aan gasten: huisregels, inchecken en prijzen.
    ...(String(h.__tool) === "gastantwoord" ? ["rules", "checkin", "checkout", "pricing", "places", "faq"].map(pick) : []),
  ].filter(Boolean).join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Alleen POST" }, 405);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return json({ error: "Niet ingelogd" }, 401);

  let body: { tool?: string; house_id?: string; input?: Record<string, unknown> };
  try { body = await req.json(); } catch { return json({ error: "Ongeldige aanvraag" }, 400); }
  const tool = TOOLS[body.tool ?? ""];
  if (!tool) return json({ error: "Onbekende hulp" }, 400);

  // RLS: de gebruiker ziet alleen het eigen huis (of alles als medewerker).
  const { data: house } = await supabase.from("houses").select("id, owner_id, name, country, region, sleeps, content")
    .eq("id", body.house_id ?? "").maybeSingle();
  if (!house) return json({ error: "Huis niet gevonden" }, 404);

  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await admin.from("ai_usage").select("id", { count: "exact", head: true })
    .eq("owner_id", house.owner_id).gte("created_at", since);
  if ((count ?? 0) >= PER_DAG) return json({ error: `Je hebt vandaag de AI-hulp al ${PER_DAG} keer gebruikt. Morgen kan het weer.` }, 429);

  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "De AI-hulp is nog niet aangezet (sleutel ontbreekt). Huusta regelt dit." }, 503);
  const client = new Anthropic({ apiKey: key });

  try {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: tool.max * 4, // ruimte voor het denkwerk
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      output_config: { effort: "low", format: betaZodOutputFormat(tool.schema) },
      messages: [{ role: "user", content: tool.prompt(body.input ?? {}, context({ ...house, __tool: body.tool })) }],
    });
    await admin.from("ai_usage").insert({
      owner_id: house.owner_id, tool: body.tool,
      input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens,
    });
    if (response.stop_reason === "refusal") return json({ error: "Dit verzoek kan de AI-hulp niet uitvoeren. Probeer het anders te formuleren." }, 422);
    if (response.stop_reason === "max_tokens" || !response.parsed_output) return json({ error: "Het antwoord werd te lang. Probeer het met minder tekst." }, 422);
    return json({ result: response.parsed_output });
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.RateLimitError) return json({ error: "Het is even druk. Probeer het over een minuut opnieuw." }, 429);
    if (e instanceof Anthropic.AuthenticationError) return json({ error: "De AI-hulp is niet goed ingesteld. Huusta kijkt ernaar." }, 503);
    return json({ error: "De AI-hulp gaf een fout. Probeer het later nog eens." }, 502);
  }
});
