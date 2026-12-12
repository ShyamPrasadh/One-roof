/**
 * Thin wrapper over localStorage. Used for device-local values (cart, profile, language) and by the
 * 'local' data adapter. Never throws: reads fall back to a default, writes report success.
 */
export function readStored(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v == null ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

/** @returns {boolean} false when the browser refuses the write (usually: storage is full). */
export function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}
