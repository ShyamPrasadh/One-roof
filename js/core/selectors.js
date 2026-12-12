/**
 * Read-only questions about the data: price for a quantity, live orders, visible products, totals, the signed-in customer's own orders and bookings.
 */
import {state} from './state.js';
import {CATEGORIES} from '../data/constants.js';
export const unitPrice=(p,q)=>p.bulk&&q>=p.bq?p.bulk:p.price,liveOrders=()=>state.orders.filter(o=>o.st!='Cancelled'),visibleProducts=()=>state.products.filter(p=>!p.hide),categoryIndex=p=>Math.max(0,CATEGORIES.indexOf(p.cat)),sumTotals=l=>l.reduce((a,o)=>a+o.total,0),packSize=p=>(p.name.match(/\b\d+(\.\d+)?\s?(kg|g|m|inch|mm|ft)\b/i)||[''])[0];
export const myOrders=()=>state.user.phone?state.orders.filter(o=>o.phone==state.user.phone):[],myBookings=()=>state.user.phone?state.bookings.filter(b=>b.phone==state.user.phone):[];
