import { useState, useRef, useEffect, useLayoutEffect, useMemo } from 'react';
import { parents, nstyle } from '../lib/geometry';

export default function Present({doc,onClose}){
 const byId=useMemo(()=>Object.fromEntries(doc.nodes.map(n=>[n.id,n])),[doc]);
 const pm=useMemo(()=>parents(doc.nodes),[doc]);
 const frames=doc.nodes.filter(n=>n.type==='frame'&&!n.hidden);
 const first=byId[doc.startId]&&byId[doc.startId].type==='frame'?doc.startId:frames[0]&&frames[0].id;
 const [st,setSt]=useState({cur:first,prev:null,anim:'instant',dur:0,k:0});
 const stack=useRef([]),stage=useRef(),ft=useRef();
 const [box,setBox]=useState({w:800,h:600});const [fl,setFl]=useState(false);
 useLayoutEffect(()=>{const el=stage.current;const ro=new ResizeObserver(()=>setBox({w:el.clientWidth-32,h:el.clientHeight-32}));ro.observe(el);return()=>ro.disconnect()},[]);
 useEffect(()=>{if(!st.prev)return;const t=setTimeout(()=>setSt(s=>s.k===st.k?{...s,prev:null}:s),st.dur+40);return()=>clearTimeout(t)},[st.k]);
 const go=(target,anim,dur,back)=>{if(!byId[target]||target===st.cur)return;if(!back)stack.current.push({id:st.cur,anim});
  setSt(s=>({cur:target,prev:anim==='instant'?null:s.cur,anim,dur:anim==='instant'?0:dur,k:s.k+1}))};
 const back=()=>{const p=stack.current.pop();if(!p)return;go(p.id,{slideLeft:'slideRight',slideRight:'slideLeft',slideUp:'slideDown',instant:'instant'}[p.anim]||'dissolve',320,true)};
 const restart=()=>{stack.current=[];setSt(s=>({cur:first,prev:null,anim:'instant',dur:0,k:s.k+1}))};
 const kr=useRef();kr.current=e=>{if(e.key==='Escape')onClose();else if(e.key==='ArrowLeft'||e.key==='Backspace'){e.preventDefault();back()}else if(e.key.toLowerCase()==='r')restart()};
 useEffect(()=>{const h=e=>kr.current(e);window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)},[]);
 const f=byId[st.cur];
 const sc=f?Math.min(box.w/f.w,box.h/f.h,1.5):1;
 const layer=(fid,isPrev)=>{const fr=byId[fid];if(!fr)return null;const kids=doc.nodes.filter(n=>pm[n.id]===fid&&!n.hidden);const a=st.anim;
  const name=!st.prev?'none':isPrev?({slideLeft:'out-slideLeft',slideRight:'out-slideRight',slideDown:'out-slideDown'}[a]||'none'):(a==='slideDown'?'none':'in-'+a);
  return <div key={fid+(isPrev?'p':'c')+st.k} className="lx" style={{background:fr.fill,animationName:name,animationDuration:st.dur+'ms',zIndex:isPrev?(a==='slideDown'?3:1):2}}>
   <div style={{position:'absolute',left:0,top:0,width:fr.w,height:fr.h,transform:`scale(${sc})`,transformOrigin:'0 0'}}>
    {kids.map(n=><div key={n.id} className="node" style={nstyle(n,fr.x,fr.y)}>{n.type==='text'?n.text:null}</div>)}
    {!isPrev&&kids.filter(n=>n.proto&&byId[n.proto.target]).map(n=><button key={'h'+n.id} className="hot" aria-label={n.name} style={{left:n.x-fr.x,top:n.y-fr.y,width:n.w,height:n.h,borderRadius:n.type==='ellipse'?'50%':n.radius}} onClick={e=>{e.stopPropagation();go(n.proto.target,n.proto.anim,n.proto.dur)}}/>)}
   </div></div>};
 return <div className="pres" role="dialog" aria-label="Trình chiếu prototype">
  <div className="pbar"><button className="btn" onClick={onClose}>✕ Đóng</button><b>{f?f.name:'Không có khung'}</b><span className="sp"/>
   <button className="btn" disabled={!stack.current.length} onClick={back}>← Quay lại</button><button className="btn" onClick={restart}>Từ đầu</button><small className="hidem">Nhấn vùng có liên kết · Esc để thoát</small></div>
  <div className="pstage" ref={stage}>{f?<div className={'screen'+(fl?' flash':'')} style={{width:f.w*sc,height:f.h*sc,background:f.fill}} onClick={()=>{setFl(true);clearTimeout(ft.current);ft.current=setTimeout(()=>setFl(false),600)}}>
   {st.prev&&layer(st.prev,true)}{layer(st.cur,false)}</div>:<p>Hãy tạo ít nhất một khung (phím F) để trình chiếu.</p>}</div>
 </div>;
}
