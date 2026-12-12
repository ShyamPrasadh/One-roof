/**
 * Pieces shared by several admin pages: page heading, search box, section tabs and list refreshers.
 */
import {bookingListHtml} from './bookings.js';
import {customerListHtml} from './customers.js';
import {orderListHtml} from './orders.js';
import {productListHtml} from './products.js';
import {icon} from '../assets.js';
import {segmentedControl} from '../components/segmented.js';
import {state} from '../core/state.js';
import {$, escapeHtml} from '../core/util.js';

export const pageHead=(ti,s,a='')=>`<div class="ph"><div><h1>${ti}</h1><p class="mu">${s}</p></div><div>${a}</div></div>`,lastDays=n=>[...Array(n)].map((_,i)=>{
  const d=new Date();
  d.setHours(0,0,0,0);
  d.setDate(d.getDate()-(n-1)+i);
  return d
});

export const bookingQtyText=b=>b.kind=='visit'?(b.sl=='a'?'Afternoon':'Morning'):b.kind=='worker'?`${b.q} worker${b.q>1?'s':''} × ${b.d} day${b.d>1?'s':''}${b.sl=='h'?', half day':''}`:`${b.q} × ${b.d} day${b.d>1?'s':''}`,shortDate=x=>new Date(x).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
export const adminSearch=(ph,v,action)=>`<label class="sb" style="margin-bottom:10px">${icon('search',18)}<input placeholder="${ph}" value="${escapeHtml(v)}" data-input="${action}"></label>`;
export const ordersSegments=i=>segmentedControl('ao',[['#admin-orders','Orders','rec',state.orders.filter(o=>o.st=='Placed').length||''],['#admin-bookings','Bookings','calendar',state.bookings.filter(b=>b.st=='Requested').length||'']],i);
export const refreshOrderList=()=>$('#ol').innerHTML=orderListHtml(),refreshBookingList=()=>$('#bl').innerHTML=bookingListHtml(),refreshProductList=()=>$('#pl').innerHTML=productListHtml(),refreshCustomerList=()=>$('#cl').innerHTML=customerListHtml();
export const catalogSegments=i=>segmentedControl('ac',[['#admin-products','Products','box'],['#admin-services','Services','helmet']],i);
