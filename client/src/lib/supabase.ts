import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only create Supabase client if credentials are available (for development)
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Auth helper functions
export const auth = {
  signUp: (email: string, password: string, metadata?: any) =>
    supabase?.auth.signUp({ email, password, options: { data: metadata } }),
  
  signIn: (email: string, password: string) =>
    supabase?.auth.signInWithPassword({ email, password }),
  
  signOut: () => supabase?.auth.signOut(),
  
  getUser: () => supabase?.auth.getUser() || Promise.resolve({ data: { user: null }, error: null }),
  
  onAuthStateChange: (callback: (event: string, session: any) => void) =>
    supabase?.auth.onAuthStateChange(callback) || { data: { subscription: { unsubscribe: () => {} } } },
};

// Database helper functions for task management
export const db = {
  // Get user profile with subscription info
  getUserProfile: (userId: string) =>
    supabase
      ?.from('users')
      .select('*')
      .eq('supabase_id', userId)
      .single() || Promise.resolve({ data: null, error: null }),
  
  // Create user profile after signup
  createUserProfile: (userData: any) =>
    supabase?.from('users').insert(userData) || Promise.resolve({ data: null, error: null }),
  
  // Get weekly tasks for user
  getWeeklyTasks: (userId: number, weekNumber: number, year: number) =>
    supabase
      ?.from('task_lists')
      .select(`
        *,
        task_progress(*)
      `)
      .eq('user_id', userId)
      .eq('week_number', weekNumber)
      .eq('year', year) || Promise.resolve({ data: [], error: null }),
  
  // Create new task list
  createTaskList: (taskListData: any) =>
    supabase?.from('task_lists').insert(taskListData) || Promise.resolve({ data: null, error: null }),
  
  // Update task completion
  updateTaskProgress: (taskId: number, completed: boolean, notes?: string) =>
    supabase
      ?.from('task_progress')
      .upsert({
        task_id: taskId,
        completed,
        notes,
        completed_at: completed ? new Date().toISOString() : null,
      }) || Promise.resolve({ data: null, error: null }),
  
  // Get completion stats for dashboard
  getCompletionStats: (userId: number) =>
    supabase
      ?.from('task_progress')
      .select('completed, created_at')
      .eq('user_id', userId) || Promise.resolve({ data: [], error: null }),
};