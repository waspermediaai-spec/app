import { conversations, contactSubmissions, rateLimits, chatSessions, betaSignups, notes, weeklyTasks, users, marketingEmails, userMarketingEmails, type Conversation, type Contact, type RateLimit, type ChatSession, type BetaSignup, type Note, type WeeklyTasks, type User, type InsertConversation, type InsertContact, type InsertRateLimit, type InsertChatSession, type InsertBetaSignup, type InsertNote, type InsertWeeklyTasks, type InsertUser, type MarketingEmail, type InsertMarketingEmail, type UserMarketingEmail, type InsertUserMarketingEmail } from "@shared/schema";
import { db } from "./db";
import { eq, desc, count, sql } from "drizzle-orm";

export interface IStorage {
  // Conversation methods (for analytics only - not storing conversations)
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  
  // Contact form methods
  createContact(contact: InsertContact): Promise<Contact>;
  getContactsByEmail(email: string): Promise<Contact[]>;
  
  // Beta signup methods
  createBetaSignup(betaSignup: InsertBetaSignup): Promise<BetaSignup>;
  getBetaEmailConsents(): Promise<Array<{ id: number; name: string; email: string; emailConsent: boolean; createdAt: Date }>>;
  
  // Rate limiting methods
  getRateLimit(sessionId: string): Promise<RateLimit | undefined>;
  updateRateLimit(rateLimit: InsertRateLimit): Promise<RateLimit>;
  createRateLimit(rateLimit: InsertRateLimit): Promise<RateLimit>;
  
  // Chat session analytics methods
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(sessionId: string, updates: Partial<ChatSession>): Promise<ChatSession>;
  getChatSession(sessionId: string): Promise<ChatSession | undefined>;
  getTotalChatInteractions(): Promise<number>;
  getChatAnalytics(): Promise<{
    totalSessions: number;
    totalMessages: number;
    popularPersonas: Array<{ persona: string; count: number }>;
    sessionsToday: number;
  }>;

  // Notes methods
  createNote(note: InsertNote): Promise<Note>;
  getUserNotes(userId: number): Promise<Note[]>;
  getNote(id: number): Promise<Note | undefined>;
  updateNote(id: number, updates: Partial<InsertNote>): Promise<Note | undefined>;
  deleteNote(id: number): Promise<boolean>;

  // Weekly tasks methods
  createWeeklyTasks(weeklyTasks: InsertWeeklyTasks): Promise<WeeklyTasks>;
  getUserWeeklyTasks(userId: number, weekNumber: number): Promise<WeeklyTasks | undefined>;
  updateTaskCompletion(userId: number, weekNumber: number, taskId: string, completed: boolean, notes?: string): Promise<WeeklyTasks | undefined>;
  getCurrentWeekTasks(userId: number): Promise<WeeklyTasks | undefined>;

  // User methods for onboarding data
  getUserById(id: number): Promise<User | undefined>;
  getUserBySupabaseId(supabaseId: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined>;
  getUsersByTier(tier: string): Promise<User[]>;
  getAllUsersWithStats(): Promise<User[]>;

  // Marketing email methods
  createMarketingEmail(email: InsertMarketingEmail): Promise<{ id: number; subject: string; content: string; sentAt: Date }>;
  createUserMarketingEmail(userEmail: InsertUserMarketingEmail): Promise<void>;
  getUserMarketingEmails(userId: number): Promise<Array<{
    id: number;
    subject: string;
    content: string;
    sentAt: Date;
    type: string;
    emailSent: boolean;
    readAt: Date | null;
  }>>;
  updateUserMarketingEmailSent(userId: number, marketingEmailId: number, sent: boolean): Promise<void>;
  updateUserMarketingEmailError(userId: number, marketingEmailId: number, error: string): Promise<void>;
  updateMarketingEmailRecipientCount(marketingEmailId: number, count: number): Promise<void>;
  markMarketingEmailRead(userId: number, marketingEmailId: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private conversations: Map<number, Conversation>;
  private contacts: Map<number, Contact>;
  private rateLimits: Map<string, RateLimit>;
  private notes: Map<number, Note>;
  private weeklyTasks: Map<string, WeeklyTasks>; // key: `${userId}_${weekNumber}`
  private users: Map<number, User>;
  private conversationId: number;
  private contactId: number;
  private rateLimitId: number;
  private noteId: number;
  private weeklyTasksId: number;
  private userId: number;

  constructor() {
    this.conversations = new Map();
    this.contacts = new Map();
    this.rateLimits = new Map();
    this.notes = new Map();
    this.weeklyTasks = new Map();
    this.users = new Map();
    this.conversationId = 1;
    this.contactId = 1;
    this.rateLimitId = 1;
    this.noteId = 1;
    this.weeklyTasksId = 1;
    this.userId = 1;
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = this.conversationId++;
    const conversation: Conversation = {
      ...insertConversation,
      id,
      createdAt: new Date(),
      persona: insertConversation.persona || null,
      userId: insertConversation.userId || null,
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = this.contactId++;
    const contact: Contact = {
      ...insertContact,
      id,
      createdAt: new Date(),
      company: insertContact.company || null,
      subscribeToMarketing: insertContact.subscribeToMarketing || false,
    };
    this.contacts.set(id, contact);
    return contact;
  }

  async getContactsByEmail(email: string): Promise<Contact[]> {
    return Array.from(this.contacts.values()).filter(
      (contact) => contact.email === email
    );
  }

  async createBetaSignup(insertBetaSignup: InsertBetaSignup): Promise<BetaSignup> {
    const id = this.contactId++; // Reusing contactId for simplicity in memory storage
    const betaSignup: BetaSignup = {
      ...insertBetaSignup,
      id,
      createdAt: new Date(),
      company: insertBetaSignup.company || null,
      emailConsent: insertBetaSignup.emailConsent || false,
    };
    return betaSignup;
  }

  async getBetaEmailConsents() {
    return []; // Empty array for memory storage
  }

  async getRateLimit(sessionId: string): Promise<RateLimit | undefined> {
    return this.rateLimits.get(sessionId || '');
  }

  async updateRateLimit(rateLimit: InsertRateLimit): Promise<RateLimit> {
    const sessionId = rateLimit.sessionId || '';
    const existingRateLimit = this.rateLimits.get(sessionId);
    if (existingRateLimit) {
      const updated: RateLimit = {
        ...existingRateLimit,
        lastMessageTime: rateLimit.lastMessageTime,
      };
      this.rateLimits.set(sessionId, updated);
      return updated;
    }
    return this.createRateLimit(rateLimit);
  }

  async createRateLimit(insertRateLimit: InsertRateLimit): Promise<RateLimit> {
    const id = this.rateLimitId++;
    const sessionId = insertRateLimit.sessionId || '';
    const rateLimit: RateLimit = {
      ...insertRateLimit,
      id,
      sessionId,
      userId: insertRateLimit.userId || null,
    };
    this.rateLimits.set(sessionId, rateLimit);
    return rateLimit;
  }

  // Analytics methods (stub implementation for memory storage)
  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const id = this.rateLimitId++;
    return { 
      ...session, 
      id, 
      startedAt: new Date(), 
      lastActivity: new Date(),
      messageCount: session.messageCount || 0,
      selectedPersona: session.selectedPersona || null,
      userAgent: session.userAgent || null,
      ipAddress: session.ipAddress || null,
    };
  }

  async updateChatSession(sessionId: string, updates: Partial<ChatSession>): Promise<ChatSession> {
    return { sessionId, messageCount: 0, startedAt: new Date(), lastActivity: new Date(), id: 1, selectedPersona: null, userAgent: null, ipAddress: null, ...updates };
  }

  async getChatSession(sessionId: string): Promise<ChatSession | undefined> {
    return undefined;
  }

  async getTotalChatInteractions(): Promise<number> {
    // Start from 176 as base number for social proof
    const baseCount = 176;
    return baseCount + Array.from(this.conversations.values()).length;
  }

  async getChatAnalytics() {
    return {
      totalSessions: 0,
      totalMessages: 0,
      popularPersonas: [],
      sessionsToday: 0,
    };
  }

  // Notes methods for MemStorage
  async createNote(insertNote: InsertNote): Promise<Note> {
    const id = this.noteId++;
    const note: Note = {
      ...insertNote,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.notes.set(id, note);
    return note;
  }

  async getUserNotes(userId: number): Promise<Note[]> {
    return Array.from(this.notes.values())
      .filter(note => note.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getNote(id: number): Promise<Note | undefined> {
    return this.notes.get(id);
  }

  async updateNote(id: number, updates: Partial<InsertNote>): Promise<Note | undefined> {
    const existingNote = this.notes.get(id);
    if (!existingNote) return undefined;
    
    const updatedNote: Note = {
      ...existingNote,
      ...updates,
      updatedAt: new Date(),
    };
    this.notes.set(id, updatedNote);
    return updatedNote;
  }

  async deleteNote(id: number): Promise<boolean> {
    return this.notes.delete(id);
  }

  // Weekly tasks methods
  async createWeeklyTasks(insertWeeklyTasks: InsertWeeklyTasks): Promise<WeeklyTasks> {
    const id = this.weeklyTasksId++;
    const weeklyTasks: WeeklyTasks = {
      ...insertWeeklyTasks,
      id,
      generatedAt: new Date(),
      completedAt: null,
      completedTasks: insertWeeklyTasks.completedTasks || [],
    };
    const key = `${insertWeeklyTasks.userId}_${insertWeeklyTasks.weekNumber}`;
    this.weeklyTasks.set(key, weeklyTasks);
    return weeklyTasks;
  }

  async getUserWeeklyTasks(userId: number, weekNumber: number): Promise<WeeklyTasks | undefined> {
    const key = `${userId}_${weekNumber}`;
    return this.weeklyTasks.get(key);
  }

  async updateTaskCompletion(userId: number, weekNumber: number, taskId: string, completed: boolean, notes?: string): Promise<WeeklyTasks | undefined> {
    const key = `${userId}_${weekNumber}`;
    const weeklyTasks = this.weeklyTasks.get(key);
    if (!weeklyTasks) return undefined;

    const tasks = Array.isArray(weeklyTasks.tasks) ? weeklyTasks.tasks : [];
    const completedTasks = Array.isArray(weeklyTasks.completedTasks) ? weeklyTasks.completedTasks : [];

    // Update task completion status
    const updatedTasks = tasks.map((task: any) => {
      if (task.id === taskId) {
        return { ...task, completed, notes: notes || task.notes };
      }
      return task;
    });

    // Update completed tasks array
    let updatedCompletedTasks = [...completedTasks];
    if (completed && !completedTasks.includes(taskId)) {
      updatedCompletedTasks.push(taskId);
    } else if (!completed) {
      updatedCompletedTasks = completedTasks.filter(id => id !== taskId);
    }

    const updatedWeeklyTasks: WeeklyTasks = {
      ...weeklyTasks,
      tasks: updatedTasks,
      completedTasks: updatedCompletedTasks,
      completedAt: updatedCompletedTasks.length === tasks.length ? new Date() : null,
    };

    this.weeklyTasks.set(key, updatedWeeklyTasks);
    return updatedWeeklyTasks;
  }

  async getCurrentWeekTasks(userId: number): Promise<WeeklyTasks | undefined> {
    // Find the most recent week's tasks for this user
    let mostRecentWeek = 0;
    let mostRecentTasks: WeeklyTasks | undefined;

    for (const [key, tasks] of Array.from(this.weeklyTasks.entries())) {
      const [keyUserId, weekNumber] = key.split('_').map(Number);
      if (keyUserId === userId && weekNumber > mostRecentWeek) {
        mostRecentWeek = weekNumber;
        mostRecentTasks = tasks;
      }
    }

    return mostRecentTasks;
  }

  // User methods
  async getUserById(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserBySupabaseId(supabaseId: string): Promise<User | undefined> {
    for (const user of Array.from(this.users.values())) {
      if (user.supabaseId === supabaseId) {
        return user;
      }
    }
    return undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    for (const user of Array.from(this.users.values())) {
      if (user.email === email) {
        return user;
      }
    }
    return undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const user: User = {
      ...insertUser,
      id,
      businessName: insertUser.businessName || null,
      businessType: insertUser.businessType || null,
      goals: insertUser.goals || {},
      subscriptionTier: insertUser.subscriptionTier || null,
      stripeCustomerId: insertUser.stripeCustomerId || null,
      subscriptionId: insertUser.subscriptionId || null,
      subscriptionStatus: insertUser.subscriptionStatus || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined> {
    const existingUser = this.users.get(id);
    if (!existingUser) return undefined;

    const updatedUser: User = {
      ...existingUser,
      ...updates,
      updatedAt: new Date(),
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsersByTier(tier: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.subscriptionTier === tier);
  }

  async getAllUsersWithStats(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async createMarketingEmail(email: any): Promise<{ id: number; subject: string; content: string; sentAt: Date }> {
    // Stub for memory storage
    return { id: 1, subject: email.subject, content: email.content, sentAt: new Date() };
  }

  async createUserMarketingEmail(userEmail: any): Promise<void> {
    // Stub for memory storage
  }

  async getUserMarketingEmails(userId: number): Promise<Array<{
    id: number;
    subject: string;
    content: string;
    sentAt: Date;
    type: string;
    emailSent: boolean;
    readAt: Date | null;
  }>> {
    // Stub for memory storage
    return [];
  }

  async updateUserMarketingEmailSent(userId: number, marketingEmailId: number, sent: boolean): Promise<void> {
    // Stub for memory storage
  }

  async updateUserMarketingEmailError(userId: number, marketingEmailId: number, error: string): Promise<void> {
    // Stub for memory storage
  }

  async updateMarketingEmailRecipientCount(marketingEmailId: number, count: number): Promise<void> {
    // Stub for memory storage
  }

  async markMarketingEmailRead(userId: number, marketingEmailId: number): Promise<void> {
    // Stub for memory storage
  }
}

export class DatabaseStorage implements IStorage {
  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const [conversation] = await db
      .insert(conversations)
      .values(insertConversation)
      .returning();
    return conversation;
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const [contact] = await db
      .insert(contactSubmissions)
      .values(insertContact)
      .returning();
    return contact;
  }

  async getContactsByEmail(email: string): Promise<Contact[]> {
    return await db
      .select()
      .from(contactSubmissions)
      .where(eq(contactSubmissions.email, email));
  }

  async createBetaSignup(insertBetaSignup: InsertBetaSignup): Promise<BetaSignup> {
    const [betaSignup] = await db
      .insert(betaSignups)
      .values(insertBetaSignup)
      .returning();
    return betaSignup;
  }

  async getBetaEmailConsents() {
    return await db
      .select({
        id: betaSignups.id,
        name: betaSignups.name,
        email: betaSignups.email,
        emailConsent: betaSignups.emailConsent,
        createdAt: betaSignups.createdAt,
      })
      .from(betaSignups)
      .orderBy(desc(betaSignups.createdAt));
  }

  async getRateLimit(sessionId: string): Promise<RateLimit | undefined> {
    const [rateLimit] = await db
      .select()
      .from(rateLimits)
      .where(eq(rateLimits.sessionId, sessionId));
    return rateLimit || undefined;
  }

  async updateRateLimit(insertRateLimit: InsertRateLimit): Promise<RateLimit> {
    const sessionId = insertRateLimit.sessionId || '';
    const existing = await this.getRateLimit(sessionId);
    if (existing) {
      const [updated] = await db
        .update(rateLimits)
        .set({ lastMessageTime: insertRateLimit.lastMessageTime })
        .where(eq(rateLimits.sessionId, sessionId))
        .returning();
      return updated;
    }
    return this.createRateLimit(insertRateLimit);
  }

  async createRateLimit(insertRateLimit: InsertRateLimit): Promise<RateLimit> {
    const [rateLimit] = await db
      .insert(rateLimits)
      .values(insertRateLimit)
      .returning();
    return rateLimit;
  }

  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const [chatSession] = await db
      .insert(chatSessions)
      .values(session)
      .returning();
    return chatSession;
  }

  async updateChatSession(sessionId: string, updates: Partial<ChatSession>): Promise<ChatSession> {
    const [updated] = await db
      .update(chatSessions)
      .set({ 
        lastActivity: new Date(), 
        ...updates 
      })
      .where(eq(chatSessions.sessionId, sessionId))
      .returning();
    return updated;
  }

  async getChatSession(sessionId: string): Promise<ChatSession | undefined> {
    const [session] = await db
      .select()
      .from(chatSessions)
      .where(eq(chatSessions.sessionId, sessionId));
    return session || undefined;
  }

  async getTotalChatInteractions(): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(conversations);
    // Start from 176 as base number for social proof
    const baseCount = 176;
    return baseCount + (result?.count || 0);
  }

  async getChatAnalytics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalSessionsResult] = await db
      .select({ count: count() })
      .from(chatSessions);

    const [totalMessagesResult] = await db
      .select({ total: sql<number>`sum(${chatSessions.messageCount})` })
      .from(chatSessions);

    const [sessionsTodayResult] = await db
      .select({ count: count() })
      .from(chatSessions)
      .where(sql`${chatSessions.startedAt} >= ${today}`);

    const popularPersonas = await db
      .select({
        persona: chatSessions.selectedPersona,
        count: count(),
      })
      .from(chatSessions)
      .where(sql`${chatSessions.selectedPersona} IS NOT NULL`)
      .groupBy(chatSessions.selectedPersona)
      .orderBy(desc(count()));

    return {
      totalSessions: totalSessionsResult?.count || 0,
      totalMessages: totalMessagesResult?.total || 0,
      popularPersonas: popularPersonas.map(p => ({ 
        persona: p.persona || '', 
        count: p.count 
      })),
      sessionsToday: sessionsTodayResult?.count || 0,
    };
  }

  // Notes methods
  async createNote(insertNote: InsertNote): Promise<Note> {
    const [note] = await db
      .insert(notes)
      .values(insertNote)
      .returning();
    return note;
  }

  async getUserNotes(userId: number): Promise<Note[]> {
    return await db
      .select()
      .from(notes)
      .where(eq(notes.userId, userId))
      .orderBy(desc(notes.createdAt));
  }

  async getNote(id: number): Promise<Note | undefined> {
    const [note] = await db
      .select()
      .from(notes)
      .where(eq(notes.id, id));
    return note;
  }

  async updateNote(id: number, updates: Partial<InsertNote>): Promise<Note | undefined> {
    const [note] = await db
      .update(notes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(notes.id, id))
      .returning();
    return note;
  }

  async deleteNote(id: number): Promise<boolean> {
    const result = await db
      .delete(notes)
      .where(eq(notes.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Weekly tasks methods
  async createWeeklyTasks(insertWeeklyTasks: InsertWeeklyTasks): Promise<WeeklyTasks> {
    const [weeklyTasksResult] = await db
      .insert(weeklyTasks)
      .values(insertWeeklyTasks)
      .returning();
    return weeklyTasksResult;
  }

  async getUserWeeklyTasks(userId: number, weekNumber: number): Promise<WeeklyTasks | undefined> {
    const [weeklyTasksResult] = await db
      .select()
      .from(weeklyTasks)
      .where(sql`${weeklyTasks.userId} = ${userId} AND ${weeklyTasks.weekNumber} = ${weekNumber}`);
    return weeklyTasksResult || undefined;
  }

  async updateTaskCompletion(userId: number, weekNumber: number, taskId: string, completed: boolean, notes?: string): Promise<WeeklyTasks | undefined> {
    // Get current weekly tasks
    const [currentTasks] = await db
      .select()
      .from(weeklyTasks)
      .where(sql`${weeklyTasks.userId} = ${userId} AND ${weeklyTasks.weekNumber} = ${weekNumber}`);
    
    if (!currentTasks) return undefined;

    const tasks = Array.isArray(currentTasks.tasks) ? currentTasks.tasks : [];
    const completedTasks = Array.isArray(currentTasks.completedTasks) ? currentTasks.completedTasks : [];

    // Update task completion status
    const updatedTasks = tasks.map((task: any) => {
      if (task.id === taskId) {
        return { ...task, completed, notes: notes || task.notes };
      }
      return task;
    });

    // Update completed tasks array
    let updatedCompletedTasks = [...completedTasks];
    if (completed && !completedTasks.includes(taskId)) {
      updatedCompletedTasks.push(taskId);
    } else if (!completed) {
      updatedCompletedTasks = completedTasks.filter((id: string) => id !== taskId);
    }

    const [updatedWeeklyTasks] = await db
      .update(weeklyTasks)
      .set({
        tasks: updatedTasks,
        completedTasks: updatedCompletedTasks,
        completedAt: updatedCompletedTasks.length === tasks.length ? new Date() : null,
      })
      .where(sql`${weeklyTasks.userId} = ${userId} AND ${weeklyTasks.weekNumber} = ${weekNumber}`)
      .returning();

    return updatedWeeklyTasks;
  }

  async getCurrentWeekTasks(userId: number): Promise<WeeklyTasks | undefined> {
    const [weeklyTasksResult] = await db
      .select()
      .from(weeklyTasks)
      .where(eq(weeklyTasks.userId, userId))
      .orderBy(desc(weeklyTasks.weekNumber))
      .limit(1);
    
    return weeklyTasksResult || undefined;
  }

  // User methods
  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id));
    return user || undefined;
  }

  async getUserBySupabaseId(supabaseId: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.supabaseId, supabaseId));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getUsersByTier(tier: string): Promise<User[]> {
    if (tier === 'all') {
      return await db.select().from(users);
    }
    
    return await db
      .select()
      .from(users)
      .where(eq(users.subscriptionTier, tier));
  }

  async getAllUsersWithStats(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  // Marketing email methods
  async createMarketingEmail(email: InsertMarketingEmail): Promise<{ id: number; subject: string; content: string; sentAt: Date }> {
    const [marketingEmail] = await db
      .insert(marketingEmails)
      .values(email)
      .returning();
    return marketingEmail;
  }

  async createUserMarketingEmail(userEmail: InsertUserMarketingEmail): Promise<void> {
    await db
      .insert(userMarketingEmails)
      .values(userEmail);
  }

  async getUserMarketingEmails(userId: number): Promise<Array<{
    id: number;
    subject: string;
    content: string;
    sentAt: Date;
    type: string;
    emailSent: boolean;
    readAt: Date | null;
  }>> {
    const results = await db
      .select({
        id: marketingEmails.id,
        subject: marketingEmails.subject,
        content: marketingEmails.content,
        sentAt: marketingEmails.sentAt,
        emailSent: userMarketingEmails.emailSent,
        readAt: userMarketingEmails.readAt,
      })
      .from(userMarketingEmails)
      .innerJoin(marketingEmails, eq(userMarketingEmails.marketingEmailId, marketingEmails.id))
      .where(eq(userMarketingEmails.userId, userId))
      .orderBy(desc(marketingEmails.sentAt));

    return results.map(result => ({
      ...result,
      type: 'Marketing Update', // Default type for marketing emails
      emailSent: result.emailSent || false // Ensure boolean type
    }));
  }

  async updateUserMarketingEmailSent(userId: number, marketingEmailId: number, sent: boolean): Promise<void> {
    await db
      .update(userMarketingEmails)
      .set({ 
        emailSent: sent, 
        emailSentAt: sent ? new Date() : null 
      })
      .where(
        sql`${userMarketingEmails.userId} = ${userId} AND ${userMarketingEmails.marketingEmailId} = ${marketingEmailId}`
      );
  }

  async updateUserMarketingEmailError(userId: number, marketingEmailId: number, error: string): Promise<void> {
    await db
      .update(userMarketingEmails)
      .set({ emailError: error })
      .where(
        sql`${userMarketingEmails.userId} = ${userId} AND ${userMarketingEmails.marketingEmailId} = ${marketingEmailId}`
      );
  }

  async updateMarketingEmailRecipientCount(marketingEmailId: number, count: number): Promise<void> {
    await db
      .update(marketingEmails)
      .set({ recipientCount: count })
      .where(eq(marketingEmails.id, marketingEmailId));
  }

  async markMarketingEmailRead(userId: number, marketingEmailId: number): Promise<void> {
    await db
      .update(userMarketingEmails)
      .set({ readAt: new Date() })
      .where(
        sql`${userMarketingEmails.userId} = ${userId} AND ${userMarketingEmails.marketingEmailId} = ${marketingEmailId}`
      );
  }
}

export const storage = new DatabaseStorage();
