# Supabase Setup Guide for Wasper.ai

## What We Need From Your Supabase Dashboard

### Step 1: Access Your Project Settings
1. Go to https://supabase.com/dashboard/projects
2. Click on your project
3. Navigate to **Settings** → **API** (in the left sidebar)

### Step 2: Copy These 3 Values

#### Project URL
- Look for "Project URL" 
- Should be: `https://[your-project-id].supabase.co`
- This is your **SUPABASE_URL**

#### API Keys Section
You'll see two keys:

**1. anon public key**
- Starts with `eyJ`
- This is your **SUPABASE_ANON_KEY** (for frontend)

**2. service_role secret key**  
- Also starts with `eyJ`
- This is your **SUPABASE_SERVICE_ROLE_KEY** (for backend)

### Current Issue
The key you provided (`sb_publishable_BPd1pVcUA1Ddxrk3SgksUw_k4a4bAPU`) is a publishable key, but we need the JWT tokens that start with `eyJ`.

### What These Keys Do
- **Project URL**: Connects to your Supabase instance
- **Anon Key**: Safe for frontend, allows public operations
- **Service Role Key**: Server-side only, has admin privileges for user creation

Once you provide these 3 values, I'll update the environment and test the connection immediately.