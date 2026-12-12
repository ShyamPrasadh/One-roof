/**
 * The small toast message at the bottom of the screen.
 */
import {icon} from '../assets.js';
import {$, escapeHtml} from '../core/util.js';

export function toast(m,okI){
  const e=$('#t');
  e.innerHTML=(okI?icon('check',18,2.4):'')+'<span>'+escapeHtml(m)+'</span>';
  e.classList.add('on');
  clearTimeout(toast.h);
  toast.h=setTimeout(()=>e.classList.remove('on'),2400)
}
