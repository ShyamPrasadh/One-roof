/**
 * Bottom sheet / modal: open, replace content, close, drag to dismiss.
 */
import {matchLanguageLayout, withLang} from './language-parity.js';
import {state, ui} from '../core/state.js';
import {$} from '../core/util.js';
const sheetMarkup=(b,f)=>`<div class="grab" aria-hidden="true"></div><div class="sbody">${b}</div>${f||''}`;

function sheetParity(bf){
  if(bf&&state.lang=='ta'){
    const s=$('#md .sheet');
    if(s){
      const e=withLang('en',bf);
      matchLanguageLayout(s,sheetMarkup(e[0],e[1]))
    }
  }
}

export function openSheet(body,foot,bf){
  const o=$('#md');
  clearTimeout(closeSheet.h);
  o.innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${sheetMarkup(body,foot)}</div>`;
  o.classList.add('show');
  void o.offsetWidth;
  sheetParity(bf);
  requestAnimationFrame(()=>o.classList.add('on'));
  enableSheetDrag(o.firstChild)
}

export function setSheet(body,foot,bf){
  const s=$('#md .sheet');
  if(!s)return;
  const b=s.querySelector('.sbody'),y=b.scrollTop,d=s.querySelector('.dts'),dx=d?d.scrollLeft:0;
  b.innerHTML=body;
  const f=s.querySelector('.pbar');
  if(f)f.remove();
  if(foot)s.insertAdjacentHTML('beforeend',foot);
  b.scrollTop=y;
  const d2=s.querySelector('.dts');
  if(d2)d2.scrollLeft=dx;
  sheetParity(bf)
}

export function closeSheet(){
  const o=$('#md');
  o.classList.remove('on');
  clearTimeout(closeSheet.h);
  closeSheet.h=setTimeout(()=>{
    o.classList.remove('show');
    o.innerHTML=''
  },340);
  ui.editing=null;
  ui.draftImage=''
}

function enableSheetDrag(el){
  let y0=null,dy=0;
  el.addEventListener('touchstart',e=>{
    const b=el.querySelector('.sbody');
    if(b&&b.scrollTop>0&&!e.target.closest('.grab'))return;
    y0=e.touches[0].clientY;
    dy=0
  },{passive:true});
  el.addEventListener('touchmove',e=>{
    if(y0==null)return;
    dy=e.touches[0].clientY-y0;
    if(dy>0){
      el.style.transition='none';
      el.style.transform=`translateY(${dy}px)`
    }
  },{passive:true});
  el.addEventListener('touchend',()=>{
    if(y0==null)return;
    el.style.transition='';
    el.style.transform='';
    if(dy>110)closeSheet();
    y0=null
  })
}

export function closeSheetThen(hash,delay){
  const f=()=>{
    closeSheet();
    location.hash=hash
  };
  delay?setTimeout(f,delay):f()
}

export function closeSheetFromBackdrop(){closeSheet()}
