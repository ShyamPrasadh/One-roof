/**
 * Product cards, product grid and the shop filter chips.
 */
import {icon} from '../assets.js';
import {categoryTileStyle} from './tiles.js';
import {actionArgs} from '../core/events.js';
import {categoryIndex, packSize} from '../core/selectors.js';
import {state, ui} from '../core/state.js';
import {escapeHtml, rupees} from '../core/util.js';
import {CATEGORY_ICONS, PRODUCT_FILTERS} from '../data/constants.js';
import {t} from '../i18n/index.js';
import {rerender} from '../router.js';
export const applyShopFilter=l=>ui.filter=='bulk'?l.filter(p=>p.bulk):ui.filter=='u300'?l.filter(p=>p.price<=300):ui.filter=='off'?l.filter(p=>p.mrp>p.price&&1-p.price/p.mrp>=.1):l;
export const filterChips=()=>`<div class="chs">${PRODUCT_FILTERS.map(f=>`<button class="ch ${ui.filter==f[0]?'on':''}" aria-pressed="${ui.filter==f[0]}" data-act="setShopFilter" data-args="${actionArgs(f[0])}">${t(f[1])}</button>`).join('')}</div>`;

function productCard(p){
  const q=state.cart[p.id]||0,off=p.mrp>p.price?Math.round(100-p.price/p.mrp*100):0,sz=packSize(p),
ctl=p.stock<1?`<div class="oos">${t('sold_out')}</div>`:q?`<div class="stp" data-q="${p.id}"><button aria-label="Less" data-act="changeCartQty" data-args="${actionArgs(p.id,-1)}">${icon('minus',16,2.4)}</button><b>${q}</b><button aria-label="More" data-act="changeCartQty" data-args="${actionArgs(p.id,1)}">${icon('plus',16,2.4)}</button></div>`:`<button class="pl" data-act="changeCartQty" data-args="${actionArgs(p.id,1)}">${icon('plus',16,2.4)}${t('add')}</button>`;
  return `<article class="pc"><div class="pk" role="button" tabindex="0" aria-label="${escapeHtml(p.name)}" data-act="openProduct" data-args="${actionArgs(p.id)}" data-enter="openProduct"><div class="im${p.img?' ph':''}" style="${p.img?'':categoryTileStyle(categoryIndex(p))}">${p.img?`<img src="${p.img}" alt="" loading="lazy">`:icon(CATEGORY_ICONS[categoryIndex(p)],58,1.2)}${off?`<i class="bdg">−${off}%</i>`:''}${sz?`<i class="sz">${escapeHtml(sz)}</i>`:''}</div><div class="pb"><h3>${escapeHtml(p.name)}</h3>${p.tag?`<p>${escapeHtml(p.tag)}</p>`:''}<div class="pp"><b>${rupees(p.price)}</b>${off?`<s>${rupees(p.mrp)}</s>`:''}</div>${p.bulk?`<div class="bk">${icon('tag',14,2)}${t('buy_at',{n:p.bq,p:rupees(p.bulk)})}</div>`:''}</div></div><div class="ctl2">${ctl}</div></article>`
}

export const productGrid=l=>l.length?`<div class="gr">${l.map(productCard).join('')}</div>`:`<p class="mu" style="margin:0 16px">${t('no_match')}</p>`;

export function setShopFilter(v){
  ui.filter=v;
  rerender()
}
