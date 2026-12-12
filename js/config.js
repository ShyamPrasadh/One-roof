/**
 * App configuration. This is the only file you edit to move the shop's data to Supabase.
 *
 *   backend: 'local'     data lives in this browser's localStorage (works offline, nothing to set up)
 *   backend: 'supabase'  data lives in your Supabase project (shared by every phone and the admin panel)
 *
 * The anon key is meant to be public: Row Level Security (supabase/migrations/0002_rls.sql) decides who can
 * read or write what. Never put the service_role key here.
 */
export const config = {
  backend: 'local',
  supabase: {
    url: '',        // e.g. https://abcdxyz.supabase.co
    anonKey: '',    // Project settings > API > anon / publishable key
    photoBucket: 'photos',
  },
};
