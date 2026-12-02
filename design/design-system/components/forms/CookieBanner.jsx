import React from 'react';
import { Button } from '../actions/Button.jsx';
export function CookieBanner({title='Cookies',text='We gebruiken noodzakelijke cookies om de site te laten werken. Met jouw toestemming meten we ook anoniem hoe de site wordt gebruikt.',accept='Alles accepteren',reject='Alleen noodzakelijk',settings='Instellingen',onAccept,onReject,onSettings,style}){
  return <div role="dialog" aria-label={title} style={{display:'flex',flexDirection:'column',gap:16,maxWidth:440,padding:24,boxSizing:'border-box',background:'var(--surface-card)',color:'var(--text-1)',border:'var(--border-card)',borderRadius:'var(--radius-lg)',boxShadow:'var(--shadow-pop)',...style}}>
    <strong style={{fontSize:17}}>{title}</strong>
    <p style={{margin:0,fontSize:16,color:'var(--text-2)',lineHeight:1.5}}>{text}</p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
      <Button size="sm" onClick={onAccept} style={{flex:'1 1 160px'}}>{accept}</Button>
      <Button size="sm" variant="secondary" onClick={onReject} style={{flex:'1 1 160px'}}>{reject}</Button>
    </div>
    <button type="button" onClick={onSettings} style={{alignSelf:'flex-start',minHeight:44,padding:0,background:'none',border:0,color:'var(--accent-text)',textDecoration:'underline',textUnderlineOffset:3,fontSize:16,cursor:'pointer'}}>{settings}</button>
  </div>;
}
