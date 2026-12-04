import React from 'react';
import { Icon } from './Icon.jsx';
const SIZES={sm:{h:44,px:16,fs:16,ic:18},md:{h:48,px:22,fs:16,ic:18},lg:{h:56,px:28,fs:17,ic:20}};
const VARIANTS={
  primary:{background:'var(--accent)',color:'var(--on-accent)',borderColor:'var(--accent)'},
  secondary:{background:'transparent',color:'var(--text-1)',borderColor:'var(--border-strong)'},
  ghost:{background:'transparent',color:'var(--accent-text)',borderColor:'transparent'},
  inverse:{background:'#ffffff',color:'#14140f',borderColor:'#ffffff'}
};
export function Button({variant='primary',size='md',icon,iconRight,full=false,disabled=false,href,type,children,style,...rest}){
  const [hover,setHover]=React.useState(false);
  const [press,setPress]=React.useState(false);
  const s=SIZES[size]||SIZES.md;const v=VARIANTS[variant]||VARIANTS.primary;
  const Tag=href?'a':'button';
  const hoverStyle=hover&&!disabled?(variant==='primary'||variant==='inverse'?{filter:'brightness(0.92)'}:{background:'var(--surface-sunken)'}):{};
  return <Tag href={href} type={href?undefined:(type||'button')} disabled={href?undefined:disabled} aria-disabled={disabled||undefined}
    onMouseEnter={()=>setHover(true)} onMouseLeave={()=>{setHover(false);setPress(false)}} onMouseDown={()=>setPress(true)} onMouseUp={()=>setPress(false)}
    style={{display:full?'flex':'inline-flex',width:full?'100%':undefined,alignItems:'center',justifyContent:'center',gap:10,minHeight:s.h,padding:'0 '+s.px+'px',boxSizing:'border-box',
      fontFamily:'var(--font-body)',fontSize:s.fs,fontWeight:'var(--btn-weight)',textTransform:'var(--btn-transform)',letterSpacing:'var(--btn-tracking)',lineHeight:1.15,textAlign:'center',textDecoration:'none',
      border:'1.5px solid',borderRadius:'var(--radius-btn)',cursor:disabled?'not-allowed':'pointer',opacity:disabled?0.45:1,
      transition:'filter var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)',
      transform:press&&!disabled?'scale(0.98)':'none',...v,...hoverStyle,...style}} {...rest}>
    {icon&&<Icon name={icon} size={s.ic}/>}
    {children!=null&&<span>{children}</span>}
    {iconRight&&<Icon name={iconRight} size={s.ic}/>}
  </Tag>;
}
