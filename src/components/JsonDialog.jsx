import { useState } from 'react';
import { clean } from '../lib/model';

export default function JsonDialog({doc,onImport,onReset,onClose}){
 const [t,setT]=useState(()=>JSON.stringify(doc,null,1));const [msg,setMsg]=useState('');
 return <div className="dlg" onPointerDown={e=>e.target===e.currentTarget&&onClose()}><div role="dialog" aria-label="Dữ liệu JSON">
  <b style={{fontSize:16}}>Dữ liệu tài liệu (JSON)</b>
  <textarea className="ta" value={t} onChange={e=>setT(e.target.value)} aria-label="JSON"/>
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
   <button className="btn pri" onClick={async()=>{try{await navigator.clipboard.writeText(t);setMsg('Đã sao chép vào clipboard.')}catch(e){setMsg('Không sao chép được, hãy chọn văn bản và copy thủ công.')}}}>Sao chép</button>
   <button className="btn" style={{background:'var(--bg2)'}} onClick={()=>{try{const d=JSON.parse(t);if(!Array.isArray(d.nodes))throw 0;onImport(clean(d))}catch(e){setMsg('JSON không hợp lệ: cần có mảng "nodes".')}}}>Nhập</button>
   <button className="btn" style={{background:'var(--bg2)'}} onClick={onReset}>Khôi phục bản mẫu</button><span className="sp"/><button className="btn" onClick={onClose}>Đóng</button></div>
  <small className="hint" style={{margin:0}}>{msg||'Tài liệu tự lưu trong trình duyệt này. Dán JSON vào rồi bấm Nhập để mở tài liệu khác.'}</small></div></div>;
}
