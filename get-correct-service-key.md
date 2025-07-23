# Get Your Correct Supabase Service Role Key

## The Issue
Your current service role key is showing as "Invalid API key" - this means it's either:
1. Incomplete/truncated 
2. From wrong location in dashboard
3. Project permissions issue

## Where to Find the Correct Key

### Step 1: Go to Your Supabase Project
- Visit: https://app.supabase.com/projects
- Click on your project (cbwcijudvcvuirwmgzag)

### Step 2: Navigate to API Settings  
- Click **Settings** in the left sidebar
- Click **API** in the settings menu

### Step 3: Copy the Service Role Key
Look for the section called **Project API keys**:

```
Project API keys
Use these keys in your application.

anon public             eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  [REVEALED]
service_role secret     eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...  [CLICK TO REVEAL]
```

- Click **[CLICK TO REVEAL]** next to `service_role secret`
- Copy the ENTIRE long token (should be 150+ characters)

## Current Status
- ✅ Supabase URL is correct: `https://cbwcijudvcvuirwmgzag.supabase.co`
- ✅ Anon key is correct  
- ❌ Service role key needs to be the full token from dashboard

## Expected Format
The service role key should look like:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNid2NpanVkdmN2dWlyd21nemFnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTY0NjkwOTQ0MywiZXhwIjoyMDEyNDg5NDQzfQ.very_long_signature_part_here
```

Once you provide the complete service role key, your authentication system will work perfectly!