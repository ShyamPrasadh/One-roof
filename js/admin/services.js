/**
 * Admin services: list, availability, add, edit, delete.
 */
import {catalogSegments, pageHead} from './common.js';
import {ILLUSTRATIONS, icon, servicePhoto} from '../assets.js';
import {closeSheet, openSheet} from '../components/sheet.js';
import {serviceTint} from '../components/tiles.js';
import {toast} from '../components/toast.js';
import {actionArgs} from '../core/events.js';
import {state, ui} from '../core/state.js';
import {persistService, removeService} from '../core/store.js';
import {$, escapeHtml, rupees} from '../core/util.js';
import {SERVICE_ICON_CHOICES} from '../data/constants.js';
import {renderApp, rerender} from '../router.js';

function serviceListHtml(){
  return [['worker','Workers'],['rent','Equipment rental'],['visit','Site visit']].map(([k,l])=>{
    const a=state.services.filter(s=>s.kind==k);
    return a.length?`<h3 class="gh">${l}</h3><div class="cd flat">${a.map(s=>`<div class="pr2"><div class="th${ILLUSTRATIONS[s.id]&&!servicePhoto(s)?' pic':''}" style="${serviceTint(s)}">${servicePhoto(s)?`<img src="${servicePhoto(s)}" alt="" style="object-fit:cover">`:ILLUSTRATIONS[s.id]||icon(s.ic,22,1.7)}</div><div class="pn"><b>${escapeHtml(s.en)}</b><span class="mu">${escapeHtml(s.ta)} · ${s.kind=='visit'?'Free':rupees(s.rate)+' / day'}${s.on?'':', not available'}</span></div><div class="ctl"><button class="sw ${s.on?'on':''}" role="switch" aria-checked="${s.on}" aria-label="Available" data-act="toggleServiceAvailable" data-args="${actionArgs(s.id)}"><i></i></button><button class="ib" aria-label="Edit" data-act="serviceForm" data-args="${actionArgs(s.id)}">${icon('pencil',18)}</button><button class="ib bad" aria-label="Delete" data-act="deleteService" data-args="${actionArgs(s.id)}">${ui.confirm=='s'+s.id?'<small>Sure?</small>':icon('trash',18)}</button></div></div>`).join('')}</div>`:''
  }).join('')
}

export function servicesAdminView(){
  return pageHead('Catalog',`${state.services.length} services · switch marks available`,`<button class="b bp" data-act="serviceForm">${icon('plus',18,2.4)}Add service</button>`)+catalogSegments(1)+serviceListHtml()
}

export function toggleServiceAvailable(id){
  const s=state.services.find(x=>x.id==id);
  s.on=!s.on;
  persistService(s);
  toast(s.on?'Available to book':'Marked not available',1);
  rerender()
}

export function deleteService(id){
  if(ui.confirm!='s'+id){
    ui.confirm='s'+id;
    toast('Tap again to delete.');
    return rerender()
  }
  state.services=state.services.filter(s=>s.id!=id);
  ui.confirm='';
  removeService(id);
  toast('Service deleted');
  rerender()
}

export function serviceForm(id){
  const e=id?state.services.find(s=>s.id==id):{kind:'worker',ic:'trowel',on:true};
  ui.editing=e;
  ui.draftImage=e.img||'';
  openSheet(`<h2 style="margin:0 0 14px">${e.id?'Edit service':'New service'}</h2><div class="fr"><label>Type<select id="sk">${[['worker','Worker'],['rent','Equipment rental'],['visit','Site visit']].map(([v,l])=>`<option value="${v}" ${e.kind==v?'selected':''}>${l}</option>`).join('')}</select></label><label>Name (English)<input id="se" value="${escapeHtml(e.en)}" placeholder="Mason"></label><label>Name (Tamil)<input id="st" value="${escapeHtml(e.ta)}" placeholder="கொத்தனார்"></label><label>What they do (English)<input id="sde" value="${escapeHtml(e.den)}" placeholder="Brickwork, plastering and tiling"></label><label>What they do (Tamil)<input id="sdt" value="${escapeHtml(e.dta)}" placeholder="செங்கல் வேலை, பூச்சு"></label><label>Rate per day (₹)<input id="sr" type="number" inputmode="decimal" value="${e.rate??''}" placeholder="0 for free"></label><label>Icon</label><div class="chs in">${SERVICE_ICON_CHOICES.map(k=>`<button class="ch ${e.ic==k?'on':''}" aria-label="${k}" data-act="pickServiceIcon" data-args="${actionArgs(k)}">${icon(k,18)}</button>`).join('')}</div><div class="ph2"><div class="th" id="pv" style="background:var(--brt);color:var(--br)">${e.img?`<img src="${e.img}" alt="" style="object-fit:cover">`:icon(e.ic||'box',22)}</div><label class="b">Upload photo<input type="file" accept="image/*" hidden data-change="pickImage"></label></div></div><p class="err" id="er"></p>`,`<div class="pbar"><button class="b grow" data-act="closeSheet">Cancel</button><button class="b bp grow" data-act="saveService">${e.id?'Save changes':'Add service'}</button></div>`)
}

export function saveService(){
  const g=i=>$('#'+i).value.trim(),en=g('se'),k=g('sk'),r=+g('sr')||0;
  if(!en){
    $('#er').textContent='Add a name in English.';
    return
  }
  if(k!='visit'&&!(r>0)){
    $('#er').textContent='Add a rate per day.';
    return
  }
  const d={kind:k,en,ta:g('st')||en,den:g('sde'),dta:g('sdt'),rate:k=='visit'?0:r,ic:ui.editing.ic||'box',img:ui.draftImage},ed=ui.editing&&ui.editing.id;
  const row=ed?Object.assign(state.services.find(s=>s.id==ui.editing.id),d):Object.assign({id:'s'+Date.now().toString(36),on:true},d);
  if(!ed)state.services.push(row);
  persistService(row);
  toast(ed?'Changes saved':'Service added',1);
  closeSheet();
  renderApp()
}

export function pickServiceIcon(k){
  ui.editing.ic=k;
  this.parentNode.querySelectorAll('.ch').forEach(b=>b.classList.remove('on'));
  this.classList.add('on')
}
