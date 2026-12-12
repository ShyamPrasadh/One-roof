/**
 * Cart page, checkout, order creation and the WhatsApp hand-off sheet.
 */
import {icon} from '../assets.js';
import {openSheet} from '../components/sheet.js';
import {productThumb} from '../components/tiles.js';
import {toast} from '../components/toast.js';
import {actionArgs} from '../core/events.js';
import {unitPrice} from '../core/selectors.js';
import {state} from '../core/state.js';
import {newOrderId, persistCart, persistOrder, persistUser} from '../core/store.js';
import {$, escapeHtml, haptic, rupees} from '../core/util.js';
import {orderMessage, whatsappLink} from '../core/whatsapp.js';
import {t} from '../i18n/index.js';
import {rerender} from '../router.js';

export function cartView(){
  const it=Object.keys(state.cart).map(id=>state.products.find(p=>p.id==id)).filter(Boolean);
  if(!it.length)return `<div class="em">${icon('cart',52,1.4)}<h2>${t('cart_empty')}</h2><p class="mu">${t('cart_empty_s')}</p><a class="b bp" href="#home">${t('browse')}</a></div>`;
  const sub=it.reduce((a,p)=>a+unitPrice(p,state.cart[p.id])*state.cart[p.id],0),fee=sub>=1000?0:60,sv=it.reduce((a,p)=>a+Math.max(0,p.mrp-unitPrice(p,state.cart[p.id]))*state.cart[p.id],0);
  return `<h2 class="hh">${t('your_cart')}</h2>${fee?`<div class="fd">${t('free_more',{x:rupees(1000-sub)})}<i><u style="width:${Math.min(100,Math.round(sub/10))}%"></u></i></div>`:`<div class="fd ok">${t('free_ok')}</div>`}<div class="cd">${it.map(p=>`<div class="ci">${productThumb(p)}<div><b>${escapeHtml(p.name)}</b><div class="mu">${rupees(unitPrice(p,state.cart[p.id]))} ${t('each')}${p.bulk&&state.cart[p.id]>=p.bq?', '+t('bulk_applied'):''}</div></div><div class="rt2"><div class="stp sm" data-q="${p.id}"><button aria-label="Less" data-act="changeCartQty" data-args="${actionArgs(p.id,-1)}">${icon('minus',14,2.4)}</button><b>${state.cart[p.id]}</b><button aria-label="More" data-act="changeCartQty" data-args="${actionArgs(p.id,1)}">${icon('plus',14,2.4)}</button></div><b>${rupees(unitPrice(p,state.cart[p.id])*state.cart[p.id])}</b></div></div>`).join('')}</div><div class="cd bill"><span>${t('item_total')}</span><span>${rupees(sub)}</span>${sv>0?`<span>${t('you_save')}</span><span class="g">${rupees(sv)}</span>`:''}<span>${t('delivery_fee')}</span><span>${fee?rupees(fee):t('free')}</span><b>${t('to_pay')}</b><b>${rupees(sub+fee)}</b></div><div class="cd"><h3>${t('delivery_details')}</h3><div class="fr"><input id="nm" placeholder="${t('name')}" aria-label="${t('name')}" value="${escapeHtml(state.user.name)}" autocomplete="name"><input id="cp" placeholder="${t('mobile')}" aria-label="${t('mobile')}" inputmode="tel" maxlength="10" value="${escapeHtml(state.user.phone)}" autocomplete="tel"><input id="ca" placeholder="${t('site_addr')}" aria-label="${t('site_addr')}" value="${escapeHtml(state.user.addr)}"><input id="cz" placeholder="${t('pincode')}" aria-label="${t('pincode')}" inputmode="numeric" maxlength="6" value="${escapeHtml(state.user.pin)}"><select id="cy" aria-label="Payment"><option value="Cash on delivery">${t('cod')}</option><option value="UPI on delivery">${t('upi')}</option></select></div></div><div class="pob"><div><b>${rupees(sub+fee)}</b><span class="mu">${t('to_pay')}</span></div><button class="b wa" data-act="orderViaWhatsApp" aria-label="${t('wa_send')}">${icon('wa',20,2)}<span>${t('wa_btn')}</span></button><button class="b bp" data-act="placeOrder">${t('place_order')}</button></div>`
}

function whatsappSheet(url,sk,after){
  const f=()=>[`<div class="done"><div class="ck wa-ck">${icon('wa',42,2)}</div><h2>${t('wa_title')}</h2><p class="mu">${t(sk)}</p></div>`,`<div class="pbar"><button class="b grow" data-act="closeSheetThen" data-args="${actionArgs(after)}">${t('later')}</button><a class="b wa grow" href="${url}" target="_blank" rel="noopener" data-act="closeSheetThen" data-args="${actionArgs(after,400)}">${icon('wa',20,2)}${t('open_wa')}</a></div>`];
  openSheet(...f(),f)
}

export function orderViaWhatsApp(){
  const o=createOrder();
  if(!o)return;
  rerender();
  whatsappSheet(whatsappLink(orderMessage(o)),'wa_sub','orders')
}

export function placeOrder(){
  if(createOrder()){
    toast(t('order_placed'),1);
    location.hash='orders'
  }
}

function createOrder(){
  const g=i=>$('#'+i).value.trim(),n=g('nm'),ph=g('cp'),ad=g('ca'),z=g('cz');
  if(!n||!/^\d{10}$/.test(ph)||!ad||!/^\d{6}$/.test(z)){
    toast(t('req_fields'));
    return null
  }
  const it=Object.keys(state.cart).map(id=>{
    const p=state.products.find(x=>x.id==id);
    return p&&{id,name:p.name,cat:p.cat,q:state.cart[id],p:unitPrice(p,state.cart[id])}
  }).filter(Boolean),sub=it.reduce((a,i)=>a+i.p*i.q,0),fee=sub>=1000?0:60;
  it.forEach(i=>state.products.find(p=>p.id==i.id).stock-=i.q);
  state.orders.unshift({id:newOrderId(state.orders.length),t:Date.now(),name:n,phone:ph,addr:ad,pin:z,pay:g('cy'),items:it,sub,fee,total:sub+fee,st:'Placed'});
  state.user={name:n,phone:ph,addr:ad,pin:z};
  state.cart={};
  persistOrder(state.orders[0]);
  persistUser();
  persistCart();
  haptic();
  return state.orders[0]
}
