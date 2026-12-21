// Supabase browser configuration. The publishable key is designed for client-side use.
// Never put a Supabase service_role/secret key in this file.
const SUPABASE_URL = 'https://okordxrmoaigsjsjqcqe.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_zhOwMMf-fhDTGuJlsyk3zA_Qh7hHxmH';

if (!window.supabase?.createClient) {
  throw new Error('Supabase library did not load. Check your internet connection and reload.');
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
);
