import React from 'react';
const initials=n=>n.split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase();
export function ReviewCard({name='Marieke',origin='Utrecht',date='januari 2026',score=10,scale=10,source='Google',text,stay,style}){
  return <article style={{display:'flex',flexDirection:'column',gap:20,padding:24,boxSizing:'border-box',background:'var(--surface-card)',color:'var(--text-1)',border:'var(--border-card)',borderRadius:'var(--radius-lg)',boxShadow:'var(--shadow-card)',...style}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>
      <span style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:20,color:'var(--accent-text)'}}>{String(score).replace('.',',')}<span style={{fontSize:16,fontWeight:500,color:'var(--text-2)'}}> / {scale}</span></span>
      <span style={{fontFamily:'var(--font-label)',fontSize:'var(--fs-label)',fontWeight:'var(--label-weight)',textTransform:'var(--label-transform)',letterSpacing:'var(--label-tracking)',color:'var(--text-2)'}}>{source}</span>
    </div>
    <p style={{margin:0,fontSize:17,lineHeight:1.55,textWrap:'pretty'}}>{text||'Het huis is nog mooier dan op de foto’s. Bakker om de hoek, lift op vijf minuten lopen en ’s avonds de kachel aan. We komen terug.'}</p>
    <footer style={{display:'flex',alignItems:'center',gap:12,marginTop:'auto'}}>
      <span aria-hidden="true" style={{width:44,height:44,flex:'none',borderRadius:'50%',display:'grid',placeItems:'center',background:'var(--accent-soft)',color:'var(--accent-text)',fontWeight:700,fontSize:16}}>{initials(name)}</span>
      <span style={{display:'flex',flexDirection:'column',lineHeight:1.3}}>
        <span style={{fontWeight:700,fontSize:16}}>{name}{origin?', '+origin:''}</span>
        <span style={{fontSize:16,color:'var(--text-2)'}}>{stay?stay+' · ':''}{date}</span>
      </span>
    </footer>
  </article>;
}
