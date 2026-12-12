/**
 * WhatsApp number handling and the pre-filled order / booking messages.
 */
import {bookingQtyText} from '../admin/common.js';
import {state} from './state.js';
import {rupees} from './util.js';

export const whatsappNumber=()=>{
  const d=String(state.settings.wa||'').replace(/\D/g,'');
  return d.length==10?'91'+d:d
},whatsappLink=m=>`https://wa.me/${whatsappNumber()}?text=${encodeURIComponent(m)}`;

export const orderMessage=o=>['*New order – ONE ROOF*','Order: '+o.id,'Name: '+o.name,'Phone: '+o.phone,'Site: '+o.addr+(o.pin?', '+o.pin:''),'','*Items*',...o.items.map(i=>`• ${i.name} × ${i.q} = ${rupees(i.p*i.q)}`),'','Delivery: '+(o.fee?rupees(o.fee):'Free'),'*Total: '+rupees(o.total)+'*','Payment: '+o.pay].join('\n');
export const bookingMessage=b=>['*New booking request – ONE ROOF*','Request: '+b.id,'Service: '+b.en,'Date: '+new Date(b.date).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}),'Details: '+bookingQtyText(b),'Name: '+b.name,'Phone: '+b.phone,'Site: '+b.addr,b.notes?'Note: '+b.notes:'',b.kind=='visit'?'Estimate: Free':'Estimate: '+rupees(b.est)].filter(Boolean).join('\n');
