import type { Express } from "express";
import { databaseAuth } from "../auth-fallback";
import { supabaseAdmin, testSupabaseConnection } from "../lib/supabase";
import { z } from "zod";

// Auth schemas
const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  businessType: z.string().optional()
});

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export function registerAuthRoutes(app: Express) {
  
  // Sign up new user
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const body = signUpSchema.parse(req.body);
      
      // Try Supabase first, fallback to database auth
      const supabaseAvailable = await testSupabaseConnection();
      let result;
      
      let method = 'database';
      
      if (supabaseAvailable.success) {
        // Use Supabase for authentication
        try {
          const { data, error } = await supabaseAdmin.auth.admin.createUser({
            email: body.email,
            password: body.password,
            email_confirm: true,
            user_metadata: {
              name: body.name,
              businessType: body.businessType || 'small_business'
            }
          });
          
          if (error) {
            throw new Error(error.message);
          }
          
          result = { success: true, user: data.user };
          method = 'supabase';
        } catch (supabaseError: any) {
          console.log('Supabase signup failed, using database fallback:', supabaseError.message);
          result = await databaseAuth.createUser(body.email, body.password, {
            name: body.name,
            businessType: body.businessType
          });
          method = 'database';
        }
      } else {
        // Use database authentication directly
        result = await databaseAuth.createUser(body.email, body.password, {
          name: body.name,
          businessType: body.businessType
        });
        method = 'database';
      }
      
      if (result.success) {
        res.json({
          success: true,
          user: result.user,
          message: `Account created successfully using ${method} authentication`
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }
      
    } catch (error: any) {
      console.error('Signup error:', error);
      res.status(400).json({
        success: false,
        error: error.message || "Signup failed"
      });
    }
  });

  // Sign in user
  app.post("/api/auth/signin", async (req, res) => {
    try {
      const body = signInSchema.parse(req.body);
      
      // Try Supabase first, fallback to database auth
      const supabaseAvailable = await testSupabaseConnection();
      let result;
      let method = 'database';
      
      if (supabaseAvailable.success) {
        try {
          const { data, error } = await supabaseAdmin.auth.admin.listUsers();
          if (error) throw new Error(error.message);
          
          // Find user in Supabase
          const user = data.users.find(u => u.email === body.email);
          if (user) {
            // Use Supabase auth
            const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
              email: body.email,
              password: body.password
            });
            
            if (signInError) throw new Error(signInError.message);
            
            result = { success: true, user: signInData.user };
            method = 'supabase';
          } else {
            throw new Error('User not found in Supabase');
          }
        } catch (supabaseError: any) {
          console.log('Supabase signin failed, using database fallback:', supabaseError.message);
          result = await databaseAuth.signIn(body.email, body.password);
          method = 'database';
        }
      } else {
        // Use database authentication directly
        result = await databaseAuth.signIn(body.email, body.password);
        method = 'database';
      }
      
      if (result.success) {
        res.json({
          success: true,
          user: result.user,
          token: result.token,
          message: `Signed in successfully using ${method} authentication`
        });
      } else {
        res.status(401).json({
          success: false,
          error: result.error
        });
      }
      
    } catch (error: any) {
      console.error('Signin error:', error);
      res.status(401).json({
        success: false,
        error: error.message || "Sign in failed"
      });
    }
  });

  // Test authentication system
  app.get("/api/auth/status", async (req, res) => {
    try {
      const supabaseTest = await testSupabaseConnection();
      const databaseTest = await databaseAuth.testConnection();
      
      res.json({
        supabase: {
          available: supabaseTest.success,
          error: supabaseTest.error
        },
        database: {
          available: databaseTest.success,
          error: databaseTest.error
        },
        primaryMethod: databaseTest.success ? 'database' : 'none',
        status: databaseTest.success ? 'operational' : 'down'
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message
      });
    }
  });
}