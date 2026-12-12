/**
 * Admin bookings: list, search, status changes.
 */
import {adminSearch, bookingQtyText, ordersSegments, pageHead, refreshBookingList, shortDate} from './common.js';
import {icon} from '../assets.js';
import {toast} from '../components/toast.js';
import {actionArgs} from '../core/events.js';
import {state, ui} from '../core/state.js';
import {persistBookingStatus} from '../core/store.js';
import {escapeHtml, rupees} from '../core/util.js';
import {BOOKING_STATUSES} from '../data/constants.js';
import {formatDate} from '../i18n/index.js';
import {renderApp, rerender} from '../router.js';

export function bookingListHtml(){
  const q=ui.bookingQuery.trim().toLowerCase(),l=state.bookings.filter(b=>(ui.bookingFilter=='all'||b.st==ui.bookingFilter)&&(!q||(b.id+b.name+b.phone+b.en).toLowerCase().includes(q)));
  return l.length?l.map(b=>{
    const k=BOOKING_STATUSES.indexOf(b.st),x=ui.expandedOrder==b.id;
    return `<article class="cd oc"><button class="oh" aria-expanded="${x}" data-act="toggleOrderExpand" data-args="${actionArgs(b.id)}"><span><b>${escapeHtml(b.en)}</b> <span class="mu">${b.id}</span></span><b>${b.kind=='visit'?'Free':rupees(b.est)}</b><span class="mu">${escapeHtml(b.name)} · ${shortDate(b.date)}</span><span><span class="pill b${k}">${BOOKING_STATUSES[k]}</span></span></button>${x?`<div class="od"><div class="kv"><span>Date</span><b>${shortDate(b.date)}</b><span>Details</span><b>${bookingQtyText(b)}</b><span>Phone</span><b>${escapeHtml(b.phone)}</b><span>Site</span><b>${escapeHtml(b.addr)}</b>${b.notes?`<span>Note</span><b>${escapeHtml(b.notes)}</b>`:''}<span>Requested</span><b>${formatDate(b.t)}</b></div><div class="acts"><a class="b" href="tel:${escapeHtml(b.phone)}">${icon('phone',16)}Call</a><a class="b" href="https://wa.me/91${escapeHtml(b.phone)}">${icon('chat',16)}WhatsApp</a>${k<2?`<button class="b bp" data-act="setBookingStatus" data-args="${actionArgs(b.id,BOOKING_STATUSES[k+1])}">${k==0?'Confirm':'Mark done'}</button><button class="b bad" data-act="cancelBookingConfirm" data-args="${actionArgs(b.id)}">${ui.confirm=='b'+b.id?'Confirm cancel':'Cancel'}</button>`:''}</div></div>`:''}</article>`
  }).join(''):'<p class="mu pad">No bookings here yet.</p>'
}

export function bookingsAdminView(){
  const cnt=s=>s=='all'?state.bookings.length:state.bookings.filter(b=>b.st==s).length;
  return pageHead('Bookings','Workers, rentals and site visits')+ordersSegments(1)+adminSearch('Search booking, name or phone',ui.bookingQuery,'searchBookings')+`<div class="chs" style="padding:0 0 14px">${[['all','All'],...BOOKING_STATUSES.map(s=>[s,s])].map(([s,l])=>`<button class="ch ${ui.bookingFilter==s?'on':''}" data-act="setBookingFilter" data-args="${actionArgs(s)}">${l}<i>${cnt(s)}</i></button>`).join('')}</div><div id="bl">${bookingListHtml()}</div>`
}

export function setBookingStatus(id,s){
  const b=state.bookings.find(x=>x.id==id);
  b.st=s;
  persistBookingStatus(b);
  toast('Booking '+id+': '+s.toLowerCase(),1);
  rerender()
}

export function cancelBookingConfirm(id){
  if(ui.confirm!='b'+id){
    ui.confirm='b'+id;
    toast('Tap again to cancel this booking.');
    return rerender()
  }
  ui.confirm='';
  setBookingStatus(id,'Cancelled')
}

export function setBookingFilter(v){
  ui.bookingFilter=v;
  renderApp()
}

export function presetBookingFilter(v){ui.bookingFilter=v}

export function searchBookings(){
  ui.bookingQuery=this.value;
  refreshBookingList()
}
