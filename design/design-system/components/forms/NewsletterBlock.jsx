import React from 'react';
import { Button } from '../actions/Button.jsx';
import { Icon } from '../actions/Icon.jsx';
export function NewsletterBlock({title='Hoor het als er een week vrijkomt',text='Last-minute weken en het nieuwe seizoen, eerst voor vaste gasten.',placeholder='je@email.nl',cta='Aanmelden',privacy='Hooguit 4 mails per jaar. Afmelden kan altijd.',success='Gelukt. Je hoort van ons zodra er iets vrijkomt.',onSubmit,style}){
  const [email,setEmail]=React.useState('');const [state,setState]=React.useState('idle');
  const submit=e=>{e.preventDefault();if(!/^\S+@\S+\.\S+$/.test(email)){setState('error');return;}setState('done');onSubmit&&onSubmit(email);};
  return <section style={{display:'flex',flexDirection:'column',gap:16,padding:'32px',boxSizing:'border-box',background:'var(--surface-alt)',color:'var(--text-1)',borderRadius:'var(--radius-lg)',...style}}>
    <h3 style={{margin:0,fontFamily:'var(--font-display)',fontWeight:'var(--display-weight)',letterSpacing:'var(--display-tracking)',fontSize:28,lineHeight:1.15}}>{title}</h3>
    <p style={{margin:0,fontSize:17,color:'var(--text-2)'}}>{text}</p>
    {state==='done'?<p role="status" style={{margin:0,display:'flex',gap:8,alignItems:'center',fontWeight:600}}><span style={{color:'var(--success)',display:'inline-flex'}}><Icon name="circle-check"/></span>{success}</p>
    :<form onSubmit={submit} noValidate style={{display:'flex',gap:8,flexWrap:'wrap'}}>
      <label style={{position:'absolute',width:1,height:1,overflow:'hidden',clip:'rect(0 0 0 0)'}} htmlFor="vh-nl-email">E-mailadres</label>
      <input id="vh-nl-email" type="email" value={email} onChange={e=>{setEmail(e.target.value);setState('idle');}} placeholder={placeholder} autoComplete="email" aria-invalid={state==='error'||undefined}
        style={{flex:'1 1 220px',minWidth:0,minHeight:48,padding:'0 14px',boxSizing:'border-box',fontFamily:'var(--font-body)',fontSize:17,color:'var(--text-1)',background:'var(--surface-card)',border:'1.5px solid '+(state==='error'?'var(--danger)':'var(--border)'),borderRadius:'var(--radius-btn)',outline:'none'}}/>
      <Button type="submit">{cta}</Button>
    </form>}
    {state==='error'&&<span role="alert" style={{fontSize:16,color:'var(--danger)',fontWeight:600}}>Vul een geldig e-mailadres in.</span>}
    {state!=='done'&&<span style={{fontSize:16,color:'var(--text-2)'}}>{privacy}</span>}
  </section>;
}
