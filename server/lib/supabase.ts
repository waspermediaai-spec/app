import { createClient } from '@supabase/supabase-js';

// Network-safe Supabase configuration with timeout and retry logic
const supabaseUrl = process.env.SUPABASE_URL || 'https://cbwcijudvcuirwmgzag.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNid2NpanVkdmN2dWlyd21nemFnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzI4NzcyNywiZXhwIjoyMDY4ODYzNzI3fQ.M6oEg2P_W7z4QbqBvp8K8no9pz9i5j4vTAfDkQtJ1Qc';

console.log('Supabase URL:', supabaseUrl);
console.log('Service key configured:', supabaseServiceKey ? 'Yes' : 'No');

// Server-side Supabase client with enhanced configuration
export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    },
    global: {
      fetch: (url, options = {}) => {
        // Add DNS and connection safety
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);
        
        return fetch(url, {
          ...options,
          signal: controller.signal,
          headers: {
            ...options.headers,
            'User-Agent': 'wasper-ai/1.0'
          }
        }).finally(() => clearTimeout(timeoutId));
      }
    }
  }
);

// Connection test function with timeout protection
export async function testSupabaseConnection(): Promise<{ success: boolean; error?: string }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout
    
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ 
      page: 1, 
      perPage: 1 
    });
    
    clearTimeout(timeoutId);
    
    if (error) {
      return { success: false, error: error.message };
    }
    
    return { success: true };
  } catch (error: any) {
    if (error.name === 'AbortError') {
      return { success: false, error: 'Connection timeout' };
    }
    return { success: false, error: error.message || 'Unknown connection error' };
  }
}

// User management functions for server-side operations
export const userManager = {
  // Create user account after payment
  async createUserAfterPayment(email: string, name: string, tempPassword: string) {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true, // Auto-confirm email
        user_metadata: {
          name,
          created_via: 'payment'
        }
      });

      if (authError) {
        console.error('Error creating auth user:', authError);
        return { success: false, error: authError.message };
      }

      return { 
        success: true, 
        user: authData.user,
        tempPassword 
      };
    } catch (error: any) {
      console.error('Error in createUserAfterPayment:', error);
      return { success: false, error: error.message };
    }
  },

  // Send password setup email
  async sendPasswordSetupEmail(email: string) {
    try {
      const { data, error } = await supabaseAdmin.auth.admin.generateLink({
        type: 'recovery',
        email,
        options: {
          redirectTo: `${process.env.NODE_ENV === 'production' ? 'https://wasper.ai' : 'http://localhost:5000'}/reset-password`
        }
      });

      if (error) {
        console.error('Error generating password reset link:', error);
        return { success: false, error: error.message };
      }

      return { success: true, link: data.properties?.action_link };
    } catch (error: any) {
      console.error('Error in sendPasswordSetupEmail:', error);
      return { success: false, error: error.message };
    }
  },

  // Get user by email
  async getUserByEmail(email: string) {
    try {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers();
      
      if (error) {
        return { success: false, error: error.message };
      }

      const user = data.users.find(u => u.email === email);
      return { success: true, user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
};