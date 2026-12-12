/**
 * Shop facts derived from settings: opening hours, open / closed status, phone and map links, rate labels.
 */
import {state} from './state.js';
import {t} from '../i18n/index.js';

export const parseHM=x=>{
  const m=/^(\d{1,2}):(\d{2})$/.exec(x||'');
  return m?+m[1]*60+ +m[2]:null
},
 formatTime12=x=>{
  const v=parseHM(x);
  if(v==null)return x||'';
  let h=Math.floor(v/60),mi=v%60,ap=h<12?'am':'pm';
  h=h%12||12;
  return h+(mi?':'+String(mi).padStart(2,'0'):'')+' '+ap
},
 telUrl=()=>{
  const d=String(state.settings.ph||state.settings.wa||'').replace(/\D/g,'');
  return d?'tel:+'+(d.length==10?'91'+d:d):''
},
 mapUrl=()=>state.settings.map&&/^https?:/i.test(state.settings.map)?state.settings.map:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(((state.settings.nm||'ONE ROOF')+' '+(state.settings.ad||'')).trim()),
 rateName=r=>state.lang=='ta'&&r.ta?r.ta:r.en, rateUnit=r=>state.lang=='ta'&&r.ut?r.ut:(r.ue||'');

export function shopStatus(){
  const n=new Date();
  if(state.settings.off!==''&&state.settings.off!=null&&+state.settings.off===n.getDay())return{o:0,s:t('sh_off_today')};
  const a=parseHM(state.settings.o1),b=parseHM(state.settings.o2);
  if(a==null||b==null)return{o:1,s:''};
  const m=n.getHours()*60+n.getMinutes();
  return m>=a&&m<b?{o:1,s:t('sh_closes',{x:formatTime12(state.settings.o2)})}:{o:0,s:t('sh_opens',{x:formatTime12(state.settings.o1)})}
}
