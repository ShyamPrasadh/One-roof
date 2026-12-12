/**
 * Colour tokens for category and service tiles and the category photo helper.
 */
import {icon} from '../assets.js';
import {categoryIndex, visibleProducts} from '../core/selectors.js';
import {CATEGORIES, CATEGORY_HUES, CATEGORY_ICONS} from '../data/constants.js';
export const categoryTileStyle=i=>`background:color-mix(in srgb,hsl(${CATEGORY_HUES[i]} 55% 50%) 15%,var(--sf));color:hsl(${CATEGORY_HUES[i]} 50% 48%)`,productThumb=p=>`<div class="th" style="${p.img?'':categoryTileStyle(categoryIndex(p))}">${p.img?`<img src="${p.img}" alt="">`:icon(CATEGORY_ICONS[categoryIndex(p)],22,1.6)}</div>`;

export const serviceTint=s=>{
  const h={worker:18,rent:215,visit:150}[s.kind]||18;
  return `background:color-mix(in srgb,hsl(${h} 55% 50%) 15%,var(--sf));color:hsl(${h} 50% 46%)`
};

export const CATEGORY_TINTS=['#f3d6ca','#f5e2b0','#d6e0f3','#d3eadb','#ecd8c1','#f7e9a6','#cde7f0'],categoryImage=i=>{
  const p=visibleProducts().find(x=>x.cat==CATEGORIES[i]&&x.img);
  return p?p.img:''
};

const PALETTE=[
  ['#b5482f','#fff','gw'],
  ['#f2b632','#1f2226','gd'],
  ['#2f7d5b','#fff','gw'],
  ['#2f4ea0','#fff','gw'],
  ['#2b2f34','#fff','gw'],
  ['#c8742a','#fff','gw'],
];

export const serviceColor=s=>s.kind=='visit'?PALETTE[2]:s.kind=='rent'?PALETTE[4]:PALETTE[0],serviceStyle=s=>{
  const c=serviceColor(s);
  return `background-color:${c[0]};color:${c[1]}`
};
