// Inloggen voor eigenaren (mijn.huusta.com).
//   uitnodigen  (medewerker, met JWT): maakt een eenmalige link voor de eigenaar. Ook te gebruiken
//                als "wachtwoord vergeten": een nieuwe link laat de eigenaar een nieuw wachtwoord kiezen.
//   info        (openbaar): naam en e-mail bij een link, voor het welkomstscherm.
//   welkom      (openbaar): eigenaar kiest met de link een wachtwoord; we maken of herstellen het
//                account, koppelen het aan owners.customer_user_id en geven het profiel rol 'klant'.
// We versturen zelf geen mail: de link komt in het CRM en gaat mee in een (Gmail-)mail van Huusta.
// Deploy zonder JWT-controle (verify_jwt false): de functie controleert zelf wie wat mag.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const BEHEER_URL = Deno.env.get("BEHEER_URL") ?? "https://mijn.huusta.com";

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

async function geldigeUitnodiging(token: string) {
  if (!/^[0-9a-f]{36}$/.test(token ?? "")) return null;
  const { data } = await admin.from("owner_invites").select("token, owner_id, email, expires_at, used_at, owners(name)")
    .eq("token", token).maybeSingle();
  if (!data || data.used_at || new Date(data.expires_at) < new Date()) return null;
  return data;
}

async function zoekGebruiker(email: string) {
  // Weinig gebruikers in dit project; pagina's van 200 doorlopen is genoeg.
  for (let page = 1; page < 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const u = data.users.find((x) => (x.email ?? "").toLowerCase() === email.toLowerCase());
    if (u) return u;
    if (data.users.length < 200) return null;
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Alleen POST" }, 405);
  let body: Record<string, string>;
  try { body = await req.json(); } catch { return json({ error: "Ongeldige aanvraag" }, 400); }

  try {
    if (body.actie === "uitnodigen") {
      const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer /, "");
      const { data: who } = await admin.auth.getUser(jwt);
      if (!who?.user) return json({ error: "Niet ingelogd" }, 401);
      const { data: prof } = await admin.from("profiles").select("role").eq("id", who.user.id).maybeSingle();
      if (!prof || !["beheerder", "verkoper", "support"].includes(prof.role)) return json({ error: "Alleen voor medewerkers" }, 403);

      const { data: owner } = await admin.from("owners").select("id, name, email").eq("id", body.owner_id).maybeSingle();
      if (!owner) return json({ error: "Eigenaar niet gevonden" }, 404);
      if (!owner.email) return json({ error: "Vul eerst het e-mailadres van de eigenaar in." }, 400);

      // Oude, ongebruikte links vervallen: alleen de nieuwste werkt.
      await admin.from("owner_invites").update({ expires_at: new Date().toISOString() }).eq("owner_id", owner.id).is("used_at", null);
      const { data: inv, error } = await admin.from("owner_invites")
        .insert({ owner_id: owner.id, email: owner.email.toLowerCase(), created_by: who.user.id }).select("token, expires_at").single();
      if (error) throw error;
      await admin.from("events").insert({ owner_id: owner.id, actor: who.user.id, kind: "beheer_uitnodiging", data: { email: owner.email } });
      return json({ link: `${BEHEER_URL}/#/welkom/${inv.token}`, expires_at: inv.expires_at });
    }

    if (body.actie === "info") {
      const inv = await geldigeUitnodiging(body.token);
      if (!inv) return json({ error: "Deze link is verlopen of al gebruikt. Vraag Huusta om een nieuwe." }, 404);
      // deno-lint-ignore no-explicit-any
      return json({ email: inv.email, naam: (inv as any).owners?.name ?? "" });
    }

    if (body.actie === "welkom") {
      const inv = await geldigeUitnodiging(body.token);
      if (!inv) return json({ error: "Deze link is verlopen of al gebruikt. Vraag Huusta om een nieuwe." }, 404);
      const pw = body.wachtwoord ?? "";
      if (pw.length < 10) return json({ error: "Kies een wachtwoord van minstens 10 tekens." }, 400);

      let user = await zoekGebruiker(inv.email);
      if (user) {
        const { data: prof } = await admin.from("profiles").select("role").eq("id", user.id).maybeSingle();
        if (prof && prof.role !== "klant") return json({ error: "Dit e-mailadres hoort bij een medewerker. Neem contact op met Huusta." }, 409);
        const { error } = await admin.auth.admin.updateUserById(user.id, { password: pw, email_confirm: true });
        if (error) throw error;
      } else {
        const { data, error } = await admin.auth.admin.createUser({ email: inv.email, password: pw, email_confirm: true });
        if (error) throw error;
        user = data.user;
      }
      // deno-lint-ignore no-explicit-any
      const naam = (inv as any).owners?.name || inv.email;
      await admin.from("profiles").upsert({ id: user!.id, full_name: naam, role: "klant" });
      await admin.from("owners").update({ customer_user_id: user!.id }).eq("id", inv.owner_id);
      await admin.from("owner_invites").update({ used_at: new Date().toISOString() }).eq("token", inv.token);
      await admin.from("events").insert({ owner_id: inv.owner_id, kind: "beheer_account_actief", data: { email: inv.email } });
      // Onboarding (als die tabel er is): stap 'eigenaar_login' afvinken.
      await admin.from("onboarding_steps").update({ status: "klaar" }).eq("owner_id", inv.owner_id).eq("step", "eigenaar_login")
        .then(() => {}, () => {});
      return json({ email: inv.email });
    }

    // Medewerkers (CRM): eenmalige link uit staff_invites -> zelf wachtwoord kiezen.
    if (body.actie === "medewerker_info" || body.actie === "medewerker_welkom") {
      if (!/^[0-9a-f]{32}$/.test(body.token ?? "")) return json({ error: "Ongeldige link." }, 404);
      const { data: inv } = await admin.from("staff_invites").select("token, user_id, expires_at, used_at")
        .eq("token", body.token).maybeSingle();
      if (!inv || inv.used_at || new Date(inv.expires_at) < new Date()) {
        return json({ error: "Deze link is verlopen of al gebruikt. Vraag om een nieuwe." }, 404);
      }
      const { data: prof } = await admin.from("profiles").select("full_name, role").eq("id", inv.user_id).maybeSingle();
      if (!prof || !["beheerder", "verkoper", "support"].includes(prof.role)) return json({ error: "Geen medewerkersaccount." }, 403);
      const { data: u, error: ue } = await admin.auth.admin.getUserById(inv.user_id);
      if (ue || !u?.user) return json({ error: "Account niet gevonden." }, 404);
      if (body.actie === "medewerker_info") return json({ email: u.user.email, naam: prof.full_name });

      const pw = body.wachtwoord ?? "";
      if (pw.length < 10) return json({ error: "Kies een wachtwoord van minstens 10 tekens." }, 400);
      const { error } = await admin.auth.admin.updateUserById(inv.user_id, { password: pw, email_confirm: true });
      if (error) throw error;
      await admin.from("staff_invites").update({ used_at: new Date().toISOString() }).eq("token", inv.token);
      return json({ email: u.user.email });
    }

    return json({ error: "Onbekende actie" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Er ging iets mis. Probeer het later nog eens." }, 500);
  }
});
