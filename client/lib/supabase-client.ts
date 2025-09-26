import { createClient } from '@supabase/supabase-js';

// Use runtime globals to avoid embedding secrets into the client bundle during build.
// At runtime you can set window.__SUPABASE_URL and window.__SUPABASE_ANON_KEY (e.g., via server-rendered script) if needed.

const runtime = typeof window !== 'undefined' ? (window as any) : undefined;
const RUNTIME_SUPABASE_URL: string | undefined = runtime?.__SUPABASE_URL;
const RUNTIME_SUPABASE_ANON_KEY: string | undefined = runtime?.__SUPABASE_ANON_KEY;
const RUNTIME_SUPABASE_BUCKET: string | undefined = runtime?.__SUPABASE_BUCKET;

// Fallback to Vite-provided env vars when available
const VITE_ENV: any = (typeof import.meta !== 'undefined' && (import.meta as any).env) ? (import.meta as any).env : undefined;
const VITE_SUPABASE_URL: string | undefined = VITE_ENV?.VITE_SUPABASE_URL;
const VITE_SUPABASE_ANON_KEY: string | undefined = VITE_ENV?.VITE_SUPABASE_ANON_KEY;
const VITE_SUPABASE_BUCKET: string | undefined = VITE_ENV?.VITE_SUPABASE_BUCKET;

export const SUPABASE_URL = RUNTIME_SUPABASE_URL ?? VITE_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = RUNTIME_SUPABASE_ANON_KEY ?? VITE_SUPABASE_ANON_KEY ?? '';
export const ADS_BUCKET = RUNTIME_SUPABASE_BUCKET ?? VITE_SUPABASE_BUCKET ?? '';

// If runtime globals are present, create a real client. Otherwise export a safe dummy client
let supabaseClient: any;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
} else {
  console.warn('[supabase-client] runtime SUPABASE_URL or SUPABASE_ANON_KEY is missing. Supabase client will be a noop stub.');

  const stubResponse = async () => ({ data: null, error: { message: 'Supabase is not configured at runtime' } });
  const makeFrom = () => ({
    select: stubResponse,
    insert: stubResponse,
    update: stubResponse,
    delete: stubResponse,
    maybeSingle: stubResponse,
    single: stubResponse,
    eq: () => makeFrom(),
    limit: () => makeFrom(),
    order: () => makeFrom(),
    range: () => makeFrom(),
  });

  supabaseClient = {
    from: (_: string) => makeFrom(),
    storage: {
      from: (_bucket: string) => ({
        upload: stubResponse,
        createSignedUrl: stubResponse,
        remove: stubResponse,
        getPublicUrl: (_path: string) => ({ data: { publicUrl: '' }, error: { message: 'Supabase not configured' } }),
      }),
    },
    auth: {
      signIn: stubResponse,
      signOut: stubResponse,
      user: () => null,
    },
  };
}

export { supabaseClient };
