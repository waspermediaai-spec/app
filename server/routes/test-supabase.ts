import { Router } from 'express';
import { supabaseAdmin } from '../lib/supabase';

const router = Router();

// Test Supabase connection
router.get('/api/test-supabase', async (req, res) => {
  try {
    console.log('Testing Supabase connection...');
    
    // Test 1: Check if we can connect to Supabase
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1
    });

    if (error) {
      console.error('Supabase connection error:', error);
      return res.status(500).json({
        success: false,
        error: 'Supabase connection failed',
        details: error.message
      });
    }

    // Test 2: Check database connection
    const { data: tables, error: dbError } = await supabaseAdmin
      .from('information_schema.tables')
      .select('table_name')
      .limit(1);

    console.log('Supabase connection successful!');
    console.log('User count:', data.users.length);

    res.json({
      success: true,
      message: 'Supabase connection working correctly',
      connection: {
        auth: 'connected',
        database: dbError ? 'error' : 'connected',
        userCount: data.users.length
      },
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('Supabase test error:', error);
    res.status(500).json({
      success: false,
      error: 'Test failed',
      details: error.message
    });
  }
});

export default router;