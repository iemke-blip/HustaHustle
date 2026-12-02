import React from 'react';
import { Photo } from '../house/Photo.jsx';
import { Icon } from '../actions/Icon.jsx';
export function WebcamCard({src,title='Webcam Almkogel, 1.840 m',updated='5 min geleden',href,empty=false,style}){
  return <a href={href||'#'} style={{display:'flex',flexDirection:'column',gap:12,textDecoration:'none',color:'var(--text-1)',...style}}>
    {empty?<div style={{aspectRatio:'16/9',borderRadius:'var(--radius-photo)',background:'var(--surface-sunken)',border:'1px dashed var(--border)',display:'grid',placeItems:'center',color:'var(--text-2)'}}>
        <span style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8,fontSize:16,textAlign:'center',padding:16}}><Icon name="video-off" size={28}/>Webcam tijdelijk offline</span></div>
      :<Photo src={src} alt={title} ratio="16/9" label="Webcambeeld">
        <span style={{position:'absolute',top:12,left:12,display:'inline-flex',alignItems:'center',gap:6,padding:'4px 10px',borderRadius:'var(--radius-pill)',background:'rgba(14,14,12,.62)',color:'#fff',fontSize:14,fontWeight:600,letterSpacing:'.04em'}}><span style={{width:8,height:8,borderRadius:4,background:'#ff5a4e'}}></span>LIVE</span>
      </Photo>}
    <span style={{display:'flex',justifyContent:'space-between',gap:8,fontSize:16}}><strong>{title}</strong>{!empty&&<span style={{color:'var(--text-2)'}}>{updated}</span>}</span>
  </a>;
}
