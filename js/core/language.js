/**
 * Language switching (English / Tamil).
 */
import {state} from './state.js';
import {persistLang} from './store.js';
import {rerender} from '../router.js';

export function setLanguage(l){
  state.lang=l;
  persistLang();
  document.documentElement.lang=l;
  rerender()
}

export function toggleLanguage(){setLanguage(state.lang=='en'?'ta':'en')}
