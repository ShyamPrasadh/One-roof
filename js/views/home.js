/**
 * Home page.
 */
import {CARPENTER_CUTOUT, ILLUSTRATIONS, icon, serviceArt} from '../assets.js';
import {heroCarousel} from '../components/hero.js';
import {applyShopFilter, filterChips, productGrid} from '../components/product-card.js';
import {homeSegments} from '../components/segmented.js';
import {rateBoard, shopCard} from '../components/shop-info.js';
import {CATEGORY_TINTS, categoryImage} from '../components/tiles.js';
import {actionArgs} from '../core/events.js';
import {categoryIndex, visibleProducts} from '../core/selectors.js';
import {state, ui} from '../core/state.js';
import {escapeHtml, rupees} from '../core/util.js';
import {CATEGORIES, CATEGORY_ICONS} from '../data/constants.js';
import {categoryName, serviceName, t} from '../i18n/index.js';

export function homeView(){
  const q=ui.search.trim().toLowerCase();
  if(q){
    const l=visibleProducts().filter(p=>(p.name+' '+p.cat+' '+categoryName(categoryIndex(p))+' '+p.tag).toLowerCase().includes(q));
    return `<h2 class="hh">${t('results')} “${escapeHtml(ui.search)}”</h2>${filterChips()}${productGrid(applyShopFilter(l))}`
  }
  const W=state.services.filter(s=>s.on&&s.kind!='visit'),deals=visibleProducts().filter(p=>p.bulk&&p.stock>0&&p.bulk<p.price);
  return `<div class="band">${homeSegments(0)}${heroCarousel()}</div>${rateBoard()}<h2 class="hh rv" style="--d:2">${t('categories')}</h2><div class="cb2 rv" style="--d:3">${CATEGORIES.map((c,i)=>{
    const im=categoryImage(i),n=visibleProducts().filter(p=>p.cat==c).length;
    return `<a class="ct gd${i==0?' tall':''}" href="#cat-${i}" style="background-color:${CATEGORY_TINTS[i]}"><b>${escapeHtml(categoryName(i))}</b><span>${n==1?t('n_item'):t('n_items',{n})}</span>${im?`<img src="${im}" alt="" loading="lazy">`:`<span class="ci2">${icon(CATEGORY_ICONS[i],40,1.5)}</span>`}</a>`
  }).join('')}<a class="ct wide svc gw" href="#services" style="background-color:#2b2f34;color:#fff"><b>${t('services')}</b><span>${t('svc_promo_s')}</span><img src="${CARPENTER_CUTOUT}" alt="" loading="lazy"></a></div>${deals.length?`<h2 class="hh rv" style="--d:4">${t('deals_t')}</h2><p class="mu sub rv" style="--d:4">${t('deals_s')}</p><div class="rail rv" style="--d:5">${deals.map(p=>`<div class="dk" role="button" tabindex="0" aria-label="${escapeHtml(p.name)}" data-act="openProduct" data-args="${actionArgs(p.id)}" data-enter="openProduct"><div class="dim">${p.img?`<img src="${p.img}" alt="" loading="lazy">`:icon(CATEGORY_ICONS[categoryIndex(p)],40,1.4)}</div><div><b class="sv2">${t('save_on',{x:rupees((p.price-p.bulk)*p.bq),n:p.bq})}</b><h4>${escapeHtml(p.name)}</h4><div class="dpr">${rupees(p.bulk)}<small> ${t('each')}</small></div></div></div>`).join('')}</div>`:''}${W.length?`<section class="sband gw"><h2>${t('band_t')}</h2><p>${t('svc_promo_s')}</p><div class="rail">${W.map(s=>`<button class="wch" data-act="openBooking" data-args="${actionArgs(s.id)}"><i class="${ILLUSTRATIONS[s.id]||s.img?'pic':''}">${ILLUSTRATIONS[s.id]||s.img?serviceArt(s):icon(s.ic,24,1.8)}</i><span class="wn">${escapeHtml(serviceName(s))}</span><small>${rupees(s.rate)} ${t('per_day')}</small></button>`).join('')}</div><a class="all" href="#services">${t('see_all')} ${icon('chev',16,2.4)}</a></section>`:''}${shopCard()}<h2 class="hh">${t('popular')}</h2>${filterChips()}${productGrid(applyShopFilter(visibleProducts()).slice(0,12))}<p class="fo"><a href="#admin">${t('store_admin')}</a></p>`
}
