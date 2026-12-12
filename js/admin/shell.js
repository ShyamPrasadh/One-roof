/**
 * Admin layout (sidebar / bottom tabs).
 */
import {signOutIcon, signOutLink} from './auth.js';
import {LOGO_HTML, icon} from '../assets.js';
import {state} from '../core/state.js';

export function adminShell(h,body){
  const act=h=='admin-bookings'?'admin-orders':h=='admin-services'?'admin-products':h,T2=[['admin','Overview','home'],['admin-orders','Orders','rec'],['admin-products','Catalog','box'],['admin-customers','Customers','users'],['admin-reports','Reports','chart']],nw=state.orders.filter(o=>o.st=='Placed').length+state.bookings.filter(b=>b.st=='Requested').length,
lk=T2.map(x=>`<a href="#${x[0]}" class="${x[0]==act?'on':''}">${icon(x[2],20)}<span>${x[1]}</span>${x[0]=='admin-orders'&&nw?`<em>${nw}</em>`:''}</a>`).join('');
  return `<div class="ad"><aside class="sd"><a href="#admin">${LOGO_HTML}</a><nav>${lk}</nav><a class="vs" href="#home">${icon('store',18)}View store</a>${signOutLink()}</aside><div class="am"><div class="mt"><a href="#admin">${LOGO_HTML}</a><a class="ib" href="#home" aria-label="View store">${icon('store',22)}</a>${signOutIcon()}</div>${body}</div><nav class="tabs" aria-label="Admin">${lk}</nav></div>`
}
