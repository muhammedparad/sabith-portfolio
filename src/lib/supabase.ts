import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://lctcdnaekiuwhicqddjn.supabase.co';

const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_lD3N6FJMUJCd9wFf82fVPw_l7mDTP8t';

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
