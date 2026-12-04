import React from 'react';
import { Icon } from '../actions/Icon.jsx';
let _id=0;
export function FormField({label,hint,error,as='input',type='text',options=[],id,required,optionalLabel='optioneel',style,inputStyle,...rest}){
  const [fid]=React.useState(()=>id||'vh-f'+(++_id));
  const ctl={width:'100%',minHeight:as==='textarea'?120:48,boxSizing:'border-box',padding:as==='textarea'?'12px 14px':'0 14px',fontFamily:'var(--font-body)',fontSize:17,color:'var(--text-1)',background:'var(--surface-card)',
    border:'1.5px solid '+(error?'var(--danger)':'var(--border)'),borderRadius:'var(--radius-sm)',appearance:'none',WebkitAppearance:'none',outline:'none',...inputStyle};
  const desc=error?fid+'-err':hint?fid+'-hint':undefined;
  const common={id:fid,required,'aria-invalid':!!error||undefined,'aria-describedby':desc,style:ctl,...rest};
  return <div style={{display:'flex',flexDirection:'column',gap:6,...style}}>
    <label htmlFor={fid} style={{fontSize:16,fontWeight:700,color:'var(--text-1)'}}>{label}{!required&&optionalLabel&&<span style={{fontWeight:400,color:'var(--text-2)'}}> ({optionalLabel})</span>}</label>
    {as==='select'?<div style={{position:'relative'}}><select {...common} style={{...ctl,paddingRight:44}}>{options.map(o=><option key={o}>{o}</option>)}</select><span style={{position:'absolute',right:14,top:'50%',transform:'translateY(-50%)',pointerEvents:'none',color:'var(--text-2)',display:'inline-flex'}}><Icon name="chevron-down"/></span></div>
      :as==='textarea'?<textarea {...common}></textarea>:<input type={type} {...common}/>}
    {hint&&!error&&<span id={fid+'-hint'} style={{fontSize:16,color:'var(--text-2)'}}>{hint}</span>}
    {error&&<span id={fid+'-err'} role="alert" style={{display:'flex',alignItems:'center',gap:6,fontSize:16,color:'var(--danger)',fontWeight:600}}><Icon name="circle-alert" size={18}/>{error}</span>}
  </div>;
}
