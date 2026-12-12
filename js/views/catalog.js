/**
 * Materials catalogue page for one category.
 */
import {icon} from '../assets.js';
import {applyShopFilter, filterChips, productGrid} from '../components/product-card.js';
import {categoryTileStyle} from '../components/tiles.js';
import {visibleProducts} from '../core/selectors.js';
import {ui} from '../core/state.js';
import {escapeHtml} from '../core/util.js';
import {CATEGORIES, CATEGORY_ICONS} from '../data/constants.js';
import {categoryName, t} from '../i18n/index.js';
import {rerender} from '../router.js';

export function categoryView(i){
  const l=applyShopFilter(visibleProducts().filter(p=>p.cat==CATEGORIES[i])),d=p=>1-p.price/p.mrp;
  ui.sort=='a'?l.sort((a,b)=>a.price-b.price):ui.sort=='d'?l.sort((a,b)=>b.price-a.price):ui.sort=='o'&&l.sort((a,b)=>d(b)-d(a));
  return `<div class="cl"><nav aria-label="Categories">${CATEGORIES.map((c,j)=>`<a href="#cat-${j}" class="${j==i?'on':''}" ${j==i?'aria-current="page"':''}><div style="${categoryTileStyle(j)}">${icon(CATEGORY_ICONS[j],24,1.6)}</div>${escapeHtml(categoryName(j))}</a>`).join('')}</nav><section><div class="sr"><h2>${escapeHtml(categoryName(i))}</h2><select aria-label="${t('sort')}" data-change="setSort"><option value="">${t('sort')}</option><option value="a" ${ui.sort=='a'?'selected':''}>${t('s_low')}</option><option value="d" ${ui.sort=='d'?'selected':''}>${t('s_high')}</option><option value="o" ${ui.sort=='o'?'selected':''}>${t('s_off')}</option></select></div>${filterChips()}${productGrid(l)}</section></div>`
}

export function setSort(){
  ui.sort=this.value;
  rerender()
}
