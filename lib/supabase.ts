import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null | undefined;
let warned = false;

function configuredCredentials() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key || /your-|placeholder|example/i.test(url + key)) return null;
  try {
    const parsed = new URL(url);
    if (!['https:', 'http:'].includes(parsed.protocol) || key.length < 20) return null;
    return { url, key };
  } catch {
    return null;
  }
}

export function getSupabase() {
  if (client !== undefined) return client;
  const credentials = configuredCredentials();
  if (!credentials) {
    if (!warned && (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
      console.warn('Supabase credentials are missing or invalid. Account features are disabled until valid Vercel environment variables are set.');
      warned = true;
    }
    client = null;
    return client;
  }
  try {
    client = createClient(credentials.url, credentials.key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  } catch (error) {
    console.error('Supabase client could not be initialized:', error);
    client = null;
  }
  return client;
}
