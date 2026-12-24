// Ontvangt Resend-webhooks (afgeleverd, gebounced, spamklacht) en zet de stand bij de mail
// in mail_concepten (rpc mail_status_verwerk). Openbaar endpoint; elke aanroep moet een geldige
// Svix-handtekening hebben met secret RESEND_WEBHOOK_SECRET (wordt door scripts/supabase-deploy.sh gezet).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function geldig(req: Request, body: string) {
  const secret = Deno.env.get("RESEND_WEBHOOK_SECRET");
  const id = req.headers.get("svix-id"), ts = req.headers.get("svix-timestamp"), sig = req.headers.get("svix-signature");
  if (!secret || !id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 600) return false;
  const key = await crypto.subtle.importKey("raw", b64(secret.replace(/^whsec_/, "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${ts}.${body}`)));
  const verwacht = btoa(String.fromCharCode(...mac));
  return sig.split(" ").some((p) => p.split(",")[1] === verwacht);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Alleen POST", { status: 405 });
  const body = await req.text();
  if (!(await geldig(req, body))) return new Response("Ongeldige handtekening", { status: 401 });
  let ev: { type?: string; created_at?: string; data?: { email_id?: string; bounce?: { message?: string; subType?: string } } };
  try { ev = JSON.parse(body); } catch { return new Response("Ongeldige JSON", { status: 400 }); }
  const mailId = ev.data?.email_id;
  if (!ev.type || !mailId) return new Response("ok");
  if (ev.type === "email.opened") return new Response("ok"); // openen meten we niet (huusta.com/privacy)
  const reden = ev.data?.bounce ? [ev.data.bounce.subType, ev.data.bounce.message].filter(Boolean).join(": ") : null;
  const { data, error } = await admin.rpc("mail_status_verwerk", {
    p_provider_id: mailId, p_type: ev.type, p_at: ev.created_at ?? new Date().toISOString(), p_reden: reden,
  });
  if (error) return new Response(error.message, { status: 500 });
  return new Response(JSON.stringify({ resultaat: data }), { headers: { "Content-Type": "application/json" } });
});
