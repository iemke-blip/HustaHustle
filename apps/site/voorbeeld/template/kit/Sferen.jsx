// Alpen (alpenlicht), Hut (hutte) en Zeilen (spinnaker) in de nieuwe opzet, opnieuw vanuit de oorspronkelijke versies (Iemke, 27 dec
// 2026: "De essentie van het huis is helemaal weg"). Zelfde regel als Surf (kit/Surf.jsx): de foto's van het huis dragen de pagina.
// Alpen: daglicht en ruimte, foto's van rand tot rand en veel wit. Hut: het licht gaat uit, grote foto's in het donker.
// Zeilen: foto en verhaal naast elkaar op marineblauw, met de stiksels van een zeil op de naad. De naam staat nooit op een foto.
(() => {
const { VakantiehuisplatformDesignSystem_2f09bb: { Icon }, vhS, VHSurf: { Foto, Beeld, Tekst } } = window;
const RAND = 'clamp(20px,3vw,48px)';
const CSS = `
.hc:is(.alpenlicht,.hutte,.spinnaker,.longboard){background:var(--surface-page)}
.hc:is(.alpenlicht,.hutte,.spinnaker,.longboard) :is(h1,h2,h3,.hc-cijfers b,.he-pr li b,.he-groot,.he-voet .naam,.sf-balk .n,.hc-mee .n,.hc-maand strong,.hc-dagen li:first-child b){font-weight:var(--display-weight)!important;letter-spacing:var(--display-tracking)}
.hc.foto .sf-balk .he-knop,.hc.foto .hc-mee .he-knop{border-radius:var(--radius-btn)}
.sk h1{margin:0;font-size:var(--sf);line-height:1;text-wrap:balance}.hc .sk .hc-kop{margin:0;font-size:clamp(20px,1.7vw,25px)}.hc .sk .hc-plek{min-height:0;font-size:18px}
.hc .sk .sf-feiten{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px 24px;padding:0;font-size:17px;justify-content:stretch}

.hc.alpenlicht .sf-balk .he-knop,.hc.alpenlicht .hc-mee .he-knop,.hc.alpenlicht .hc-boek .ga{background:var(--he-nacht);color:#fff}.hc.alpenlicht .hc-boek .ga:hover{background:color-mix(in srgb,var(--he-nacht) 85%,#fff)}
.hc.alpenlicht .al-kop figure.sf-foto{height:clamp(420px,calc(100svh - 300px),900px)}.al-kop img{animation:sf-rust 7s cubic-bezier(.2,.6,.2,1) both}
.al-naam{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:20px clamp(32px,6vw,96px);align-items:start;padding:clamp(26px,2.6vw,42px) ${RAND} clamp(30px,3vw,46px)}.al-naam>div{display:grid;gap:14px}
.hc.alpenlicht .hc-boek{max-width:none;width:calc(100% - 2*${RAND});border-radius:6px}
.hc.alpenlicht .sf-foto figcaption{position:static;max-width:none;padding:12px ${RAND} 0;font:500 17px/1.4 var(--font-body);border-radius:0}.hc.alpenlicht figure.sf-foto{background:none;height:auto}.hc.alpenlicht .sf-groot img{height:clamp(520px,94svh,1040px)}
.hc:is(.alpenlicht,.hutte) .sf-paar{display:flex}.hc:is(.alpenlicht,.hutte) .sf-paar .sf-foto{flex:1 1 0;min-width:0}
.hc.alpenlicht .sf-paar{gap:clamp(16px,2vw,32px)}.hc.alpenlicht .sf-paar img{height:clamp(440px,80svh,860px)}.hc.alpenlicht .sf-paar .sf-foto+.sf-foto{margin-top:clamp(60px,9vw,150px)}.hc.alpenlicht .sf-paar .sf-foto+.sf-foto figcaption{padding-left:0}
.hc.alpenlicht .sf-txt{max-width:none;margin:0;text-align:left;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:20px clamp(32px,6vw,96px);padding:clamp(48px,6vw,92px) ${RAND} clamp(72px,9vw,140px)}.hc.alpenlicht .sf-txt h2{margin:0}.hc.alpenlicht .sf-txt p:first-child{grid-column:2}
.hc.alpenlicht .sf-klein img{height:auto!important;margin-left:${RAND}}.hc.alpenlicht .sf-mint{background:none}.hc.alpenlicht .sf-wij .sf-foto img{height:100%}.hc.alpenlicht .sf-wij .sf-foto{height:clamp(460px,78svh,820px)}.hc.alpenlicht .sf-wij .sf-txt{display:block}.hc.alpenlicht .sf-wij h2{margin-bottom:20px}
.hc.alpenlicht .sf-slot .sf-foto figcaption{background:var(--he-nacht);padding-block:16px 0}

.hc.hutte .sf-balk,.hu-kop,.hc.hutte .sf-stuk,.hc.hutte .sf-los,.hc.hutte .hc-kamers,.hc.hutte .sf-wij,.hc.hutte .sf-slot,.hc.hutte .sf-alle{background:var(--he-nacht);color:#fbf3e6}
.hc.hutte :is(.sf-balk,.hc-mee) .he-knop,.hc.hutte .hc-boek .ga{background:var(--he-vlak);color:var(--he-nacht)}.hc.hutte .hc-boek .ga:hover{background:color-mix(in srgb,var(--he-vlak) 80%,#fff)}
.hc.hutte .sf-balk .hc-nav.he-taal button{color:#fbf3e6}
.hu-kop{display:grid;grid-template-columns:minmax(0,37fr) minmax(0,63fr)}.hc.hutte .hu-kop figure.sf-foto{height:clamp(440px,calc(100svh - 232px),900px);background:none}.hu-kop img{animation:hu-licht 2.6s .2s ease-out both}@keyframes hu-licht{from{filter:brightness(.35) saturate(.75)}}
.hu-kop .t{display:flex;flex-direction:column;justify-content:center;gap:20px;padding:32px clamp(28px,3.4vw,60px) 32px ${RAND}}.hc .hu-kop .sf-feiten{grid-template-columns:minmax(0,1fr);margin-top:6px}
.hc.hutte .hc-boek{max-width:none;width:100%;border:0;border-radius:0;background:color-mix(in srgb,var(--he-nacht) 88%,#fff);color:#fbf3e6}.hc.hutte .hc-boek button:not(.ga):hover{background:color-mix(in srgb,var(--he-nacht) 78%,#fff)}.hc.hutte .hc-boek>button:first-child{padding-left:${RAND}}.hc.hutte .hc-boek button{border-color:#ffffff33}
.hc.hutte .sf-stuk,.hc.hutte .sf-los,.hc.hutte .sf-slot{padding:clamp(20px,2.2vw,34px) clamp(16px,2.2vw,34px) 0}.hc.hutte .sf-foto{background:none;overflow:visible}.hc.hutte figure.sf-foto{height:auto}
.hc.hutte main .sf-foto img{border-radius:6px}.hc.hutte .sf-groot img{height:clamp(520px,92svh,1020px)}.hc.hutte .sf-paar{gap:clamp(16px,2.2vw,34px)}.hc.hutte .sf-paar img{height:clamp(460px,84svh,900px)}
.hc.hutte .sf-foto figcaption{position:static;max-width:none;background:none;color:#e9d9c0;padding:12px 2px 0!important;font:400 19px/1.35 var(--font-display);border-radius:0}.hc.hutte .sf-klein img{height:auto!important}.hc.hutte .sf-foto.sf-klein figcaption{width:100%;max-width:1000px;margin-inline:auto}
.hc.hutte .sf-txt{max-width:900px;text-align:left;padding-block:clamp(56px,7vw,108px)}.hc.hutte .sf-txt p{line-height:1.65}.hc.hutte .sf-wij .sf-foto{padding:clamp(16px,2.2vw,34px);height:auto}.hc.hutte .sf-wij .sf-foto img{height:clamp(440px,78svh,820px)}
.hc.hutte .hc-kamers .he-w{padding-inline:clamp(16px,2.2vw,34px)}.hc.hutte .hc-kamers .met{gap:36px clamp(16px,2.2vw,34px)}.hc.hutte .hc-kamers .met img{border-radius:6px}.hc.hutte .hc-kamers .met :is(h3,p){padding-inline:2px}.hc.hutte .hc-kamers dl{border-color:#ffffff40}.hc.hutte .hc-kamers{padding-bottom:28px}.hc.hutte .hc-kamers :is(p,dd,dt,h2,h3){color:inherit}.hc.hutte .sf-alle{padding:20px 20px 64px}.hc.hutte .sf-ruim{display:none}.hc.hutte .sf-slot{padding-bottom:20px}

.hc.spinnaker :is(.sf-balk,.hc-mee) .he-knop,.hc.spinnaker .hc-boek .ga{background:var(--he-knop);color:#fff}.hc.spinnaker .hc-boek .ga:hover{background:color-mix(in srgb,var(--he-knop) 85%,#fff)}
.sp-duo{display:grid;grid-template-columns:minmax(0,64fr) minmax(0,36fr);background:var(--he-nacht);color:#fff}.sp-duo.om{grid-template-columns:minmax(0,36fr) minmax(0,64fr)}.sp-duo.om .sf-foto{order:2}
.sp-duo .sf-foto{height:clamp(480px,86svh,920px)}.hc.spinnaker .sp-kop figure.sf-foto{height:clamp(440px,calc(100svh - 236px),900px)}.sp-kop img{animation:sf-rust 7s cubic-bezier(.2,.6,.2,1) both}
.sp-duo .sf-foto::after,.sp-paar .sf-foto+.sf-foto::before{content:"";position:absolute;z-index:1;top:0;bottom:0;right:0;width:9px;background:repeating-linear-gradient(180deg,#fff 0 15px,var(--he-nacht) 15px 30px)}.sp-duo.om .sf-foto::after,.sp-paar .sf-foto+.sf-foto::before{right:auto;left:0}
.sp-duo .t{display:flex;flex-direction:column;justify-content:center;gap:20px;padding:36px clamp(28px,3.6vw,64px)}.hc .sp-kop .sf-feiten{grid-template-columns:minmax(0,1fr);margin-top:6px}.sp-duo .sf-txt{padding:0;margin:0;text-align:left}.sp-duo .sf-txt p{font-size:clamp(18px,1.4vw,21px)}
.hc.spinnaker .hc-boek{border-radius:4px;margin-block:26px}.hc.spinnaker .sf-foto figcaption{background:var(--he-nacht);color:#fff;font:600 clamp(19px,1.5vw,23px)/1.2 var(--font-display);border-radius:0;padding:12px 24px 11px ${RAND}}.hc.spinnaker .sf-paar .sf-foto+.sf-foto figcaption{padding-left:32px}.hc.spinnaker .sp-duo.om figcaption{padding-left:32px}
.hc.spinnaker .sf-foto.sf-klein figcaption{color:var(--text-1);background:none;padding-left:0}.hc.spinnaker .sf-mint{background:none}.hc.spinnaker .sf-wij{background:var(--he-zacht)}
@media(max-width:820px){.hc .sk .hc-plek{font-size:16px}.hc .sk .hc-kop{font-size:19px}.hc .sk .sf-feiten{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;font-size:16px;gap:11px 16px}
.hc.alpenlicht .al-kop figure.sf-foto,.hc.hutte .hu-kop figure.sf-foto,.hc.spinnaker .sp-kop figure.sf-foto{height:clamp(320px,calc(100svh - 370px),600px)}.al-naam{grid-template-columns:minmax(0,1fr);gap:16px;padding:22px 20px 24px}.hu-kop,.sp-duo,.sp-duo.om{grid-template-columns:minmax(0,1fr)}.hu-kop .sf-foto{order:-1}.hu-kop .t,.sp-kop .t{padding:24px 20px 28px;gap:14px}.sp-duo .t{padding:36px 20px 44px}.sp-kop .t{padding-block:26px 30px}.sp-duo.om .sf-foto{order:0}
.sp-duo .sf-foto::after,.sp-duo.om .sf-foto::after{top:auto;bottom:0;left:0;right:0;width:auto;height:8px;background:repeating-linear-gradient(90deg,#fff 0 13px,var(--he-nacht) 13px 26px)}.sp-duo .sf-foto{height:clamp(380px,62svh,560px)}.sp-duo .sf-foto figcaption{bottom:8px}.sp-paar .sf-foto+.sf-foto::before{display:none}.hc.spinnaker .sf-foto figcaption,.hc.spinnaker .sf-paar .sf-foto+.sf-foto figcaption,.hc.spinnaker .sp-duo.om figcaption{padding:10px 20px 9px}
.hc:is(.alpenlicht,.hutte) .sf-paar{flex-direction:column}.hc:is(.alpenlicht,.hutte) .sf-paar .sf-foto{flex:none}.hc.alpenlicht :is(.sf-groot,.sf-paar) img,.hc.hutte :is(.sf-groot,.sf-paar) img{height:clamp(380px,62svh,580px)}.hc.alpenlicht .sf-paar .sf-foto+.sf-foto{margin-top:8px}.hc.alpenlicht .sf-foto figcaption,.hc.alpenlicht .sf-paar .sf-foto+.sf-foto figcaption{padding:10px 20px 0;font-size:16px}
.hc.alpenlicht .sf-txt{grid-template-columns:minmax(0,1fr);padding:40px 20px 60px}.hc.alpenlicht .sf-txt p:first-child{grid-column:1}.hc.hutte .sf-txt{padding:40px 4px 52px}.hc.hutte .hc-boek>button:first-child{padding-left:20px}.hc.alpenlicht .hc-boek,.hc.spinnaker .hc-boek{width:calc(100% - 40px)}.hc.hutte .sf-foto figcaption{font-size:18px}}
@media(prefers-reduced-motion:reduce){.al-kop img,.hu-kop img,.sp-kop img{animation:none}}
`;
const maat = (naam, vw, px) => ({ '--sf': 'clamp(34px, ' + (vw / Math.max(6, ...naam.split(/\s+/).map(w => w.length))).toFixed(2) + 'vw, ' + px + 'px)' });
const Feiten = () => <ul className="sf-feiten">{(vhS('facts', []) || []).slice(0, 6).map(([ic, t]) => <li key={t}><Icon name={ic} size={21} />{t}</li>)}</ul>;
const Bovenaan = ({ naam, links, taal, kies }) => <div className="sf-balk"><span className="n">{naam}</span>{links}{taal}{kies}</div>;
const Top = ({ f, naam }) => <figure className="sf-foto"><img src={f.src} alt={f.bij || naam} fetchpriority="high" /></figure>;
const Stuk = ({ h }) => h ? <section className="sf-stuk"><Beeld fotos={h.fotos} /><Tekst {...h} /></section> : null;

const Alpen = p => <div className="sk"><Bovenaan {...p} /><div className="al-kop"><Top {...p} /></div>
  <div className="al-naam"><div>{p.plaats}<h1 style={maat(p.naam, 58, 104)}>{p.naam}</h1></div><div>{p.zin}<Feiten /></div></div>{p.boek}</div>;
const Hut = p => <div className="sk"><Bovenaan {...p} /><div className="hu-kop"><div className="t">{p.plaats}<h1 style={maat(p.naam, 34, 84)}>{p.naam}</h1>{p.zin}<Feiten /></div><Top {...p} /></div>{p.boek}</div>;
const Zeil = p => <div className="sk"><Bovenaan {...p} /><div className="sp-duo sp-kop"><Top {...p} /><div className="t">{p.plaats}<h1 style={maat(p.naam, 44, 112)}>{p.naam}</h1>{p.zin}<Feiten /></div></div>{p.boek}</div>;
// Bij Zeilen staat het verhaal naast de foto waar het over gaat, om en om links en rechts.
const ZeilBeeld = ({ fotos }) => fotos.length > 1 ? <div className="sp-paar"><Beeld fotos={fotos} /></div> : <Beeld fotos={fotos} />;
const ZeilStuk = ({ h, i = 0 }) => !h ? null : !h.fotos.length || !(h.t || h.p) ? <section><ZeilBeeld fotos={h.fotos} /><Tekst {...h} /></section>
  : <section><div className={'sp-duo' + (i % 2 ? '' : ' om')}><Foto f={h.fotos[0]} vast /><div className="t"><Tekst {...h} /></div></div>{h.fotos.length > 1 && <Beeld fotos={h.fotos.slice(1, 2)} />}</section>;
window.VHSferen = { css: CSS, longboard: window.VHSurf, alpenlicht: { Kop: Alpen, Stuk }, hutte: { Kop: Hut, Stuk }, spinnaker: { Kop: Zeil, Stuk: ZeilStuk, Beeld: ZeilBeeld } };
})();
