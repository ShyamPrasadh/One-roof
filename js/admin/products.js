/**
 * Admin catalogue: list, search, stock, show / hide, add, edit, delete.
 */
import {adminSearch, catalogSegments, pageHead, refreshProductList} from './common.js';
import {icon} from '../assets.js';
import {closeSheet, openSheet} from '../components/sheet.js';
import {productThumb} from '../components/tiles.js';
import {toast} from '../components/toast.js';
import {actionArgs} from '../core/events.js';
import {state, ui} from '../core/state.js';
import {persistCart, persistProduct, removeProduct} from '../core/store.js';
import {$, escapeHtml, rupees} from '../core/util.js';
import {CATEGORIES} from '../data/constants.js';
import {renderApp, rerender} from '../router.js';

export function adjustStock(id,d){
  const p=state.products.find(x=>x.id==id);
  p.stock=Math.max(0,p.stock+d);
  persistProduct(p);
  rerender()
}

export function productListHtml(){
  const q=ui.productQuery.trim().toLowerCase(),l=state.products.filter(p=>(!q||(p.name+p.cat).toLowerCase().includes(q))&&(ui.productFilter=='all'||(ui.productFilter=='low'?p.stock<20:ui.productFilter=='hidden'?p.hide:p.cat==ui.productFilter)));
  return l.length?l.map(p=>`<div class="pr2">${productThumb(p)}<div class="pn"><b>${escapeHtml(p.name)}</b><span class="mu">${escapeHtml(p.cat)}, ${rupees(p.price)}${p.bulk?', bulk '+rupees(p.bulk):''}${p.hide?', hidden':''}</span></div><div class="ctl"><div class="stp sm"><button aria-label="Less stock" data-act="adjustStock" data-args="${actionArgs(p.id,-1)}">${icon('minus',14,2.4)}</button><b class="${p.stock<20?'lo':''}">${p.stock}</b><button aria-label="More stock" data-act="adjustStock" data-args="${actionArgs(p.id,1)}">${icon('plus',14,2.4)}</button></div><button class="sw ${p.hide?'':'on'}" role="switch" aria-checked="${!p.hide}" aria-label="Show in store" data-act="toggleProductVisible" data-args="${actionArgs(p.id)}"><i></i></button><button class="ib" aria-label="Edit" data-act="productForm" data-args="${actionArgs(p.id)}">${icon('pencil',18)}</button><button class="ib bad" aria-label="Delete" data-act="deleteProduct" data-args="${actionArgs(p.id)}">${ui.confirm==p.id?'<small>Sure?</small>':icon('trash',18)}</button></div></div>`).join(''):'<p class="mu pad">No products match.</p>'
}

export function productsAdminView(){
  return pageHead('Catalog',`${state.products.length} products · switch shows or hides in store`,`<button class="b bp" data-act="productForm">${icon('plus',18,2.4)}Add product</button>`)+catalogSegments(0)+adminSearch('Search products',ui.productQuery,'searchProducts')+`<div class="chs" style="padding:0 0 14px">${[['all','All'],['low','Low stock'],['hidden','Hidden'],...CATEGORIES.map(c=>[c,c])].map(([k,l])=>`<button class="ch ${ui.productFilter==k?'on':''}" data-act="setProductFilter" data-args="${actionArgs(k)}">${escapeHtml(l)}</button>`).join('')}</div><div id="pl" class="cd flat">${productListHtml()}</div>`
}

export function toggleProductVisible(id){
  const p=state.products.find(x=>x.id==id);
  p.hide=!p.hide;
  persistProduct(p);
  toast(p.hide?'Hidden from store':'Visible in store',1);
  rerender()
}

export function deleteProduct(id){
  if(ui.confirm!=id){
    ui.confirm=id;
    toast('Tap again to delete.');
    return rerender()
  }
  state.products=state.products.filter(p=>p.id!=id);
  delete state.cart[id];
  ui.confirm='';
  removeProduct(id);
  persistCart();
  toast('Product deleted');
  rerender()
}

export function productForm(id){
  ui.editing=id?state.products.find(p=>p.id==id):{};
  ui.draftImage=ui.editing.img||'';
  const e=ui.editing;
  openSheet(`<h2 style="margin:0 0 14px">${e.id?'Edit product':'New product'}</h2><div class="fr"><label>Name<input id="fn" value="${escapeHtml(e.name)}" placeholder="Maha PPC Cement, 50 kg bag"></label><label>Category<select id="fc">${CATEGORIES.map(c=>`<option ${c==e.cat?'selected':''}>${escapeHtml(c)}</option>`).join('')}</select></label><div class="g2"><label>Selling price (₹)<input id="fp" type="number" inputmode="decimal" value="${e.price??''}"></label><label>MRP (₹)<input id="fm" type="number" inputmode="decimal" value="${e.mrp??''}"></label></div><div class="g2"><label>Bulk price (₹)<input id="fb" type="number" inputmode="decimal" value="${e.bulk||''}" placeholder="Optional"></label><label>Bulk from qty<input id="fq" type="number" inputmode="numeric" value="${e.bq||''}" placeholder="10"></label></div><div class="g2"><label>Stock<input id="fs" type="number" inputmode="numeric" value="${e.stock??''}"></label><label>Note<input id="ft" value="${escapeHtml(e.tag)}" placeholder="Smooth finish"></label></div><div class="ph2"><div class="th" id="pv" style="background:var(--brt);color:var(--br)">${e.img?`<img src="${e.img}" alt="">`:icon('box',22)}</div><label class="b">Upload photo<input type="file" accept="image/*" hidden data-change="pickImage"></label></div></div><p class="err" id="er"></p>`,`<div class="pbar"><button class="b grow" data-act="closeSheet">Cancel</button><button class="b bp grow" data-act="saveProduct">${e.id?'Save changes':'Add product'}</button></div>`)
}

export function pickImage(){
  const f=this.files&&this.files[0];
  if(!f)return;
  const r=new FileReader;
  r.onload=()=>{
    const i=new Image;
    i.onload=()=>{
      const k=Math.min(1,500/Math.max(i.width,i.height)),c=document.createElement('canvas');
      c.width=i.width*k;
      c.height=i.height*k;
      const x=c.getContext('2d');
      x.fillStyle='#fff';
      x.fillRect(0,0,c.width,c.height);
      x.drawImage(i,0,0,c.width,c.height);
      ui.draftImage=c.toDataURL('image/jpeg',.8);
      $('#pv').innerHTML=`<img src="${ui.draftImage}" alt="">`
    };
    i.src=r.result
  };
  r.readAsDataURL(f)
}

export function saveProduct(){
  const g=i=>$('#'+i).value.trim(),n=g('fn'),pr=+g('fp');
  if(!n||!(pr>0)){
    $('#er').textContent='Add a product name and a selling price.';
    return
  }
  const d={name:n,cat:g('fc'),price:pr,mrp:+g('fm')||pr,bulk:+g('fb')||0,bq:+g('fq')||0,stock:Math.max(0,+g('fs')||0),tag:g('ft'),img:ui.draftImage},ed=ui.editing&&ui.editing.id;
  if(d.bulk&&!d.bq)d.bq=10;
  const row=ed?Object.assign(state.products.find(p=>p.id==ui.editing.id),d):Object.assign({id:'p'+Date.now().toString(36),hide:false},d);
  if(!ed)state.products.unshift(row);
  persistProduct(row);
  toast(ed?'Changes saved':'Product added',1);
  closeSheet();
  renderApp()
}

export function setProductFilter(k){
  ui.productFilter=k;
  renderApp()
}

export function searchProducts(){
  ui.productQuery=this.value;
  refreshProductList()
}
