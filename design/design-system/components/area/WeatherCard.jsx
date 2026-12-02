import React from 'react';
import { Icon } from '../actions/Icon.jsx';
const D=[{day:'Vandaag',icon:'sun',max:-1,min:-8},{day:'do',icon:'cloud-sun',max:1,min:-6},{day:'vr',icon:'cloud-snow',max:-3,min:-9},{day:'za',icon:'snowflake',max:-4,min:-11},{day:'zo',icon:'sun',max:0,min:-7}];
export function WeatherCard({location='Sankt Almen, 1.120 m',days=D,snow={valley:'45 cm',mountain:'180 cm',fresh:'12 cm vers'},updated='Bijgewerkt 07:30',empty=false,style}){
  const box={display:'flex',flexDirection:'column',gap:16,padding:24,boxSizing:'border-box',background:'var(--surface-card)',color:'var(--text-1)',border:'var(--border-card)',borderRadius:'var(--radius-lg)',boxShadow:'var(--shadow-card)',...style};
  const head=<div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',gap:8,flexWrap:'wrap'}}><span style={{fontWeight:700,fontSize:17}}>Weer · {location}</span>{!empty&&<span style={{fontSize:16,color:'var(--text-2)'}}>{updated}</span>}</div>;
  if(empty) return <div style={box}>{head}<div style={{display:'flex',gap:12,alignItems:'center',color:'var(--text-2)',fontSize:16,padding:'12px 0'}}><Icon name="cloud-off" size={24}/><span>Het weerbericht is nu niet beschikbaar. Probeer het later opnieuw.</span></div></div>;
  return <div style={box}>{head}
    <div style={{display:'grid',gridTemplateColumns:'repeat('+days.length+',minmax(0,1fr))',gap:4}}>
      {days.map((d,i)=><div key={i} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:6,padding:'8px 0',borderRadius:'var(--radius-sm)',background:i===0?'var(--accent-soft)':'transparent'}}>
        <span style={{fontSize:16,fontWeight:i===0?700:500}}>{d.day}</span>
        <span style={{color:'var(--accent-text)',display:'inline-flex'}}><Icon name={d.icon} size={26}/></span>
        <span style={{fontSize:16,fontVariantNumeric:'tabular-nums'}}><strong>{d.max}°</strong> <span style={{color:'var(--text-2)'}}>{d.min}°</span></span>
      </div>)}
    </div>
    {snow&&<div style={{display:'flex',gap:16,flexWrap:'wrap',paddingTop:12,borderTop:'1px solid var(--border)',fontSize:16}}>
      <span style={{display:'inline-flex',alignItems:'center',gap:6}}><Icon name="mountain-snow" size={18}/>Berg {snow.mountain}</span>
      <span style={{color:'var(--text-2)'}}>Dal {snow.valley}</span>
      <span style={{color:'var(--text-2)'}}>{snow.fresh}</span>
    </div>}
  </div>;
}
