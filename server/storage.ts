import { conversations, contactSubmissions, rateLimits, type Conversation, type Contact, type RateLimit, type InsertConversation, type InsertContact, type InsertRateLimit } from "@shared/schema";

export interface IStorage {
  // Conversation methods (for analytics only - not storing conversations)
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  
  // Contact form methods
  createContact(contact: InsertContact): Promise<Contact>;
  getContactsByEmail(email: string): Promise<Contact[]>;
  
  // Rate limiting methods
  getRateLimit(sessionId: string): Promise<RateLimit | undefined>;
  updateRateLimit(rateLimit: InsertRateLimit): Promise<RateLimit>;
  createRateLimit(rateLimit: InsertRateLimit): Promise<RateLimit>;
}

export class MemStorage implements IStorage {
  private conversations: Map<number, Conversation>;
  private contacts: Map<number, Contact>;
  private rateLimits: Map<string, RateLimit>;
  private conversationId: number;
  private contactId: number;
  private rateLimitId: number;

  constructor() {
    this.conversations = new Map();
    this.contacts = new Map();
    this.rateLimits = new Map();
    this.conversationId = 1;
    this.contactId = 1;
    this.rateLimitId = 1;
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = this.conversationId++;
    const conversation: Conversation = {
      ...insertConversation,
      id,
      createdAt: new Date(),
      persona: insertConversation.persona || null,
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
    };
    this.contacts.set(id, contact);
    return contact;
  }

  async getContactsByEmail(email: string): Promise<Contact[]> {
    return Array.from(this.contacts.values()).filter(
      (contact) => contact.email === email
    );
  }

  async getRateLimit(sessionId: string): Promise<RateLimit | undefined> {
    return this.rateLimits.get(sessionId);
  }

  async updateRateLimit(rateLimit: InsertRateLimit): Promise<RateLimit> {
    const existingRateLimit = this.rateLimits.get(rateLimit.sessionId);
    if (existingRateLimit) {
      const updated: RateLimit = {
        ...existingRateLimit,
        lastMessageTime: rateLimit.lastMessageTime,
      };
      this.rateLimits.set(rateLimit.sessionId, updated);
      return updated;
    }
    return this.createRateLimit(rateLimit);
  }

  async createRateLimit(insertRateLimit: InsertRateLimit): Promise<RateLimit> {
    const id = this.rateLimitId++;
    const rateLimit: RateLimit = {
      ...insertRateLimit,
      id,
    };
    this.rateLimits.set(insertRateLimit.sessionId, rateLimit);
    return rateLimit;
  }
}

export const storage = new MemStorage();
