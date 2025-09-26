import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.SUPABASE_DATABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// In development or environments without Supabase configured, do not crash the app.
// Fall back to a disabled client that returns a 503 response for any network call.
const isConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

const disabledFetch: typeof fetch = async () => {
  const body = JSON.stringify({ error: 'Supabase is not configured (SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY missing).' });
  return new Response(body, {
    status: 503,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const supabaseAdmin = createClient(
  SUPABASE_URL || 'https://disabled.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY || 'disabled-key',
  {
    auth: { persistSession: false },
    global: isConfigured ? undefined : { fetch: disabledFetch },
  }
);

if (!isConfigured) {
  console.warn('[supabase] Running without SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY. Admin features are disabled.');
}

export default supabaseAdmin;
