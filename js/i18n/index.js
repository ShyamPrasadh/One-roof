/**
 * Translation lookup. Messages live in messages.en.js and messages.ta.js (one key per line); this file picks the language and formats names and dates.
 */
import {en} from './messages.en.js';
import {ta} from './messages.ta.js';
import {state} from '../core/state.js';
import {CATEGORIES, CATEGORY_NAMES_TA} from '../data/constants.js';
const MESSAGES={en,ta};

export const t=(k,o)=>{
  let s=MESSAGES[state.lang]&&MESSAGES[state.lang][k]!=null?MESSAGES[state.lang][k]:MESSAGES.en[k]!=null?MESSAGES.en[k]:k;
  if(o&&typeof s=='string')for(const x in o)s=s.split('{'+x+'}').join(o[x]);
  return s
};

export const categoryName=i=>state.lang=='ta'?CATEGORY_NAMES_TA[i]:CATEGORIES[i],serviceName=s=>state.lang=='ta'&&s.ta?s.ta:s.en,localeTag=()=>state.lang=='ta'?'ta-IN':'en-IN',formatDate=x=>new Date(x).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
export const serviceDescription=s=>state.lang=='ta'&&s.dta?s.dta:s.den||'';
