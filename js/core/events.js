/**
 * Event dispatcher. The markup never contains inline handlers; instead elements carry
 *
 *   data-act="name"      run on click
 *   data-input="name"    run on every keystroke
 *   data-change="name"   run when a field changes
 *   data-enter="name"    run when Enter is pressed
 *   data-args='[...]'    JSON arguments (build it with actionArgs())
 *   data-prevent         call preventDefault() first (links)
 *   data-self            only react to clicks on the element itself, not its children (overlay backdrop)
 *
 * Handlers are looked up in the registry filled by actions.js and are called with `this` = the element,
 * exactly like an inline handler, so e.g. `this.value` works inside a search handler.
 * Like native bubbling, every matching element from the target up to the document gets its turn.
 */
import { escapeHtml } from './util.js';

const registry = new Map();

export function registerActions(map) {
  for (const [name, fn] of Object.entries(map)) registry.set(name, fn);
}

/** Serialise handler arguments for a data-args attribute. */
export const actionArgs = (...args) => escapeHtml(JSON.stringify(args));

function dispatch(ev, attr) {
  const chain = [];
  for (let n = ev.target; n && n !== document; n = n.parentElement) {
    if (n.hasAttribute && n.hasAttribute(attr)) chain.push(n);
  }
  for (const el of chain) {
    if (el.hasAttribute('data-self') && ev.target !== el) continue;
    if (el.hasAttribute('data-prevent')) ev.preventDefault();
    const name = el.getAttribute(attr);
    const fn = registry.get(name);
    if (!fn) {
      console.warn('No action registered for', name);
      continue;
    }
    let args = [];
    const raw = el.getAttribute('data-args');
    if (raw) {
      try {
        args = JSON.parse(raw);
      } catch (e) {
        console.warn('Bad data-args on', name, raw);
      }
    }
    fn.apply(el, args);
  }
}

export function startEventDispatch(root = document) {
  root.addEventListener('click', (ev) => dispatch(ev, 'data-act'));
  root.addEventListener('input', (ev) => dispatch(ev, 'data-input'));
  root.addEventListener('change', (ev) => dispatch(ev, 'data-change'));
  root.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') dispatch(ev, 'data-enter');
  });
}
