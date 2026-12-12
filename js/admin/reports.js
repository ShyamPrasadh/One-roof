/**
 * Admin reports page.
 */
import {pageHead} from './common.js';
import {horizontalBars, inWindow, kpiTile, ordersInWindow, rangeChips, topBy} from './dashboard.js';
import {sumTotals} from '../core/selectors.js';
import {state, ui} from '../core/state.js';
import {rupees} from '../core/util.js';
import {ORDER_STATUSES, ORDER_STATUS_LABELS} from '../data/constants.js';

export function reportsView(){
  const n=ui.rangeDays,l=ordersInWindow(n,0),all=ordersInWindow(n,0,true),bl=inWindow(state.bookings,n,0).filter(b=>b.st!='Cancelled'),pay={},bs={};
  l.forEach(o=>{
    const x=pay[o.pay]||(pay[o.pay]={n:o.pay,q:0,r:0});
    x.q++;
    x.r+=o.total
  });
  bl.forEach(b=>{
    const x=bs[b.en]||(bs[b.en]={n:b.en,q:0,r:0});
    x.q++;
    x.r+=b.est
  });
  return pageHead('Reports',`Last ${n} days`)+rangeChips()+`<div class="kp">${kpiTile('Sales',rupees(sumTotals(l)))}${kpiTile('Orders',l.length)}${kpiTile('Average order',rupees(l.length?sumTotals(l)/l.length:0))}${kpiTile('Bookings',bl.length)}</div><div class="cd"><h3>By category</h3>${horizontalBars(topBy(l,'cat'),'sold')}</div><div class="cd"><h3>By product</h3>${horizontalBars(topBy(l,'name').slice(0,8),'sold')}</div><div class="cd"><h3>Bookings by service (estimated value)</h3>${horizontalBars(Object.values(bs).sort((a,b)=>b.r-a.r||b.q-a.q),'bookings')}</div><div class="cd"><h3>By payment mode</h3>${horizontalBars(Object.values(pay),'orders')}</div><div class="cd"><h3>Order status</h3>${ORDER_STATUSES.map((s,i)=>`<div class="row"><span class="pill s${i}">${ORDER_STATUS_LABELS[i]}</span><b>${all.filter(o=>o.st==s).length}</b></div>`).join('')}</div>`
}
