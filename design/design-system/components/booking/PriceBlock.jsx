import React from 'react';
import { Button } from '../actions/Button.jsx';
import { Icon } from '../actions/Icon.jsx';
const eur=n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const LBL={fontFamily:'var(--font-label)',fontSize:'var(--fs-label)',fontWeight:'var(--label-weight)',textTransform:'var(--label-transform)',letterSpacing:'var(--label-tracking)',color:'var(--text-2)'};
export function PriceBlock({from=145,unit='per nacht',note='Kerst en krokus vanaf € 210 per nacht. Minimaal 7 nachten, wissel op zaterdag.',lines,totalLabel='Totaal',cta='Boek direct',onCta,trust='Direct bij de eigenaar, zonder platformkosten',style}){
  const total=lines?lines.reduce((s,l)=>s+l.amount,0):null;
  return <div style={{display:'flex',flexDirection:'column',gap:16,padding:24,boxSizing:'border-box',background:'var(--surface-card)',color:'var(--text-1)',border:'var(--border-card)',borderRadius:'var(--radius-lg)',boxShadow:'var(--shadow-card)',...style}}>
    {!lines&&<div style={{display:'flex',flexDirection:'column',gap:4}}>
      <span style={LBL}>Vanaf</span>
      <span style={{display:'flex',alignItems:'baseline',gap:8,flexWrap:'wrap'}}><span style={{fontFamily:'var(--font-display)',fontWeight:'var(--display-weight)',letterSpacing:'var(--display-tracking)',fontSize:40,lineHeight:1}}>{eur(from)}</span><span style={{fontSize:17,color:'var(--text-2)'}}>{unit}</span></span>
      {note&&<p style={{margin:'8px 0 0',fontSize:16,color:'var(--text-2)',lineHeight:1.5}}>{note}</p>}
    </div>}
    {lines&&<dl style={{margin:0,display:'flex',flexDirection:'column',gap:10}}>
      {lines.map((l,i)=><div key={i} style={{display:'flex',justifyContent:'space-between',gap:12,fontSize:16}}><dt style={{color:'var(--text-2)'}}>{l.label}</dt><dd style={{margin:0,fontVariantNumeric:'tabular-nums'}}>{eur(l.amount)}</dd></div>)}
      <div style={{display:'flex',justifyContent:'space-between',gap:12,paddingTop:12,borderTop:'1px solid var(--border)',fontWeight:700,fontSize:20}}><dt>{totalLabel}</dt><dd style={{margin:0,fontVariantNumeric:'tabular-nums'}}>{eur(total)}</dd></div>
    </dl>}
    {cta&&<Button size="lg" full onClick={onCta}>{cta}</Button>}
    {trust&&<span style={{display:'flex',alignItems:'center',gap:8,fontSize:16,color:'var(--text-2)'}}><span style={{color:'var(--success)',display:'inline-flex'}}><Icon name="badge-check" size={18}/></span>{trust}</span>}
  </div>;
}
