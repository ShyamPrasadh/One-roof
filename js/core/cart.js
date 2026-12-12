/**
 * Cart quantity changes.
 */
import {state} from './state.js';
import {persistCart} from './store.js';
import {haptic} from './util.js';
import {rerender} from '../router.js';

export function changeCartQty(id,d){
  const p=state.products.find(x=>x.id==id),q=Math.min(p.stock,(state.cart[id]||0)+d);
  q>0?state.cart[id]=q:delete state.cart[id];
  persistCart();
  if(d>0)haptic();
  rerender();
  const e=document.querySelector(`[data-q="${id}"] b`);
  if(e)e.classList.add('pop')
}
