import { uid } from './model';

export function parents(nodes){
 const fr=nodes.filter(n=>n.type==='frame'),m={};
 for(const n of nodes){if(n.type==='frame')continue;const cx=n.x+n.w/2,cy=n.y+n.h/2;
  for(let i=fr.length-1;i>=0;i--){const f=fr[i];if(cx>=f.x&&cx<=f.x+f.w&&cy>=f.y&&cy<=f.y+f.h){m[n.id]=f.id;break}}}
 return m;
}
export const expand=(ids,nodes)=>{const pm=parents(nodes),s=new Set(ids);nodes.forEach(n=>{if(s.has(pm[n.id]))s.add(n.id)});return nodes.filter(n=>s.has(n.id)).map(n=>n.id)};
export const bbox=ns=>{const x=Math.min(...ns.map(n=>n.x)),y=Math.min(...ns.map(n=>n.y));return{x,y,w:Math.max(...ns.map(n=>n.x+n.w))-x,h:Math.max(...ns.map(n=>n.y+n.h))-y}};
export const upd=(d,ids,fn)=>({...d,nodes:d.nodes.map(n=>ids.includes(n.id)?{...n,...fn(n)}:n)});
export const clampZ=z=>Math.min(8,Math.max(.05,z));
export function clone(list,dx,dy){const map={};list.forEach(n=>map[n.id]=uid());
 return{map,out:list.map(n=>({...n,id:map[n.id],x:n.x+dx,y:n.y+dy,proto:n.proto?{...n.proto,target:map[n.proto.target]||n.proto.target}:null}))}}
export function snapTo(bb,dx,dy,others,th){
 let bx=null,by=null;const xs=[bb.x+dx,bb.x+dx+bb.w/2,bb.x+dx+bb.w],ys=[bb.y+dy,bb.y+dy+bb.h/2,bb.y+dy+bb.h];
 for(const o of others){const ox=[o.x,o.x+o.w/2,o.x+o.w],oy=[o.y,o.y+o.h/2,o.y+o.h];
  for(const a of xs)for(const b of ox){const d=b-a;if(Math.abs(d)<th&&(!bx||Math.abs(d)<Math.abs(bx.d)))bx={d,v:b}}
  for(const a of ys)for(const b of oy){const d=b-a;if(Math.abs(d)<th&&(!by||Math.abs(d)<Math.abs(by.d)))by={d,v:b}}}
 const g=[];if(bx)g.push({x:bx.v});if(by)g.push({y:by.v});
 return{dx:dx+(bx?bx.d:0),dy:dy+(by?by.d:0),g};
}
export function nstyle(n,ox=0,oy=0){
 const s={left:n.x-ox,top:n.y-oy,width:n.w,height:n.h,opacity:n.opacity};
 if(n.type==='text')Object.assign(s,{color:n.fill,fontSize:n.fontSize,fontWeight:n.fontWeight,textAlign:n.align,lineHeight:1.3,whiteSpace:'pre-wrap',overflowWrap:'anywhere'});
 else Object.assign(s,{background:n.fill,borderRadius:n.type==='ellipse'?'50%':n.radius,border:n.strokeW>0?`${n.strokeW}px solid ${n.stroke}`:'none'});
 return s;
}
export const curve=(x1,y1,x2,y2)=>{const k=Math.min(140,Math.max(50,Math.abs(x2-x1)/2));return `M${x1} ${y1}C${x1+k} ${y1} ${x2-k} ${y2} ${x2} ${y2}`};
