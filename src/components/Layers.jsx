import { useState } from 'react';
import { parents } from '../lib/geometry';
import { Ic, ICON } from './Icon';

export default function Layers({doc,sel,onSel,onRename,onToggle}){
 const [ren,setRen]=useState(null);const pm=parents(doc.nodes),rows=[];
 doc.nodes.filter(n=>n.type!=='frame'&&!pm[n.id]).reverse().forEach(n=>rows.push([n,0]));
 doc.nodes.filter(n=>n.type==='frame').reverse().forEach(f=>{rows.push([f,0]);doc.nodes.filter(n=>pm[n.id]===f.id).reverse().forEach(c=>rows.push([c,1]))});
 return <><div className="ph">Lớp <small>{doc.nodes.length} lớp</small></div>
  {!rows.length&&<p className="hint" style={{padding:'0 14px'}}>Chưa có lớp nào. Nhấn F rồi kéo trên canvas để tạo khung đầu tiên.</p>}
  {rows.map(([n,lv])=><div key={n.id} className={'layer'+(sel.includes(n.id)?' on':'')+(n.hidden?' hid':'')} style={{paddingLeft:10+lv*18}} onClick={e=>onSel(n.id,e.shiftKey)} onDoubleClick={()=>setRen(n.id)}>
   <Ic d={ICON[n.type]} s={14}/>
   {ren===n.id?<input autoFocus defaultValue={n.name} onClick={e=>e.stopPropagation()} onBlur={e=>{onRename(n.id,e.target.value.trim()||n.name);setRen(null)}} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}}/>:<span className="nm">{n.name}</span>}
   {n.proto&&<span className="wire" title="Có liên kết prototype">↗</span>}
   <button className={'eye'+(n.hidden?' off':'')} aria-label={n.hidden?'Hiện lớp':'Ẩn lớp'} onClick={e=>{e.stopPropagation();onToggle(n.id)}}><Ic d={n.hidden?ICON.eyeoff:ICON.eye} s={14}/></button>
  </div>)}</>;
}
