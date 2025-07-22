// Supabase client setup for authentication
// Since Supabase isn't configured yet, we'll create mock authentication
// that gracefully handles the development environment

interface User {
  id: string;
  email: string;
  user_metadata?: {
    name?: string;
    business_name?: string;
    subscription_tier?: string;
  };
}

interface AuthResponse {
  data: { user: User | null };
  error: Error | null;
}

interface SignUpOptions {
  email: string;
  password: string;
  options?: {
    data?: {
      name?: string;
      business_name?: string;
      subscription_tier?: string;
    };
  };
}

interface SignInOptions {
  email: string;
  password: string;
}

interface OAuthOptions {
  provider: string;
  options?: {
    redirectTo?: string;
  };
}

// Mock authentication service for development
class MockAuth {
  private currentUser: User | null = null;

  async getUser(): Promise<{ data: { user: User | null } }> {
    // In development, return a mock user or null
    return {
      data: {
        user: this.currentUser || {
          id: 'mock-user-id',
          email: 'demo@wasper.ai',
          user_metadata: {
            name: 'Demo User',
            business_name: 'Demo Business',
            subscription_tier: 'essentials'
          }
        }
      }
    };
  }

  async signUp(options: SignUpOptions): Promise<AuthResponse> {
    console.log('Mock signup attempt:', options.email);
    
    const mockUser: User = {
      id: 'mock-user-' + Date.now(),
      email: options.email,
      user_metadata: options.options?.data
    };

    this.currentUser = mockUser;
    
    return {
      data: { user: mockUser },
      error: null
    };
  }

  async signInWithPassword(options: SignInOptions): Promise<AuthResponse> {
    console.log('Mock signin attempt:', options.email);
    
    const mockUser: User = {
      id: 'mock-user-signin',
      email: options.email,
      user_metadata: {
        name: 'Demo User',
        business_name: 'Demo Business',
        subscription_tier: 'essentials'
      }
    };

    this.currentUser = mockUser;
    
    return {
      data: { user: mockUser },
      error: null
    };
  }

  async signInWithOAuth(options: OAuthOptions): Promise<AuthResponse> {
    console.log('Mock OAuth signin attempt:', options.provider);
    
    const mockUser: User = {
      id: 'mock-oauth-user',
      email: 'oauth@wasper.ai',
      user_metadata: {
        name: 'OAuth User',
        business_name: 'OAuth Business',
        subscription_tier: 'essentials'
      }
    };

    this.currentUser = mockUser;
    
    // Simulate OAuth redirect
    if (options.options?.redirectTo) {
      setTimeout(() => {
        window.location.href = options.options!.redirectTo!;
      }, 1000);
    }
    
    return {
      data: { user: mockUser },
      error: null
    };
  }

  async signOut(): Promise<{ error: Error | null }> {
    this.currentUser = null;
    return { error: null };
  }
}

// Mock database service for development
class MockDatabase {
  async getUserProfile(userId: string) {
    console.log('Mock getUserProfile:', userId);
    return {
      data: {
        id: userId,
        business_name: 'Demo Business',
        business_type: 'Digital Marketing',
        subscription_tier: 'essentials',
        onboarding_completed: true
      },
      error: null
    };
  }

  async updateUserProfile(userId: string, data: any) {
    console.log('Mock updateUserProfile:', userId, data);
    return {
      data: { ...data, id: userId },
      error: null
    };
  }

  async updateTaskProgress(taskId: string, completed: boolean, notes?: string) {
    console.log('Mock updateTaskProgress:', taskId, completed, notes);
    return {
      data: { taskId, completed, notes },
      error: null
    };
  }
}

// Export mock services for development
export const auth = new MockAuth();
export const db = new MockDatabase();

// Note: In production, this would be replaced with actual Supabase client:
// import { createClient } from '@supabase/supabase-js'
// const supabaseUrl = 'YOUR_SUPABASE_URL'
// const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'
// export const supabase = createClient(supabaseUrl, supabaseKey)
// export const auth = supabase.auth
// export const db = supabase