/**
 * Admin sign-in. Only relevant when the backend has accounts (Supabase): the admin pages show a login form
 * until an admin user is signed in. With the local backend the admin pages are open, as before.
 */
import { LOGO_HTML, icon } from '../assets.js';
import { toast } from '../components/toast.js';
import { getRepository, reloadFromBackend } from '../core/store.js';
import { state } from '../core/state.js';
import { $ } from '../core/util.js';

/** Returns the login page while sign-in is needed, or '' when the admin may see the real page. */
export function adminGate() {
  if (state.admin) return '';
  return `<div class="ad"><div class="am" style="max-width:420px;margin:0 auto;padding:32px 16px">
    <a href="#home" aria-label="ONE ROOF home">${LOGO_HTML}</a>
    <h2 class="hh" style="margin-top:24px">Admin sign in</h2>
    <div class="cd"><div class="fr">
      <label>Email<input id="ae" type="email" autocomplete="username" inputmode="email"></label>
      <label>Password<input id="ap" type="password" autocomplete="current-password" data-enter="adminSignIn"></label>
      <p class="err" id="er"></p>
      <button class="b bp" data-act="adminSignIn">Sign in</button>
    </div></div>
    <a class="b" href="#home" style="margin-top:14px">${icon('store', 18)}Back to store</a>
  </div></div>`;
}

/** Sign-out link for the admin sidebar (nothing for the local backend). */
export function signOutLink() {
  const repo = getRepository();
  if (!repo || !repo.auth.required) return '';
  return `<a class="vs" href="#home" data-act="adminSignOut">${icon('out', 18)}Sign out</a>`;
}

/** Sign-out button for the phone layout, where the sidebar is hidden. */
export function signOutIcon() {
  const repo = getRepository();
  if (!repo || !repo.auth.required) return '';
  return `<a class="ib" href="#home" aria-label="Sign out" data-act="adminSignOut">${icon('out', 22)}</a>`;
}

export async function adminSignIn() {
  const email = $('#ae').value.trim();
  const password = $('#ap').value;
  if (!email || !password) {
    $('#er').textContent = 'Enter your email and password.';
    return;
  }
  try {
    await getRepository().auth.signIn(email, password);
  } catch (e) {
    $('#er').textContent = e.message || 'Could not sign in.';
    return;
  }
  await reloadFromBackend(); // re-checks admin rights, loads the full data and re-renders
  if (!state.admin) {
    const err = $('#er');
    if (err) err.textContent = 'This account is not an admin.';
    return;
  }
  toast('Signed in', 1);
}

export async function adminSignOut() {
  await getRepository().auth.signOut();
  state.admin = false;
  await reloadFromBackend();
}
