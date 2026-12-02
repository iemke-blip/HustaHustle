import React from 'react';
import { Icon } from '../actions/Icon.jsx';
export function Photo({src,alt='',ratio='4/3',label,radius='var(--radius-photo)',scrim=false,style,children}){
  return <div style={{position:'relative',aspectRatio:ratio,borderRadius:radius,overflow:'hidden',background:'var(--photo-placeholder)',...style}}>
    {src?<img src={src} alt={alt} loading="lazy" decoding="async" style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',filter:'var(--photo-filter)'}}/>
      :<div role="img" aria-label={alt||label||'Foto'} style={{position:'absolute',inset:0,display:'grid',placeItems:'center',color:'rgba(255,255,255,.92)'}}>
        {!children&&<span style={{display:'flex',flexDirection:'column',alignItems:'center',gap:6,fontFamily:'var(--font-label)',fontSize:14,letterSpacing:'.02em',textAlign:'center',padding:8}}><Icon name="image" size={26}/>{label}</span>}
      </div>}
    {scrim&&<div aria-hidden="true" style={{position:'absolute',inset:0,background:'var(--hero-scrim)'}}></div>}
    {children&&<div style={{position:'absolute',inset:0}}>{children}</div>}
  </div>;
}
