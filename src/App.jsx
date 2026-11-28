import { useState, useRef, useEffect, useLayoutEffect, useMemo } from 'react';
import { KEY, WIRE, SEL, GUIDE, TOOLS } from './lib/constants';
import { N, sample, load } from './lib/model';
import { parents, expand, bbox, upd, clampZ, clone, snapTo, nstyle, curve } from './lib/geometry';
import { Ic, ICON } from './components/Icon';
import TextEdit from './components/TextEdit';
import Layers from './components/Layers';
import Inspector from './components/Inspector';
import Present from './components/Present';
import JsonDialog from './components/JsonDialog';

export default function App(){
 const [doc,setDoc]=useState(()=>load()||sample());
 const [sel,setSel]=useState([]);const [view,setView]=useState({x:0,y:0,z:.6});
 const [tool,setTool]=useState('select');const [mode,setMode]=useState('design');
 const [drag,setDrag]=useState(null);const [hover,setHover]=useState(null);const [editing,setEditing]=useState(null);
 const [present,setPresent]=useState(false);const [panel,setPanel]=useState(null);const [dialog,setDialog]=useState(false);const [space,setSpace]=useState(false);
 const hist=useRef({past:[],future:[]}),lastKey=useRef({k:null,t:0}),vpRef=useRef(),dragRef=useRef(null),spaceRef=useRef(false),pts=useRef(new Map()),lastTap=useRef({id:null,t:0}),clip=useRef(null),pasteN=useRef(0),keyRef=useRef(),wheelRef=useRef();
 const docRef=useRef(doc);docRef.current=doc;const viewRef=useRef(view);viewRef.current=view;
 const byId=useMemo(()=>Object.fromEntries(doc.nodes.map(n=>[n.id,n])),[doc.nodes]);
 const selNodes=sel.map(id=>byId[id]).filter(Boolean);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(doc))}catch(e){}},[doc]);

 const snap=()=>{const h=hist.current;h.past.push(docRef.current);if(h.past.length>150)h.past.shift();h.future=[];lastKey.current={k:null,t:0}};
 const change=(fn,key)=>{const lk=lastKey.current,now=Date.now();if(!(key&&lk.k===key&&now-lk.t<1000))snap();if(key)lastKey.current={k:key,t:now};setDoc(d=>fn(d))};
 const undo=()=>{const h=hist.current;if(!h.past.length)return;h.future.push(docRef.current);const p=h.past.pop();setDoc(p);setSel(s=>s.filter(id=>p.nodes.some(n=>n.id===id)));lastKey.current={k:null,t:0}};
 const redo=()=>{const h=hist.current;if(!h.future.length)return;h.past.push(docRef.current);setDoc(h.future.pop());lastKey.current={k:null,t:0}};
 const toW=(cx,cy)=>{const r=vpRef.current.getBoundingClientRect(),v=viewRef.current;return{x:(cx-r.left-v.x)/v.z,y:(cy-r.top-v.y)/v.z}};
 const zoomAt=(px,py,z)=>{const v=viewRef.current;z=clampZ(z);const wx=(px-v.x)/v.z,wy=(py-v.y)/v.z;setView({x:px-wx*z,y:py-wy*z,z})};
 const zoomBy=f=>{const r=vpRef.current.getBoundingClientRect();zoomAt(r.width/2,r.height/2,viewRef.current.z*f)};
 const fit=ns=>{ns=(ns||docRef.current.nodes).filter(n=>!n.hidden);if(!ns.length||!vpRef.current)return;const r=vpRef.current.getBoundingClientRect(),b=bbox(ns),pad=56;
  const z=clampZ(Math.min(2,(r.width-pad*2)/Math.max(b.w,1),(r.height-pad*2)/Math.max(b.h,1)));setView({z,x:(r.width-b.w*z)/2-b.x*z,y:(r.height-b.h*z)/2-b.y*z})};
 useLayoutEffect(()=>fit(),[]);
 const frameAt=w=>{const fr=docRef.current.nodes.filter(n=>n.type==='frame'&&!n.hidden);for(let i=fr.length-1;i>=0;i--){const f=fr[i];if(w.x>=f.x&&w.x<=f.x+f.w&&w.y>=f.y&&w.y<=f.y+f.h)return f}return null};

 const del=()=>{if(!sel.length)return;change(d=>{const rm=new Set(expand(sel,d.nodes));return{startId:rm.has(d.startId)?null:d.startId,nodes:d.nodes.filter(n=>!rm.has(n.id)).map(n=>n.proto&&rm.has(n.proto.target)?{...n,proto:null}:n)}});setSel([])};
 const place=(list,step)=>{const nodes=docRef.current.nodes,fr=list.filter(n=>n.type==='frame');
  if(fr.length){const maxR=Math.max(...nodes.map(n=>n.x+n.w));return clone(list,maxR+80-Math.min(...fr.map(f=>f.x)),0)}return clone(list,step,step)};
 const dup=()=>{if(!sel.length)return;const nodes=docRef.current.nodes,ids=expand(sel,nodes);const {out,map}=place(nodes.filter(n=>ids.includes(n.id)),16);change(d=>({...d,nodes:[...d.nodes,...out]}));setSel(sel.map(i=>map[i]))};
 const copy=()=>{if(!sel.length)return;const nodes=docRef.current.nodes,ids=expand(sel,nodes);clip.current={list:nodes.filter(n=>ids.includes(n.id)).map(n=>({...n})),top:[...sel]};pasteN.current=0};
 const paste=()=>{if(!clip.current)return;pasteN.current++;const {out,map}=place(clip.current.list,24*pasteN.current);change(d=>({...d,nodes:[...d.nodes,...out]}));setSel(clip.current.top.map(i=>map[i]).filter(Boolean))};
 const nudge=(dx,dy)=>change(d=>upd(d,expand(sel,d.nodes),n=>({x:n.x+dx,y:n.y+dy})),'nudge');
 const order=dir=>change(d=>{let a=[...d.nodes];const s=new Set(sel);
  if(dir==='front')a=[...a.filter(n=>!s.has(n.id)),...a.filter(n=>s.has(n.id))];
  else if(dir==='back')a=[...a.filter(n=>s.has(n.id)),...a.filter(n=>!s.has(n.id))];
  else if(dir==='up'){for(let i=a.length-2;i>=0;i--)if(s.has(a[i].id)&&!s.has(a[i+1].id))[a[i],a[i+1]]=[a[i+1],a[i]]}
  else{for(let i=1;i<a.length;i++)if(s.has(a[i].id)&&!s.has(a[i-1].id))[a[i],a[i-1]]=[a[i-1],a[i]]}
  return{...d,nodes:a}});
 const align=k=>change(d=>{const b=bbox(d.nodes.filter(n=>sel.includes(n.id)));return upd(d,sel,n=>({l:{x:b.x},c:{x:Math.round(b.x+(b.w-n.w)/2)},r:{x:b.x+b.w-n.w},t:{y:b.y},m:{y:Math.round(b.y+(b.h-n.h)/2)},b:{y:b.y+b.h-n.h}})[k])});
 const setP=(p,k)=>{const id=selNodes[0]&&selNodes[0].id;if(id)change(d=>upd(d,[id],()=>p),k+id)};
 const setStart=id=>change(d=>({...d,startId:id}));
 const act={del,dup,order,align,present:()=>setPresent(true)};

 keyRef.current=e=>{
  const t=e.target;if(present||dialog||editing||(t.closest&&t.closest('input,textarea,select')))return;
  const mod=e.metaKey||e.ctrlKey,k=e.key.toLowerCase();
  if(k===' '){e.preventDefault();if(!spaceRef.current){spaceRef.current=true;setSpace(true)}return}
  if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
  if(mod&&k==='y'){e.preventDefault();redo();return}
  if(mod&&k==='d'){e.preventDefault();dup();return}
  if(mod&&k==='c'){copy();return}
  if(mod&&k==='v'){e.preventDefault();paste();return}
  if(mod&&k==='a'){e.preventDefault();setSel(docRef.current.nodes.filter(n=>!n.hidden).map(n=>n.id));return}
  if(mod&&(k==='='||k==='+')){e.preventDefault();zoomBy(1.25);return}
  if(mod&&k==='-'){e.preventDefault();zoomBy(.8);return}
  if(mod&&k==='0'){e.preventDefault();const r=vpRef.current.getBoundingClientRect();zoomAt(r.width/2,r.height/2,1);return}
  if(mod)return;
  if(e.shiftKey&&(e.code==='Digit1'||k==='!')){fit();return}
  if(e.shiftKey&&(e.code==='Digit2'||k==='@')){if(selNodes.length)fit(selNodes);return}
  if(k==='delete'||k==='backspace'){e.preventDefault();del();return}
  if(k==='escape'){setSel([]);setTool('select');return}
  if(k.startsWith('arrow')&&sel.length){e.preventDefault();const s=e.shiftKey?10:1;nudge(k==='arrowleft'?-s:k==='arrowright'?s:0,k==='arrowup'?-s:k==='arrowdown'?s:0);return}
  if(k===']'){order('up');return}if(k==='['){order('down');return}
  const m={v:'select',f:'frame',r:'rect',o:'ellipse',t:'text',h:'hand'};if(m[k])setTool(m[k]);
 };
 wheelRef.current=e=>{e.preventDefault();const v=viewRef.current;if(e.ctrlKey||e.metaKey){const r=vpRef.current.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,v.z*Math.exp(-e.deltaY*.01))}
  else setView({...v,x:v.x-(e.shiftKey?e.deltaY:e.deltaX),y:v.y-(e.shiftKey?0:e.deltaY)})};
 useEffect(()=>{const kd=e=>keyRef.current(e),ku=e=>{if(e.key===' '){spaceRef.current=false;setSpace(false)}},wh=e=>wheelRef.current(e),el=vpRef.current;
  window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);el.addEventListener('wheel',wh,{passive:false});
  return()=>{window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);el.removeEventListener('wheel',wh)}},[]);

 const cancelDrag=()=>{const d=dragRef.current;if(d&&d.hist){const p=hist.current.past.pop();if(p)setDoc(p)}dragRef.current=null;setDrag(null)};
 const onDown=e=>{
  if(panel)setPanel(null);
  if(e.button===2)return;
  try{vpRef.current.setPointerCapture(e.pointerId)}catch(err){}
  pts.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.current.size>=2){cancelDrag();const [a,b]=[...pts.current.values()];dragRef.current={type:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,m0:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},v0:{...viewRef.current}};return}
  const w=toW(e.clientX,e.clientY),t=e.target;
  if(e.button===1||tool==='hand'||spaceRef.current){dragRef.current={type:'pan',sx:e.clientX,sy:e.clientY,v0:{...viewRef.current}};setDrag({type:'pan'});return}
  const cEl=t.closest('[data-conn]'),hEl=t.closest('[data-handle]');
  if(cEl){dragRef.current={type:'conn',src:cEl.dataset.conn};setDrag({type:'conn',src:cEl.dataset.conn,x:w.x,y:w.y});return}
  if(hEl&&selNodes.length===1){snap();dragRef.current={type:'resize',hd:hEl.dataset.handle,o:{...selNodes[0]},w0:w,hist:true};return}
  if(tool!=='select'){snap();const n=N(tool,{x:Math.round(w.x),y:Math.round(w.y),w:0,h:0});setDoc(d=>({...d,nodes:[...d.nodes,n]}));setSel([n.id]);dragRef.current={type:'create',id:n.id,kind:tool,w0:w,hist:true};return}
  const el=t.closest('[data-id],[data-label]'),id=el&&(el.dataset.id||el.dataset.label);
  if(id&&byId[id]){
   const now=Date.now();
   if(lastTap.current.id===id&&now-lastTap.current.t<380){lastTap.current={id:null,t:0};if(byId[id].type==='text'){setSel([id]);snap();setEditing(id);return}}
   lastTap.current={id,t:now};
   if(el.dataset.id&&byId[id].type==='frame'&&!sel.includes(id)&&!e.shiftKey){dragRef.current={type:'marquee',w0:w,base:[],clickId:id};return}
   let s=sel;
   if(e.shiftKey){s=sel.includes(id)?sel.filter(x=>x!==id):[...sel,id];setSel(s);if(!s.includes(id))return}
   else if(!sel.includes(id)){s=[id];setSel(s)}
   const nodes=docRef.current.nodes,ids=expand(s,nodes),orig={};nodes.forEach(n=>{if(ids.includes(n.id))orig[n.id]={x:n.x,y:n.y}});
   dragRef.current={type:'move',ids,orig,w0:w,bb:bbox(nodes.filter(n=>s.includes(n.id)))};return;
  }
  if(!e.shiftKey)setSel([]);
  dragRef.current={type:'marquee',w0:w,base:e.shiftKey?sel:[]};
 };
 const onMove=e=>{
  if(pts.current.has(e.pointerId))pts.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const d=dragRef.current;
  if(!d){if(e.pointerType==='mouse'){const el=e.target.closest&&e.target.closest('[data-id],[data-label]');const id=el?(el.dataset.id||el.dataset.label):null;if(id!==hover)setHover(id)}return}
  if(d.type==='pinch'){const [a,b]=[...pts.current.values()];if(!b)return;const r=vpRef.current.getBoundingClientRect(),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
   const z=clampZ(d.v0.z*Math.hypot(a.x-b.x,a.y-b.y)/d.d0),wx=(d.m0.x-r.left-d.v0.x)/d.v0.z,wy=(d.m0.y-r.top-d.v0.y)/d.v0.z;setView({z,x:m.x-r.left-wx*z,y:m.y-r.top-wy*z});return}
  if(d.type==='pan'){setView({...d.v0,x:d.v0.x+e.clientX-d.sx,y:d.v0.y+e.clientY-d.sy});return}
  const w=toW(e.clientX,e.clientY),z=viewRef.current.z;
  if(d.type==='move'){const dx=w.x-d.w0.x,dy=w.y-d.w0.y;
   if(!d.hist){if(Math.hypot(dx,dy)*z<3)return;snap();d.hist=true}
   const r=e.altKey?{dx,dy,g:[]}:snapTo(d.bb,dx,dy,docRef.current.nodes.filter(n=>!d.orig[n.id]&&!n.hidden),6/z);
   const fx=Math.round(r.dx),fy=Math.round(r.dy);
   setDoc(doc=>({...doc,nodes:doc.nodes.map(n=>d.orig[n.id]?{...n,x:d.orig[n.id].x+fx,y:d.orig[n.id].y+fy}:n)}));setDrag({type:'guides',g:r.g});return}
  if(d.type==='resize'){const o=d.o,h=d.hd,dx=w.x-d.w0.x,dy=w.y-d.w0.y;let x=o.x,y=o.y,W=o.w,H=o.h;
   if(h.includes('e'))W=o.w+dx;if(h.includes('w')){x=o.x+dx;W=o.w-dx}if(h.includes('s'))H=o.h+dy;if(h.includes('n')){y=o.y+dy;H=o.h-dy}
   if(e.shiftKey&&h.length===2&&o.w&&o.h){const k=Math.max(W/o.w,H/o.h);W=o.w*k;H=o.h*k;if(h.includes('w'))x=o.x+o.w-W;if(h.includes('n'))y=o.y+o.h-H}
   if(W<0){x+=W;W=-W}if(H<0){y+=H;H=-H}
   const p={x:Math.round(x),y:Math.round(y),w:Math.max(1,Math.round(W)),h:Math.max(1,Math.round(H))};setDoc(doc=>upd(doc,[o.id],()=>p));return}
  if(d.type==='create'){let W=w.x-d.w0.x,H=w.y-d.w0.y;if(e.shiftKey){const s=Math.max(Math.abs(W),Math.abs(H));W=Math.sign(W||1)*s;H=Math.sign(H||1)*s}
   d.moved=d.moved||Math.abs(W)*z>4||Math.abs(H)*z>4;
   const p={x:Math.round(Math.min(d.w0.x,d.w0.x+W)),y:Math.round(Math.min(d.w0.y,d.w0.y+H)),w:Math.round(Math.abs(W)),h:Math.round(Math.abs(H))};setDoc(doc=>upd(doc,[d.id],()=>p));return}
  if(d.type==='marquee'){const x=Math.min(d.w0.x,w.x),y=Math.min(d.w0.y,w.y),W=Math.abs(w.x-d.w0.x),H=Math.abs(w.y-d.w0.y);
   if(!d.moved){if(Math.max(W,H)*z<3)return;d.moved=true}
   setDrag({type:'marquee',x,y,w:W,h:H});
   const hit=docRef.current.nodes.filter(n=>!n.hidden&&(n.type==='frame'?(n.x>=x&&n.y>=y&&n.x+n.w<=x+W&&n.y+n.h<=y+H):(n.x<x+W&&n.x+n.w>x&&n.y<y+H&&n.y+n.h>y))).map(n=>n.id);
   setSel([...new Set([...d.base,...hit])]);return}
  if(d.type==='conn'){const f=frameAt(w);setDrag({type:'conn',src:d.src,x:w.x,y:w.y,hov:f&&f.id})}
 };
 const onUp=e=>{
  pts.current.delete(e.pointerId);const d=dragRef.current;if(!d)return;
  if(d.type==='pinch'){if(pts.current.size<2)dragRef.current=null;return}
  dragRef.current=null;setDrag(null);
  if(d.type==='create'){if(!d.moved){const def={frame:[360,720],rect:[120,80],ellipse:[100,100],text:[180,21]}[d.kind];setDoc(doc=>upd(doc,[d.id],()=>({w:def[0],h:def[1]})))}
   setTool('select');if(d.kind==='text')setEditing(d.id)}
  if(d.type==='marquee'&&!d.moved&&d.clickId)setSel([d.clickId]);
  if(d.type==='conn'){const f=frameAt(toW(e.clientX,e.clientY)),n=docRef.current.nodes.find(x=>x.id===d.src);
   if(f&&n)change(doc=>upd(doc,[d.src],x=>({proto:{target:f.id,anim:x.proto?x.proto.anim:'dissolve',dur:x.proto?x.proto.dur:300}})));
   else if(n&&n.proto)change(doc=>upd(doc,[d.src],()=>({proto:null})))}
 };
 const endEdit=()=>{const id=editing;setEditing(null);const n=docRef.current.nodes.find(x=>x.id===id);if(n&&!n.text.trim()){setDoc(d=>({...d,nodes:d.nodes.filter(x=>x.id!==id)}));setSel([])}};

 const v=view,z=v.z,P=(x,y)=>[x*z+v.x,y*z+v.y];
 const ordered=[...doc.nodes.filter(n=>n.type==='frame'),...doc.nodes.filter(n=>n.type!=='frame')];
 const g=20*z<8?100*z:20*z;
 const cursor=drag&&drag.type==='pan'?'grabbing':(tool==='hand'||space)?'grab':tool==='select'?'default':tool==='text'?'text':'crosshair';
 const one=selNodes.length===1?selNodes[0]:null;
 const wires=mode==='prototype'?doc.nodes.filter(n=>n.proto&&byId[n.proto.target]&&!n.hidden).map(n=>{const t=byId[n.proto.target],[x1,y1]=P(n.x+n.w,n.y+n.h/2),[x2,y2]=P(t.x,t.y+Math.min(60,t.h/2));return{id:n.id,d:curve(x1,y1,x2,y2),x1,y1,on:sel.includes(n.id)}}):[];
 const HS=[['nw',0,0],['n',.5,0],['ne',1,0],['e',1,.5],['se',1,1],['s',.5,1],['sw',0,1],['w',0,.5]];
 const CUR={nw:'nwse-resize',se:'nwse-resize',ne:'nesw-resize',sw:'nesw-resize',n:'ns-resize',s:'ns-resize',e:'ew-resize',w:'ew-resize'};
 const hv=hover&&!sel.includes(hover)&&!drag&&byId[hover];
 const connSrc=drag&&drag.type==='conn'&&byId[drag.src];
 const selBB=selNodes.length>1?bbox(selNodes):null;

 return <div className="app">
  <header className="top">
   <div className="brand"><i/>Canvas</div>
   <button className="btn mtog" onClick={()=>setPanel(p=>p==='layers'?null:'layers')}>Lớp</button>
   <div className="grp">{TOOLS.map(([id,l,k])=><button key={id} className={'btn'+(tool===id?' on':'')} title={`${l} (${k})`} aria-label={l} aria-pressed={tool===id} onClick={()=>setTool(id)}><Ic d={ICON[id]}/></button>)}</div>
   <div className="grp"><button className={'btn'+(mode==='design'?' on':'')} onClick={()=>setMode('design')}>Thiết kế</button><button className={'btn'+(mode==='prototype'?' on':'')} onClick={()=>setMode('prototype')}>Prototype</button></div>
   <span className="sp"/>
   <div className="grp"><button className="btn" title="Hoàn tác (⌘Z)" aria-label="Hoàn tác" disabled={!hist.current.past.length} onClick={undo}><Ic d={ICON.undo}/></button><button className="btn" title="Làm lại (⇧⌘Z)" aria-label="Làm lại" disabled={!hist.current.future.length} onClick={redo}><Ic d={ICON.redo}/></button></div>
   <div className="grp hidem"><button className="btn" aria-label="Thu nhỏ" onClick={()=>zoomBy(.8)}>−</button><button className="btn zoom" title="Vừa màn hình (⇧1)" onClick={()=>fit()}>{Math.round(z*100)}%</button><button className="btn" aria-label="Phóng to" onClick={()=>zoomBy(1.25)}>+</button></div>
   <button className="btn" title="Xuất / nhập JSON" onClick={()=>setDialog(true)}>{'{ }'}</button>
   <button className="btn mtog" onClick={()=>setPanel(p=>p==='props'?null:'props')}>Thuộc tính</button>
   <button className="btn pri" onClick={()=>setPresent(true)}><Ic d={ICON.play} f s={14}/>Trình chiếu</button>
  </header>
  <div className="main">
   <aside className={'panel left'+(panel==='layers'?' open':'')} aria-label="Lớp">
    <Layers doc={doc} sel={sel} onSel={(id,sh)=>setSel(s=>sh?(s.includes(id)?s.filter(x=>x!==id):[...s,id]):[id])} onRename={(id,name)=>change(d=>upd(d,[id],()=>({name})))} onToggle={id=>change(d=>upd(d,[id],n=>({hidden:!n.hidden})))}/>
   </aside>
   <div className="vp" ref={vpRef} style={{cursor,backgroundImage:'radial-gradient(circle,var(--dot) 1px,transparent 1.5px)',backgroundSize:`${g}px ${g}px`,backgroundPosition:`${v.x}px ${v.y}px`}}
    onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={()=>hover&&setHover(null)} onContextMenu={e=>e.preventDefault()}>
    <div className="world" style={{transform:`translate(${v.x}px,${v.y}px) scale(${z})`}}>
     {ordered.map(n=>n.hidden?null:editing===n.id?<TextEdit key={n.id} n={n} onDone={endEdit} onChange={(text,sh)=>setDoc(d=>upd(d,[n.id],x=>({text,h:Math.max(x.h,sh)})))}/>:
      <div key={n.id} data-id={n.id} className={'node'+(n.type==='frame'?' frame':'')} style={nstyle(n)}>{n.type==='text'?n.text:null}</div>)}
    </div>
    <div className="ov">
     {doc.nodes.filter(f=>f.type==='frame'&&!f.hidden).map(f=>{const [x,y]=P(f.x,f.y);return <div key={f.id} data-label={f.id} className={'flabel'+(sel.includes(f.id)?' on':'')} style={{left:x,top:y,maxWidth:Math.max(80,f.w*z)}}>{mode==='prototype'&&(doc.startId===f.id||(!byId[doc.startId]&&f===doc.nodes.find(n=>n.type==='frame')))&&<em>Bắt đầu</em>}{f.name}</div>})}
     <svg>
      <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill={WIRE}/></marker></defs>
      {drag&&drag.type==='guides'&&drag.g.map((q,i)=>q.x!=null?<line key={i} x1={P(q.x,0)[0]} x2={P(q.x,0)[0]} y1="0" y2="100%" stroke={GUIDE} strokeWidth="1"/>:<line key={i} y1={P(0,q.y)[1]} y2={P(0,q.y)[1]} x1="0" x2="100%" stroke={GUIDE} strokeWidth="1"/>)}
      {hv&&<rect x={P(hv.x,hv.y)[0]} y={P(hv.x,hv.y)[1]} width={hv.w*z} height={hv.h*z} fill="none" stroke={SEL} strokeWidth="1.5"/>}
      {wires.map(w=><g key={w.id} opacity={w.on||!sel.length?1:.45}><path d={w.d} fill="none" stroke={WIRE} strokeWidth={w.on?2.5:1.6} markerEnd="url(#ah)"/><circle cx={w.x1} cy={w.y1} r="3.5" fill={WIRE}/></g>)}
      {selNodes.map(n=>{const [x,y]=P(n.x,n.y);return <rect key={n.id} x={x} y={y} width={n.w*z} height={n.h*z} fill="none" stroke={mode==='prototype'?WIRE:SEL} strokeWidth="1.5"/>})}
      {selBB&&<rect x={P(selBB.x,selBB.y)[0]} y={P(selBB.x,selBB.y)[1]} width={selBB.w*z} height={selBB.h*z} fill="none" stroke={SEL} strokeDasharray="4 3"/>}
      {one&&mode==='design'&&!editing&&!one.hidden&&HS.map(([h,fx,fy])=>{const [x,y]=P(one.x+one.w*fx,one.y+one.h*fy);return <g key={h} data-handle={h} style={{pointerEvents:'all',cursor:CUR[h]}}><rect x={x-11} y={y-11} width="22" height="22" fill="transparent"/><rect x={x-4.5} y={y-4.5} width="9" height="9" rx="1.5" fill="#fff" stroke={SEL} strokeWidth="1.5"/></g>})}
      {one&&mode==='prototype'&&one.type!=='frame'&&!connSrc&&(()=>{const [x,y]=P(one.x+one.w,one.y+one.h/2);return <g data-conn={one.id} style={{pointerEvents:'all',cursor:'crosshair'}}><circle cx={x} cy={y} r="16" fill="transparent"/><circle cx={x} cy={y} r="7" fill="#fff" stroke={WIRE} strokeWidth="2.5"/></g>})()}
      {connSrc&&(()=>{const [x1,y1]=P(connSrc.x+connSrc.w,connSrc.y+connSrc.h/2),t=drag.hov&&byId[drag.hov];const [x2,y2]=t?P(t.x,t.y+Math.min(60,t.h/2)):P(drag.x,drag.y);
       return <g>{t&&<rect x={P(t.x,t.y)[0]} y={P(t.x,t.y)[1]} width={t.w*z} height={t.h*z} fill="rgba(255,85,51,.06)" stroke={WIRE} strokeWidth="2"/>}<path d={curve(x1,y1,x2,y2)} fill="none" stroke={WIRE} strokeWidth="2.5" markerEnd="url(#ah)"/></g>})()}
      {drag&&drag.type==='marquee'&&<rect x={P(drag.x,drag.y)[0]} y={P(drag.x,drag.y)[1]} width={drag.w*z} height={drag.h*z} fill="rgba(47,107,255,.08)" stroke={SEL}/>}
     </svg>
     {one&&mode==='design'&&!editing&&(()=>{const [x,y]=P(one.x+one.w/2,one.y+one.h);return <div className="pill" style={{left:x,top:y+8}}>{one.w} × {one.h}</div>})()}
    </div>
   </div>
   <aside className={'panel right'+(panel==='props'?' open':'')} aria-label="Thuộc tính">
    <Inspector mode={mode} doc={doc} ns={selNodes} setP={setP} setStart={setStart} act={act}/>
   </aside>
  </div>
  {present&&<Present doc={doc} onClose={()=>setPresent(false)}/>}
  {dialog&&<JsonDialog doc={doc} onClose={()=>setDialog(false)} onImport={d=>{snap();setDoc(d);setSel([]);setDialog(false);setTimeout(()=>fit(d.nodes))}} onReset={()=>{snap();const s=sample();setDoc(s);setSel([]);setDialog(false);setTimeout(()=>fit(s.nodes))}}/>}
 </div>;
}
