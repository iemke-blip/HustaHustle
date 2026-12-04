import React from 'react';
const MAP={
  free:{bg:'var(--cal-free)',fg:'var(--text-1)',bd:'var(--border)'},
  selected:{bg:'var(--cal-selected)',fg:'var(--on-accent)',bd:'var(--cal-selected)'},
  range:{bg:'var(--cal-range)',fg:'var(--text-1)',bd:'transparent'},
  booked:{bg:'repeating-linear-gradient(135deg,var(--cal-booked) 0 5px,transparent 5px 10px), var(--cal-booked)',fg:'var(--cal-booked-text)',bd:'transparent'},
  past:{bg:'transparent',fg:'var(--text-3)',bd:'transparent'}
};
export function CalendarDay({day,state='free',today=false,onClick,style}){
  const m=MAP[state]||MAP.free;const disabled=state==='booked'||state==='past';
  const [hover,setHover]=React.useState(false);
  return <button type="button" disabled={disabled} aria-pressed={state==='selected'||state==='range'} aria-label={day+(state==='booked'?', bezet':state==='selected'?', gekozen':'')}
    onClick={()=>!disabled&&onClick&&onClick(day)} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
    style={{position:'relative',width:'100%',minWidth:44,minHeight:44,padding:0,display:'grid',placeItems:'center',boxSizing:'border-box',
      background:m.bg,color:m.fg,border:'1px solid '+(hover&&state==='free'?'var(--border-strong)':m.bd),borderRadius:'var(--radius-sm)',
      fontFamily:'var(--font-body)',fontSize:16,fontWeight:state==='selected'?700:500,fontVariantNumeric:'tabular-nums',textDecoration:state==='booked'?'line-through':'none',cursor:disabled?'not-allowed':'pointer',...style}}>
    {day}
    {today&&<span aria-hidden="true" style={{position:'absolute',bottom:5,width:4,height:4,borderRadius:2,background:state==='selected'?'var(--on-accent)':'var(--accent-text)'}}></span>}
  </button>;
}
