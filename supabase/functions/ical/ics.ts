// iCal (.ics) lezen en schrijven: alleen wat agenda's van Airbnb, Booking.com en Vrbo gebruiken.
const DAG = 86400000;
export const plusDag = (d: string, n = 1) => new Date(Date.parse(d + "T00:00:00Z") + n * DAG).toISOString().slice(0, 10);

export type Blok = { uid: string; van: string; tot: string; titel: string };

// "20270310" of "20270310T150000Z" -> "2027-03-10"
function datum(v: string): string | null {
  const m = v.match(/(\d{4})(\d{2})(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

function ontsnap(t: string) {
  return t.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").trim();
}

export function leesIcs(tekst: string): Blok[] {
  // Gevouwen regels (beginnend met spatie of tab) horen bij de vorige regel.
  const regels = tekst.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const uit: Blok[] = [];
  let ev: Record<string, string> | null = null;
  for (const r of regels) {
    if (r === "BEGIN:VEVENT") { ev = {}; continue; }
    if (r === "END:VEVENT") {
      if (ev) {
        const van = datum(ev.DTSTART ?? "");
        let tot = datum(ev.DTEND ?? "") ?? (van ? plusDag(van) : null);
        if (van && tot && tot <= van) tot = plusDag(van);
        if (van && tot && (ev.STATUS ?? "").toUpperCase() !== "CANCELLED") {
          uit.push({ uid: ev.UID || `${van}-${tot}`, van, tot, titel: ontsnap(ev.SUMMARY ?? "") });
        }
      }
      ev = null; continue;
    }
    if (!ev) continue;
    const i = r.indexOf(":");
    if (i < 0) continue;
    const naam = r.slice(0, i).split(";")[0].toUpperCase();
    if (!(naam in ev)) ev[naam] = r.slice(i + 1);
  }
  return uit;
}

const ics = (d: string) => d.replace(/-/g, "");
const vouw = (r: string) => r.length <= 74 ? r : r.match(/.{1,74}/g)!.join("\r\n ");

export function schrijfIcs(naam: string, blokken: Blok[], nu = new Date()): string {
  const stamp = nu.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const r = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Huusta//Agenda//NL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    `X-WR-CALNAME:${naam.replace(/[\r\n,;]/g, " ")}`];
  for (const b of blokken) {
    r.push("BEGIN:VEVENT", `UID:${b.uid}`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${ics(b.van)}`, `DTEND;VALUE=DATE:${ics(b.tot)}`,
      `SUMMARY:${b.titel}`, "TRANSP:OPAQUE", "END:VEVENT");
  }
  r.push("END:VCALENDAR");
  return r.map(vouw).join("\r\n") + "\r\n";
}
