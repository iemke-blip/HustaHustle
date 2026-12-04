import React from 'react';
import { Icon } from '../actions/Icon.jsx';
export function NearbyPlace({icon='map-pin',name='Bakkerei Huber',category='Bakker',distance='350 m',time='5 min',mode='walk',tip,style}){
  return <div style={{display:'flex',alignItems:'center',gap:16,minHeight:64,padding:'12px 0',borderBottom:'1px solid var(--border)',color:'var(--text-1)',...style}}>
    <span style={{width:44,height:44,flex:'none',display:'grid',placeItems:'center',borderRadius:'var(--radius-sm)',background:'var(--accent-soft)',color:'var(--accent-text)'}}><Icon name={icon} size={20}/></span>
    <span style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',lineHeight:1.3}}>
      <span style={{fontWeight:700,fontSize:17}}>{name}</span>
      <span style={{fontSize:16,color:'var(--text-2)'}}>{category}{tip?' · '+tip:''}</span>
    </span>
    <span style={{display:'flex',flexDirection:'column',alignItems:'flex-end',lineHeight:1.3,flex:'none',textAlign:'right'}}>
      <span style={{fontWeight:700,fontSize:16,fontVariantNumeric:'tabular-nums'}}>{distance}</span>
      <span style={{display:'inline-flex',alignItems:'center',gap:4,fontSize:16,color:'var(--text-2)'}}><Icon name={mode==='car'?'car':mode==='bike'?'bike':'footprints'} size={16}/>{time}</span>
    </span>
  </div>;
}
