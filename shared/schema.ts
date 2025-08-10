import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User accounts with Supabase auth integration
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  supabaseId: text("supabase_id").unique().notNull(),
  email: text("email").unique().notNull(),
  name: text("name").notNull(),
  businessName: text("business_name"),
  businessType: text("business_type"),
  goals: jsonb("goals"), // Business goals from onboarding
  subscriptionTier: text("subscription_tier").default("free"), // free, essentials, growth, impact
  customPricing: integer("custom_pricing"), // Custom pricing for Growth/Impact plans (in cents)
  integrationAccess: boolean("integration_access").default(false), // Platform integrations add-on (+€79/mo)
  vatNumber: text("vat_number"), // Optional VAT number for record-keeping (does not affect pricing)
  countryCode: text("country_code").default("IE"), // Customer country for VAT calculation
  stripeCustomerId: text("stripe_customer_id"),
  subscriptionId: text("subscription_id"),
  subscriptionStatus: text("subscription_status").default("inactive"),
  isMainAccount: boolean("is_main_account").default(true), // Primary account holder
  parentUserId: integer("parent_user_id"), // For seat users, references main account
  seatNumber: integer("seat_number"), // 1, 2, 3 for additional seats
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Revenue tracking for detailed financial analytics
export const revenueRecords = pgTable("revenue_records", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  subscriptionTier: text("subscription_tier").notNull(), // essentials, growth, impact
  basePriceEur: integer("base_price_eur").notNull(), // Base price in cents (€49 = 4900)
  customPriceEur: integer("custom_price_eur"), // Custom pricing for Growth/Impact
  integrationFeeEur: integer("integration_fee_eur").default(0), // €79 integration fee in cents
  vatRate: integer("vat_rate").default(2300), // VAT rate in basis points (23% = 2300)
  vatAmountEur: integer("vat_amount_eur").default(0), // VAT amount in cents
  vatNumber: text("vat_number"), // Optional VAT number for record-keeping only
  totalAmountEur: integer("total_amount_eur").notNull(), // Total amount in cents
  stripePaymentId: text("stripe_payment_id"),
  bankPaymentId: text("bank_payment_id"), // Reference to bank payment record
  paymentMethod: text("payment_method").default("stripe"), // stripe, bank_transfer
  billingPeriod: text("billing_period").default("monthly"), // monthly, annual
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
});

// Bank payment tracking for existing clients
export const bankPayments = pgTable("bank_payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  subscriptionTier: text("subscription_tier").notNull(), // essentials, growth, impact
  amountReceived: integer("amount_received").notNull(), // Amount in cents
  expectedAmount: integer("expected_amount").notNull(), // Expected amount in cents
  vatIncluded: boolean("vat_included").default(true),
  bankReference: text("bank_reference"), // Bank transaction reference
  paymentDate: timestamp("payment_date").notNull(),
  reconciled: boolean("reconciled").default(false), // Whether payment has been matched
  notes: text("notes"), // Admin notes
  processedBy: text("processed_by"), // Admin who processed the payment
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Client onboarding questionnaire data for Growth and Impact plans
export const clientOnboarding = pgTable("client_onboarding", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  businessName: text("business_name").notNull(),
  contactPerson: text("contact_person").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  industry: text("industry").notNull(),
  businessSize: text("business_size"), // Nullable in actual DB
  monthlyBudget: integer("monthly_budget"), // Nullable in actual DB
  targetAudience: text("target_audience"), // Nullable in actual DB
  businessGoals: text("business_goals").array(), // Nullable in actual DB - PostgreSQL ARRAY
  currentMarketingChallenges: text("current_marketing_challenges").array(), // Nullable in actual DB - PostgreSQL ARRAY  
  preferredCommunicationChannels: text("preferred_communication_channels").array(), // Array of channels
  socialMediaPreferences: jsonb("social_media_preferences"), // Platform preferences and content types
  websiteUrl: text("website_url"),
  competitorWebsites: text("competitor_websites").array(), // Array of competitor URLs
  brandGuidelines: text("brand_guidelines"), // Single text field, not JSONB
  subscriptionTier: text("subscription_tier").notNull(), // growth, impact
  onboardingStatus: text("onboarding_status").default("pending"), // pending, in_progress, completed
  
  // Impact plan specific fields for sophisticated business intelligence
  budgetAllocation: jsonb("budget_allocation"), // Budget breakdown: paidAds, contentCreation, etc.
  currentKPIs: text("current_kpis"), // Current KPIs being tracked
  primaryCompetitors: text("primary_competitors"), // Main competitors list
  competitiveAdvantage: text("competitive_advantage"), // Unique competitive advantage
  geographicFocus: text("geographic_focus"), // local, national, european, global
  marketChallenges: text("market_challenges"), // Biggest market challenges
  previousMarketing: text("previous_marketing"), // Previous marketing initiatives
  brandVoice: text("brand_voice"), // Brand voice/personality description
  contentTypes: text("content_types").array(), // Preferred content types array
  additionalContext: text("additional_context"), // Additional strategic context
  approvedByAccountManager: boolean("approved_by_account_manager").default(false),
  accountManagerId: text("account_manager_id"), // Staff member ID who approved
  approvalDate: timestamp("approval_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Social media account connections for clients
export const socialMediaAccounts = pgTable("social_media_accounts", {
  id: serial("id").primaryKey(),
  clientOnboardingId: integer("client_onboarding_id").references(() => clientOnboarding.id).notNull(),
  platform: text("platform").notNull(), // facebook, instagram, linkedin, twitter, youtube, tiktok
  platformAccountId: text("platform_account_id"), // Platform's unique ID
  accountHandle: text("account_handle"), // @username or page name
  accountName: text("account_name"), // Display name
  isConnected: boolean("is_connected").default(false),
  accessToken: text("access_token"), // Encrypted access token
  refreshToken: text("refresh_token"), // Encrypted refresh token
  tokenExpiry: timestamp("token_expiry"),
  followers: integer("followers").default(0),
  following: integer("following").default(0),
  postsCount: integer("posts_count").default(0),
  engagementRate: integer("engagement_rate").default(0), // Percentage * 100
  lastSync: timestamp("last_sync"),
  connectionStatus: text("connection_status").default("disconnected"), // connected, disconnected, error, expired
  errorMessage: text("error_message"),
  managedBy: text("managed_by"), // Staff member ID managing this account
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Social media posts and content management
export const socialMediaPosts = pgTable("social_media_posts", {
  id: serial("id").primaryKey(),
  clientOnboardingId: integer("client_onboarding_id").references(() => clientOnboarding.id).notNull(),
  accountId: integer("account_id").references(() => socialMediaAccounts.id).notNull(),
  platform: text("platform").notNull(),
  postType: text("post_type").notNull(), // text, image, video, carousel, story
  content: text("content").notNull(),
  mediaUrls: jsonb("media_urls"), // Array of image/video URLs
  hashtags: jsonb("hashtags"), // Array of hashtags
  scheduledFor: timestamp("scheduled_for"),
  publishedAt: timestamp("published_at"),
  platformPostId: text("platform_post_id"), // Post ID from social platform
  status: text("status").default("draft"), // draft, scheduled, published, failed
  engagement: jsonb("engagement"), // {likes, comments, shares, views, reach}
  createdBy: text("created_by").notNull(), // Staff member ID who created post
  approvedBy: text("approved_by"), // Staff member ID who approved post
  clientApproved: boolean("client_approved").default(false),
  clientFeedback: text("client_feedback"),
  performanceScore: integer("performance_score"), // 1-100 based on engagement
  campaignId: integer("campaign_id"), // Reference to marketing campaign
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Marketing campaigns for clients
export const marketingCampaigns = pgTable("marketing_campaigns", {
  id: serial("id").primaryKey(),
  clientOnboardingId: integer("client_onboarding_id").references(() => clientOnboarding.id).notNull(),
  campaignName: text("campaign_name").notNull(),
  campaignType: text("campaign_type").notNull(), // brand_awareness, lead_generation, sales, engagement
  description: text("description"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  budget: integer("budget"), // Budget in euros
  targetAudience: jsonb("target_audience"), // Audience targeting details
  platforms: jsonb("platforms").notNull(), // Array of social media platforms
  kpis: jsonb("kpis"), // Key performance indicators
  status: text("status").default("planning"), // planning, active, paused, completed
  results: jsonb("results"), // Campaign performance data
  managedBy: text("managed_by").notNull(), // Staff member ID managing campaign
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Client approval workflow for content
export const contentApprovals = pgTable("content_approvals", {
  id: serial("id").primaryKey(),
  clientOnboardingId: integer("client_onboarding_id").references(() => clientOnboarding.id).notNull(),
  contentType: text("content_type").notNull(), // post, campaign, strategy
  contentId: integer("content_id").notNull(), // Reference to post or campaign ID
  submittedBy: text("submitted_by").notNull(), // Staff member who submitted for approval
  submissionDate: timestamp("submission_date").defaultNow().notNull(),
  clientNotified: boolean("client_notified").default(false),
  approvalStatus: text("approval_status").default("pending"), // pending, approved, rejected, revision_requested
  clientFeedback: text("client_feedback"),
  revisionNotes: text("revision_notes"),
  approvedAt: timestamp("approved_at"),
  rejectedAt: timestamp("rejected_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// WeTransfer file transfer notifications (lightweight tracking)
export const wetransferNotifications = pgTable("wetransfer_notifications", {
  id: serial("id").primaryKey(),
  transferId: text("transfer_id").unique().notNull(), // WeTransfer transfer ID
  senderName: text("sender_name").notNull(),
  senderEmail: text("sender_email").notNull(),
  recipientName: text("recipient_name").notNull(),
  recipientEmail: text("recipient_email").notNull(),
  fileName: text("file_name"), // Original filename
  fileCount: integer("file_count").default(1),
  transferSize: text("transfer_size"), // Human readable size (e.g., "2.3 GB")
  projectRef: text("project_ref"), // Optional project reference
  status: text("status").default("completed"), // completed, expired, downloaded
  transferUrl: text("transfer_url"), // WeTransfer download URL
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  notifiedAt: timestamp("notified_at").defaultNow().notNull(),
});

// WhatsApp Business chat sessions (Impact plan only)
export const whatsappSessions = pgTable("whatsapp_sessions", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").references(() => users.id).notNull(),
  clientName: text("client_name").notNull(),
  clientEmail: text("client_email").notNull(),
  sessionId: text("session_id").unique().notNull(), // WhatsApp session identifier
  businessNumber: text("business_number").notNull(), // Wasper Media business WhatsApp number
  sessionStarted: timestamp("session_started").defaultNow().notNull(),
  lastActivity: timestamp("last_activity").defaultNow().notNull(),
  status: text("status").default("active"), // active, ended
  messageCount: integer("message_count").default(0), // Approximate message count (not content)
  projectContext: text("project_context"), // Optional project context
  assignedStaff: text("assigned_staff"), // Staff member handling the conversation
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const accountSeats = pgTable("account_seats", {
  id: serial("id").primaryKey(),
  mainUserId: integer("main_user_id").references(() => users.id).notNull(),
  seatUserId: integer("seat_user_id").references(() => users.id).notNull(),
  seatNumber: integer("seat_number").notNull(), // 1, 2, 3
  isActive: boolean("is_active").default(true),
  inviteEmail: text("invite_email"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Secure Admin System with Email-Based Authentication
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").unique().notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  username: text("username").unique().notNull(),
  passwordHash: text("password_hash").notNull(), // bcrypt hashed password
  role: text("role").notNull().default("admin"), // admin, super_admin, marketing_manager
  department: text("department").default("operations"),
  isActive: boolean("is_active").default(true),
  mustChangePassword: boolean("must_change_password").default(true),
  lastLogin: timestamp("last_login"),
  loginAttempts: integer("login_attempts").default(0),
  lockedUntil: timestamp("locked_until"), // Account lockout
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  twoFactorSecret: text("two_factor_secret"), // TOTP secret key
  backupCodes: jsonb("backup_codes"), // Array of backup codes
  securityQuestion1: text("security_question_1"),
  securityAnswer1Hash: text("security_answer_1_hash"), // bcrypt hashed
  securityQuestion2: text("security_question_2"),
  securityAnswer2Hash: text("security_answer_2_hash"), // bcrypt hashed
  passwordResetToken: text("password_reset_token"),
  passwordResetExpires: timestamp("password_reset_expires"),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Admin audit logging for security compliance  
export const adminAuditLog = pgTable("admin_audit_log", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").references(() => adminUsers.id),
  adminEmail: text("admin_email").notNull(),
  action: text("action").notNull(), // login, logout, password_change, user_create, etc.
  actionDetails: jsonb("action_details"), // Additional context data
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  success: boolean("success").default(true),
  errorMessage: text("error_message"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Gamified Department Collaboration System
export const collaborationTasks = pgTable("collaboration_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  departments: jsonb("departments").notNull(), // Array of department names
  status: text("status").default("pending").notNull(), // pending, in_progress, completed
  priority: text("priority").default("medium").notNull(), // low, medium, high
  points: integer("points").default(10).notNull(),
  deadline: timestamp("deadline").notNull(),
  assignedTo: jsonb("assigned_to").notNull(), // Array of user IDs/emails
  createdBy: text("created_by").notNull(),
  completedAt: timestamp("completed_at"),
  progress: integer("progress").default(0).notNull(), // 0-100
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const departmentStats = pgTable("department_stats", {
  id: serial("id").primaryKey(),
  departmentName: text("department_name").notNull().unique(),
  totalPoints: integer("total_points").default(0).notNull(),
  completedTasks: integer("completed_tasks").default(0).notNull(),
  pendingTasks: integer("pending_tasks").default(0).notNull(),
  collaborationRating: integer("collaboration_rating").default(0).notNull(), // 0-100
  badges: jsonb("badges").default([]).notNull(), // Array of achievement badges
  level: integer("level").default(1).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const collaborationProgress = pgTable("collaboration_progress", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").references(() => collaborationTasks.id).notNull(),
  userId: text("user_id").notNull(),
  departmentName: text("department_name").notNull(),
  progressUpdate: integer("progress_update").notNull(), // Progress delta
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Secure Staff Authentication System
export const staffMembers = pgTable("staff_members", {
  id: serial("id").primaryKey(),
  username: text("username").unique().notNull(),
  email: text("email").unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  department: text("department").notNull(),
  permissions: text("permissions").default("standard").notNull(), // standard, manager, admin
  location: text("location").default("ireland").notNull(), // ireland, pakistan
  currency: text("currency").default("EUR").notNull(), // EUR, PKR
  isActive: boolean("is_active").default(true).notNull(),
  mustChangePassword: boolean("must_change_password").default(true).notNull(),
  resetToken: text("reset_token"), // For password reset functionality
  resetTokenExpires: timestamp("reset_token_expires"), // Reset token expiration
  lastLogin: timestamp("last_login"),
  
  // Security Questions for enhanced protection (Phase 1 Security)
  hasSetupSecurity: boolean("has_setup_security").default(false).notNull(),
  securityQuestion1: text("security_question_1"), // First security question
  securityAnswer1Hash: text("security_answer_1_hash"), // Hashed answer
  securityQuestion2: text("security_question_2"), // Second security question
  securityAnswer2Hash: text("security_answer_2_hash"), // Hashed answer
  securitySetupAt: timestamp("security_setup_at"), // When security was configured
  
  createdBy: text("created_by").notNull(), // Admin who created this user
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Staff login sessions for security
export const staffSessions = pgTable("staff_sessions", {
  id: serial("id").primaryKey(),
  staffId: integer("staff_id").references(() => staffMembers.id).notNull(),
  sessionToken: text("session_token").unique().notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  expiresAt: timestamp("expires_at").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Multi-Tenant Impact User Team Assignments (CRITICAL FOR DATA ISOLATION)
export const impactUserAssignments = pgTable("impact_user_assignments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull().unique(), // Each Impact user has ONE assignment setup
  companyName: text("company_name").notNull(),
  businessIndustry: text("business_industry").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone"),
  
  // Team Assignment Mapping - Each Impact User assigned to specific team members
  accountManagerId: text("account_manager_id").notNull(), // sarah.connor, michael.brown, etc.
  socialMediaManagerId: text("social_media_manager_id").notNull(), // john.smith, emma.watson, etc.
  videoProductionManagerId: text("video_production_manager_id").notNull(), // michael.brown, etc.
  marketingManagerId: text("marketing_manager_id").notNull(), // emma.watson, david.kim, etc.
  productionManagerId: text("production_manager_id").notNull(), // alex.murphy, sophie.collins, etc.
  videoEditorId: text("video_editor_id").notNull(), // mark.thompson, etc.
  masterDashboardUserId: text("master_dashboard_user_id").notNull(), // admin, wasper, etc.
  
  // Optional additional team assignments
  creativeDesignManagerId: text("creative_design_manager_id"), // emma.watson, etc.
  contentSpecialistId: text("content_specialist_id"), // mark.thompson, etc.
  
  // Assignment Metadata
  assignedBy: text("assigned_by").notNull(), // Admin who set up the assignments
  assignmentDate: timestamp("assignment_date").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  notes: text("notes"), // Any special instructions for the team
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// AI Questionnaire Completion Tracking
export const questionnaireCompletions = pgTable("questionnaire_completions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  questionnaireData: jsonb("questionnaire_data").notNull(), // Full questionnaire answers
  completedAt: timestamp("completed_at").defaultNow().notNull(),
  isCompleted: boolean("is_completed").default(true).notNull(),
  canRetake: boolean("can_retake").default(false).notNull(), // Admin can enable retaking
  adminAllowedRetake: text("admin_allowed_retake"), // Admin who allowed retake
  retakeReason: text("retake_reason"), // Reason for allowing retake
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Account Manager Tasks System
export const accountManagerTasks = pgTable("account_manager_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  assignedToStaff: text("assigned_to_staff").notNull(),
  priority: text("priority").default("medium").notNull(), // low, medium, high
  status: text("status").default("pending").notNull(), // pending, in_progress, completed
  dueDate: timestamp("due_date").notNull(),
  createdBy: text("created_by").default("account_manager").notNull(),
  completedAt: timestamp("completed_at"),
  files: jsonb("files").default([]).notNull(), // Array of file attachments
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Staff Attendance Tracking
export const staffAttendance = pgTable("staff_attendance", {
  id: serial("id").primaryKey(),
  staffUsername: text("staff_username").notNull(),
  date: timestamp("date").notNull(),
  checkInTime: timestamp("check_in_time"),
  checkOutTime: timestamp("check_out_time"),
  status: text("status").default("absent").notNull(), // present, absent, late, half_day
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Staff Leave Requests
export const staffLeave = pgTable("staff_leave", {
  id: serial("id").primaryKey(),
  staffUsername: text("staff_username").notNull(),
  staffName: text("staff_name").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  leaveType: text("leave_type").notNull(), // vacation, sick, personal, emergency
  reason: text("reason"),
  status: text("status").default("pending").notNull(), // pending, approved, rejected
  approvedBy: text("approved_by"),
  approvedAt: timestamp("approved_at"),
  daysRequested: integer("days_requested").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Manager Calendar Events
export const managerCalendar = pgTable("manager_calendar", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  eventType: text("event_type").notNull(), // meeting, deadline, reminder, client_call
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  attendees: jsonb("attendees").default([]).notNull(), // Array of staff usernames
  location: text("location"),
  isRecurring: boolean("is_recurring").default(false),
  status: text("status").default("scheduled").notNull(), // scheduled, completed, cancelled
  createdBy: text("created_by").default("account_manager").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Idea Panel for Creative Suggestions
export const ideaPanel = pgTable("idea_panel", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // marketing, process, client_service, efficiency
  submittedBy: text("submitted_by").notNull(),
  priority: text("priority").default("medium").notNull(), // low, medium, high
  status: text("status").default("open").notNull(), // open, under_review, approved, implemented, rejected
  votes: integer("votes").default(0).notNull(),
  implementation: text("implementation"),
  implementedAt: timestamp("implemented_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Staff Notifications System
export const staffNotifications = pgTable("staff_notifications", {
  id: serial("id").primaryKey(),
  recipientUsername: text("recipient_username").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // task_assignment, leave_update, general, urgent
  isRead: boolean("is_read").default(false),
  actionRequired: boolean("action_required").default(false),
  actionUrl: text("action_url"),
  sentBy: text("sent_by").default("system").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  readAt: timestamp("read_at"),
});

// Invoice Checklist for Staff
export const invoiceChecklist = pgTable("invoice_checklist", {
  id: serial("id").primaryKey(),
  staffUsername: text("staff_username").notNull(),
  month: integer("month").notNull(),
  year: integer("year").notNull(),
  location: text("location").notNull(), // Ireland, Pakistan
  currency: text("currency").notNull(), // EUR, PKR
  amount: integer("amount").notNull(), // Amount in smallest currency unit
  description: text("description"),
  status: text("status").default("pending").notNull(), // pending, submitted, approved, paid
  submittedAt: timestamp("submitted_at"),
  approvedAt: timestamp("approved_at"),
  paidAt: timestamp("paid_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Complete the accountSeats table properly
export const accountSeatsComplete = pgTable("account_seats_complete", {
  id: serial("id").primaryKey(),
  mainUserId: integer("main_user_id").references(() => users.id).notNull(),
  seatUserId: integer("seat_user_id").references(() => users.id).notNull(),
  seatNumber: integer("seat_number").notNull(),
  isActive: boolean("is_active").default(true),
  inviteEmail: text("invite_email"),
  inviteToken: text("invite_token"),
  invitedAt: timestamp("invited_at"),
  acceptedAt: timestamp("accepted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Weekly task checklists generated by AI
export const taskLists = pgTable("task_lists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  weekNumber: integer("week_number").notNull(), // Week of the year
  year: integer("year").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  tasks: jsonb("tasks").notNull(), // Array of task objects
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

// Individual task completion tracking
export const taskProgress = pgTable("task_progress", {
  id: serial("id").primaryKey(),
  taskListId: integer("task_list_id").references(() => taskLists.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  taskId: text("task_id").notNull(), // Reference to task in taskList.tasks array
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  sessionId: text("session_id").notNull(),
  persona: text("persona"),
  message: text("message").notNull(),
  response: text("response").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactSubmissions = pgTable("contact_submissions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  message: text("message").notNull(),
  formType: text("form_type").notNull(), // 'contact', 'demo', 'sales', 'strategy'
  subscribeToMarketing: boolean("subscribe_to_marketing").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const rateLimits = pgTable("rate_limits", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id"),
  userId: integer("user_id").references(() => users.id),
  lastMessageTime: timestamp("last_message_time").notNull(),
});

// Task completion tracking
export const weeklyTasks = pgTable("weekly_tasks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  weekNumber: integer("week_number").notNull(), // Weeks since user signup
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  tasks: jsonb("tasks").notNull(), // AI-generated task array
  completedTasks: jsonb("completed_tasks").default([]).notNull(), // Array of completed task IDs
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

// Staff audit log for tracking all staff-related activities
export const staffAuditLog = pgTable("staff_audit_log", {
  id: serial("id").primaryKey(),
  staffId: text("staff_id").notNull(), // Primary staff identifier (username)
  staffUsername: text("staff_username").notNull(), // The staff member affected
  staffName: text("staff_name").notNull(),
  staffEmail: text("staff_email").notNull(),
  staffRole: text("staff_role").notNull(),
  staffDepartment: text("staff_department").notNull(),
  action: text("action").notNull(), // 'created', 'updated', 'deleted', 'login', 'logout', 'upgraded', 'restricted'
  actionBy: text("action_by").notNull(), // Who performed the action (admin username)
  previousData: jsonb("previous_data"), // Previous staff data for update/delete actions
  newData: jsonb("new_data"), // New staff data for create/update actions
  ipAddress: text("ip_address"), // IP address of the person making the change
  userAgent: text("user_agent"), // Browser/device info
  notes: text("notes"), // Optional notes about the action
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Staff invoices for HR management
export const staffInvoices = pgTable("staff_invoices", {
  id: serial("id").primaryKey(),
  staffUsername: text("staff_username").notNull(),
  staffName: text("staff_name").notNull(),
  staffEmail: text("staff_email").notNull(),
  staffRole: text("staff_role").notNull(),
  staffDepartment: text("staff_department").notNull(),
  invoiceMonth: text("invoice_month").notNull(), // Format: "2025-07"
  invoiceYear: integer("invoice_year").notNull(),
  amountEur: integer("amount_eur").notNull(), // Amount in cents
  bankName: text("bank_name"),
  bankAccount: text("bank_account"), // Encrypted/hashed for security
  iban: text("iban"),
  sortCode: text("sort_code"),
  description: text("description"),
  invoiceFileUrl: text("invoice_file_url"), // Cloud storage URL
  invoiceFileName: text("invoice_file_name"),
  status: text("status").default("pending"), // pending, approved, paid, rejected
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  processedAt: timestamp("processed_at"),
  processedBy: text("processed_by"), // Admin who processed
  notes: text("notes"),
});

// Staff activity tracking for screen time and productivity
export const staffActivity = pgTable("staff_activity", {
  id: serial("id").primaryKey(),
  staffUsername: text("staff_username").notNull(),
  staffName: text("staff_name").notNull(),
  staffRole: text("staff_role").notNull(),
  staffDepartment: text("staff_department").notNull(),
  sessionStart: timestamp("session_start").notNull(),
  sessionEnd: timestamp("session_end"),
  loginTime: timestamp("login_time").notNull(),
  logoutTime: timestamp("logout_time"),
  screenActiveTime: integer("screen_active_time").default(0), // Minutes of active screen time
  totalSessionTime: integer("total_session_time").default(0), // Total minutes logged in
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  lastActivityAt: timestamp("last_activity_at"),
  activityType: text("activity_type").default("dashboard"), // dashboard, tasks, projects, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const chatSessions = pgTable("chat_sessions", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").unique().notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  lastActivity: timestamp("last_activity").defaultNow().notNull(),
  messageCount: integer("message_count").default(0).notNull(),
  selectedPersona: text("selected_persona"),
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
});

export const betaSignups = pgTable("beta_signups", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  marketingGoals: text("marketing_goals").notNull(),
  emailConsent: boolean("email_consent").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Marketing emails sent to users
export const marketingEmails = pgTable("marketing_emails", {
  id: serial("id").primaryKey(),
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  htmlContent: text("html_content"),
  sentBy: text("sent_by").notNull(), // Admin who sent the email
  targetTier: text("target_tier"), // 'all', 'essentials', 'growth', 'impact'
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  recipientCount: integer("recipient_count").default(0),
});

// Track which users received which marketing emails
export const userMarketingEmails = pgTable("user_marketing_emails", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  marketingEmailId: integer("marketing_email_id").references(() => marketingEmails.id).notNull(),
  emailSent: boolean("email_sent").default(false), // Whether email was sent to user's email
  dashboardDelivered: boolean("dashboard_delivered").default(true), // Always true for dashboard
  emailSentAt: timestamp("email_sent_at"),
  emailError: text("email_error"), // Error message if email failed
  readAt: timestamp("read_at"), // When user opened email in dashboard
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Shoot booking requests from Impact plan users
export const shootBookings = pgTable("shoot_bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  shootType: text("shoot_type").notNull(), // 'video', 'still', 'both'
  preferredDate1: text("preferred_date_1").notNull(), // First choice date
  preferredDate2: text("preferred_date_2").notNull(), // Second choice date
  timePreferences: text("time_preferences"), // User notes about timing
  scheduleCall: boolean("schedule_call").default(false), // Want pre-shoot call
  notes: text("notes"), // Additional notes/requirements
  referenceFiles: jsonb("reference_files"), // Array of file references/URLs
  status: text("status").default("pending"), // pending, confirmed, completed, cancelled
  confirmedDate: text("confirmed_date"), // Final confirmed date
  assignedStaffId: text("assigned_staff_id"), // Staff member assigned
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Client analytics data - real metrics tracking
export const clientAnalytics = pgTable("client_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  metricDate: timestamp("metric_date").notNull(),
  websiteVisitors: integer("website_visitors").default(0),
  pageViews: integer("page_views").default(0),
  socialMediaFollowers: jsonb("social_media_followers"), // {instagram: 1200, facebook: 800}
  socialMediaEngagement: jsonb("social_media_engagement"), // {likes: 450, comments: 89}
  conversionRate: integer("conversion_rate").default(0), // Stored as basis points (3.5% = 350)
  leadGeneration: integer("lead_generation").default(0),
  adSpend: integer("ad_spend").default(0), // In cents
  adRevenue: integer("ad_revenue").default(0), // In cents
  emailSubscribers: integer("email_subscribers").default(0),
  emailOpenRate: integer("email_open_rate").default(0), // Basis points
  seoRankings: jsonb("seo_rankings"), // {keyword: rank} pairs
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Real analytics reports for clients
export const analyticsReports = pgTable("analytics_reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  reportType: text("report_type").notNull(), // monthly, quarterly, custom
  reportPeriodStart: timestamp("report_period_start").notNull(),
  reportPeriodEnd: timestamp("report_period_end").notNull(),
  reportData: jsonb("report_data").notNull(), // Comprehensive analytics data
  generatedBy: text("generated_by").default("system"),
  sentToClient: boolean("sent_to_client").default(false),
  clientNotifiedAt: timestamp("client_notified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Marketing plans generated for Impact clients
export const marketingPlans = pgTable("marketing_plans", {
  id: serial("id").primaryKey(),
  planId: text("plan_id").unique().notNull(), // Unique plan identifier
  userId: integer("user_id").references(() => users.id),
  businessProfile: jsonb("business_profile").notNull(), // Complete onboarding data
  marketingPlan: jsonb("marketing_plan").notNull(), // Complete AI-generated plan
  status: text("status").default("pending_review").notNull(), // draft, pending_review, being_edited_by_admin, being_edited_by_marketing, returned_for_impact_edit, pending_impact_approval, approved_final, sent_to_account_manager
  generatedWith: text("generated_with").default("grok-ai"), // AI service used (grok-ai, openai)
  reviewedBy: text("reviewed_by"), // Admin who reviewed the plan
  reviewNotes: text("review_notes"), // Admin review comments
  approvedAt: timestamp("approved_at"),
  returnedToImpactUser: boolean("returned_to_impact_user").default(false), // New workflow step
  returnedToImpactAt: timestamp("returned_to_impact_at"), // When plan was returned to Impact user
  userApprovedPlan: boolean("user_approved_plan").default(false), // Impact user final approval
  userApprovedAt: timestamp("user_approved_at"), // When user gave final approval
  
  // Plan Editing and Version Control
  currentVersion: integer("current_version").default(1), // Track plan versions
  editHistory: jsonb("edit_history").default([]), // Array of all edits made
  canBeEditedBy: text("can_be_edited_by").default("master_admin,marketing_branding"), // Who can edit currently
  isBeingEdited: boolean("is_being_edited").default(false), // Lock during editing
  editedBy: text("edited_by"), // Who is currently editing
  editStartedAt: timestamp("edit_started_at"), // When current edit session started
  
  // Final Plan Visibility
  finalPlanSentToMaster: boolean("final_plan_sent_to_master").default(false), // After approval, sent back to master
  finalPlanSentToMarketing: boolean("final_plan_sent_to_marketing").default(false), // After approval, sent back to marketing
  distributedToAccountManager: boolean("distributed_to_account_manager").default(false),
  distributedToSocialMedia: boolean("distributed_to_social_media").default(false),
  accountManagerNotifiedAt: timestamp("account_manager_notified_at"),
  socialMediaNotifiedAt: timestamp("social_media_notified_at"),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Plan review notifications for Master Dashboard
export const planReviewNotifications = pgTable("plan_review_notifications", {
  id: serial("id").primaryKey(),
  planId: text("plan_id").references(() => marketingPlans.planId).notNull(),
  notificationType: text("notification_type").notNull(), // new_plan, revision_requested, approved
  targetDashboard: text("target_dashboard").notNull(), // master, account_manager, social_media
  notificationTitle: text("notification_title").notNull(),
  notificationMessage: text("notification_message").notNull(),
  isRead: boolean("is_read").default(false),
  readBy: text("read_by"), // Who marked it as read
  readAt: timestamp("read_at"),
  actionRequired: boolean("action_required").default(true),
  priority: text("priority").default("normal"), // low, normal, high, urgent
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Marketing plans schema exports
export const insertMarketingPlanSchema = createInsertSchema(marketingPlans);
export const insertPlanReviewNotificationSchema = createInsertSchema(planReviewNotifications);
export type InsertMarketingPlan = z.infer<typeof insertMarketingPlanSchema>;
export type InsertPlanReviewNotification = z.infer<typeof insertPlanReviewNotificationSchema>;
export type MarketingPlan = typeof marketingPlans.$inferSelect;
export type PlanReviewNotification = typeof planReviewNotifications.$inferSelect;

// Admin user types
export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = typeof adminUsers.$inferInsert;

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  passwordHash: true, // Password will be hashed before insert
  passwordResetToken: true,
  passwordResetExpires: true,
});

export type InsertAdminUserType = z.infer<typeof insertAdminUserSchema>;

// Admin audit log types
export type AdminAuditLog = typeof adminAuditLog.$inferSelect;
export type InsertAdminAuditLog = typeof adminAuditLog.$inferInsert;

// Type exports for use across the application
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const insertUserSchema = createInsertSchema(users);
export type InsertUserType = z.infer<typeof insertUserSchema>;

// Real content calendar entries
export const contentCalendarEntries = pgTable("content_calendar_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  entryDate: timestamp("entry_date").notNull(),
  platform: text("platform").notNull(), // instagram, facebook, tiktok, etc.
  contentType: text("content_type").notNull(), // post, story, reel, video
  contentTitle: text("content_title").notNull(),
  contentDescription: text("content_description"),
  hashtags: text("hashtags"),
  mediaUrls: jsonb("media_urls"), // Array of media file URLs
  scheduledFor: timestamp("scheduled_for"),
  publishedAt: timestamp("published_at"),
  status: text("status").default("draft"), // draft, scheduled, published, archived
  performance: jsonb("performance"), // {likes: 123, comments: 45, shares: 12}
  assignedToStaff: text("assigned_to_staff"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Checklist management for approved marketing plans
export const marketingChecklists = pgTable("marketing_checklists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  planId: text("plan_id").references(() => marketingPlans.planId).notNull(),
  checklistType: text("checklist_type").notNull(), // "ai_generated", "manual"
  checklistData: jsonb("checklist_data").notNull(), // Weekly tasks and progress data
  currentWeek: integer("current_week").default(1),
  totalWeeks: integer("total_weeks").default(12),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// User billing period tracking for one plan per cycle restriction
export const userBillingPeriods = pgTable("user_billing_periods", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  planGenerated: boolean("plan_generated").default(false), // One plan per billing cycle
  planId: text("plan_id").references(() => marketingPlans.planId),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Schema validations for new tables

export const insertChecklistSchema = createInsertSchema(marketingChecklists).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertChecklist = z.infer<typeof insertChecklistSchema>;
export type MarketingChecklist = typeof marketingChecklists.$inferSelect;

export const insertBillingPeriodSchema = createInsertSchema(userBillingPeriods).omit({ id: true, createdAt: true });
export type InsertBillingPeriod = z.infer<typeof insertBillingPeriodSchema>;
export type UserBillingPeriod = typeof userBillingPeriods.$inferSelect;

export const insertTaskListSchema = createInsertSchema(taskLists).omit({
  id: true,
  generatedAt: true,
});

export const insertTaskProgressSchema = createInsertSchema(taskProgress).omit({
  id: true,
  createdAt: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertContactSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  createdAt: true,
});

export const insertRateLimitSchema = createInsertSchema(rateLimits).omit({
  id: true,
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({
  id: true,
  startedAt: true,
  lastActivity: true,
});

export const insertBetaSignupSchema = createInsertSchema(betaSignups).omit({
  id: true,
  createdAt: true,
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAccountSeatSchema = createInsertSchema(accountSeats).omit({
  id: true,
  createdAt: true,
});
export const insertWeeklyTasksSchema = createInsertSchema(weeklyTasks).omit({
  id: true,
  generatedAt: true,
});

export const insertMarketingEmailSchema = createInsertSchema(marketingEmails).omit({
  id: true,
  sentAt: true,
});

export const insertUserMarketingEmailSchema = createInsertSchema(userMarketingEmails).omit({
  id: true,
  createdAt: true,
});

export const insertShootBookingSchema = createInsertSchema(shootBookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStaffAuditLogSchema = createInsertSchema(staffAuditLog).omit({
  id: true,
  createdAt: true,
});

export const insertQuestionnaireCompletionSchema = createInsertSchema(questionnaireCompletions).omit({
  id: true,
  createdAt: true,
});

// Type definitions for questionnaire and other schemas (User types already defined above)
export type QuestionnaireCompletion = typeof questionnaireCompletions.$inferSelect;
export type InsertQuestionnaireCompletion = z.infer<typeof insertQuestionnaireCompletionSchema>;

export type AccountSeat = typeof accountSeats.$inferSelect;
export type InsertAccountSeat = z.infer<typeof insertAccountSeatSchema>;

export type TaskList = typeof taskLists.$inferSelect;
export type InsertTaskList = z.infer<typeof insertTaskListSchema>;

export type TaskProgress = typeof taskProgress.$inferSelect;
export type InsertTaskProgress = z.infer<typeof insertTaskProgressSchema>;

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contactSubmissions.$inferSelect;

export type ShootBooking = typeof shootBookings.$inferSelect;
export type InsertShootBooking = z.infer<typeof insertShootBookingSchema>;

export type StaffAuditLog = typeof staffAuditLog.$inferSelect;
export type InsertStaffAuditLog = z.infer<typeof insertStaffAuditLogSchema>;

export const insertStaffInvoiceSchema = createInsertSchema(staffInvoices);
export type StaffInvoice = typeof staffInvoices.$inferSelect;
export type InsertStaffInvoice = z.infer<typeof insertStaffInvoiceSchema>;

export const insertStaffActivitySchema = createInsertSchema(staffActivity);
export type StaffActivity = typeof staffActivity.$inferSelect;
export type InsertStaffActivity = z.infer<typeof insertStaffActivitySchema>;

// Enhanced Business Profile Interface for Trend-Aware, Emotion-Driven Marketing Plans
export const enhancedBusinessProfileSchema = z.object({
  company_name: z.string().min(1),
  businessType: z.string().min(1),
  industryFocus: z.string().min(1),
  subIndustry: z.string().optional(),
  businessModel: z.string().optional(),
  teamSize: z.string().optional(),
  targetAudience: z.string().min(1),
  currentChallenges: z.array(z.string()).default([]),
  primaryGoals: z.array(z.string()).default([]),
  marketingExperience: z.string().optional(),
  monthlyBudget: z.string().optional(),
  budgetAllocation: z.object({
    description: z.string()
  }).optional(),
  priorityChannels: z.array(z.string()).default([]),
  successMetrics: z.array(z.string()).default([]),
  timeline: z.string().optional(),
  currentRevenue: z.string().optional(),
  targetRevenue: z.string().optional(),
  geographicFocus: z.string().default('Ireland'),
  competitorAnalysis: z.string().optional(),
  existingMarketingChannels: z.array(z.string()).default([]),
  currentPerformance: z.string().optional(),
  teamMarketingExpertise: z.string().optional(),
  additionalInfo: z.string().optional(),
  // Impact plan specific fields
  currentKPIs: z.string().optional(),
  primaryCompetitors: z.string().optional(),
  competitiveAdvantage: z.string().optional(),
  marketChallenges: z.string().optional(),
  previousMarketing: z.string().optional(),
  brandVoice: z.string().optional(),
  contentTypes: z.array(z.string()).default([]),
  additionalContext: z.string().optional()
});

export type EnhancedBusinessProfile = z.infer<typeof enhancedBusinessProfileSchema>;



// Insert schemas for new tables
export const insertAccountManagerTaskSchema = createInsertSchema(accountManagerTasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStaffAttendanceSchema = createInsertSchema(staffAttendance).omit({
  id: true,
  createdAt: true,
});

export const insertStaffLeaveSchema = createInsertSchema(staffLeave).omit({
  id: true,
  createdAt: true,
});

export const insertManagerCalendarSchema = createInsertSchema(managerCalendar).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertIdeaPanelSchema = createInsertSchema(ideaPanel).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStaffNotificationSchema = createInsertSchema(staffNotifications).omit({
  id: true,
  createdAt: true,
});

export const insertInvoiceChecklistSchema = createInsertSchema(invoiceChecklist).omit({
  id: true,
  createdAt: true,
});

// Impact User Assignment Schema
export const insertImpactUserAssignmentSchema = createInsertSchema(impactUserAssignments).omit({
  id: true,
  assignmentDate: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports for new tables
export type ImpactUserAssignment = typeof impactUserAssignments.$inferSelect;
export type InsertImpactUserAssignment = z.infer<typeof insertImpactUserAssignmentSchema>;

export type AccountManagerTask = typeof accountManagerTasks.$inferSelect;
export type InsertAccountManagerTask = z.infer<typeof insertAccountManagerTaskSchema>;

export type StaffAttendance = typeof staffAttendance.$inferSelect;
export type InsertStaffAttendance = z.infer<typeof insertStaffAttendanceSchema>;

export type StaffLeave = typeof staffLeave.$inferSelect;
export type InsertStaffLeave = z.infer<typeof insertStaffLeaveSchema>;

export type ManagerCalendar = typeof managerCalendar.$inferSelect;
export type InsertManagerCalendar = z.infer<typeof insertManagerCalendarSchema>;

export type IdeaPanel = typeof ideaPanel.$inferSelect;
export type InsertIdeaPanel = z.infer<typeof insertIdeaPanelSchema>;

export type StaffNotification = typeof staffNotifications.$inferSelect;
export type InsertStaffNotification = z.infer<typeof insertStaffNotificationSchema>;

export type InvoiceChecklist = typeof invoiceChecklist.$inferSelect;
export type InsertInvoiceChecklist = z.infer<typeof insertInvoiceChecklistSchema>;

export const insertBankPaymentSchema = createInsertSchema(bankPayments);

// Operating Expenses table
export const operatingExpenses = pgTable('operating_expenses', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(), // 'rent', 'software', 'cloud', 'marketing', 'utilities', etc.
  description: text('description').notNull(),
  amount: integer('amount').notNull(), // Amount in cents
  month: text('month').notNull(), // Format: 2025-01
  isRecurring: boolean('is_recurring').default(false),
  addedBy: text('added_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const insertOperatingExpenseSchema = createInsertSchema(operatingExpenses);
export type InsertOperatingExpense = z.infer<typeof insertOperatingExpenseSchema>;
export type OperatingExpense = typeof operatingExpenses.$inferSelect;

// Client Payment Due System
export const clientPaymentDue = pgTable('client_payment_due', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  amount: integer('amount').notNull(), // Amount in cents
  dueDate: timestamp('due_date').notNull(),
  status: text('status').default('pending').notNull(), // 'pending', 'paid', 'overdue', 'cancelled'
  invoiceNumber: text('invoice_number').notNull(),
  description: text('description'),
  emailSent: boolean('email_sent').default(false),
  emailSentAt: timestamp('email_sent_at'),
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const insertClientPaymentDueSchema = createInsertSchema(clientPaymentDue);
export type InsertClientPaymentDue = z.infer<typeof insertClientPaymentDueSchema>;
export type ClientPaymentDue = typeof clientPaymentDue.$inferSelect;

// Monthly Financial Summary
export const monthlyFinancialSummary = pgTable('monthly_financial_summary', {
  id: serial('id').primaryKey(),
  month: text('month').notNull(), // Format: 2025-01
  totalRevenue: integer('total_revenue').notNull(), // Amount in cents
  totalStaffCosts: integer('total_staff_costs').notNull(),
  totalOperatingExpenses: integer('total_operating_expenses').notNull(),
  netProfit: integer('net_profit').notNull(),
  clientCount: integer('client_count').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const insertMonthlyFinancialSummarySchema = createInsertSchema(monthlyFinancialSummary);
export type InsertMonthlyFinancialSummary = z.infer<typeof insertMonthlyFinancialSummarySchema>;

// Client creative requests for Impact dashboard
export const clientRequests = pgTable("client_requests", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").references(() => users.id).notNull(),
  requestType: text("request_type").default("creative").notNull(), // 'creative', 'design', 'content'
  urgencyLevel: text("urgency_level").notNull(), // 'normal', 'medium', 'urgent', 'extremely_urgent'
  projectTitle: text("project_title").notNull(),
  projectDescription: text("project_description").notNull(),
  referenceLinks: jsonb("reference_links").default([]), // Array of URLs
  attachedFiles: jsonb("attached_files").default([]), // Array of file metadata
  status: text("status").default("pending").notNull(), // 'pending', 'in_progress', 'completed', 'cancelled'
  assignedToAccountManager: text("assigned_to_account_manager"),
  assignedToCreativeManager: text("assigned_to_creative_manager"),
  accountManagerNotes: text("account_manager_notes"),
  creativeManagerNotes: text("creative_manager_notes"),
  clientFeedback: text("client_feedback"),
  estimatedHours: integer("estimated_hours"),
  actualHours: integer("actual_hours"),
  completionDate: timestamp("completion_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Chat conversations between client and account manager for specific requests
export const requestChats = pgTable("request_chats", {
  id: serial("id").primaryKey(),
  clientRequestId: integer("client_request_id").references(() => clientRequests.id).notNull(),
  senderType: text("sender_type").notNull(), // 'client', 'account_manager', 'creative_manager'
  senderName: text("sender_name").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Notifications for client requests
export const requestNotifications = pgTable("request_notifications", {
  id: serial("id").primaryKey(),
  clientRequestId: integer("client_request_id").references(() => clientRequests.id).notNull(),
  recipientType: text("recipient_type").notNull(), // 'client', 'account_manager', 'creative_manager'
  recipientId: text("recipient_id").notNull(), // user id or staff username
  notificationType: text("notification_type").notNull(), // 'new_request', 'status_change', 'new_message', 'assignment'
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertClientRequestSchema = createInsertSchema(clientRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRequestChatSchema = createInsertSchema(requestChats).omit({
  id: true,
  createdAt: true,
});

export const insertRequestNotificationSchema = createInsertSchema(requestNotifications).omit({
  id: true,
  createdAt: true,
});

export type ClientRequest = typeof clientRequests.$inferSelect;
export type InsertClientRequest = z.infer<typeof insertClientRequestSchema>;

export type RequestChat = typeof requestChats.$inferSelect;
export type InsertRequestChat = z.infer<typeof insertRequestChatSchema>;

export type RequestNotification = typeof requestNotifications.$inferSelect;
export type InsertRequestNotification = z.infer<typeof insertRequestNotificationSchema>;
export type MonthlyFinancialSummary = typeof monthlyFinancialSummary.$inferSelect;
export type BankPayment = typeof bankPayments.$inferSelect;
export type InsertBankPayment = z.infer<typeof insertBankPaymentSchema>;

// Staff notes for creative design team
export const staffNotes = pgTable("staff_notes", {
  id: serial("id").primaryKey(),
  staffUsername: text("staff_username").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").default("personal").notNull(), // 'personal', 'project', 'client', 'idea'
  tags: jsonb("tags").default([]), // Array of tags
  isPrivate: boolean("is_private").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Staff creative ideas
export const staffIdeas = pgTable("staff_ideas", {
  id: serial("id").primaryKey(),
  staffUsername: text("staff_username").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").default("branding").notNull(), // 'branding', 'social', 'print', 'digital', 'ui/ux'
  status: text("status").default("draft").notNull(), // 'draft', 'reviewing', 'approved', 'implemented'
  images: jsonb("images").default([]), // Array of image URLs
  tags: jsonb("tags").default([]), // Array of tags
  isShared: boolean("is_shared").default(false), // Share with team
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertStaffNoteSchema = createInsertSchema(staffNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStaffIdeaSchema = createInsertSchema(staffIdeas).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type StaffNote = typeof staffNotes.$inferSelect;
export type InsertStaffNote = z.infer<typeof insertStaffNoteSchema>;

export type StaffIdea = typeof staffIdeas.$inferSelect;
export type InsertStaffIdea = z.infer<typeof insertStaffIdeaSchema>;

// Calendar booking exports
export * from "./calendar-schema";

export type InsertRateLimit = z.infer<typeof insertRateLimitSchema>;
export type RateLimit = typeof rateLimits.$inferSelect;

export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;

export type InsertBetaSignup = z.infer<typeof insertBetaSignupSchema>;
export type BetaSignup = typeof betaSignups.$inferSelect;

export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;

export type WeeklyTasks = typeof weeklyTasks.$inferSelect;
export type InsertWeeklyTasks = z.infer<typeof insertWeeklyTasksSchema>;

export type MarketingEmail = typeof marketingEmails.$inferSelect;
export type InsertMarketingEmail = z.infer<typeof insertMarketingEmailSchema>;

export type UserMarketingEmail = typeof userMarketingEmails.$inferSelect;
export type InsertUserMarketingEmail = z.infer<typeof insertUserMarketingEmailSchema>;

// Marketing personas available in the system
export const MARKETING_PERSONAS = {
  'human-centric-strategy': {
    name: 'Ethical Marketing',
    expertise: 'Trust Building',
    description: 'Focus on building trust and earning the right to speak to your audience',
    imageUrl: '@assets/Screenshot 2025-07-21 at 20.58.04_1753127893014.png',
  },
  'growth-marketing': {
    name: 'Digital Marketing',
    expertise: 'Growth & Conversion',
    description: 'Data-driven marketing strategies and conversion optimization',
    imageUrl: '@assets/Screenshot 2025-07-21 at 20.59.09_1753127953218.png',
  },
  'creative-that-sells': {
    name: 'Advertising',
    expertise: 'Creative & Copy',
    description: 'Classic advertising principles with timeless copywriting',
    imageUrl: '@assets/Screenshot 2025-07-21 at 21.00.02_1753128006134.png',
  },
  'hustle-brand-voice': {
    name: 'Social Media',
    expertise: 'Community & Content',
    description: 'Authentic engagement and value-first content strategy',
    imageUrl: '@assets/Screenshot 2025-07-21 at 21.00.44_1753128047992.png',
  },
  'hamza-firdous': {
    name: 'Hamza Firdous',
    expertise: 'Head of Marketing, Wasper Media',
    description: 'Human-centered creativity with Irish market insights',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
    quote: 'The next revolution in marketing is AI + Human intelligence working together. We\'re not replacing creativity—we\'re amplifying it.',
  },
} as const;

export type PersonaKey = keyof typeof MARKETING_PERSONAS;

// WeTransfer and WhatsApp insert schemas
export const insertWetransferNotificationSchema = createInsertSchema(wetransferNotifications);
export type InsertWetransferNotification = z.infer<typeof insertWetransferNotificationSchema>;
export type WetransferNotification = typeof wetransferNotifications.$inferSelect;

export const insertWhatsappSessionSchema = createInsertSchema(whatsappSessions);
export type InsertWhatsappSession = z.infer<typeof insertWhatsappSessionSchema>;
export type WhatsappSession = typeof whatsappSessions.$inferSelect;

// Client onboarding and social media management schemas
export const insertClientOnboardingSchema = createInsertSchema(clientOnboarding).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertClientOnboarding = z.infer<typeof insertClientOnboardingSchema>;
export type ClientOnboarding = typeof clientOnboarding.$inferSelect;

export const insertSocialMediaAccountSchema = createInsertSchema(socialMediaAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSocialMediaAccount = z.infer<typeof insertSocialMediaAccountSchema>;
export type SocialMediaAccount = typeof socialMediaAccounts.$inferSelect;

export const insertSocialMediaPostSchema = createInsertSchema(socialMediaPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSocialMediaPost = z.infer<typeof insertSocialMediaPostSchema>;
export type SocialMediaPost = typeof socialMediaPosts.$inferSelect;

export const insertMarketingCampaignSchema = createInsertSchema(marketingCampaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertMarketingCampaign = z.infer<typeof insertMarketingCampaignSchema>;
export type MarketingCampaign = typeof marketingCampaigns.$inferSelect;

export const insertContentApprovalSchema = createInsertSchema(contentApprovals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertContentApproval = z.infer<typeof insertContentApprovalSchema>;
export type ContentApproval = typeof contentApprovals.$inferSelect;

// Creative Ideas Repository with Google Cloud Storage integration
export const creativeIdeas = pgTable("creative_ideas", {
  id: serial("id").primaryKey(),
  staffId: text("staff_id").notNull(),
  staffName: text("staff_name").notNull(),
  department: text("department").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // branding, social_media, web_design, print, packaging
  tags: jsonb("tags").default([]).notNull(), // Array of tag strings
  imageUrl: text("image_url"), // Google Cloud Storage URL
  thumbnailUrl: text("thumbnail_url"), // Optimized thumbnail
  fileSize: integer("file_size"), // File size in bytes
  fileType: text("file_type"), // image/jpeg, image/png, etc.
  storageId: text("storage_id").unique(), // Google Cloud Storage object ID
  notes: text("notes"), // Associated notes/description
  isPrivate: boolean("is_private").default(false),
  clientId: integer("client_id").references(() => users.id), // Optional client association
  projectRef: text("project_ref"), // Optional project reference
  likeCount: integer("like_count").default(0),
  viewCount: integer("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"), // Soft delete for 3-month retention
});

// Idea likes/reactions from team members
export const ideaReactions = pgTable("idea_reactions", {
  id: serial("id").primaryKey(),
  ideaId: integer("idea_id").references(() => creativeIdeas.id).notNull(),
  staffId: text("staff_id").notNull(),
  staffName: text("staff_name").notNull(),
  reactionType: text("reaction_type").default("like").notNull(), // like, love, inspire
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCreativeIdeaSchema = createInsertSchema(creativeIdeas).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  likeCount: true,
  viewCount: true,
});
export type InsertCreativeIdea = z.infer<typeof insertCreativeIdeaSchema>;
export type CreativeIdea = typeof creativeIdeas.$inferSelect;

export const insertIdeaReactionSchema = createInsertSchema(ideaReactions).omit({
  id: true,
  createdAt: true,
});
export type InsertIdeaReaction = z.infer<typeof insertIdeaReactionSchema>;
export type IdeaReaction = typeof ideaReactions.$inferSelect;

// Idea sharing system for cross-department collaboration
export const ideaShares = pgTable("idea_shares", {
  id: serial("id").primaryKey(),
  ideaId: integer("idea_id").references(() => creativeIdeas.id).notNull(),
  sharedByStaffId: text("shared_by_staff_id").notNull(),
  sharedByStaffName: text("shared_by_staff_name").notNull(),
  sharedWithDepartment: text("shared_with_department").notNull(),
  shareMessage: text("share_message"),
  status: text("status").default("pending").notNull(), // pending, accepted, rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
  respondedAt: timestamp("responded_at"),
});

// Department connections for enabling cross-department collaboration
export const departmentConnections = pgTable("department_connections", {
  id: serial("id").primaryKey(),
  fromDepartment: text("from_department").notNull(),
  toDepartment: text("to_department").notNull(),
  connectionType: text("connection_type").default("idea_sharing").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertIdeaShareSchema = createInsertSchema(ideaShares).omit({
  id: true,
  createdAt: true,
});
export type InsertIdeaShare = z.infer<typeof insertIdeaShareSchema>;
export type IdeaShare = typeof ideaShares.$inferSelect;

// Storage Usage Tracking for Google Cloud Storage
export const storageUsage = pgTable("storage_usage", {
  id: serial("id").primaryKey(),
  department: text("department").notNull(), // Creative Design, Account Management, Social Media, etc.
  staffId: text("staff_id").notNull(),
  fileName: text("file_name").notNull(),
  storageId: text("storage_id").unique().notNull(), // Google Cloud Storage object ID
  fileSize: integer("file_size").notNull(), // File size in bytes
  fileType: text("file_type").notNull(), // image/jpeg, image/png, etc.
  fileUrl: text("file_url").notNull(), // Google Cloud Storage URL
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Storage Requests for More Space
export const storageRequests = pgTable("storage_requests", {
  id: serial("id").primaryKey(),
  department: text("department").notNull(),
  staffId: text("staff_id").notNull(),
  staffName: text("staff_name").notNull(),
  currentUsage: integer("current_usage").notNull(), // Current usage in bytes
  requestedAmount: integer("requested_amount").notNull(), // Additional storage requested in bytes
  reason: text("reason").notNull(), // Reason for requesting more storage
  status: text("status").default("pending").notNull(), // pending, approved, rejected
  approvedBy: text("approved_by"), // Account manager who approved/rejected
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertStorageUsageSchema = createInsertSchema(storageUsage).omit({
  id: true,
  createdAt: true,
});
export type InsertStorageUsage = z.infer<typeof insertStorageUsageSchema>;
export type StorageUsage = typeof storageUsage.$inferSelect;

export const insertStorageRequestSchema = createInsertSchema(storageRequests).omit({
  id: true,
  createdAt: true,
  approvedAt: true,
});
export type InsertStorageRequest = z.infer<typeof insertStorageRequestSchema>;
export type StorageRequest = typeof storageRequests.$inferSelect;

export const insertDepartmentConnectionSchema = createInsertSchema(departmentConnections).omit({
  id: true,
  createdAt: true,
});
export type InsertDepartmentConnection = z.infer<typeof insertDepartmentConnectionSchema>;
export type DepartmentConnection = typeof departmentConnections.$inferSelect;

// Brand workspace intelligence system - enhances existing user data for AI personalization
export const brandProfiles = pgTable("brand_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  tone: text("tone").default("professional"), // conversational, authoritative, friendly, etc.
  dos: text("dos").array(), // Brand do's - array of guidelines
  donts: text("donts").array(), // Brand don'ts - array of restrictions
  locales: text("locales").array().default(["Ireland"]), // Target locations
  primaryOffer: text("primary_offer"), // Main offer/value proposition
  niche: text("niche"), // Business niche/specialty
  targetPersonas: jsonb("target_personas"), // Detailed persona data
  brandVoiceNotes: text("brand_voice_notes"), // Additional voice guidelines
  competitivePosition: text("competitive_position"), // How they differentiate
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const brandKits = pgTable("brand_kits", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  primaryColor: text("primary_color").default("#F5C72E"), // Wasper gold default
  secondaryColor: text("secondary_color").default("#333132"), // Wasper dark default
  accentColor: text("accent_color"), // Additional brand color
  fontFamily: text("font_family").default("Inter"), // Primary font
  secondaryFont: text("secondary_font"), // Secondary font for headings
  logoUrl: text("logo_url"), // Main logo URL
  logoVariantUrls: jsonb("logo_variant_urls"), // Logo variations
  watermarkUrl: text("watermark_url"), // Brand watermark
  ctaDefaults: jsonb("cta_defaults"), // Default CTA buttons
  templatePreferences: jsonb("template_preferences"), // Preferred layouts/styles
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const brandPreferences = pgTable("brand_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  lessFormal: boolean("less_formal").default(false),
  useEmoji: boolean("use_emoji").default(false),
  strongerCta: boolean("stronger_cta").default(false),
  addLocality: boolean("add_locality").default(true), // Irish businesses
  includeTestimonials: boolean("include_testimonials").default(true),
  emphasizeValue: boolean("emphasize_value").default(true),
  useUrgency: boolean("use_urgency").default(false),
  preferVideoContent: boolean("prefer_video_content").default(false),
  focusOnBenefits: boolean("focus_on_benefits").default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const brandExamples = pgTable("brand_examples", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  kind: text("kind").notNull(), // post, ad, headline, email, story, reel
  label: text("label").notNull(), // User-friendly name
  content: text("content").notNull(), // The actual content/copy
  tags: text("tags").array(), // Categorization tags
  performance: jsonb("performance"), // Engagement/conversion data
  isApproved: boolean("is_approved").default(false),
  approvedBy: text("approved_by"), // Who approved it
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const brandOutputs = pgTable("brand_outputs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  kind: text("kind").notNull(), // chat, story, video, post, ad
  inputJson: jsonb("input_json").notNull(), // Original request/prompt
  draft: text("draft").notNull(), // Generated content
  finalVersion: text("final_version"), // User-edited version
  accepted: boolean("accepted").default(false), // User approval
  usedInCampaign: boolean("used_in_campaign").default(false),
  performance: jsonb("performance"), // Performance metrics if used
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const brandFeedback = pgTable("brand_feedback", {
  id: serial("id").primaryKey(),
  outputId: integer("output_id").references(() => brandOutputs.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  closer: boolean("closer").default(false), // "Make it closer to my brand"
  lessFormal: boolean("less_formal").default(false), // "Make it less formal"
  addLocality: boolean("add_locality").default(false), // "Add Irish references"
  useEmoji: boolean("use_emoji").default(false), // "Add/remove emojis"
  strongerCta: boolean("stronger_cta").default(false), // "Stronger call-to-action"
  rating: integer("rating"), // 1-5 star rating
  notes: text("notes"), // Free-form feedback
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const brandAssets = pgTable("brand_assets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  storage: text("storage").notNull(), // "supabase", "google_drive", "local"
  uri: text("uri").notNull(), // File path/URL
  kind: text("kind").notNull(), // "image", "video", "logo", "document"
  filename: text("filename").notNull(),
  mimeType: text("mime_type"),
  width: integer("width"), // For images/videos
  height: integer("height"), // For images/videos
  bytes: integer("bytes"), // File size
  hash: text("hash"), // For deduplication
  isPublic: boolean("is_public").default(false),
  tags: text("tags").array(), // Asset categorization
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Brand workspace schema exports
export const insertBrandProfileSchema = createInsertSchema(brandProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBrandProfile = z.infer<typeof insertBrandProfileSchema>;
export type BrandProfile = typeof brandProfiles.$inferSelect;

export const insertBrandKitSchema = createInsertSchema(brandKits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBrandKit = z.infer<typeof insertBrandKitSchema>;
export type BrandKit = typeof brandKits.$inferSelect;

export const insertBrandPreferencesSchema = createInsertSchema(brandPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBrandPreferences = z.infer<typeof insertBrandPreferencesSchema>;
export type BrandPreferences = typeof brandPreferences.$inferSelect;

export const insertBrandExampleSchema = createInsertSchema(brandExamples).omit({
  id: true,
  createdAt: true,
});
export type InsertBrandExample = z.infer<typeof insertBrandExampleSchema>;
export type BrandExample = typeof brandExamples.$inferSelect;

export const insertBrandOutputSchema = createInsertSchema(brandOutputs).omit({
  id: true,
  createdAt: true,
});
export type InsertBrandOutput = z.infer<typeof insertBrandOutputSchema>;
export type BrandOutput = typeof brandOutputs.$inferSelect;

export const insertBrandFeedbackSchema = createInsertSchema(brandFeedback).omit({
  id: true,
  createdAt: true,
});
export type InsertBrandFeedback = z.infer<typeof insertBrandFeedbackSchema>;
export type BrandFeedback = typeof brandFeedback.$inferSelect;

export const insertBrandAssetSchema = createInsertSchema(brandAssets).omit({
  id: true,
  createdAt: true,
});
export type InsertBrandAsset = z.infer<typeof insertBrandAssetSchema>;
export type BrandAsset = typeof brandAssets.$inferSelect;
