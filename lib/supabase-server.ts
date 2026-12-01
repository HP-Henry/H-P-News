import { createClient } from '@supabase/supabase-js';

export function getServerSupabase(serviceRole = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = serviceRole
    ? process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
    : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key || /your-|placeholder|example/i.test(url + key)) return null;
  try {
    const parsed = new URL(url);
    if (!['https:', 'http:'].includes(parsed.protocol) || key.length < 20) return null;
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  } catch (error) {
    console.error('Supabase server client is not configured correctly:', error);
    return null;
  }
}
