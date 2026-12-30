import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && key);

export const supabase = createClient(url || 'https://placeholder.supabase.co', key || 'public-placeholder', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});

export function throwIf(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
