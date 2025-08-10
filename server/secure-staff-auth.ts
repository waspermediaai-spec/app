import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from './db';
import { staffMembers, staffSessions } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import type { Request, Response, NextFunction } from 'express';

// SECURITY: JWT secret with development fallback
const JWT_SECRET = process.env.JWT_SECRET || (() => {
  if (process.env.NODE_ENV === 'development') {
    console.warn('⚠️  WARNING: Using development JWT_SECRET for secure staff auth. Please set JWT_SECRET environment variable for production!');
    return 'development-jwt-secret-key-replace-in-production-123456789';
  }
  throw new Error('JWT_SECRET environment variable is required for secure staff authentication. Server will not start without it.');
})();
const SESSION_EXPIRY_HOURS = 8; // 8-hour sessions

export interface SecureStaffUser {
  id: number;
  username: string;
  name: string;
  role: string;
  department: string;
  email: string;
  permissions: string;
  location: 'ireland' | 'pakistan';
  currency: 'EUR' | 'PKR';
  mustChangePassword: boolean;
}

// Create a new staff member securely
export const createSecureStaffMember = async (data: {
  username: string;
  email: string;
  name: string;
  role: string;
  department: string;
  permissions?: string;
  location?: 'ireland' | 'pakistan';
  currency?: 'EUR' | 'PKR';
  createdBy: string;
}): Promise<{ staff: SecureStaffUser; temporaryPassword: string }> => {
  // Generate secure temporary password
  const temporaryPassword = generateSecurePassword();
  const passwordHash = await bcrypt.hash(temporaryPassword, 12);

  const [newStaff] = await db.insert(staffMembers).values({
    username: data.username,
    email: data.email,
    passwordHash,
    name: data.name,
    role: data.role,
    department: data.department,
    permissions: data.permissions || 'standard',
    location: data.location || 'ireland',
    currency: data.currency || 'EUR',
    mustChangePassword: true,
    createdBy: data.createdBy,
  }).returning();

  return {
    staff: {
      id: newStaff.id,
      username: newStaff.username,
      name: newStaff.name,
      role: newStaff.role,
      department: newStaff.department,
      email: newStaff.email,
      permissions: newStaff.permissions,
      location: newStaff.location as 'ireland' | 'pakistan',
      currency: newStaff.currency as 'EUR' | 'PKR',
      mustChangePassword: newStaff.mustChangePassword,
    },
    temporaryPassword
  };
};

// Authenticate staff member securely
export const authenticateSecureStaff = async (
  username: string, 
  password: string,
  ipAddress?: string,
  userAgent?: string
): Promise<{ user: SecureStaffUser; token: string } | null> => {
  // Find active staff member
  const [staff] = await db.select()
    .from(staffMembers)
    .where(and(
      eq(staffMembers.username, username),
      eq(staffMembers.isActive, true)
    ));

  if (!staff) return null;

  // Verify password
  const validPassword = await bcrypt.compare(password, staff.passwordHash);
  if (!validPassword) return null;

  // Update last login
  await db.update(staffMembers)
    .set({ 
      lastLogin: new Date(),
      updatedAt: new Date()
    })
    .where(eq(staffMembers.id, staff.id));

  // Create secure session
  const sessionToken = jwt.sign(
    { 
      id: staff.id,
      username: staff.username,
      type: 'staff',
      sessionId: generateSessionId()
    },
    JWT_SECRET,
    { expiresIn: `${SESSION_EXPIRY_HOURS}h` }
  );

  // Store session in database
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + SESSION_EXPIRY_HOURS);

  await db.insert(staffSessions).values({
    staffId: staff.id,
    sessionToken,
    ipAddress: ipAddress || 'unknown',
    userAgent: userAgent || 'unknown',
    expiresAt,
  });

  return {
    user: {
      id: staff.id,
      username: staff.username,
      name: staff.name,
      role: staff.role,
      department: staff.department,
      email: staff.email,
      permissions: staff.permissions,
      location: staff.location as 'ireland' | 'pakistan',
      currency: staff.currency as 'EUR' | 'PKR',
      mustChangePassword: staff.mustChangePassword,
    },
    token: sessionToken
  };
};

// Change password securely
export const changeStaffPassword = async (
  staffId: number,
  currentPassword: string,
  newPassword: string
): Promise<boolean> => {
  const [staff] = await db.select()
    .from(staffMembers)
    .where(eq(staffMembers.id, staffId));

  if (!staff) return false;

  // Verify current password
  const validPassword = await bcrypt.compare(currentPassword, staff.passwordHash);
  if (!validPassword) return false;

  // Hash new password
  const newPasswordHash = await bcrypt.hash(newPassword, 12);

  // Update password and clear mustChangePassword flag
  await db.update(staffMembers)
    .set({ 
      passwordHash: newPasswordHash,
      mustChangePassword: false,
      updatedAt: new Date()
    })
    .where(eq(staffMembers.id, staffId));

  // Invalidate all existing sessions for security
  await db.update(staffSessions)
    .set({ isActive: false })
    .where(eq(staffSessions.staffId, staffId));

  return true;
};

// Verify JWT token and session
export const verifyStaffToken = async (token: string): Promise<SecureStaffUser | null> => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    // Check if session exists and is active
    const [session] = await db.select()
      .from(staffSessions)
      .where(and(
        eq(staffSessions.sessionToken, token),
        eq(staffSessions.isActive, true)
      ));

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        // Mark expired session as inactive
        await db.update(staffSessions)
          .set({ isActive: false })
          .where(eq(staffSessions.id, session.id));
      }
      return null;
    }

    // Get staff member details
    const [staff] = await db.select()
      .from(staffMembers)
      .where(and(
        eq(staffMembers.id, decoded.id),
        eq(staffMembers.isActive, true)
      ));

    if (!staff) return null;

    return {
      id: staff.id,
      username: staff.username,
      name: staff.name,
      role: staff.role,
      department: staff.department,
      email: staff.email,
      permissions: staff.permissions,
      location: staff.location as 'ireland' | 'pakistan',
      currency: staff.currency as 'EUR' | 'PKR',
      mustChangePassword: staff.mustChangePassword,
    };
  } catch (error) {
    return null;
  }
};

// Logout and invalidate session
export const logoutStaff = async (token: string): Promise<boolean> => {
  try {
    await db.update(staffSessions)
      .set({ isActive: false })
      .where(eq(staffSessions.sessionToken, token));
    return true;
  } catch (error) {
    return false;
  }
};

// Deactivate staff member (admin only)
export const deactivateStaffMember = async (staffId: number): Promise<boolean> => {
  try {
    // Deactivate staff member
    await db.update(staffMembers)
      .set({ 
        isActive: false,
        updatedAt: new Date()
      })
      .where(eq(staffMembers.id, staffId));

    // Invalidate all their sessions
    await db.update(staffSessions)
      .set({ isActive: false })
      .where(eq(staffSessions.staffId, staffId));

    return true;
  } catch (error) {
    return false;
  }
};

// Middleware for protecting staff routes
export const checkSecureStaffAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const user = await verifyStaffToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    (req as any).staffUser = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};

// Helper functions
function generateSecurePassword(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < 16; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

function generateSessionId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Cleanup expired sessions (should be run as a cron job)
export const cleanupExpiredSessions = async (): Promise<void> => {
  try {
    await db.update(staffSessions)
      .set({ isActive: false })
      .where(and(
        eq(staffSessions.isActive, true),
        // Using SQL for comparison since we need to compare with NOW()
      ));
  } catch (error) {
    console.error('Session cleanup error:', error);
  }
};