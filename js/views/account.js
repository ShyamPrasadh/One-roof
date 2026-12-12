/**
 * Orders and bookings of the signed-in customer, and the profile page.
 */
import {icon} from '../assets.js';
import {segmentedControl} from '../components/segmented.js';
import {toast} from '../components/toast.js';
import {actionArgs} from '../core/events.js';
import {myBookings, myOrders} from '../core/selectors.js';
import {state, ui} from '../core/state.js';
import {persistUser} from '../core/store.js';
import {$, escapeHtml, rupees} from '../core/util.js';
import {orderMessage, whatsappLink} from '../core/whatsapp.js';
import {BOOKING_STATUSES, ORDER_STATUSES} from '../data/constants.js';
import {formatDate, serviceName, t} from '../i18n/index.js';
import {rerender} from '../router.js';
import {bookingDate, bookingQtyLabel} from './booking.js';

export function activityView(h){
  const isb=h=='bookings',mo=myOrders(),mb=myBookings(),sg=segmentedControl('mo',[['#orders',t('my_orders'),'bag'],['#bookings',t('bookings'),'calendar']],isb?1:0);
  if(!state.user.phone)return sg+`<div class="em">${icon('user',52,1.4)}<h2>${t('sign_in_see')}</h2><p class="mu">${t('signin_hint')}</p><a class="b bp" href="#profile">${t('sign_in')}</a></div>`;
  if(isb)return sg+'<div style="height:14px"></div>'+(mb.length?mb.map(b=>{
    const k=BOOKING_STATUSES.indexOf(b.st);
    return `<div class="cd"><div class="r2"><b>${escapeHtml(serviceName(b))}</b><span class="pill b${k}">${t('b_pill')[k]}</span></div><div class="mu">${bookingDate(b)} · ${bookingQtyLabel(b)}</div><div class="bn b${k}">${icon(k==0?'phone':k==3?'x':'check',16,2.2)}${t('b_note')[k]}</div><div class="r2" style="margin-top:10px"><span class="mu">${b.id}</span><b>${b.kind=='visit'?t('free'):rupees(b.est)}</b></div></div>`
  }).join(''):`<div class="em">${icon('calendar',52,1.4)}<h2>${t('no_bookings')}</h2><a class="b bp" href="#services">${t('see_services')}</a></div>`);
  return sg+'<div style="height:14px"></div>'+(mo.length?mo.map(o=>{
    const k=ORDER_STATUSES.indexOf(o.st);
    return `<div class="cd"><div class="r2"><b>${o.id}</b><span class="pill s${k}">${t('o_pill')[k]}</span></div><div class="mu">${formatDate(o.t)} · ${o.items.map(i=>escapeHtml(i.name)+' × '+i.q).join('; ')}</div>${k<4?`<div class="trk">${[0,1,2,3].map(j=>`<i class="${j<=k?'on':''}"></i>`).join('')}</div><div class="mu">${t('o_st')[k]}</div>`:''}<div class="r2" style="margin-top:8px"><span class="mu">${o.pay==='UPI on delivery'?t('upi'):t('cod')}</span><b>${rupees(o.total)}</b></div><a class="wal" href="${whatsappLink(orderMessage(o))}" target="_blank" rel="noopener">${icon('wa',16,2)}${t('wa_send')}</a></div>`
  }).join(''):`<div class="em">${icon('rec',52,1.4)}<h2>${t('no_orders')}</h2><a class="b bp" href="#home">${t('start_shopping')}</a></div>`)
}

export function replaySplash(){
  try{localStorage.removeItem('or_sp')}catch(e){}
  location.reload()
}

export function saveProfile(){
  const g=i=>$('#'+i).value.trim(),n=g('un'),p=g('up'),z=g('uz');
  if(!n||!/^\d{10}$/.test(p))return toast(t('need_name'));
  if(z&&!/^\d{6}$/.test(z))return toast(t('pin6'));
  state.user={name:n,phone:p,addr:g('ua'),pin:z};
  persistUser();
  toast(t('saved'),1);
  rerender()
}

export function logout(){
  if(ui.confirm!='lo'){
    ui.confirm='lo';
    toast(t('logout_again'));
    return rerender()
  }
  ui.confirm='';
  state.user={};
  persistUser();
  toast(t('logged_out'));
  location.hash=='#home'?rerender():location.hash='home'
}

export function profileView(){
  const u=state.user.phone;
  return `<h2 class="hh">${u?t('profile'):t('sign_in')}</h2><div class="cd">${u?`<div class="ph2"><div class="th av bg">${escapeHtml((state.user.name[0]||'?').toUpperCase())}</div><div><b>${escapeHtml(state.user.name)}</b><div class="mu">${escapeHtml(state.user.phone)}</div></div></div>`:`<p class="mu" style="margin:0">${t('signin_hint')}</p>`}</div><div class="cd"><h3>${t('language')}</h3><div class="chs in"><button class="ch ${state.lang=='en'?'on':''}" aria-pressed="${state.lang=='en'}" data-act="setLanguage" data-args="${actionArgs('en')}">English</button><button class="ch ${state.lang=='ta'?'on':''}" aria-pressed="${state.lang=='ta'}" data-act="setLanguage" data-args="${actionArgs('ta')}">தமிழ்</button></div></div><div class="cd flat"><button class="row" style="width:100%;border:0;background:none;padding:14px 0;font-weight:600" data-act="replaySplash"><span>${t('replay')}</span>${icon('chev',16)}</button></div><div class="cd"><h3>${t('acc')}</h3><div class="fr"><label>${t('name')}<input id="un" value="${escapeHtml(state.user.name)}" autocomplete="name"></label><label>${t('mobile')}<input id="up" inputmode="tel" maxlength="10" value="${escapeHtml(state.user.phone)}" autocomplete="tel"></label><label>${t('site_addr')}<input id="ua" value="${escapeHtml(state.user.addr)}"></label><label>${t('pincode')}<input id="uz" inputmode="numeric" maxlength="6" value="${escapeHtml(state.user.pin)}"></label><button class="b bp" data-act="saveProfile">${u?t('save_details'):t('cont')}</button></div></div>${u?`<div class="cd flat"><a class="row" href="#orders"><span>${t('orders_placed')}</span><b>${myOrders().length} ${icon('chev',16)}</b></a><a class="row" href="#bookings"><span>${t('bookings_made')}</span><b>${myBookings().length} ${icon('chev',16)}</b></a></div><div style="margin:0 16px 12px"><button class="b bad" style="width:100%" data-act="logout">${ui.confirm=='lo'?t('logout_again'):t('logout')}</button></div>`:''}<p class="fo"><a href="#admin">${t('store_admin')}</a></p>`
}
