/**
 * One-off fixes applied to data that older versions of the app stored in the browser (renamed Tamil labels, missing fields, default shop settings).
 */
import {PRODUCT_PHOTOS} from '../assets.js';
import {state} from '../core/state.js';
import {todayIso} from '../core/util.js';
import {RATE_SEED, SERVICE_SEED} from './seed.js';

const LEGACY_TAMIL_NAMES={
  "கான்கிரீட் மிக்சர்": "மிக்சர் மெஷின்",
  "நீடில் வைப்ரேட்டர்": "வைப்ரேட்டர்",
  "இலவச தள ஆய்வு": "இலவச ஆய்வு",
  "பொருட்கள் சுமத்தல், கலவை செய்தல்": "பொருள் தூக்குதல், கலவை",
  "வயரிங், சுவிட்ச், விளக்கு பொருத்துதல்": "வயரிங், சுவிட்ச், லைட்",
  "கான்கிரீட் மற்றும் கலவைக்கு": "கான்கிரீட், கலவைக்கு",
  "உயரமான சுவர்களுக்கு பாதுகாப்பான அணுகல்": "உயர வேலைக்கு",
  "புதிய கான்கிரீட்டை அடர்த்தியாக்கும்": "கான்கிரீட் இறுக்க",
  "தரை, சுவர் டைல்களை சுத்தமாக வெட்டும்": "டைல்களை நேராக வெட்ட",
  "க்யூரிங் மற்றும் தண்ணீர் வெளியேற்றம்": "க்யூரிங், தண்ணீர் இறைக்க",
};

export function migrateStoredData(){
  state.services.forEach(x=>{
    if(LEGACY_TAMIL_NAMES[x.ta])x.ta=LEGACY_TAMIL_NAMES[x.ta];
    if(LEGACY_TAMIL_NAMES[x.dta])x.dta=LEGACY_TAMIL_NAMES[x.dta]
  });
  state.services.forEach(x=>{
    const d=SERVICE_SEED.find(y=>y.id==x.id);
    if(d){
      if(x.den==null)x.den=d.den;
      if(x.dta==null)x.dta=d.dta;
      if(d.ic=='grid'&&x.ic=='cut')x.ic='grid'
    }
    if(x.img==null)x.img=''
  });
  state.products.forEach(p=>{
    const k=/^p\d+$/.test(p.id)?+p.id.slice(1):-1;
    if(!p.img&&PRODUCT_PHOTOS[k])p.img=PRODUCT_PHOTOS[k]
  });
}

export function ensureSettingsDefaults(){
  const D={wa:'',nm:'ONE ROOF',ad:'Main Road, Thammampatti, Salem 636113',map:'',ph:'',o1:'08:00',o2:'20:00',off:''};
  for(const k in D)if(state.settings[k]===undefined)state.settings[k]=D[k];
  if(!Array.isArray(state.settings.rt)||!state.settings.rt.length)state.settings.rt=RATE_SEED;
  if(!state.settings.rd)state.settings.rd=todayIso()
}
