/**
 * Services page (workers, rentals, free site visit).
 */
import {HELPER_CUTOUT, ILLUSTRATIONS, icon} from '../assets.js';
import {homeSegments} from '../components/segmented.js';
import {serviceCard} from '../components/service-card.js';
import {actionArgs} from '../core/events.js';
import {state, ui} from '../core/state.js';
import {$, escapeHtml} from '../core/util.js';
import {serviceName, t} from '../i18n/index.js';

export function scrollToSection(id){
  const a=$('#app'),e=document.getElementById(id),tb=$('.stabs');
  if(!e)return;
  a.scrollTo({top:a.scrollTop+e.getBoundingClientRect().top-a.getBoundingClientRect().top-(tb?tb.offsetHeight:0)+2,behavior:'smooth'})
}

export function syncServiceTabs(){
  const a=$('#app'),tb=$('.stabs');
  if(!tb)return;
  const at=a.getBoundingClientRect().top;
  tb.classList.toggle('st',tb.getBoundingClientRect().top<=at+1);
  let cur='';
  ['sw','sr','sv'].forEach(i=>{
    const e=document.getElementById(i);
    if(e&&e.getBoundingClientRect().top<=at+tb.offsetHeight+40)cur=i
  });
  if(!cur)cur=tb.querySelector('button').dataset.t;
  if(a.scrollTop+a.clientHeight>=a.scrollHeight-4){
    const l=tb.querySelectorAll('button');
    cur=l[l.length-1].dataset.t
  }
  tb.querySelectorAll('button').forEach(b=>{
    const on=b.dataset.t==cur;
    b.classList.toggle('on',on);
    b.setAttribute('aria-current',on?'true':'false')
  })
}

export function servicesView(){
  const q=ui.search.trim().toLowerCase(),hit=s=>!q||(s.en+' '+(s.ta||'')+' '+(s.den||'')+' '+(s.dta||'')).toLowerCase().includes(q),
    W=state.services.filter(s=>s.kind=='worker'&&hit(s)),Rn=state.services.filter(s=>s.kind=='rent'&&hit(s)),V=state.services.find(s=>s.kind=='visit'&&hit(s)),tabs=[W.length&&['sw',t('q_workers'),'helmet'],Rn.length&&['sr',t('q_rent'),'mixer'],V&&['sv',t('q_visit'),'pin']].filter(Boolean),hd=(ti,sub,n)=>`<div class="shd"><div><h2>${ti}</h2><p class="mu">${sub}</p></div>${n?`<span class="cnt">${t('n_opts',{n})}</span>`:''}</div>`;
  return `<div class="band">${homeSegments(1)}<div class="shero rv" style="--d:1"><h1>${t('svc_hero')}</h1><div class="trust"><span>${icon('calendar',15,2)}${t('tr1')}</span><span>${icon('phone',15,2)}${t('tr2')}</span><span>${icon('pin',15,2)}${t('h3t')}</span></div></div></div>${tabs.length?`<nav class="stabs" aria-label="${t('services')}">${tabs.map((x,i)=>`<button data-t="${x[0]}" class="${i==0?'on':''}" data-act="scrollToSection" data-args="${actionArgs(x[0])}">${icon(x[2],18,1.9)}<span>${x[1]}</span></button>`).join('')}</nav>`:''}${W.length?`<section id="sw" class="ssec tw rv" style="--d:2">${hd(t('w_title'),t('w_sub2'),W.length)}<div class="sgrid">${W.map(serviceCard).join('')}</div></section>`:''}${Rn.length?`<section id="sr" class="ssec te">${hd(t('r_title'),t('r_sub2'),Rn.length)}<div class="sgrid">${Rn.map(serviceCard).join('')}</div></section>`:''}${V?`<section id="sv" class="ssec">${hd(t('v_title'),'',0)}<div class="vcard gw"><div class="vill"><img src="${V.img||HELPER_CUTOUT}" alt=""></div><div class="vi">${icon('pin',28,1.8)}</div><span class="ftag">${t('free')}</span><h2>${escapeHtml(serviceName(V))}</h2><p>${t('v_sub')}</p><button class="b" ${V.on?'':'disabled'} data-act="openBooking" data-args="${actionArgs(V.id)}">${V.on?t('req_visit'):t('unavailable')}</button></div></section>`:''}${q&&!W.length&&!Rn.length&&!V?`<p class="mu sub" style="margin:24px 16px">${t('no_svc')}</p>`:''}${q?'':`<div class="shd"><h2>${t('how_b')}</h2></div><div class="steps">${['st1','st2','st3'].map((k,i)=>`<div><b>${i+1}</b>${t(k)}</div>`).join('')}</div>`}<p class="fo"><a href="#admin">${t('store_admin')}</a></p>`
}
