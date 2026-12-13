import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface WishRow {
  id: string;
  guest_name: string;
  message: string;
  created_at: string;
}

export interface RsvpPayload {
  guest_name: string;
  attending: boolean;
  guest_count: number;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;
