/**
 * Shop details, daily rates and WhatsApp number editors.
 */
import {shortDate} from './common.js';
import {icon} from '../assets.js';
import {toast} from '../components/toast.js';
import {actionArgs} from '../core/events.js';
import {state, ui} from '../core/state.js';
import {persistSettings} from '../core/store.js';
import {$, escapeHtml, todayIso} from '../core/util.js';
import {t} from '../i18n/index.js';
import {rerender} from '../router.js';

export function shopDetailsCard(){
  const dd=['sh_sun','sh_mon','sh_tue','sh_wed','sh_thu','sh_fri','sh_sat'];
  return `<div class="cd"><h3>Shop details</h3><p class="mu" style="margin:-4px 0 10px">Shown to customers on the home screen, with call and directions buttons.</p>
 <label class="fl">Shop name<input id="shnm" value="${escapeHtml(state.settings.nm)}" placeholder="ONE ROOF"></label>
 <label class="fl">Address<input id="shad" value="${escapeHtml(state.settings.ad)}" placeholder="Main Road, Thammampatti"></label>
 <label class="fl">Phone for calls<input id="shph" inputmode="tel" maxlength="13" value="${escapeHtml(state.settings.ph)}" placeholder="${escapeHtml(state.settings.wa)||'98765 43210'}"></label>
 <label class="fl">Google Maps link <span class="mu">(optional \u2014 built from the address if blank)</span><input id="shmap" value="${escapeHtml(state.settings.map)}" placeholder="https://maps.app.goo.gl/..."></label>
 <div class="g2"><label class="fl">Opens<input id="sho1" type="time" value="${escapeHtml(state.settings.o1)}"></label><label class="fl">Closes<input id="sho2" type="time" value="${escapeHtml(state.settings.o2)}"></label></div>
 <label class="fl">Weekly off<select id="shoff">${['',0,1,2,3,4,5,6].map(v=>`<option value="${v}" ${String(state.settings.off)===String(v)?'selected':''}>${v===''?'No weekly off':t(dd[v])}</option>`).join('')}</select></label>
 <button class="b bp" style="margin-top:12px" data-act="saveShopDetails">Save shop details</button></div>`
}

export function saveShopDetails(){
  const g=i=>{
    const e=$('#'+i);
    return e?e.value.trim():''
  };
  state.settings.nm=g('shnm')||'ONE ROOF';
  state.settings.ad=g('shad');
  state.settings.map=g('shmap');
  state.settings.ph=g('shph').replace(/\D/g,'');
  state.settings.o1=g('sho1');
  state.settings.o2=g('sho2');
  state.settings.off=g('shoff');
  persistSettings();
  toast('Shop details saved',1);
  rerender()
}

export function ratesEditor(){
  const rows=ui.rateDraft||state.settings.rt||[];
  return `<div class="cd" id="rtb"><h3>Today's rates</h3><p class="mu" style="margin:-4px 0 10px">Shown at the top of the customer home screen. Update them whenever the market moves \u2014 the arrow compares against the last saved price.</p>
 ${rows.map((r,i)=>`<div class="rrow" data-id="${escapeHtml(r.id)}"><input value="${escapeHtml(r.en)}" placeholder="Material" aria-label="Material"><input value="${escapeHtml(r.ue)}" placeholder="per bag" aria-label="Unit"><input inputmode="numeric" value="${r.p||''}" placeholder="0" aria-label="Rate"><button class="ib" aria-label="Remove" data-act="removeRateRow" data-args="${actionArgs(i)}">${icon('trash',16,1.8)}</button></div>`).join('')}
 <div class="rbtn"><button class="b" data-act="addRateRow">${icon('plus',16,2.2)} Add rate</button><button class="b bp" data-act="saveRates">Save rates</button></div>
 ${state.settings.rd?`<p class="mu" style="margin:10px 0 0">Last updated ${shortDate(state.settings.rd+'T00:00:00')}</p>`:''}</div>`
}

function readRateRows(){
  const rows=[].slice.call(document.querySelectorAll('#rtb .rrow'));
  if(!rows.length)return ui.rateDraft||state.settings.rt||[];
  return rows.map(function(r){
    const q=r.querySelectorAll('input'),o=(state.settings.rt||[]).filter(x=>x.id==r.dataset.id)[0]||{};
    return{id:r.dataset.id,en:q[0].value.trim(),ta:o.ta||'',ue:q[1].value.trim(),ut:o.ut||'',p:Math.max(0,Math.round(+String(q[2].value).replace(/[^\d.]/g,'')||0))}
  })
}

export function addRateRow(){
  ui.rateDraft=readRateRows();
  ui.rateDraft.push({id:'r'+Date.now().toString(36),en:'',ta:'',ue:'',ut:'',p:0});
  rerender()
}

export function removeRateRow(i){
  ui.rateDraft=readRateRows();
  ui.rateDraft.splice(i,1);
  rerender()
}

export function saveRates(){
  const g=readRateRows(),old=state.settings.rt||[];
  state.settings.rt=g.map(function(r){
    const o=old.filter(x=>x.id==r.id)[0];
    r.pv=o?(o.p!=r.p?o.p:(o.pv!=null?o.pv:r.p)):r.p;
    return r
  });
  state.settings.rd=todayIso();
  ui.rateDraft=null;
  persistSettings();
  toast('Rates updated',1);
  rerender()
}

export function saveWhatsApp(){
  const v=$('#swa').value.replace(/\D/g,'');
  if(v&&!(v.length==10||(v.length==12&&v.startsWith('91')))){
    toast('Enter a 10-digit mobile number.');
    return
  }
  state.settings.wa=v;
  persistSettings();
  toast(v?'WhatsApp number saved':'WhatsApp number removed',1);
  rerender()
}
