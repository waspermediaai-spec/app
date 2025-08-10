import { createClient } from '@supabase/supabase-js';

// Use the correct Supabase credentials with proper fallbacks
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://cbwcijudvcvuirwmgzag.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNid2NpanVkdmN2dWlyd21nemFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyODc3MjcsImV4cCI6MjA2ODg2MzcyN30.KbAhStM7XXIKlPckWeQ8Pr9vGW4fi6YzcfZmbJiYYWc';

console.log('Supabase URL configured:', supabaseUrl);
console.log('Anon key configured:', supabaseAnonKey ? 'Yes' : 'No');

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey || '',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);

// Add comprehensive error handling for unhandled promise rejections
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    // Check if the error is from network operations (Supabase, API calls, etc.)
    const errorMessage = event.reason?.message || '';
    const isNetworkError = errorMessage.includes('supabase') || 
                          errorMessage.includes('Invalid API key') ||
                          errorMessage.includes('fetch') ||
                          errorMessage.includes('Failed to fetch') ||
                          event.reason?.name === 'NetworkError';
    
    if (isNetworkError) {
      console.warn('Network operation failed silently, preventing runtime overlay:', event.reason);
      event.preventDefault(); // Prevent the runtime error overlay
      return;
    }
    
    // Also handle general unhandled rejections that could trigger the overlay
    console.warn('Unhandled promise rejection caught:', event.reason);
    event.preventDefault();
  });
}

// Authentication helper functions
export const auth = {
  // Sign up new user
  async signUp(email: string, password: string, userData?: { name?: string }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    });
    return { data, error };
  },

  // Sign in existing user
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get current user
  async getUser() {
    const { data, error } = await supabase.auth.getUser();
    return { data, error };
  },

  // Get current session
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    return { data, error };
  },

  // Reset password
  async resetPassword(email: string) {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    });
    return { data, error };
  },

  // Update password
  async updatePassword(newPassword: string) {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword
    });
    return { data, error };
  },

  // Listen to auth changes
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  }
};

// supabase client is already exported above