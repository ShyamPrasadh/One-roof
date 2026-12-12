/**
 * Admin customers list (built from orders and bookings).
 */
import {adminSearch, pageHead, refreshCustomerList} from './common.js';
import {icon} from '../assets.js';
import {state, ui} from '../core/state.js';
import {escapeHtml, rupees} from '../core/util.js';
import {formatDate} from '../i18n/index.js';

function customerData(){
  const m={},f=(ph,nm,tt)=>{
    const c=m[ph]||(m[ph]={name:nm,phone:ph,n:0,b:0,s:0,t:0});
    c.t=Math.max(c.t,tt);
    c.name=nm;
    return c
  };
  state.orders.forEach(o=>{
    const c=f(o.phone,o.name,o.t);
    c.n++;
    if(o.st!='Cancelled')c.s+=o.total
  });
  state.bookings.forEach(b=>{
    const c=f(b.phone,b.name,b.t);
    c.b++
  });
  return Object.values(m).sort((a,b)=>b.s-a.s||b.t-a.t)
}

export function customerListHtml(){
  const q=ui.customerQuery.trim().toLowerCase(),l=customerData().filter(c=>!q||(c.name+c.phone).toLowerCase().includes(q));
  return l.length?l.map(c=>`<div class="pr2"><div class="th av">${escapeHtml((c.name[0]||'?').toUpperCase())}</div><div class="pn"><b>${escapeHtml(c.name)}</b><span class="mu">${escapeHtml(c.phone)} · ${c.n} order${c.n==1?'':'s'}, ${c.b} booking${c.b==1?'':'s'} · last ${formatDate(c.t)}</span></div><div class="ctl"><b>${rupees(c.s)}</b><a class="ib" href="tel:${escapeHtml(c.phone)}" aria-label="Call">${icon('phone',18)}</a><a class="ib" href="https://wa.me/91${escapeHtml(c.phone)}" aria-label="WhatsApp">${icon('chat',18)}</a></div></div>`).join(''):'<p class="mu pad">Customers appear after their first order or booking.</p>'
}

export const customersAdminView=()=>pageHead('Customers',`${customerData().length} customers`)+adminSearch('Search name or phone',ui.customerQuery,'searchCustomers')+`<div id="cl" class="cd flat">${customerListHtml()}</div>`;

export function searchCustomers(){
  ui.customerQuery=this.value;
  refreshCustomerList()
}
