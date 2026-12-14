/**
 * Keeps the Tamil layout identical to the English one: lays the English page out off-screen, then fits every Tamil text block to the English block's height.
 */
import {state} from '../core/state.js';

// ---------- language parity: Tamil keeps the English layout ----------
// The English version of the same view is laid out off-screen; every Tamil text
// block is then fitted to the English block's height (tightened if it wraps more,
// padded if it is shorter), so switching language never moves anything.
export function withLang(l,f){
  const o=state.lang;
  state.lang=l;
  try{return f()}finally{state.lang=o}
}

const XHTML_NS='http://www.w3.org/1999/xhtml',SHRINK_STEPS=[.97,.94,.91,.88,.85,.82],RANGE=document.createRange();

function textElements(r){
  const a=[];
  r.querySelectorAll('*').forEach(e=>{
    if(e.namespaceURI!=XHTML_NS)return;
    for(const n of e.childNodes)if(n.nodeType==3&&n.nodeValue.trim()){
      a.push(e);
      break
    }
  });
  return a
}

// number of rendered text lines (counts distinct line positions, so font metrics do not matter)
function countLines(e){
  const y=[];
  for(const n of e.childNodes){
    if(n.nodeType!=3||!n.nodeValue.trim())continue;
    RANGE.selectNodeContents(n);
    for(const q of RANGE.getClientRects()){
      if(q.width<1)continue;
      const m=q.top+q.height/2;
      if(!y.some(t=>Math.abs(t-m)<q.height*.5))y.push(m)
    }
  }
  return y.length
}

function blockMetrics(e){
  const c=getComputedStyle(e),d=c.display;
  if(d=='inline'||d=='none'||d=='contents')return null;
  const r=e.getBoundingClientRect();
  if(!r.width&&!r.height)return null;
  return{h:r.height,n:countLines(e),ov:c.overflowX!='visible'&&e.scrollWidth>e.clientWidth+1,vis:c.overflowY=='visible',fs:parseFloat(c.fontSize),bb:c.boxSizing=='border-box',pv:parseFloat(c.paddingTop)+parseFloat(c.paddingBottom)+parseFloat(c.borderTopWidth)+parseFloat(c.borderBottomWidth),tx:e.textContent}
}

export function matchLanguageLayout(root,enHTML){
  if(state.lang!='ta'||!root||!root.parentNode)return;
  root.querySelectorAll('[data-par]').forEach(e=>{
    e.style.fontSize='';
    e.style.height='';
    e.style.minHeight='';
    e.removeAttribute('data-par')
  });
  const m=root.cloneNode(false);
  m.removeAttribute('id');
  m.setAttribute('aria-hidden','true');
  m.classList.remove('enter');
  m.style.cssText+=';position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;z-index:-1;transition:none;animation:none;width:'+root.getBoundingClientRect().width+'px';
  const ids=[...root.querySelectorAll('[id]')];
  ids.forEach(e=>{
    e.setAttribute('data-rid',e.id);
    e.removeAttribute('id')
  });
  m.innerHTML=enHTML;
  root.parentNode.insertBefore(m,root.nextSibling);
  const A=textElements(root),B=textElements(m),P=[];
  // same markup in both languages, so pair by order; class lists may differ only by state classes (rv, in, on)
  for(let i=0;i<Math.min(A.length,B.length);i++){
    if(A[i].tagName!=B[i].tagName){
      if(A.length==B.length)continue;
      break
    }
    P.push([A[i],B[i]])
  }
  const en=P.map(p=>blockMetrics(p[1]));
  m.remove();
  ids.forEach(e=>{
    e.id=e.getAttribute('data-rid');
    e.removeAttribute('data-rid')
  });
  const mk=e=>e.setAttribute('data-par','1');
  // 1) Tamil that wraps onto more lines than the English (or gets cut off) is tightened a little
  const over=(x,i)=>x&&en[i]&&x.tx!=en[i].tx&&(x.n>en[i].n||(x.ov&&!en[i].ov));
  let ta=P.map(p=>blockMetrics(p[0])),todo=[];
  ta.forEach((x,i)=>{if(over(x,i))todo.push(i)});
  const base=todo.reduce((o,i)=>(o[i]=ta[i].fs,o),{});
  for(const k of SHRINK_STEPS){
    if(!todo.length)break;
    todo.forEach(i=>{
      if(k<.9&&base[i]<18)return;
      mk(P[i][0]);
      P[i][0].style.fontSize=(base[i]*k).toFixed(2)+'px'
    });
    todo=todo.filter(i=>over(blockMetrics(P[i][0]),i))
  }
  window.PMISS=todo.map(i=>P[i][0]);
  // 2) every text block takes exactly the English block's height
  ta=P.map(p=>blockMetrics(p[0]));
  ta.forEach((x,i)=>{
    const e=en[i];
    if(!x||!e||Math.abs(x.h-e.h)<.4)return;
    // slide headings may grow in Tamil (taller letters) instead of being squeezed onto the line below
    if(x.h>e.h&&P[i][0].matches('.slide h2'))return;
    const v=(x.bb?e.h:e.h-x.pv).toFixed(1)+'px',st=P[i][0].style;
    mk(P[i][0]);
    if(x.vis)st.height=v;else if(x.h<e.h)st.minHeight=v
  });
}
