/**
 * Admin orders: list, search, status changes.
 */
import {adminSearch, ordersSegments, pageHead, refreshOrderList} from './common.js';
import {icon} from '../assets.js';
import {toast} from '../components/toast.js';
import {actionArgs} from '../core/events.js';
import {state, ui} from '../core/state.js';
import {persistOrderStatus} from '../core/store.js';
import {escapeHtml, rupees} from '../core/util.js';
import {ORDER_STATUSES, ORDER_STATUS_LABELS} from '../data/constants.js';
import {formatDate} from '../i18n/index.js';
import {renderApp, rerender} from '../router.js';

export function toggleOrderExpand(id){
  ui.expandedOrder=ui.expandedOrder==id?'':id;
  rerender()
}

export function orderListHtml(){
  const q=ui.orderQuery.trim().toLowerCase(),l=state.orders.filter(o=>(ui.orderFilter=='all'||o.st==ui.orderFilter)&&(!q||(o.id+o.name+o.phone).toLowerCase().includes(q)));
  return l.length?l.map(o=>{
    const k=ORDER_STATUSES.indexOf(o.st),x=ui.expandedOrder==o.id;
    return `<article class="cd oc"><button class="oh" aria-expanded="${x}" data-act="toggleOrderExpand" data-args="${actionArgs(o.id)}"><span><b>${o.id}</b> <span class="mu">${formatDate(o.t)}</span></span><b>${rupees(o.total)}</b><span class="mu">${escapeHtml(o.name)}</span><span><span class="pill s${k}">${ORDER_STATUS_LABELS[k]}</span></span></button>${x?`<div class="od"><div>${o.items.map(i=>`<div class="r2"><span>${escapeHtml(i.name)} × ${i.q}</span><span>${rupees(i.p*i.q)}</span></div>`).join('')}</div><div class="mu">${escapeHtml(o.addr)}, ${escapeHtml(o.pin)}<br>${escapeHtml(o.pay)}${o.fee?', delivery '+rupees(o.fee):', free delivery'}</div><div class="acts"><a class="b" href="tel:${escapeHtml(o.phone)}">${icon('phone',16)}Call</a><a class="b" href="https://wa.me/91${escapeHtml(o.phone)}">${icon('chat',16)}WhatsApp</a>${k<3?`<button class="b bp" data-act="setOrderStatus" data-args="${actionArgs(o.id,ORDER_STATUSES[k+1])}">Mark ${ORDER_STATUS_LABELS[k+1].toLowerCase()}</button><button class="b bad" data-act="cancelOrderConfirm" data-args="${actionArgs(o.id)}">${ui.confirm=='c'+o.id?'Confirm cancel':'Cancel order'}</button>`:''}</div></div>`:''}</article>`
  }).join(''):'<p class="mu pad">No orders here yet.</p>'
}

export function ordersAdminView(){
  const cnt=s=>s=='all'?state.orders.length:state.orders.filter(o=>o.st==s).length;
  return pageHead('Orders','Confirm, pack and deliver')+ordersSegments(0)+adminSearch('Search order, name or phone',ui.orderQuery,'searchOrders')+`<div class="chs" style="padding:0 0 14px">${[['all','All'],...ORDER_STATUSES.map((s,i)=>[s,ORDER_STATUS_LABELS[i]])].map(([s,l])=>`<button class="ch ${ui.orderFilter==s?'on':''}" data-act="setOrderFilter" data-args="${actionArgs(s)}">${l}<i>${cnt(s)}</i></button>`).join('')}</div><div id="ol">${orderListHtml()}</div>`
}

export function cancelOrderConfirm(id){
  if(ui.confirm!='c'+id){
    ui.confirm='c'+id;
    toast('Tap again to cancel this order.');
    return rerender()
  }
  ui.confirm='';
  setOrderStatus(id,'Cancelled')
}

export function setOrderStatus(id,s){
  const o=state.orders.find(x=>x.id==id);
  if(s=='Cancelled')o.items.forEach(i=>{
    const p=state.products.find(x=>x.id==i.id);
    if(p)p.stock+=i.q
  });
  o.st=s;
  persistOrderStatus(o);
  toast('Order '+id+': '+ORDER_STATUS_LABELS[ORDER_STATUSES.indexOf(s)].toLowerCase(),1);
  rerender()
}

export function setOrderFilter(v){
  ui.orderFilter=v;
  renderApp()
}

export function presetOrderFilter(v){ui.orderFilter=v}

export function searchOrders(){
  ui.orderQuery=this.value;
  refreshOrderList()
}
