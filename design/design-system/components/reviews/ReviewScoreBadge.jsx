import React from 'react';
const fmt=n=>String(n).replace('.',',');
const word=(s,scale)=>{const r=s/scale;return r>=0.9?'Uitstekend':r>=0.8?'Zeer goed':r>=0.7?'Goed':'Redelijk';};
export function ReviewScoreBadge({score=9.4,scale=10,count=128,source='Google',label,variant='solid',emptyLabel='Nieuw · nog geen reviews',style}){
  const onPhoto=variant==='onPhoto';const inline=variant==='inline';
  const wrap={display:'inline-flex',alignItems:'center',gap:12,padding:inline?0:'8px 16px 8px 8px',borderRadius:'var(--radius-md)',
    background:onPhoto?'rgba(14,14,12,.6)':inline?'transparent':'var(--surface-card)',backdropFilter:onPhoto?'blur(10px)':undefined,WebkitBackdropFilter:onPhoto?'blur(10px)':undefined,
    color:onPhoto?'#ffffff':'var(--text-1)',border:variant==='solid'?'var(--border-card)':'0',boxShadow:variant==='solid'?'var(--shadow-card)':'none',...style};
  if(!count) return <div style={{...wrap,padding:inline?0:'10px 16px'}}><span style={{fontSize:16,fontWeight:600}}>{emptyLabel}</span></div>;
  return <div style={wrap} aria-label={fmt(score)+' van '+scale+', '+count+' reviews op '+source}>
    <span style={{minWidth:48,height:44,padding:'0 6px',boxSizing:'border-box',display:'grid',placeItems:'center',background:'var(--accent)',color:'var(--on-accent)',borderRadius:'var(--radius-sm)',fontFamily:'var(--font-display)',fontWeight:700,fontSize:20,fontVariantNumeric:'tabular-nums'}}>{fmt(score)}</span>
    <span style={{display:'flex',flexDirection:'column',lineHeight:1.25}}>
      <span style={{fontWeight:700,fontSize:16}}>{label||word(score,scale)}</span>
      <span style={{fontSize:16,opacity:onPhoto?0.92:1,color:onPhoto?'#fff':'var(--text-2)'}}>{count} reviews · {source}</span>
    </span>
  </div>;
}
