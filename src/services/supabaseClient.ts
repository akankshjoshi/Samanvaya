import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Helper to check if credentials are valid and not placeholders
const checkConfig = (url: string, key: string): boolean => {
  if (!url || !key) return false;
  if (url.includes('your-supabase-project') || key.includes('your-placeholder')) return false;
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

export const isSupabaseConfigured = checkConfig(supabaseUrl, supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    '🚨 WildAlert: Supabase keys are not configured or contain default placeholder values. ' +
    'The app will run in offline demo mode using high-fidelity local mock data. ' +
    'To connect live database, update the values in your .env file at the root of the project.'
  );
}

// Create and export the Supabase client.
// In mock/offline mode, we pass a dummy URL to prevent createClient from throwing validation errors on startup.
const activeUrl = isSupabaseConfigured ? supabaseUrl : 'https://placeholder-url.supabase.co';
const activeKey = isSupabaseConfigured ? supabaseAnonKey : 'placeholder-key';

export const supabase = createClient(activeUrl, activeKey);
