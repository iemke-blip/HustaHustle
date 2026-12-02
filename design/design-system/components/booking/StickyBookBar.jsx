import React from 'react';
import { Button } from '../actions/Button.jsx';
const eur=n=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
export function StickyBookBar({from=145,unit='nacht',score,count,cta='Bekijk prijs',onCta,position='fixed',style}){
  return <div style={{position,left:0,right:0,bottom:0,zIndex:50,display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,minHeight:'var(--bookbar-h)',padding:'10px 16px calc(10px + env(safe-area-inset-bottom))',boxSizing:'border-box',
    background:'var(--surface-card)',color:'var(--text-1)',borderTop:'1px solid var(--border)',boxShadow:'0 -8px 24px rgba(0,0,0,.08)',...style}}>
    <div style={{display:'flex',flexDirection:'column',lineHeight:1.25,minWidth:0}}>
      <span style={{fontSize:16}}><span style={{color:'var(--text-2)'}}>vanaf </span><strong style={{fontSize:19}}>{eur(from)}</strong><span style={{color:'var(--text-2)'}}> / {unit}</span></span>
      {score&&<span style={{fontSize:16,color:'var(--text-2)'}}>★ {String(score).replace('.',',')} · {count} reviews</span>}
    </div>
    <Button size="md" onClick={onCta} style={{flex:'none'}}>{cta}</Button>
  </div>;
}
