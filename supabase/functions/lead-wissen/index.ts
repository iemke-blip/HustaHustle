// Wist elke nacht leads die zich afmeldden of 12 maanden niets lieten horen (huusta.com/privacy).
//   POST {} + x-huusta-secret   aangeroepen door pg_cron via huusta_roep (alleen intern)
// Welke leads aan de beurt zijn bepaalt de database (leads_te_wissen); klanten en testleads vallen daar altijd buiten.
// Eerst de foto's uit de bucket, dan de lead zelf. Lukt het wissen van de foto's niet, dan volgt een nieuwe poging de nacht erna.
// Secrets: HUUSTA_INTERN_SECRET. Deploy met --no-verify-jwt.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const antwoord = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const intern = Deno.env.get("HUUSTA_INTERN_SECRET");
  if (!intern || req.headers.get("x-huusta-secret") !== intern) return antwoord({ error: "Geen toegang" }, 401);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const { data: leads, error } = await admin.rpc("leads_te_wissen");
  if (error) { console.error("Lijst ophalen mislukt", error.message); return antwoord({ error: error.message }, 500); }
  let gewist = 0, mislukt = 0;
  for (const l of (leads ?? []) as { owner_id: string }[]) {
    try {
      const { data: bestanden, error: e1 } = await admin.rpc("lead_bestanden", { p_owner: l.owner_id });
      if (e1) throw e1;
      const namen = (bestanden ?? []) as string[];
      for (let i = 0; i < namen.length; i += 100) {
        const { error: e2 } = await admin.storage.from("huisfotos").remove(namen.slice(i, i + 100));
        if (e2) throw e2;
      }
      const { data: klaar, error: e3 } = await admin.rpc("lead_wis", { p_owner: l.owner_id });
      if (e3) throw e3;
      if (klaar) gewist++;
    } catch (e) {
      mislukt++;
      console.error("Wissen mislukt", l.owner_id, (e as Error).message);
    }
  }
  return antwoord({ gewist, mislukt });
});
