/**
 * Product detail sheet: open, quantity stepper, add to cart.
 */
import {icon} from '../assets.js';
import {closeSheet, openSheet, setSheet} from './sheet.js';
import {categoryTileStyle} from './tiles.js';
import {toast} from './toast.js';
import {actionArgs} from '../core/events.js';
import {categoryIndex, packSize, unitPrice} from '../core/selectors.js';
import {state, ui} from '../core/state.js';
import {persistCart} from '../core/store.js';
import {$, escapeHtml, haptic, rupees} from '../core/util.js';
import {whatsappLink} from '../core/whatsapp.js';
import {CATEGORY_ICONS} from '../data/constants.js';
import {categoryName, t} from '../i18n/index.js';
import {rerender} from '../router.js';

export function openProduct(id){
  const p=state.products.find(x=>x.id==id);
  if(!p)return;
  ui.detailId=id;
  ui.detailQty=state.cart[id]||1;
  openSheet(...productSheetHtml(p),()=>productSheetHtml(p))
}

function productSheetHtml(p){
  const off=p.mrp>p.price?Math.round(100-p.price/p.mrp*100):0,sz=packSize(p),inC=state.cart[p.id]||0,q=ui.detailQty,u=unitPrice(p,q);
  const body=`<div class="pdi" style="${p.img?'':categoryTileStyle(categoryIndex(p))}">${p.img?`<img src="${p.img}" alt="${escapeHtml(p.name)}">`:icon(CATEGORY_ICONS[categoryIndex(p)],90,1.2)}${off?`<i class="bdg">−${off}%</i>`:''}</div><div class="pdb"><span class="mu">${escapeHtml(categoryName(categoryIndex(p)))}</span><h2>${escapeHtml(p.name)}</h2>${p.tag?`<span class="mu">${escapeHtml(p.tag)}</span>`:''}<div class="pp lg"><b>${rupees(p.price)}</b>${off?`<s>${rupees(p.mrp)}</s><em class="sv">${off}% ${t('off')}</em>`:''}</div>${p.bulk?`<div class="tiers"><b>${t('bulk_t')}</b><div class="tr ${q<p.bq?'on':''}"><span>1–${p.bq-1}</span><b>${rupees(p.price)} ${t('each')}</b></div><div class="tr ${q>=p.bq?'on':''}"><span>${p.bq}+</span><b>${rupees(p.bulk)} ${t('each')}</b></div></div>`:''}<div class="spec"><div><span>${t('category')}</span><b>${escapeHtml(categoryName(categoryIndex(p)))}</b></div>${sz?`<div><span>${t('pack')}</span><b>${escapeHtml(sz)}</b></div>`:''}<div><span>${t('wa_ask')}</span><a class="wal" style="margin:0" href="${whatsappLink('Hi ONE ROOF, I want to know more about: '+p.name+' ('+rupees(p.price)+')')}" target="_blank" rel="noopener">${icon('wa',16,2)}${t('wa_btn')}</a></div><div><span>${t('avail')}</span><b class="${p.stock<1?'lo':p.stock<20?'lo':'g'}">${p.stock<1?t('sold_out'):p.stock<20?t('only_left',{n:p.stock}):t('in_stock')}</b></div></div></div>`;
  const foot=`<div class="pbar">${p.stock<1?`<div class="oos">${t('sold_out')}</div>`:`<div class="stp big"><button aria-label="Less" data-act="productSheetQty" data-args="${actionArgs(-1)}">${icon('minus',18,2.4)}</button><b>${q}</b><button aria-label="More" data-act="productSheetQty" data-args="${actionArgs(1)}">${icon('plus',18,2.4)}</button></div><button class="b bp grow" data-act="productSheetAdd">${inC?t('update_cart'):t('add_cart')} · ${rupees(u*q)}</button>`}</div>`;
  return [body,foot]
}

export function productSheetQty(d){
  const p=state.products.find(x=>x.id==ui.detailId);
  ui.detailQty=Math.max(1,Math.min(p.stock,ui.detailQty+d));
  setSheet(...productSheetHtml(p));
  const e=$('#md .pbar .stp b');
  if(e)e.classList.add('pop')
}

export function productSheetAdd(){
  state.cart[ui.detailId]=ui.detailQty;
  persistCart();
  haptic();
  closeSheet();
  rerender();
  toast(t('added'),1)
}
