/**
 * Booking request sheet for a service.
 */
import {ILLUSTRATIONS, icon, serviceArt} from '../assets.js';
import {openSheet, setSheet} from '../components/sheet.js';
import {serviceColor, serviceStyle} from '../components/tiles.js';
import {toast} from '../components/toast.js';
import {actionArgs} from '../core/events.js';
import {state, ui} from '../core/state.js';
import {newBookingId, persistBooking, persistUser} from '../core/store.js';
import {escapeHtml, haptic, rupees} from '../core/util.js';
import {bookingMessage, whatsappLink} from '../core/whatsapp.js';
import {localeTag, serviceName, t} from '../i18n/index.js';
import {rerender} from '../router.js';

function nextEightDays(){
  return [...Array(8)].map((_,i)=>{
    const d=new Date();
    d.setHours(0,0,0,0);
    d.setDate(d.getDate()+i);
    return d
  })
}

const dayLabel=(d,i)=>i==0?t('today'):i==1?t('tomorrow'):d.toLocaleDateString(localeTag(),{weekday:'short'});
const bookingEstimate=b=>b.kind=='visit'?0:b.rate*b.q*b.d*(b.sl=='h'?.5:1);

export function openBooking(id){
  const s=state.services.find(x=>x.id==id);
  if(!s||!s.on)return;
  ui.bookingForm={id,kind:s.kind,rate:s.rate,q:1,d:1,dt:s.kind=='visit'?1:0,sl:s.kind=='visit'?'m':'f',name:state.user.name||'',phone:state.user.phone||'',addr:state.user.addr||'',notes:''};
  openSheet(...bookingSheetHtml(),bookingSheetHtml)
}

export function requestVisit(){
  const v=state.services.find(s=>s.kind=='visit'&&s.on);
  v?openBooking(v.id):location.hash='services'
}

function bookingSheetHtml(){
  const s=state.services.find(x=>x.id==ui.bookingForm.id),k=s.kind,ds=nextEightDays(),est=bookingEstimate(ui.bookingForm);
  const step=(lab,key,max)=>`<div class="fld inl"><span class="fl">${lab}</span><div class="stp big"><button aria-label="Less" data-act="bookingStep" data-args="${actionArgs(key,-1,max)}">${icon('minus',18,2.4)}</button><b>${ui.bookingForm[key]}</b><button aria-label="More" data-act="bookingStep" data-args="${actionArgs(key,1,max)}">${icon('plus',18,2.4)}</button></div></div>`;
  const opt=(v,lab)=>`<button class="ch ${ui.bookingForm.sl==v?'on':''}" aria-pressed="${ui.bookingForm.sl==v}" data-act="setBookingSlot" data-args="${actionArgs(v)}">${lab}</button>`;
  const body=`<div class="bban ${serviceColor(s)[2]}" style="${serviceStyle(s)}"><div class="bi${ILLUSTRATIONS[s.id]||s.img?' pic':''}">${ILLUSTRATIONS[s.id]||s.img?serviceArt(s):icon(s.ic,32,1.6)}</div><div><h2>${escapeHtml(serviceName(s))}</h2><span>${k=='visit'?t('free'):rupees(s.rate)+' '+t('per_day')}</span></div></div><div class="fld"><span class="fl">${t('date')}</span><div class="dts">${ds.map((d,i)=>k=='visit'&&i==0?'':`<button class="dc ${ui.bookingForm.dt==i?'on':''}" aria-pressed="${ui.bookingForm.dt==i}" data-act="setBookingDate" data-args="${actionArgs(i)}"><small>${dayLabel(d,i)}</small><b>${d.getDate()}</b></button>`).join('')}</div></div>${k=='worker'?step(t('n_workers'),'q',20)+step(t('n_days'),'d',30)+`<div class="fld"><span class="fl">${t('shift')}</span><div class="chs in">${opt('f',t('full_day'))}${opt('h',t('half_day'))}</div></div>`:''}${k=='rent'?step(t('n_units'),'q',10)+step(t('n_days'),'d',30):''}${k=='visit'?`<div class="fld"><span class="fl">${t('time')}</span><div class="chs in">${opt('m',t('morning'))}${opt('a',t('afternoon'))}</div></div>`:''}<div class="fld"><span class="fl">${t('contact')}</span><div class="fr"><input placeholder="${t('name')}" aria-label="${t('name')}" value="${escapeHtml(ui.bookingForm.name)}" data-input="setBookingField" data-args="${actionArgs('name')}" autocomplete="name"><input placeholder="${t('mobile')}" aria-label="${t('mobile')}" inputmode="tel" maxlength="10" value="${escapeHtml(ui.bookingForm.phone)}" data-input="setBookingField" data-args="${actionArgs('phone')}" autocomplete="tel"><input placeholder="${t('site_addr')}" aria-label="${t('site_addr')}" value="${escapeHtml(ui.bookingForm.addr)}" data-input="setBookingField" data-args="${actionArgs('addr')}"></div></div><div class="fld"><span class="fl">${t('notes')}</span><textarea rows="2" placeholder="${t('notes_ph')}" data-input="setBookingField" data-args="${actionArgs('notes')}">${escapeHtml(ui.bookingForm.notes)}</textarea></div>${k=='visit'?'':`<p class="mu nt">${t('est_note')}</p>`}`;
  const foot=`<div class="pbar"><div class="est"><span class="mu">${t('estimate')}</span><b>${k=='visit'?t('free'):rupees(est)}</b></div><button class="b bp grow" data-act="submitBooking">${t('send')}</button></div>`;
  return [body,foot]
}

function refreshBookingSheet(){setSheet(...bookingSheetHtml(),bookingSheetHtml)}

export function bookingStep(k,d,max){
  ui.bookingForm[k]=Math.max(1,Math.min(max,ui.bookingForm[k]+d));
  refreshBookingSheet();
  haptic()
}

export const bookingDate=b=>new Date(b.date).toLocaleDateString(localeTag(),{weekday:'short',day:'numeric',month:'short'}),bookingQtyLabel=b=>b.kind=='visit'?t(b.sl=='a'?'afternoon':'morning'):b.kind=='worker'?`${b.q} ${t(b.q==1?'worker_word':'workers_word')} × ${b.d} ${t(b.d==1?'day_word':'days_word')}${b.sl=='h'?' · '+t('half_day'):''}`:`${b.q} × ${b.d} ${t(b.d==1?'day_word':'days_word')}`;

export function submitBooking(){
  const s=state.services.find(x=>x.id==ui.bookingForm.id),n=ui.bookingForm.name.trim(),ph=ui.bookingForm.phone.trim(),ad=ui.bookingForm.addr.trim();
  if(!n||!/^\d{10}$/.test(ph)||!ad)return toast(t('bk_fields'));
  const b={id:newBookingId(state.bookings.length),t:Date.now(),sid:s.id,kind:s.kind,en:s.en,ta:s.ta,rate:s.rate,q:s.kind=='visit'?1:ui.bookingForm.q,d:s.kind=='visit'?1:ui.bookingForm.d,sl:ui.bookingForm.sl,date:nextEightDays()[ui.bookingForm.dt].getTime(),name:n,phone:ph,addr:ad,notes:ui.bookingForm.notes.trim(),st:'Requested'};
  b.est=bookingEstimate(b);
  state.bookings.unshift(b);
  persistBooking(b);
  state.user=Object.assign({},state.user,{name:n,phone:ph,addr:ad});
  persistUser();
  haptic();
  rerender();
  setSheet(`<div class="done"><div class="ck">${icon('check',40,2.6)}</div><h2>${t('sent')}</h2><p class="mu">${t('sent_s',{p:escapeHtml(ph)})}</p><div class="sum"><b>${escapeHtml(serviceName(b))}</b><span class="mu">${bookingDate(b)} · ${bookingQtyLabel(b)}</span><span class="mu">${b.id}</span></div></div>`,`<div class="pbar"><button class="b grow" data-act="closeSheet">${t('done')}</button><button class="b bp grow" data-act="closeSheetThen" data-args="${actionArgs('bookings')}">${t('view_bookings')}</button></div><div class="pbar" style="border-top:0;padding-top:0"><a class="b wa grow" href="${whatsappLink(bookingMessage(b))}" target="_blank" rel="noopener">${icon('wa',20,2)}${t('wa_send')}</a></div>`)
}

export function setBookingSlot(v){
  ui.bookingForm.sl=v;
  refreshBookingSheet()
}

export function setBookingDate(i){
  ui.bookingForm.dt=i;
  refreshBookingSheet()
}

export function setBookingField(key){ui.bookingForm[key]=this.value}
