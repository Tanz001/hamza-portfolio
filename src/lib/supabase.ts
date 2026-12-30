import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || 'https://crmfhoshgjxsxnrmvafj.supabase.co';
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || 'sb_publishable_wgCjJqvHQ7-ha-IlnbNtuA_9rj4kga_';

export const supabaseConfigured = Boolean(url && key);

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});

export function throwIf(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
