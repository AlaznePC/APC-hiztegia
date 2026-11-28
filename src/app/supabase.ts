import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://krmctginzffmwpllxtwx.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_sNeSzLwh4NHeT5vWnqZ9DA_JqWj5L2-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
