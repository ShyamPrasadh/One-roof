/**
 * Tiny helpers shared by everything: DOM lookup, HTML escaping, rupee formatting, today as ISO date, haptic tick.
 */
export const $=s=>document.querySelector(s),escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),rupees=n=>'₹'+Math.round(n).toLocaleString('en-IN');

export const todayIso=()=>{
  const d=new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
};

export const haptic=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};
