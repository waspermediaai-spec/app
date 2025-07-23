// Simple test script to verify Supabase connection
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('🧪 Testing Supabase Connection...');
console.log('📊 URL:', supabaseUrl ? 'Set ✅' : 'Missing ❌');
console.log('🔑 Service Key:', supabaseServiceKey ? 'Set ✅' : 'Missing ❌');

if (!supabaseUrl || !supabaseServiceKey) {
  console.log('❌ Missing Supabase credentials');
  process.exit(1);
}

try {
  const supabase = createClient(supabaseUrl, supabaseServiceKey);
  
  // Test connection
  const { data, error } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 5
  });
  
  if (error) {
    console.log('❌ Connection failed:', error.message);
    console.log('💡 Check your Supabase project settings and API keys');
  } else {
    console.log('✅ Supabase connection successful!');
    console.log('👥 Users in database:', data.users.length);
    console.log('🎯 Connection working perfectly');
  }
} catch (err) {
  console.log('❌ Connection error:', err.message);
}