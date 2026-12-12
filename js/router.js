/**
 * Hash router and the single render entry point. renderApp() paints the current page plus the navigation chrome; rerender() does the same while keeping scroll positions.
 */
import {adminGate} from './admin/auth.js';
import {bookingsAdminView} from './admin/bookings.js';
import {customersAdminView} from './admin/customers.js';
import {dashboardView} from './admin/dashboard.js';
import {ordersAdminView} from './admin/orders.js';
import {productsAdminView} from './admin/products.js';
import {reportsView} from './admin/reports.js';
import {servicesAdminView} from './admin/services.js';
import {adminShell} from './admin/shell.js';
import {icon} from './assets.js';
import {startCarouselAutoplay, updateCarouselDots} from './components/hero.js';
import {matchLanguageLayout, withLang} from './components/language-parity.js';
import {syncSegments} from './components/segmented.js';
import {unitPrice} from './core/selectors.js';
import {state, ui} from './core/state.js';
import {$, escapeHtml, rupees} from './core/util.js';
import {CATEGORIES} from './data/constants.js';
import {t} from './i18n/index.js';
import {activityView, profileView} from './views/account.js';
import {cartView} from './views/cart.js';
import {categoryView} from './views/catalog.js';
import {homeView} from './views/home.js';
import {servicesView, syncServiceTabs} from './views/services.js';

export function rerender(){
  const a=$('#app'),y=a.scrollTop,n=$('.cl nav'),c=$('.cl section'),cr=$('#car'),sn_=n?n.scrollTop:0,sc=c?c.scrollTop:0,sx=cr?cr.scrollLeft:0;
  renderApp();
  a.scrollTop=y;
  const m=$('.cl nav'),d=$('.cl section'),cr2=$('#car');
  if(m)m.scrollTop=sn_;
  if(d)d.scrollTop=sc;
  if(cr2){
    cr2.scrollLeft=sx;
    ui.carouselIndex=-1;
    updateCarouselDots()
  }
}

export function renderApp(){
  const h=location.hash.slice(1)||'home',a=h.startsWith('admin'),b=document.body.classList,cp=!a&&/^cat-\d$/.test(h);
  b.toggle('adm',a);
  b.toggle('cv',h=='cart');
  b.toggle('catp',cp);
  b.toggle('nos',['cart','orders','bookings','profile','services'].includes(h));
  b.toggle('ta',state.lang=='ta');
  document.documentElement.lang=state.lang;
  const view=()=>{
    if(a)return adminGate()||adminShell(h,h=='admin-orders'?ordersAdminView():h=='admin-bookings'?bookingsAdminView():h=='admin-products'?productsAdminView():h=='admin-services'?servicesAdminView():h=='admin-customers'?customersAdminView():h=='admin-reports'?reportsView():dashboardView());
    const m=h.match(/^cat-(\d)$/);
    return m&&CATEGORIES[m[1]]?categoryView(+m[1]):h=='cart'?cartView():h=='orders'||h=='bookings'?activityView(h):h=='profile'?profileView():h=='services'?servicesView():homeView()
  };
  let v=view();
  $('#app').innerHTML='<div class="pg'+(ui.entering?' enter':'')+'">'+v+'</div>';
  ui.entering=0;
  syncSegments();
  startCarouselAutoplay();
  syncServiceTabs();
  if(!a&&state.lang=='ta')matchLanguageLayout($('#app .pg'),withLang('en',view));
  renderChrome(h,a,cp)
}

function renderChrome(h,a,cp){
  const n=Object.values(state.cart).reduce((x,y)=>x+y,0),tot=Object.keys(state.cart).reduce((x,id)=>{
    const p=state.products.find(z=>z.id==id);
    return x+(p?unitPrice(p,state.cart[id])*state.cart[id]:0)
  },0);
  $('#nv').innerHTML=[['home','home','home'],['cat-0','shop','grid'],['orders','orders','rec'],['cart','cart','bag']].map(x=>{
    const on=x[0]==h||(x[0]=='cat-0'&&cp)||(x[0]=='orders'&&h=='bookings')||(x[0]=='home'&&h=='services');
    return `<a href="#${x[0]}" class="${on?'on':''}" aria-label="${t(x[1])}" ${on?'aria-current="page"':''}>${icon(x[2],22)}<span>${t(x[1])}</span>${x[0]=='cart'&&n?`<em>${n}</em>`:''}</a>`
  }).join('');
  const cb=$('#cb');
  cb.className='cbar'+(n&&!a&&h!='cart'?' on':'');
  cb.innerHTML=`<div><b>${n==1?t('item_in_cart'):t('items_in_cart',{n})}</b><span>${t('plus_delivery',{x:rupees(tot)})}</span></div><b class="go">${t('view_cart')}</b>`;
  if(n>ui.lastCartCount&&ui.lastCartCount>=0){
    const e=$('#nv em');
    if(e)e.classList.add('pop');
    cb.classList.add('pop')
  }
  ui.lastCartCount=n;
  setTimeout(()=>cb.classList.remove('pop'),400);
  $('#av').innerHTML=state.user.name?escapeHtml(state.user.name[0].toUpperCase()):icon('user',20);
  $('#lgb').innerHTML=icon('globe',16,2)+t('lang_btn');
  $('#q').placeholder=t('search_ph');
  $('#q').setAttribute('aria-label',t('search_ph'))
}
