/**
 * Animated segmented controls (Materials / Services, Orders / Bookings, ...).
 */
import {icon} from '../assets.js';
import {t} from '../i18n/index.js';
const SEGMENT_POSITIONS={};

export function segmentedControl(n,items,ai){
  return `<nav class="seg" data-n="${n}" data-r="${ai}">${'<i aria-hidden="true"></i>'}${items.map(([h,l,icn,bd],i)=>`<a href="${h}" class="${i==ai?'on':''}" ${i==ai?'aria-current="page"':''}>${icn?icon(icn,18,2):''}<span>${l}</span>${bd?`<em>${bd}</em>`:''}</a>`).join('')}</nav>`
}

export function syncSegments(){
  document.querySelectorAll('.seg[data-n]').forEach(s=>{
    const n=s.dataset.n,r=s.dataset.r=='1';
    s.classList.toggle('r',n in SEGMENT_POSITIONS?SEGMENT_POSITIONS[n]:r);
    void s.offsetWidth;
    requestAnimationFrame(()=>s.classList.toggle('r',r));
    SEGMENT_POSITIONS[n]=r
  })
}

export const homeSegments=i=>segmentedControl('hm',[['#home',t('materials'),'bricks'],['#services',t('services'),'helmet']],i);
