/**
 * Top bar search box.
 */
import {ui} from '../core/state.js';
import {rerender} from '../router.js';

export function searchShop(){
  ui.search=this.value;
  /^#(home|services)?$/.test(location.hash)?rerender():location.hash='home'
}
