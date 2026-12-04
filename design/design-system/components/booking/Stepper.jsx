import React from 'react';
import { Icon } from '../actions/Icon.jsx';
export function Stepper({steps=['Data en gasten','Overzicht','Gegevens','Betalen','Bevestiging'],current=0,compact=false,style}){
  if(compact) return <div style={{display:'flex',flexDirection:'column',gap:8,...style}}>
    <div style={{display:'flex',justifyContent:'space-between',fontSize:16}}><span style={{fontWeight:700}}>{steps[current]}</span><span style={{color:'var(--text-2)'}}>Stap {current+1} van {steps.length}</span></div>
    <div style={{display:'grid',gridTemplateColumns:'repeat('+steps.length+',1fr)',gap:4}}>{steps.map((s,i)=><span key={i} style={{height:6,borderRadius:'var(--radius-pill)',background:i<=current?'var(--accent)':'var(--border)'}}></span>)}</div>
  </div>;
  return <ol style={{listStyle:'none',margin:0,padding:0,display:'flex',alignItems:'flex-start',...style}}>
    {steps.map((s,i)=>{const done=i<current,cur=i===current;return <li key={i} aria-current={cur?'step':undefined} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:8,position:'relative',textAlign:'center'}}>
      {i>0&&<span aria-hidden="true" style={{position:'absolute',top:17,right:'calc(50% + 22px)',left:'calc(-50% + 22px)',height:2,background:i<=current?'var(--accent)':'var(--border)'}}></span>}
      <span style={{width:36,height:36,borderRadius:'var(--radius-pill)',display:'grid',placeItems:'center',boxSizing:'border-box',fontWeight:700,fontSize:16,
        background:done||cur?'var(--accent)':'var(--surface-card)',color:done||cur?'var(--on-accent)':'var(--text-2)',border:done||cur?'0':'1.5px solid var(--border)'}}>{done?<Icon name="check" size={18}/>:i+1}</span>
      <span style={{fontSize:16,fontWeight:cur?700:500,color:cur?'var(--text-1)':'var(--text-2)',lineHeight:1.25,padding:'0 4px'}}>{s}</span>
    </li>;})}
  </ol>;
}
