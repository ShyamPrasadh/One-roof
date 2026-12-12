/**
 * Daily rate board and the shop details card (hours, call, directions).
 */
import {icon} from '../assets.js';
import {formatTime12, mapUrl, rateName, rateUnit, shopStatus, telUrl} from '../core/shop.js';
import {state} from '../core/state.js';
import {escapeHtml, rupees} from '../core/util.js';
import {t} from '../i18n/index.js';

export function rateBoard(){
  const L2=(state.settings.rt||[]).filter(r=>r.en&&r.p>0);
  if(!L2.length)return '';
  const d=state.settings.rd?new Date(state.settings.rd+'T00:00:00').toLocaleDateString(state.lang=='ta'?'ta-IN':'en-IN',{day:'numeric',month:'short'}):'';
  return `<section class="rts rv" style="--d:1"><div class="rth"><h2>${t('rates_t')}</h2>${d?`<span class="mu">${t('rates_up',{x:d})}</span>`:''}</div><div class="rrail">${L2.map(r=>{
    const df=r.pv?r.p-r.pv:0,c=df<0?'dn':df>0?'up':'sm';
    return `<div class="rtc"><span class="rtn">${escapeHtml(rateName(r))}</span><b>${rupees(r.p)}</b><span class="rtu">${escapeHtml(rateUnit(r))}</span><span class="rtd ${c}">${df?(df<0?'\u2193 ':'\u2191 ')+rupees(Math.abs(df)):t('rate_same')}</span></div>`
  }).join('')}</div><p class="rtf mu">${t('rates_note')}</p></section>`
}

export function shopCard(){
  const o=shopStatus(),tel=telUrl();
  return `<section class="shopc"><div class="shh"><span class="shi">${icon('store',22,1.8)}</span><div><b>${escapeHtml(state.settings.nm||'ONE ROOF')}</b>${state.settings.ad?`<span class="ad">${escapeHtml(state.settings.ad)}</span>`:''}</div><span class="pill ${o.o?'on':'off'}">${o.o?t('sh_open'):t('sh_closed')}</span></div>
 <div class="shm">${icon('clock',15,2)}<span>${state.settings.o1&&state.settings.o2?formatTime12(state.settings.o1)+' \u2013 '+formatTime12(state.settings.o2):''}${o.s?(state.settings.o1?' \u00b7 ':'')+o.s:''}</span></div>
 <div class="shb">${tel?`<a class="b" href="${tel}">${icon('phone',17,2)}${t('sh_call')}</a>`:''}<a class="b bp" href="${escapeHtml(mapUrl())}" target="_blank" rel="noopener">${icon('nav',17,2)}${t('sh_dir')}</a></div></section>`
}
