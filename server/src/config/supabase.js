import './env.js';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();

const isPlaceholder = (val) =>
  !val ||
  val === 'undefined' ||
  val.includes('your-supabase-project-id') ||
  val.includes('your-supabase-service-role-key') ||
  val.includes('your-supabase-anon-key');

const hasServiceRoleKey = !isPlaceholder(serviceRoleKey);
const supabaseKey = hasServiceRoleKey ? serviceRoleKey : (!isPlaceholder(anonKey) ? anonKey : '');

let supabase = null;
let isConfigured = false;

if (process.env.NODE_ENV !== 'test' && !isPlaceholder(supabaseUrl) && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    isConfigured = true;
    if (hasServiceRoleKey) {
      console.log('✅ Supabase Client initialized successfully (service role).');
    } else {
      console.log(
        '✅ Supabase Auth verification initialized (anon key). Add SUPABASE_SERVICE_ROLE_KEY in server/.env for server-side PostgreSQL writes.'
      );
    }
  } catch (error) {
    console.warn('⚠️ Failed to initialize Supabase client:', error.message);
  }
} else {
  console.log(
    'ℹ️ Supabase credentials not found or placeholder in .env. Using persistent store.'
  );
}

export function getSupabaseClientForRequest(accessToken = null) {
  if (isConfigured && hasServiceRoleKey && supabase) {
    return supabase;
  }
  if (isConfigured && supabaseUrl && !isPlaceholder(anonKey) && accessToken) {
    return createClient(supabaseUrl, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    });
  }
  return null;
}

export { supabase, isConfigured, hasServiceRoleKey, supabaseUrl };
export default supabase;
