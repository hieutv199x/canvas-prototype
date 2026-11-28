import { KEY, TYPES } from './constants';

export const uid=()=>Math.random().toString(36).slice(2,9);

export function N(type,o={}){
 const b={id:uid(),type,name:TYPES[type],x:0,y:0,w:100,h:100,fill:'#d9d9d9',stroke:'#18181b',strokeW:0,radius:0,opacity:1,proto:null,hidden:false};
 if(type==='frame')Object.assign(b,{fill:'#ffffff',w:360,h:720});
 if(type==='text')Object.assign(b,{fill:'#18181b',text:'Văn bản',fontSize:16,fontWeight:400,align:'left',w:180,h:21});
 return {...b,...o};
}
export function sample(){
 const T=(text,x,y,w,fs,o={})=>N('text',{text,name:text.slice(0,26),x,y,w,h:Math.round(fs*1.3*(o.lines||1)),fontSize:fs,...o});
 const nodes=[
  N('frame',{id:'f1',name:'Trang chủ',x:0,y:0,fill:'#fff7ef'}),
  N('frame',{id:'f2',name:'Chi tiết món',x:440,y:0}),
  N('frame',{id:'f3',name:'Đặt thành công',x:880,y:0,fill:'#2e5e4e'}),
  T('Chào buổi sáng, Lan',20,48,320,14,{fill:'#8a6f5a'}),
  T('Hôm nay uống gì?',20,70,320,28,{fontWeight:800,fill:'#2a1d14'}),
  N('rect',{name:'Thẻ Cà phê muối',x:20,y:130,w:320,h:180,fill:'#c8794a',radius:22,proto:{target:'f2',anim:'slideLeft',dur:350}}),
  T('Nổi bật',40,150,120,13,{fill:'#ffe9d9',fontWeight:700}),
  T('Cà phê muối',40,262,280,24,{fill:'#ffffff',fontWeight:800}),
  N('rect',{name:'Thẻ Bạc xỉu',x:20,y:330,w:155,h:150,fill:'#2e5e4e',radius:18}),
  N('rect',{name:'Thẻ Trà đào',x:185,y:330,w:155,h:150,fill:'#e8b04a',radius:18}),
  T('Bạc xỉu',36,442,120,17,{fill:'#ffffff',fontWeight:700}),
  T('Trà đào',201,442,120,17,{fill:'#3b2a06',fontWeight:700}),
  N('rect',{name:'Thanh điều hướng',x:0,y:650,w:360,h:70,fill:'#ffffff'}),
  N('ellipse',{name:'Tab trang chủ',x:52,y:672,w:26,h:26,fill:'#c8794a'}),
  N('ellipse',{name:'Tab giỏ hàng',x:167,y:672,w:26,h:26,fill:'#e6d8cc'}),
  N('ellipse',{name:'Tab tài khoản',x:282,y:672,w:26,h:26,fill:'#e6d8cc'}),
  N('rect',{name:'Ảnh món',x:440,y:0,w:360,h:300,fill:'#c8794a'}),
  N('ellipse',{name:'Nút quay lại',x:456,y:40,w:44,h:44,fill:'#ffffff',proto:{target:'f1',anim:'slideRight',dur:350}}),
  T('←',456,49,44,20,{align:'center',fontWeight:700}),
  T('Cà phê muối',460,330,320,28,{fontWeight:800}),
  T('Robusta đậm vị, phủ lớp kem muối béo nhẹ. Size M, ít đá.',460,374,320,15,{fill:'#6b5b4e',lines:2}),
  T('45.000đ',460,436,200,24,{fill:'#c8794a',fontWeight:800}),
  N('rect',{name:'Nút Đặt ngay',x:460,y:624,w:320,h:56,fill:'#1f1a17',radius:28,proto:{target:'f3',anim:'dissolve',dur:300}}),
  T('Đặt ngay',460,640,320,17,{fill:'#ffffff',fontWeight:700,align:'center'}),
  N('ellipse',{name:'Vòng tròn',x:1010,y:220,w:100,h:100,fill:'#e8f3ee'}),
  T('✓',1010,240,100,46,{fill:'#2e5e4e',align:'center',fontWeight:800}),
  T('Đã đặt món!',900,350,320,28,{fill:'#ffffff',fontWeight:800,align:'center'}),
  T('Đơn của bạn sẽ sẵn sàng sau khoảng 5 phút.',900,394,320,15,{fill:'#cfe3da',align:'center'}),
  N('rect',{name:'Nút Về trang chủ',x:900,y:624,w:320,h:56,fill:'#ffffff',radius:28,proto:{target:'f1',anim:'dissolve',dur:300}}),
  T('Về trang chủ',900,640,320,17,{fill:'#2e5e4e',fontWeight:700,align:'center'})];
 return {nodes,startId:'f1'};
}

export const clean=d=>({nodes:d.nodes.filter(n=>n&&TYPES[n.type]).map(n=>N(n.type,{...n,id:String(n.id||uid())})),startId:d.startId||null});
export function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.nodes))return clean(d)}catch(e){}return null}
