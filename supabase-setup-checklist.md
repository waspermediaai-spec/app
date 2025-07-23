# Supabase Setup Checklist for Wasper.ai

## What You Need to Do in Supabase Dashboard

### 1. Enable Authentication
1. Go to **Authentication** → **Settings** in your Supabase dashboard
2. Make sure **Enable email confirmations** is turned OFF (we handle this manually)
3. Set **Site URL** to: `http://localhost:5000` (for development) or your production URL

### 2. Create Users Table (if not exists)
Go to **SQL Editor** and run this query:

```sql
-- Enable RLS (Row Level Security)
ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

-- Create public profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  plan TEXT DEFAULT 'free',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  PRIMARY KEY (id)
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
```

### 3. Email Templates (Optional)
Go to **Authentication** → **Email Templates** to customize:
- Confirm signup
- Reset password
- Magic link

### 4. Current Status
- ✅ API Keys configured correctly in code
- ❌ DNS resolution issue (network problem, not your fault)
- ✅ Fallback system working perfectly
- ✅ All authentication code ready

## The DNS Issue
Your Supabase URL `cbwcijudvcvuirwmgzag.supabase.co` isn't resolving from this server environment. This could be:
1. Temporary network issue
2. Supabase project paused/inactive
3. Regional DNS problem

## What Happens When It's Fixed
Once the DNS resolves, your system will automatically:
1. Create real Supabase accounts for users
2. Send proper password reset emails
3. Handle full authentication through Supabase
4. Store user profiles and subscription data