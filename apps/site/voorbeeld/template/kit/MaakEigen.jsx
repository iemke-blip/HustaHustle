// "Maak hem van jou" (Iemke, 24 dec 2026): eerst zien wat wij in gedachten hadden, dan kiest de eigenaar zelf sfeer, kleur en
// hoofdfoto. De site erboven verandert meteen mee. Daarna een reactie en de keuze "Zo wil ik hem hebben".
// Gegevens en opslaan: window.VH_MAAK (apps/voorbeeld/preview.js, maakEigen). Kleuren: window.VH_PALET (opzet.js).
(() => {
const SFEER = ['boutique', 'zomerdal', 'raster'];
const T = {
  nl: { balk: n => 'Dit hadden wij in gedachten voor ' + n + '.', open: 'Maak hem van jou', dicht: 'Sluiten', stap: ['Sfeer', 'Kleur', 'Foto', 'Jouw mening'], vraag: ['Welke sfeer past bij jullie huis?', 'Welke kleuren vind je mooi?', 'Welke foto komt bovenaan?', 'Wat klopt nog niet, of wat mis je?'],
    sfeer: { boutique: ['Landgoed', 'Klassiek en rustig'], zomerdal: ['Zonnig', 'Warm en speels'], raster: ['Strak', 'Modern en helder'] }, kleur: { eigen: 'Bij jullie foto’s', olijf: 'Olijf', terracotta: 'Terracotta', zee: 'Zee', lavendel: 'Lavendel', zon: 'Zon' },
    ons: 'Ons idee', verder: 'Verder', tip: 'Schrijf het gewoon op zoals je het zou zeggen.', ja: 'Zo wil ik hem hebben', nee: 'Verstuur mijn opmerking', leeg: 'Schrijf eerst op wat je anders wilt.', fout: 'Versturen lukte niet. Probeer het nog eens.',
    klaarJa: 'Mooi. Je ontwerp is bewaard.', klaarNee: 'Dank je wel. We gaan ermee aan de slag.', na: 'We nemen contact met je op. De volgende keer dat je deze link opent, staat je eigen keuze er.', kost: 'Bekijk wat het kost', intern: 'Eigen controle: er is niets verstuurd.', foto: 'Foto' },
  en: { balk: n => 'This is what we had in mind for ' + n + '.', open: 'Make it yours', dicht: 'Close', stap: ['Style', 'Colour', 'Photo', 'Your view'], vraag: ['Which style suits your house?', 'Which colours do you like?', 'Which photo goes at the top?', 'What isn’t right yet, or what’s missing?'],
    sfeer: { boutique: ['Estate', 'Classic and calm'], zomerdal: ['Sunny', 'Warm and playful'], raster: ['Clean', 'Modern and clear'] }, kleur: { eigen: 'From your photos', olijf: 'Olive', terracotta: 'Terracotta', zee: 'Sea', lavendel: 'Lavender', zon: 'Sun' },
    ons: 'Our idea', verder: 'Next', tip: 'Just write it the way you’d say it.', ja: 'This is how I want it', nee: 'Send my comment', leeg: 'First tell us what you’d like changed.', fout: 'Sending failed. Please try again.',
    klaarJa: 'Lovely. Your design is saved.', klaarNee: 'Thank you. We’ll get to work on it.', na: 'We’ll be in touch. Next time you open this link, you’ll see your own choice.', kost: 'See what it costs', intern: 'Internal check: nothing was sent.', foto: 'Photo' },
  de: { balk: n => 'So haben wir uns ' + n + ' vorgestellt.', open: 'Selbst gestalten', dicht: 'Schließen', stap: ['Stil', 'Farbe', 'Foto', 'Ihre Meinung'], vraag: ['Welcher Stil passt zu Ihrem Haus?', 'Welche Farben gefallen Ihnen?', 'Welches Foto steht ganz oben?', 'Was stimmt noch nicht, oder was fehlt?'],
    sfeer: { boutique: ['Landgut', 'Klassisch und ruhig'], zomerdal: ['Sonnig', 'Warm und verspielt'], raster: ['Klar', 'Modern und hell'] }, kleur: { eigen: 'Passend zu Ihren Fotos', olijf: 'Olive', terracotta: 'Terrakotta', zee: 'Meer', lavendel: 'Lavendel', zon: 'Sonne' },
    ons: 'Unsere Idee', verder: 'Weiter', tip: 'Schreiben Sie es einfach so, wie Sie es sagen würden.', ja: 'So möchte ich sie haben', nee: 'Kommentar senden', leeg: 'Schreiben Sie zuerst, was anders sein soll.', fout: 'Senden fehlgeschlagen. Bitte versuchen Sie es noch einmal.',
    klaarJa: 'Schön. Ihr Entwurf ist gespeichert.', klaarNee: 'Vielen Dank. Wir machen uns an die Arbeit.', na: 'Wir melden uns bei Ihnen. Beim nächsten Öffnen dieses Links sehen Sie Ihre eigene Wahl.', kost: 'Preise ansehen', intern: 'Eigene Prüfung: Es wurde nichts gesendet.', foto: 'Foto' },
};
const CSS = `
.me-balk{position:relative;z-index:30;background:#fff;color:#01292f;display:flex;flex-wrap:wrap;gap:8px 24px;align-items:center;justify-content:space-between;min-height:64px;padding:8px clamp(18px,3vw,40px);box-sizing:border-box;font:600 16px/1.4 system-ui,sans-serif}
.me button,.me-balk button{font:inherit;cursor:pointer}.me-knop{background:#01292f;color:#fff;border:0;border-radius:6px;padding:0 22px;min-height:46px;font-weight:600!important;text-decoration:none;display:inline-flex;align-items:center}.me-knop:hover{background:#0b4650}.me-knop.wit{background:#fff;color:#01292f;box-shadow:inset 0 0 0 1.5px #01292f}
.me{position:fixed;z-index:200;inset:auto 0 0;background:#fff;color:#01292f;font:16px/1.4 system-ui,sans-serif;box-shadow:0 -10px 36px rgba(1,41,47,.24);animation:me-op .35s cubic-bezier(.2,.8,.2,1);max-height:62svh;overflow:auto}@keyframes me-op{from{transform:translateY(100%)}}
.me-top{display:flex;align-items:center;gap:4px;padding:0 clamp(10px,3vw,40px);border-bottom:1px solid #01292f2e}.me-top button{background:none;border:0;border-bottom:3px solid transparent;color:inherit;min-height:50px;padding:0 14px}.me-top button[aria-current]{border-color:#01292f;font-weight:700}.me-top .x{margin-left:auto;text-decoration:underline;text-underline-offset:3px}
.me-in{padding:14px clamp(18px,3vw,40px) 18px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px 28px;align-items:end}.me-in h2{grid-column:1/-1;font:700 19px/1.3 system-ui,sans-serif;margin:0;letter-spacing:0}
.me-rij{display:flex;gap:12px;overflow-x:auto;padding:4px;margin:-4px;scrollbar-width:thin}.me-rij>button{flex:0 0 auto;padding:0;border:0;background:none;color:inherit;text-align:left;font-size:15px}
.me-rij .v{display:block;border-radius:6px;overflow:hidden;margin-bottom:7px;outline:1px solid #01292f33;outline-offset:-1px}.me-rij>button[aria-pressed=true] .v{outline:3px solid #01292f;outline-offset:2px}.me-rij small{font-size:14px;display:block;color:#33545a}
.me-sfeer .v{width:210px;height:92px;display:grid;place-items:center;text-align:center;padding:8px;box-sizing:border-box;font:var(--display-weight) 25px/1.05 var(--font-display)}
.me-kleur .v{width:118px;height:78px;display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr}.me-kleur .v i:first-child{grid-row:1/3}
.me-foto .v{width:138px;height:92px}.me-foto img{width:100%;height:100%;object-fit:cover;display:block}
.me textarea{width:100%;box-sizing:border-box;min-height:84px;font:inherit;font-size:16px;padding:10px 12px;border:1.5px solid #01292f;border-radius:6px;resize:vertical;color:inherit;background:#fff}.me-acties{display:flex;gap:10px;flex-wrap:wrap}.me p{margin:0}
.me :focus-visible,.me-balk :focus-visible{outline:3px solid #f9b233;outline-offset:2px}
@media(max-width:820px){.me-in{grid-template-columns:minmax(0,1fr)}.me-in>.me-knop{justify-content:center}.me-top button{padding:0 9px;font-size:15px}.me-sfeer .v{width:150px;height:78px;font-size:20px}.me-foto .v{width:112px;height:78px}.me-kleur .v{width:92px;height:62px}.me-acties .me-knop{flex:1 1 100%;justify-content:center}.me-balk .me-knop{width:100%;justify-content:center}}
@media(prefers-reduced-motion:reduce){.me{animation:none}}
`;
function MaakEigen({ naam, fotos, lang }) {
  const M = window.VH_MAAK, X = T[lang] || T.nl, k = M.keuze, eigen = window.vhS('hePalet', {});
  const [open, setOpen] = React.useState(false), [stap, setStap] = React.useState(0), [tekst, setTekst] = React.useState(''), [fout, setFout] = React.useState(''), [klaar, setKlaar] = React.useState(''), [bezig, setBezig] = React.useState(false);
  const kies = d => { setKlaar(''); M.kies(d); if (scrollY > innerHeight * .6) scrollTo({ top: 0, behavior: 'auto' }); };
  const start = () => { setOpen(true); scrollTo({ top: 0, behavior: 'auto' }); };
  const stuur = async ja => {
    if (!ja && !tekst.trim()) { setFout(X.leeg); return; }
    setFout(''); setBezig(true); const ok = await M.stuur(ja, tekst.trim()); setBezig(false);
    if (ok) setKlaar(ja ? 'ja' : 'nee'); else setFout(X.fout);
  };
  const Tegel = ({ aan, doe, naam, sub, ons, children }) => <button aria-pressed={aan} onClick={doe}>{children}<b>{naam}</b>{(ons || sub) && <small>{ons ? X.ons : sub}</small>}</button>;
  const pal = id => window.VH_PALET[id] || eigen, nu = pal(k.kleur);
  return <><style>{CSS}</style><div className="me-balk"><span>{X.balk(naam)}</span>{!open && <button className="me-knop" onClick={start}>{X.open}</button>}</div>
    {open && <section className="me" aria-label={X.open}>
      <div className="me-top">{X.stap.map((s, i) => <button key={s} aria-current={stap === i ? 'step' : undefined} onClick={() => setStap(i)}>{s}</button>)}<button className="x" onClick={() => setOpen(false)}>{X.dicht}</button></div>
      {klaar ? <div className="me-in" role="status"><h2>{klaar === 'ja' ? X.klaarJa : X.klaarNee}</h2><p>{M.intern ? X.intern : X.na}</p><a className="me-knop" href="https://huusta.com/#pakketten" target="_blank" rel="noopener">{X.kost}</a></div>
      : <div className="me-in"><h2>{X.vraag[stap]}</h2>
        {stap === 0 && <div className="me-rij me-sfeer">{SFEER.map(s => Tegel({ aan: k.sfeer === s, doe: () => kies({ sfeer: s }), naam: X.sfeer[s][0], sub: X.sfeer[s][1], ons: M.eerst.sfeer === s, children: <span className="v" data-template={s} style={{ background: s === 'boutique' ? nu.nacht : s === 'zomerdal' ? nu.vlak : '#fff', color: s === 'boutique' ? '#fff' : nu.inkt }}>{naam}</span> })).map((e, i) => React.cloneElement(e, { key: SFEER[i] }))}</div>}
        {stap === 1 && <div className="me-rij me-kleur">{Object.keys(window.VH_PALET).map(id => React.cloneElement(Tegel({ aan: k.kleur === id, doe: () => kies({ kleur: id }), naam: X.kleur[id], ons: id === 'eigen', children: <span className="v">{[pal(id).vlak, pal(id).nacht, pal(id).zacht].map(c => <i key={c} style={{ background: c }} />)}</span> }), { key: id }))}</div>}
        {stap === 2 && <div className="me-rij me-foto">{fotos.map((f, i) => React.cloneElement(Tegel({ aan: k.foto === f.key, doe: () => kies({ foto: f.key }), naam: '', ons: M.eerst.foto === f.key, children: <span className="v"><img src={f.src} alt={f.bij || X.foto + ' ' + (i + 1)} loading="lazy" /></span> }), { key: f.key }))}</div>}
        {stap === 3 && <div><textarea aria-label={X.vraag[3]} placeholder={X.tip} maxLength={2000} value={tekst} onChange={e => setTekst(e.target.value)} />{fout && <p role="alert" style={{ color: '#a3231b', fontWeight: 600 }}>{fout}</p>}</div>}
        {stap < 3 ? <button className="me-knop" onClick={() => setStap(stap + 1)}>{X.verder}</button> : <div className="me-acties"><button className="me-knop" disabled={bezig} onClick={() => stuur(true)}>{X.ja}</button><button className="me-knop wit" disabled={bezig} onClick={() => stuur(false)}>{X.nee}</button></div>}
      </div>}
    </section>}</>;
}
window.VHMaakEigen = MaakEigen;
})();
