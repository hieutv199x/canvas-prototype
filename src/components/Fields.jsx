import { useState, useRef, useEffect } from 'react';

export function NumF({l,v,on,step=1}){
 const show=x=>String(Math.round(x*100)/100);
 const [s,setS]=useState(show(v));const f=useRef(false);
 useEffect(()=>{if(!f.current)setS(show(v))},[v]);
 const commit=()=>{const x=parseFloat(s);if(!isNaN(x)&&x!==v)on(x);else setS(show(v))};
 return <label className="fld"><span>{l}</span><input inputMode="decimal" value={s} onFocus={()=>f.current=true} onBlur={()=>{f.current=false;commit()}} onChange={e=>setS(e.target.value)}
  onKeyDown={e=>{if(e.key==='Enter')e.target.blur();if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const x=(parseFloat(s)||0)+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:step);setS(show(x));on(x)}}}/></label>;
}

export function ColorF({v,on}){
 const [h,setH]=useState(v);useEffect(()=>setH(v),[v]);const ok=x=>/^#[0-9a-f]{6}$/i.test(x);
 return <div className="fld"><input type="color" aria-label="Chọn màu" value={ok(v)?v:'#000000'} onChange={e=>on(e.target.value)}/>
  <input aria-label="Mã màu" value={h} onChange={e=>setH(e.target.value)} onBlur={()=>ok(h)?on(h.toLowerCase()):setH(v)} onKeyDown={e=>e.key==='Enter'&&e.target.blur()}/></div>;
}
