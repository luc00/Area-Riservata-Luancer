import { createClient } from '@supabase/supabase-js';

export const LUANCER_SITE_ORIGIN = 'https://luancerco.it';

export const ALLOWED_OWNER_EMAIL = 'luancerandco@gmail.com';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://fykrpvytavqdopunpajv.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_EgeVLOsRtWwPZuxiFLVAhA_6v-JRJe6';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
