import { useRef, useEffect } from 'react';
import { nstyle } from '../lib/geometry';

export default function TextEdit({n,onChange,onDone}){
 const r=useRef();useEffect(()=>{r.current.focus();r.current.select()},[]);
 return <textarea ref={r} className="edit" style={nstyle(n)} value={n.text} onChange={e=>onChange(e.target.value,e.target.scrollHeight)} onBlur={onDone}
  onPointerDown={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape'||(e.key==='Enter'&&(e.metaKey||e.ctrlKey)))e.target.blur()}}/>;
}
