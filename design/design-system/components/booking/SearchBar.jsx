import React from 'react';
import { Button } from '../actions/Button.jsx';
import { Icon } from '../actions/Icon.jsx';
const LBL={fontFamily:'var(--font-label)',fontSize:'var(--fs-label)',fontWeight:'var(--label-weight)',textTransform:'var(--label-transform)',letterSpacing:'var(--label-tracking)',color:'var(--text-2)'};
export function SearchBar({layout='bar',units,unit,checkIn='za 14 feb',checkOut='za 21 feb',guests='4 gasten',ctaLabel='Bekijk prijs',onField,onSubmit,style}){
  const stacked=layout==='stacked';
  const fields=[...(units?[{k:'unit',label:'Appartement',value:unit||units[0],icon:'home'}]:[]),{k:'in',label:'Aankomst',value:checkIn,icon:'calendar'},{k:'out',label:'Vertrek',value:checkOut,icon:'calendar'},{k:'guests',label:'Gasten',value:guests,icon:'users'}];
  return <form role="search" onSubmit={e=>{e.preventDefault();onSubmit&&onSubmit();}} style={{display:stacked?'grid':'flex',gridTemplateColumns:stacked?'1fr 1fr':undefined,alignItems:'stretch',gap:stacked?8:0,background:'var(--surface-card)',color:'var(--text-1)',borderRadius:'var(--radius-md)',border:'var(--border-card)',boxShadow:'var(--shadow-pop)',padding:8,boxSizing:'border-box',...style}}>
    {fields.map((f,i)=><button type="button" key={f.k} onClick={()=>onField&&onField(f.k)}
      style={{gridColumn:stacked&&(f.k==='unit'||f.k==='guests')?'1 / -1':undefined,flex:1,minWidth:0,minHeight:60,display:'flex',alignItems:'center',gap:12,textAlign:'left',padding:'8px 16px',boxSizing:'border-box',background:stacked?'var(--surface-sunken)':'transparent',border:0,borderLeft:!stacked&&i>0?'1px solid var(--border)':'0',borderRadius:stacked?'var(--radius-sm)':0,cursor:'pointer',color:'inherit'}}>
      <span style={{color:'var(--accent-text)',display:'inline-flex'}}><Icon name={f.icon} size={20}/></span>
      <span style={{display:'flex',flexDirection:'column',gap:2,minWidth:0}}>
        <span style={LBL}>{f.label}</span>
        <span style={{fontSize:16,fontWeight:600,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{f.value}</span>
      </span>
    </button>)}
    <Button type="submit" size="lg" icon="search" style={{marginLeft:stacked?0:8,gridColumn:stacked?'1 / -1':undefined,minHeight:60}}>{ctaLabel}</Button>
  </form>;
}
