/**
 * Store: loads the shop's data into `state` and saves changes back.
 *
 * Views change `state` directly (optimistic, instant UI) and then call a persist* function that names exactly
 * what changed. The persist* functions hand the change to the repository (local or Supabase). Saving is
 * fire-and-forget: if it fails the user gets a toast, and with a remote backend the data is reloaded so the
 * screen matches the server again.
 *
 * Cart, profile and language are always saved on this device (they are personal to the phone, not the shop).
 */
import { config } from '../config.js';
import { createRepository, StorageFullError } from '../data/repository.js';
import { ensureSettingsDefaults, migrateStoredData } from '../data/migrations.js';
import { state } from './state.js';
import { readStored, writeStored } from './storage.js';

let repo = null;
let showError = () => {};
let afterReload = () => {};

/** main.js registers how errors are shown (a toast) and what happens after a reload (re-render). */
export const onStoreError = (fn) => (showError = fn);
export const onDataReloaded = (fn) => (afterReload = fn);
export const getRepository = () => repo;

async function loadData() {
  const data = await repo.loadAll();
  state.products = data.products;
  state.services = data.services;
  state.orders = data.orders;
  state.bookings = data.bookings;
  state.settings = data.settings;
  migrateStoredData();
  ensureSettingsDefaults();
}

export async function initStore() {
  state.cart = readStored('or_c', {});
  state.user = readStored('or_u', {});
  state.lang = readStored('or_lang', 'en');
  try {
    repo = await createRepository(config);
    await repo.init();
  } catch (e) {
    console.error('Backend unavailable, using this device\'s saved data', e);
    showError('Could not reach the shop server. Showing saved data.');
    repo = await createRepository({ backend: 'local' });
    await repo.init();
  }
  state.admin = repo.auth.required ? await repo.auth.isAdmin().catch(() => false) : true;
  await loadData();
  repo.subscribe(() => reloadFromBackend());
}

/** Fetch everything again (after sign-in, after a failed save, or when the server reports a change). */
export async function reloadFromBackend() {
  try {
    state.admin = repo.auth.required ? await repo.auth.isAdmin().catch(() => false) : true;
    await loadData();
    afterReload();
  } catch (e) {
    console.error('Reload failed', e);
  }
}

// ---- device-local values -----------------------------------------------------------------------------------------
function writeLocal(key, value) {
  if (!writeStored(key, value)) showError('Storage is full. Use smaller photos.');
}
export const persistCart = () => writeLocal('or_c', state.cart);
export const persistUser = () => writeLocal('or_u', state.user);
export const persistLang = () => writeLocal('or_lang', state.lang);

// ---- shop data ---------------------------------------------------------------------------------------------------
function send(promise) {
  promise.catch((e) => {
    console.error('Save failed', e);
    showError(e instanceof StorageFullError ? 'Storage is full. Use smaller photos.' : 'Could not save. Please check the connection.');
    if (repo.kind !== 'local') reloadFromBackend();
  });
}

export const persistSettings = () => send(repo.settings.save(state.settings));
export const persistProduct = (row) => send(repo.products.save(row));
export const removeProduct = (id) => send(repo.products.remove(id));
export const persistService = (row) => send(repo.services.save(row));
export const removeService = (id) => send(repo.services.remove(id));
export const persistOrder = (order) => send(repo.orders.create(order));
export const persistOrderStatus = (order) => send(repo.orders.setStatus(order));
export const persistBooking = (booking) => send(repo.bookings.create(booking));
export const persistBookingStatus = (booking) => send(repo.bookings.setStatus(booking));

/** Id for the next order / booking. `count` is how many already exist on this device. */
export const newOrderId = (count) => repo.ids.order(count);
export const newBookingId = (count) => repo.ids.booking(count);
