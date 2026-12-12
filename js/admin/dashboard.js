/**
 * Admin dashboard: KPIs, charts, top lists.
 */
import {bookingQtyText, lastDays, pageHead, shortDate} from './common.js';
import {ratesEditor, shopDetailsCard} from './settings.js';
import {actionArgs} from '../core/events.js';
import {liveOrders, sumTotals} from '../core/selectors.js';
import {state, ui} from '../core/state.js';
import {escapeHtml, rupees} from '../core/util.js';
import {whatsappNumber} from '../core/whatsapp.js';
import {formatDate} from '../i18n/index.js';
import {renderApp, rerender} from '../router.js';

/* ---------- admin (English) ---------- */
export function topBy(l,k){
  const m={};
  l.forEach(o=>o.items.forEach(i=>{
    const x=m[i[k]]||(m[i[k]]={n:i[k],q:0,r:0});
    x.q+=i.q;
    x.r+=i.q*i.p
  }));
  return Object.values(m).sort((a,b)=>b.r-a.r)
}

export const horizontalBars=(r,u)=>{
  const m=Math.max(...r.map(x=>x.r),1);
  return r.length?r.map(x=>`<div class="hb"><div class="r2"><span>${escapeHtml(x.n)}</span><b>${rupees(x.r)}</b></div><i><u style="width:${Math.round(x.r/m*100)}%"></u></i><span class="mu">${x.q} ${u}</span></div>`).join(''):'<p class="mu" style="margin:0">Nothing to show yet.</p>'
};

export const inWindow=(l,n,off)=>{
  const e=new Date();
  e.setHours(23,59,59,999);
  const b=e.getTime()-off*n*864e5,a=b-n*864e5;
  return l.filter(o=>o.t>a&&o.t<=b)
},ordersInWindow=(n,off,all)=>inWindow(all?state.orders:liveOrders(),n,off);

export const rangeChips=()=>`<div class="chs" style="padding:0 0 14px">${[7,30,90].map(n=>`<button class="ch ${ui.rangeDays==n?'on':''}" data-act="setRangeDays" data-args="${actionArgs(n)}">${n} days</button>`).join('')}</div>`;
export const kpiTile=(ti,v,d,h)=>h?`<a class="k" href="${h}"><span class="mu">${ti}</span><b class="big">${v}</b>${d||''}</a>`:`<div class="k"><span class="mu">${ti}</span><b class="big">${v}</b>${d||''}</div>`,deltaBadge=(a,b)=>!a&&!b?'':b?`<em class="dl ${a>=b?'':'dn'}">${a>=b?'+':''}${Math.round((a-b)/b*100)}%</em>`:'<em class="dl">New</em>';

export function dashboardView(){
  const n=ui.rangeDays,c=ordersInWindow(n,0),p=ordersInWindow(n,1),ds=lastDays(n),v=ds.map(d=>liveOrders().filter(o=>new Date(o.t).toDateString()==d.toDateString()).reduce((a,o)=>a+o.total,0)),m=Math.max(...v,1);
  if(ui.selectedBar==null||ui.selectedBar>=n)ui.selectedBar=n-1;
  const nw=state.orders.filter(o=>o.st=='Placed').length,nb=state.bookings.filter(b=>b.st=='Requested').length,low=state.products.filter(x=>x.stock<20),pend=state.orders.filter(o=>o.st!='Delivered'&&o.st!='Cancelled').length,td=new Date();
  td.setHours(0,0,0,0);
  const up=state.bookings.filter(b=>b.st=='Confirmed'&&b.date>=td.getTime()).sort((a,b)=>a.date-b.date).slice(0,5);
  const stc=`<div class="cd"><h3>Shop WhatsApp number</h3><p class="mu" style="margin:-4px 0 10px">Customer orders and booking requests are sent to this number.</p><div class="g2" style="grid-template-columns:1fr auto"><input id="swa" inputmode="tel" maxlength="13" placeholder="98765 43210" value="${escapeHtml(state.settings.wa)}"><button class="b bp" data-act="saveWhatsApp">Save</button></div>${state.settings.wa?`<p class="mu" style="margin:8px 0 0">Orders go to +${escapeHtml(whatsappNumber())}</p>`:`<p class="mu" style="margin:8px 0 0;color:var(--bad)">Not set. Customers will pick the contact themselves.</p>`}</div>`;
  return pageHead('Overview',`Last ${n} days`)+rangeChips()+`<div class="kp">${kpiTile('Sales',rupees(sumTotals(c)),deltaBadge(sumTotals(c),sumTotals(p)))}${kpiTile('Orders',c.length,deltaBadge(c.length,p.length),'#admin-orders')}${kpiTile('New bookings',nb,'','#admin-bookings')}${kpiTile('To deliver',pend,'','#admin-orders')}</div><div class="cd"><div class="r2"><div><div class="mu">Sales</div><b class="big">${rupees(v[ui.selectedBar])}</b></div><span class="mu">${ds[ui.selectedBar].toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</span></div><div class="bars">${v.map((x,i)=>`<button class="bar ${i==ui.selectedBar?'on':''}" style="height:${Math.max(3,Math.round(x/m*100))}%" aria-label="${rupees(x)}" data-act="selectBar" data-args="${actionArgs(i)}"></button>`).join('')}</div><div class="r2 mu"><span>${formatDate(ds[0])}</span><span>${formatDate(ds[n-1])}</span></div></div><div class="cd"><h3>Needs attention</h3>${nw?`<div class="row"><span><b>${nw}</b> new order${nw>1?'s':''} to confirm</span><a class="b bp" href="#admin-orders" data-act="presetOrderFilter" data-args="${actionArgs('Placed')}">Review</a></div>`:''}${nb?`<div class="row"><span><b>${nb}</b> booking request${nb>1?'s':''} to call</span><a class="b bp" href="#admin-bookings" data-act="presetBookingFilter" data-args="${actionArgs('Requested')}">Review</a></div>`:''}${low.map(x=>`<div class="row"><span>${escapeHtml(x.name)} <span class="lo">${x.stock} left</span></span><button class="b" data-act="adjustStock" data-args="${actionArgs(x.id,50)}">Add 50</button></div>`).join('')}${!nw&&!nb&&!low.length?'<p class="mu" style="margin:0">All caught up.</p>':''}</div>${up.length?`<div class="cd"><h3>Upcoming site work</h3>${up.map(b=>`<div class="row"><span><b>${escapeHtml(b.en)}</b><br><span class="mu">${shortDate(b.date)} · ${escapeHtml(b.name)}</span></span><span class="mu">${bookingQtyText(b)}</span></div>`).join('')}</div>`:''}<div class="cd"><h3>Top products</h3>${horizontalBars(topBy(c,'name').slice(0,5),'sold')}</div>${stc}${shopDetailsCard()}${ratesEditor()}`
}

export function setRangeDays(n){
  ui.rangeDays=n;
  ui.selectedBar=null;
  renderApp()
}

export function selectBar(i){
  ui.selectedBar=i;
  rerender()
}
