import React from 'react';
import { CalendarDay } from './CalendarDay.jsx';
import { Icon } from '../actions/Icon.jsx';
const WD=['ma','di','wo','do','vr','za','zo'];
export function CalendarMonth({month='Februari 2026',days=28,startOffset=6,booked=[],past=0,range,today,onSelect,onPrev,onNext,weekdays=WD,style}){
  const cells=[];for(let i=0;i<startOffset;i++)cells.push(null);for(let d=1;d<=days;d++)cells.push(d);
  const st=d=>{if(d<=past)return 'past';if(booked.includes(d))return 'booked';if(range){if(d===range[0]||d===range[1])return 'selected';if(d>range[0]&&d<range[1])return 'range';}return 'free';};
  const nav={width:44,height:44,display:'grid',placeItems:'center',border:'1px solid var(--border)',borderRadius:'var(--radius-btn)',background:'transparent',color:'var(--text-1)',cursor:'pointer'};
  return <div style={{display:'flex',flexDirection:'column',gap:12,...style}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
      <button type="button" aria-label="Vorige maand" onClick={onPrev} style={nav}><Icon name="chevron-left"/></button>
      <span style={{fontFamily:'var(--font-display)',fontWeight:'var(--display-weight)',fontSize:20,letterSpacing:'var(--display-tracking)'}}>{month}</span>
      <button type="button" aria-label="Volgende maand" onClick={onNext} style={nav}><Icon name="chevron-right"/></button>
    </div>
    <div role="grid" style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:4}}>
      {weekdays.map(w=><span key={w} style={{textAlign:'center',fontFamily:'var(--font-label)',fontSize:14,fontWeight:'var(--label-weight)',textTransform:'var(--label-transform)',letterSpacing:'var(--label-tracking)',color:'var(--text-2)',padding:'4px 0'}}>{w}</span>)}
      {cells.map((d,i)=>d?<CalendarDay key={i} day={d} state={st(d)} today={d===today} onClick={onSelect}/>:<span key={i}></span>)}
    </div>
  </div>;
}
