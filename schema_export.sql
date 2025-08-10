-- Wasper.ai Database Schema Export
-- Generated for audit purposes - includes all core tables and relationships

-- User accounts with Supabase auth integration
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  supabase_id TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  business_name TEXT,
  business_type TEXT,
  goals JSONB,
  subscription_tier TEXT DEFAULT 'free',
  custom_pricing INTEGER,
  integration_access BOOLEAN DEFAULT false,
  vat_number TEXT,
  country_code TEXT DEFAULT 'IE',
  stripe_customer_id TEXT,
  subscription_id TEXT,
  subscription_status TEXT DEFAULT 'inactive',
  is_main_account BOOLEAN DEFAULT true,
  parent_user_id INTEGER REFERENCES users(id),
  seat_number INTEGER,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Revenue tracking for detailed financial analytics
CREATE TABLE revenue_records (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) NOT NULL,
  subscription_tier TEXT NOT NULL,
  base_price_eur INTEGER NOT NULL,
  custom_price_eur INTEGER,
  integration_fee_eur INTEGER DEFAULT 0,
  vat_rate INTEGER DEFAULT 2300,
  vat_amount_eur INTEGER DEFAULT 0,
  vat_number TEXT,
  total_amount_eur INTEGER NOT NULL,
  stripe_payment_id TEXT,
  bank_payment_id TEXT,
  payment_method TEXT DEFAULT 'stripe',
  billing_period TEXT DEFAULT 'monthly',
  recorded_at TIMESTAMP DEFAULT NOW() NOT NULL,
  period_start TIMESTAMP NOT NULL,
  period_end TIMESTAMP NOT NULL
);

-- Client onboarding questionnaire data
CREATE TABLE client_onboarding (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  business_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  questionnaire_data JSONB NOT NULL,
  marketing_plan JSONB,
  ai_analysis JSONB,
  status TEXT DEFAULT 'pending',
  admin_approved BOOLEAN DEFAULT false,
  user_confirmed BOOLEAN DEFAULT false,
  impact_team_assigned BOOLEAN DEFAULT false,
  submission_date TIMESTAMP DEFAULT NOW(),
  admin_approval_date TIMESTAMP,
  user_confirmation_date TIMESTAMP,
  team_assignment_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Task management system
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  task_type TEXT DEFAULT 'weekly_checklist',
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'pending',
  due_date TIMESTAMP,
  assigned_to TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  completed_at TIMESTAMP
);

-- Session storage (required for authentication)
CREATE TABLE sessions (
  sid VARCHAR PRIMARY KEY,
  sess JSONB NOT NULL,
  expire TIMESTAMP NOT NULL
);

-- Admin accounts with enhanced security
CREATE TABLE admin_accounts (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'admin',
  first_name TEXT,
  last_name TEXT,
  phone_number TEXT,
  department TEXT,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  failed_login_attempts INTEGER DEFAULT 0,
  account_locked_until TIMESTAMP,
  password_reset_token TEXT,
  password_reset_expires TIMESTAMP,
  security_question_1 TEXT,
  security_answer_1_hash TEXT,
  security_question_2 TEXT,
  security_answer_2_hash TEXT,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Admin activity audit log
CREATE TABLE admin_audit_log (
  id SERIAL PRIMARY KEY,
  admin_id INTEGER REFERENCES admin_accounts(id),
  admin_email TEXT,
  action TEXT NOT NULL,
  action_details TEXT,
  success BOOLEAN DEFAULT true,
  error_message TEXT,
  ip_address INET,
  user_agent TEXT,
  session_id TEXT,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Marketing chat interactions
CREATE TABLE chat_interactions (
  id SERIAL PRIMARY KEY,
  user_id TEXT,
  session_id TEXT NOT NULL,
  persona TEXT NOT NULL,
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  interaction_metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Contact form submissions
CREATE TABLE contact_submissions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  subject TEXT,
  form_type TEXT DEFAULT 'general',
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Bank payment tracking
CREATE TABLE bank_payments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) NOT NULL,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  subscription_tier TEXT NOT NULL,
  amount_received INTEGER NOT NULL,
  expected_amount INTEGER NOT NULL,
  vat_included BOOLEAN DEFAULT true,
  bank_reference TEXT,
  payment_date TIMESTAMP NOT NULL,
  reconciled BOOLEAN DEFAULT false,
  notes TEXT,
  processed_by TEXT,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Create indexes for performance
CREATE INDEX idx_users_supabase_id ON users(supabase_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_revenue_records_user_id ON revenue_records(user_id);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_admin_audit_log_admin_id ON admin_audit_log(admin_id);
CREATE INDEX idx_chat_interactions_session_id ON chat_interactions(session_id);
CREATE INDEX idx_sessions_expire ON sessions(expire);