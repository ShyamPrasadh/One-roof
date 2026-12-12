/**
 * Home screen carousel with autoplay.
 */
import {PRODUCT_PHOTOS, icon} from '../assets.js';
import {state, ui} from '../core/state.js';
import {$} from '../core/util.js';
import {t} from '../i18n/index.js';

export function heroCarousel(){
  ui.carouselIndex=0;
  const W=state.services.filter(s=>s.kind=='worker'&&s.on).slice(0,4),im=[PRODUCT_PHOTOS[0],PRODUCT_PHOTOS[1]].filter(Boolean);
  const s1=`<a class="slide sl1 gw" href="#cat-0"><div class="stx"><h2>${t('h1t')}</h2><p>${t('h1s')}</p></div><span class="cta">${t('h1c')} ${icon('chev',16,2.4)}</span><div class="stk" aria-hidden="true">${im.map(x=>`<span><img src="${x}" alt=""></span>`).join('')}</div></a>`;
  const s2=`<a class="slide sl2 gd" href="#services"><div class="stx"><h2>${t('h2t')}</h2><p>${t('h2s')}</p></div><span class="cta">${t('h2c')} ${icon('chev',16,2.4)}</span><div class="ring" aria-hidden="true">${W.map(s=>`<b>${icon(s.ic,24,1.8)}</b>`).join('')}</div></a>`;
  const s3=`<a class="slide sl3 gw" href="#services" data-act="requestVisit" data-prevent="1"><div class="stx"><h2>${t('h3t')}</h2><p>${t('h3s')}</p></div><span class="cta">${t('h3c')} ${icon('chev',16,2.4)}</span><span class="bigi" aria-hidden="true">${icon('pin',56,1.5)}</span></a>`;
  return `<div class="car rv" style="--d:1" id="car">${s1}${s2}${s3}</div><div class="prog" id="dots" aria-hidden="true"><i class="on"><u></u></i><i><u></u></i><i><u></u></i></div>`
}

export function updateCarouselDots(){
  const c=$('#car');
  if(!c||!c.firstElementChild)return;
  const w=c.firstElementChild.offsetWidth+12,i=Math.min(c.children.length-1,Math.round(c.scrollLeft/w));
  if(i===ui.carouselIndex)return;
  ui.carouselIndex=i;
  document.querySelectorAll('#dots i').forEach((d,j)=>{
    d.classList.remove('on');
    if(j==i){
      void d.offsetWidth;
      d.classList.add('on')
    }
  })
}

function holdCarousel(){ui.carouselHeldAt=Date.now()}

export function startCarouselAutoplay(){
  clearInterval(ui.carouselTimer);
  const car=$('#car');
  if(car&&!car.dataset.bound){
    // the carousel is re-created on every render, so its listeners are attached here (scroll does not bubble)
    car.dataset.bound='1';
    car.addEventListener('scroll',updateCarouselDots,{passive:true});
    car.addEventListener('pointerdown',holdCarousel);
    car.addEventListener('touchstart',holdCarousel,{passive:true})
  }
  if(!$('#car')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  ui.carouselTimer=setInterval(()=>{
    const c=$('#car');
    if(!c){
      clearInterval(ui.carouselTimer);
      return
    }
    if(Date.now()-ui.carouselHeldAt<7000||document.hidden||$('#md').classList.contains('show'))return;
    const w=c.firstElementChild.offsetWidth+12,n=c.children.length;
    c.scrollTo({left:((ui.carouselIndex+1)%n)*w,behavior:'smooth'})
  },5000)
}
