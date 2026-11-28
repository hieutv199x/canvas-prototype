import { Fragment } from 'react';
import { TYPES, ANIMS, ALIGN, KB } from '../lib/constants';
import { Ic, ICON } from './Icon';
import { NumF, ColorF } from './Fields';

export default function Inspector({mode,doc,ns,setP,setStart,act}){
 const frames=doc.nodes.filter(n=>n.type==='frame');
 const startBox=<div className="sec"><h4>Khung bắt đầu</h4><label className="fld"><select aria-label="Khung bắt đầu" value={doc.startId||''} onChange={e=>setStart(e.target.value||null)}><option value="">Khung đầu tiên</option>{frames.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
  <button className="btn pri" style={{width:'100%',marginTop:8}} onClick={act.present}><Ic d={ICON.play} f s={14}/>Trình chiếu</button></div>;
 const startChk=n=><label className="chk"><input type="checkbox" checked={doc.startId===n.id} onChange={e=>setStart(e.target.checked?n.id:null)}/>Khung bắt đầu khi trình chiếu</label>;
 if(mode==='prototype'){
  if(ns.length!==1)return <><div className="sec"><h4>Prototype</h4><p className="hint">Chọn một lớp bên trong khung, rồi kéo chấm tròn màu cam ở cạnh phải tới khung đích để tạo liên kết. Thả vào khoảng trống để gỡ liên kết.</p></div>{startBox}</>;
  const n=ns[0];
  if(n.type==='frame')return <><div className="sec"><h4>{n.name}</h4>{startChk(n)}<p className="hint" style={{marginTop:8}}>Liên kết được gắn lên các lớp bên trong khung, như nút hay thẻ.</p></div>{startBox}</>;
  const p=n.proto;
  return <><div className="sec"><h4>Tương tác · {n.name}</h4>
   <label className="fld mb"><span>Khi</span><select disabled><option>Nhấn</option></select></label>
   <label className="fld mb"><span>Tới</span><select value={p?p.target:''} onChange={e=>setP({proto:e.target.value?{target:e.target.value,anim:p?p.anim:'dissolve',dur:p?p.dur:300}:null},'proto')}><option value="">Không có</option>{frames.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
   {p&&<><label className="fld mb"><span>Hiệu ứng</span><select value={p.anim} onChange={e=>setP({proto:{...p,anim:e.target.value}},'anim')}>{ANIMS.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>
    {p.anim!=='instant'&&<NumF l="Thời lượng ms" v={p.dur} on={x=>setP({proto:{...p,dur:Math.max(0,Math.min(3000,Math.round(x)))}},'dur')}/>}
    <button className="btn wide" onClick={()=>setP({proto:null},'proto')}>Gỡ liên kết</button></>}
  </div>{startBox}</>;
 }
 if(!ns.length)return <div className="sec"><h4>Bắt đầu</h4><p className="hint">Bản mẫu: 3 màn hình app đặt cà phê. Chọn công cụ trên thanh trên rồi kéo trên canvas để vẽ. Chuyển sang <b>Prototype</b> để nối các màn, rồi bấm <b>Trình chiếu</b>.</p>
  <div className="kbd">{KB.map(([a,b])=><Fragment key={a}><span>{a}</span><b>{b}</b></Fragment>)}</div></div>;
 if(ns.length>1)return <div className="sec"><h4>{ns.length} lớp đang chọn</h4>
  <div className="algn">{ALIGN.map(([k,l])=><button key={k} className="btn" title={l} aria-label={l} onClick={()=>act.align(k)}><Ic d={ICON[k]}/></button>)}</div>
  <div className="row" style={{marginTop:10}}><button className="btn wide" onClick={act.dup}>Nhân bản</button><button className="btn wide" onClick={act.del}>Xoá</button></div></div>;
 const n=ns[0],s=setP;
 return <>
  <div className="sec"><h4>{TYPES[n.type]}</h4><label className="fld"><input aria-label="Tên lớp" value={n.name} onChange={e=>s({name:e.target.value},'name')}/></label></div>
  <div className="sec"><h4>Bố cục</h4>
   <div className="row"><NumF l="X" v={n.x} on={x=>s({x:Math.round(x)},'x')}/><NumF l="Y" v={n.y} on={x=>s({y:Math.round(x)},'y')}/></div>
   <div className="row"><NumF l="W" v={n.w} on={x=>s({w:Math.max(1,Math.round(x))},'w')}/><NumF l="H" v={n.h} on={x=>s({h:Math.max(1,Math.round(x))},'h')}/></div>
   <div className="row">{(n.type==='rect'||n.type==='frame')&&<NumF l="Bo góc" v={n.radius} on={x=>s({radius:Math.max(0,x)},'rad')}/>}<NumF l="Mờ %" v={Math.round(n.opacity*100)} on={x=>s({opacity:Math.max(0,Math.min(100,x))/100},'op')}/></div>
  </div>
  {n.type==='text'&&<div className="sec"><h4>Văn bản</h4><textarea className="ta" aria-label="Nội dung" value={n.text} onChange={e=>s({text:e.target.value},'text')}/>
   <div className="row" style={{marginTop:8}}><NumF l="Cỡ" v={n.fontSize} on={x=>s({fontSize:Math.max(1,x)},'fs')}/>
    <label className="fld"><select aria-label="Độ đậm" value={n.fontWeight} onChange={e=>s({fontWeight:+e.target.value},'fw')}>{[[400,'Thường'],[500,'Vừa'],[600,'Hơi đậm'],[700,'Đậm'],[800,'Rất đậm']].map(([w,l])=><option key={w} value={w}>{l}</option>)}</select></label></div>
   <div className="grp seg">{[['left','Trái'],['center','Giữa'],['right','Phải']].map(([k,l])=><button key={k} className={'btn'+(n.align===k?' on':'')} onClick={()=>s({align:k},'al')}>{l}</button>)}</div></div>}
  <div className="sec"><h4>{n.type==='text'?'Màu chữ':'Màu nền'}</h4><ColorF v={n.fill} on={c=>s({fill:c},'fill')}/></div>
  {n.type!=='text'&&<div className="sec"><h4>Viền</h4><div className="row"><ColorF v={n.stroke} on={c=>s({stroke:c},'stroke')}/><NumF l="Dày" v={n.strokeW} on={x=>s({strokeW:Math.max(0,x)},'sw')}/></div></div>}
  {n.type==='frame'&&<div className="sec">{startChk(n)}</div>}
  <div className="sec"><h4>Sắp xếp</h4><div className="row"><button className="btn wide" onClick={()=>act.order('front')}>Lên trên cùng</button><button className="btn wide" onClick={()=>act.order('back')}>Xuống dưới cùng</button><button className="btn wide" onClick={act.dup}>Nhân bản</button><button className="btn wide" onClick={act.del}>Xoá</button></div></div>
 </>;
}
