import React from 'react';
import { Icon } from '../actions/Icon.jsx';
export function FeaturePill({icon,children,style}){
  return <span style={{display:'inline-flex',alignItems:'center',gap:8,minHeight:40,padding:'6px 14px',boxSizing:'border-box',background:'var(--surface-sunken)',color:'var(--text-1)',borderRadius:'var(--radius-pill)',fontSize:16,fontWeight:500,lineHeight:1.2,...style}}>
    {icon&&<span style={{color:'var(--accent-text)',display:'inline-flex'}}><Icon name={icon} size={18}/></span>}{children}
  </span>;
}
