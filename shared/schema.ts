import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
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
  sessionId: text("session_id").notNull(),
  lastMessageTime: timestamp("last_message_time").notNull(),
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

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

export type InsertContact = z.infer<typeof insertContactSchema>;
export type Contact = typeof contactSubmissions.$inferSelect;

export type InsertRateLimit = z.infer<typeof insertRateLimitSchema>;
export type RateLimit = typeof rateLimits.$inferSelect;

export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;

export type InsertBetaSignup = z.infer<typeof insertBetaSignupSchema>;
export type BetaSignup = typeof betaSignups.$inferSelect;

// Marketing personas available in the system
export const MARKETING_PERSONAS = {
  'seth-godin': {
    name: 'Seth Godin',
    expertise: 'Permission Marketing',
    description: 'Focus on building trust and earning the right to speak to your audience',
    imageUrl: '@assets/Screenshot 2025-07-17 at 20.32.42_1752780767450.png',
  },
  'neil-patel': {
    name: 'Neil Patel',
    expertise: 'Digital Marketing',
    description: 'Data-driven marketing strategies and conversion optimization',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
  },
  'david-ogilvy': {
    name: 'David Ogilvy',
    expertise: 'Advertising',
    description: 'The father of advertising with timeless principles',
    imageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
  },
  'gary-vaynerchuk': {
    name: 'Gary Vaynerchuk',
    expertise: 'Social Media',
    description: 'Authentic engagement and value-first content strategy',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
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
