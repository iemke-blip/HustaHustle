import React from 'react';
import { Icon } from '../actions/Icon.jsx';
const V={error:{bg:'var(--danger-soft)',fg:'var(--danger)',icon:'circle-alert'},warning:{bg:'var(--warning-soft)',fg:'var(--warning)',icon:'triangle-alert'},info:{bg:'var(--accent-soft)',fg:'var(--accent-text)',icon:'info'},success:{bg:'var(--success-soft)',fg:'var(--success)',icon:'circle-check'}};
export function ErrorMessage({variant='error',title,children,action,style}){
  const v=V[variant]||V.error;
  return <div role={variant==='error'?'alert':'status'} style={{display:'flex',gap:12,alignItems:'flex-start',padding:'14px 16px',boxSizing:'border-box',background:v.bg,color:'var(--text-1)',borderRadius:'var(--radius-md)',fontSize:16,lineHeight:1.5,...style}}>
    <span style={{color:v.fg,display:'inline-flex',marginTop:2}}><Icon name={v.icon} size={20}/></span>
    <div style={{display:'flex',flexDirection:'column',gap:4,flex:1,minWidth:0}}>
      {title&&<strong style={{fontSize:16}}>{title}</strong>}
      {children&&<span>{children}</span>}
      {action&&<span style={{marginTop:4}}>{action}</span>}
    </div>
  </div>;
}
