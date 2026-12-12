/**
 * Repository: the one door between the app and wherever the shop's data lives.
 *
 * The rest of the app only talks to the object returned by createRepository(), never to localStorage or
 * Supabase directly. Two adapters implement the same contract:
 *
 *   adapters/local.js      browser localStorage (default)
 *   adapters/supabase.js   Supabase Postgres + Auth + Storage + Realtime
 *
 * @typedef {Object} Repository
 * @property {'local'|'supabase'} kind
 * @property {() => Promise<void>} init                   open connections / sign in the visitor
 * @property {() => Promise<{products:Array, services:Array, orders:Array, bookings:Array, settings:Object}>} loadAll
 * @property {{save:(row:Object)=>Promise<void>, remove:(id:string)=>Promise<void>}} products
 * @property {{save:(row:Object)=>Promise<void>, remove:(id:string)=>Promise<void>}} services
 * @property {{create:(order:Object)=>Promise<void>, setStatus:(order:Object)=>Promise<void>}} orders
 * @property {{create:(booking:Object)=>Promise<void>, setStatus:(booking:Object)=>Promise<void>}} bookings
 * @property {{save:(settings:Object)=>Promise<void>}} settings
 * @property {{order:(count:number)=>string, booking:(count:number)=>string}} ids   id for the next order / booking
 * @property {{required:boolean, isAdmin:()=>Promise<boolean>, signIn:(email:string,password:string)=>Promise<void>, signOut:()=>Promise<void>}} auth
 * @property {(onChange:()=>void) => (()=>void)} subscribe   live updates; returns an unsubscribe function
 *
 * Shapes of the row objects (products, services, orders, bookings, settings) are the app's own; each adapter
 * maps them to its storage format. See docs/ARCHITECTURE.md.
 */
export async function createRepository(config) {
  if (config.backend === 'supabase') {
    const { createSupabaseAdapter } = await import('./adapters/supabase.js');
    return createSupabaseAdapter(config.supabase);
  }
  const { createLocalAdapter } = await import('./adapters/local.js');
  return createLocalAdapter();
}

/** Thrown by an adapter when the browser's localStorage is full. */
export class StorageFullError extends Error {
  constructor() {
    super('Storage is full');
    this.name = 'StorageFullError';
  }
}
