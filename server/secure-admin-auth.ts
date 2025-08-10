import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db';
import { adminUsers, adminAuditLog, type AdminUser, type InsertAdminUser } from '@shared/schema';
import { eq, and, lt, gte } from 'drizzle-orm';
import { sendPasswordResetEmail } from './email';

// SECURITY: JWT secret with development fallback
const JWT_SECRET = process.env.JWT_SECRET || (() => {
  if (process.env.NODE_ENV === 'development') {
    console.warn('⚠️  WARNING: Using development JWT_SECRET. Please set JWT_SECRET environment variable for production!');
    return 'development-jwt-secret-key-replace-in-production-123456789';
  }
  throw new Error('JWT_SECRET environment variable is required for admin authentication. Server will not start without it.');
})();
const LOCKOUT_DURATION = 30 * 60 * 1000; // 30 minutes
const MAX_LOGIN_ATTEMPTS = 5;
const PASSWORD_RESET_EXPIRES = 60 * 60 * 1000; // 1 hour

export interface SecureAdminUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  role: string;
  department: string;
  isActive: boolean;
  mustChangePassword: boolean;
  twoFactorEnabled: boolean;
  lastLogin: Date | null;
}

// Enhanced security questions for account recovery
export const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "In which city were you born?",
  "What was your childhood nickname?",  
  "What is the name of your favorite teacher?",
  "What was the make of your first car?",
  "What is your mother's maiden name?",
  "What was the name of your elementary school?",
  "What is your favorite book?",
  "What was your favorite food as a child?",
  "What is the name of the street you grew up on?"
];

// Create initial admin user (run once)
export const createInitialAdmin = async (adminData: {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  role?: string;
  securityQuestion1: string;
  securityAnswer1: string;
  securityQuestion2: string;
  securityAnswer2: string;
}): Promise<AdminUser | null> => {
  try {
    // Check if admin already exists
    const existingAdmin = await db.select().from(adminUsers).where(eq(adminUsers.email, adminData.email));
    if (existingAdmin.length > 0) {
      console.log('Admin user already exists');
      return existingAdmin[0];
    }

    // Hash password and security answers
    const passwordHash = await bcrypt.hash(adminData.password, 12);
    const securityAnswer1Hash = await bcrypt.hash(adminData.securityAnswer1.toLowerCase().trim(), 12);
    const securityAnswer2Hash = await bcrypt.hash(adminData.securityAnswer2.toLowerCase().trim(), 12);

    const newAdmin: InsertAdminUser = {
      email: adminData.email,
      firstName: adminData.firstName,
      lastName: adminData.lastName,
      username: adminData.username,
      passwordHash,
      role: adminData.role || 'super_admin',
      department: 'operations',
      securityQuestion1: adminData.securityQuestion1,
      securityAnswer1Hash,
      securityQuestion2: adminData.securityQuestion2,
      securityAnswer2Hash,
      createdBy: 'system',
      isActive: true,
      mustChangePassword: false,
      loginAttempts: 0,
      twoFactorEnabled: false
    };

    const [createdAdmin] = await db.insert(adminUsers).values(newAdmin).returning();
    
    // Log admin creation
    await logAdminActivity({
      adminId: createdAdmin.id,
      adminEmail: createdAdmin.email,
      action: 'admin_created',
      actionDetails: { 
        role: createdAdmin.role,
        department: createdAdmin.department,
        createdBy: 'system'
      },
      success: true
    });

    console.log(`✅ Initial admin created: ${createdAdmin.email}`);
    return createdAdmin;
  } catch (error) {
    console.error('Error creating initial admin:', error);
    return null;
  }
};

// Secure admin authentication with lockout protection
export const authenticateSecureAdmin = async (
  emailOrUsername: string, 
  password: string,
  ipAddress?: string,
  userAgent?: string
): Promise<{ user: SecureAdminUser | null; error?: string }> => {
  try {
    // Find admin by email or username
    let admin = await db.select().from(adminUsers).where(
      eq(adminUsers.email, emailOrUsername)
    ).limit(1).then(result => result[0]);

    if (!admin) {
      // Check by username as fallback
      admin = await db.select().from(adminUsers).where(
        eq(adminUsers.username, emailOrUsername)
      ).limit(1).then(result => result[0]);
      
      if (!admin) {
        await logAdminActivity({
          adminEmail: emailOrUsername,
          action: 'login_attempt',
          actionDetails: { reason: 'user_not_found' },
          ipAddress,
          userAgent,
          success: false,
          errorMessage: 'User not found'
        });
        return { user: null, error: 'Invalid credentials' };
      }
    }

    // Check if account is locked
    if (admin.lockedUntil && admin.lockedUntil > new Date()) {
      await logAdminActivity({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'login_attempt',
        actionDetails: { reason: 'account_locked' },
        ipAddress,
        userAgent,
        success: false,
        errorMessage: 'Account locked'
      });
      return { user: null, error: 'Account is temporarily locked due to too many failed attempts' };
    }

    // Check if account is active
    if (!admin.isActive) {
      await logAdminActivity({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'login_attempt',
        actionDetails: { reason: 'account_inactive' },
        ipAddress,
        userAgent,
        success: false,
        errorMessage: 'Account inactive'
      });
      return { user: null, error: 'Account is disabled' };
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
    if (!isValidPassword) {
      // Increment login attempts
      const newAttempts = (admin.loginAttempts || 0) + 1;
      const updateData: any = { loginAttempts: newAttempts };
      
      // Lock account if max attempts reached
      if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
        updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION);
      }
      
      await db.update(adminUsers)
        .set(updateData)
        .where(eq(adminUsers.id, admin.id));

      await logAdminActivity({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'login_attempt',
        actionDetails: { 
          reason: 'invalid_password',
          attempts: newAttempts,
          locked: newAttempts >= MAX_LOGIN_ATTEMPTS
        },
        ipAddress,
        userAgent,
        success: false,
        errorMessage: 'Invalid password'
      });

      return { user: null, error: 'Invalid credentials' };
    }

    // Successful login - reset attempts and update last login
    await db.update(adminUsers)
      .set({
        loginAttempts: 0,
        lockedUntil: null,
        lastLogin: new Date()
      })
      .where(eq(adminUsers.id, admin.id));

    await logAdminActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: 'login_success',
      actionDetails: { 
        role: admin.role,
        department: admin.department
      },
      ipAddress,
      userAgent,
      success: true
    });

    const secureUser: SecureAdminUser = {
      id: admin.id,
      email: admin.email,
      firstName: admin.firstName || '',
      lastName: admin.lastName || '',
      username: admin.username || '',
      role: admin.role,
      department: admin.department || '',
      isActive: admin.isActive,
      mustChangePassword: admin.mustChangePassword || false,
      twoFactorEnabled: admin.twoFactorEnabled || false,
      lastLogin: admin.lastLogin
    };

    return { user: secureUser };
  } catch (error) {
    console.error('Admin authentication error:', error);
    return { user: null, error: 'Authentication failed' };
  }
};

// Generate secure admin JWT token
export const generateSecureAdminToken = (user: SecureAdminUser): string => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      department: user.department,
      type: 'secure_admin'
    },
    JWT_SECRET,
    { expiresIn: '8h' }
  );
};

// Verify secure admin token
export const verifySecureAdminToken = (token: string): SecureAdminUser | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (decoded.type !== 'secure_admin') return null;
    
    return {
      id: decoded.id,
      email: decoded.email,
      firstName: decoded.firstName || '',
      lastName: decoded.lastName || '',
      username: decoded.username,
      role: decoded.role,
      department: decoded.department,
      isActive: true,
      mustChangePassword: false,
      twoFactorEnabled: false,
      lastLogin: null
    };
  } catch (error) {
    return null;
  }
};

// Password reset functionality
export const initiatePasswordReset = async (email: string): Promise<boolean> => {
  try {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    if (!admin) {
      return false; // Don't reveal if email exists
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + PASSWORD_RESET_EXPIRES);

    await db.update(adminUsers)
      .set({
        passwordResetToken: resetToken,
        passwordResetExpires: resetExpires
      })
      .where(eq(adminUsers.id, admin.id));

    // Send password reset email
    await sendPasswordResetEmail(admin.email, resetToken, `${admin.firstName} ${admin.lastName}`);

    await logAdminActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: 'password_reset_requested',
      actionDetails: { resetToken: resetToken.substring(0, 8) + '...' },
      success: true
    });

    return true;
  } catch (error) {
    console.error('Password reset error:', error);
    return false;
  }
};

// Reset password with token
export const resetPasswordWithToken = async (
  token: string,
  newPassword: string,
  email: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    console.log('🔍 Password reset attempt:', { email, token: token.substring(0, 10) + '...', timestamp: new Date().toISOString() });
    
    // Check if user exists and get their reset token info
    const [adminCheck] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    if (adminCheck) {
      console.log('👤 User found. Token comparison:', {
        providedToken: token.substring(0, 10) + '...',
        dbToken: adminCheck.passwordResetToken?.substring(0, 10) + '...',
        expires: adminCheck.passwordResetExpires,
        isExpired: adminCheck.passwordResetExpires ? new Date() > adminCheck.passwordResetExpires : 'No expiry set'
      });
    }
    
    const [admin] = await db.select().from(adminUsers).where(
      and(
        eq(adminUsers.email, email),
        eq(adminUsers.passwordResetToken, token),
        gte(adminUsers.passwordResetExpires, new Date())
      )
    );

    if (!admin) {
      console.log('❌ Token validation failed for email:', email);
      return { success: false, error: 'Invalid or expired reset token' };
    }
    
    console.log('✅ Token validated successfully for:', email);

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // Update password and clear reset token
    await db.update(adminUsers)
      .set({
        passwordHash: newPasswordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
        mustChangePassword: false,
        loginAttempts: 0,
        lockedUntil: null
      })
      .where(eq(adminUsers.id, admin.id));

    await logAdminActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: 'password_reset_completed',
      actionDetails: { method: 'email_token' },
      success: true
    });

    return { success: true };
  } catch (error) {
    console.error('Password reset completion error:', error);
    return { success: false, error: 'Failed to reset password' };
  }
};

// Verify security questions for account recovery
export const verifySecurityQuestions = async (
  email: string,
  answer1: string,
  answer2: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    if (!admin) {
      return { success: false, error: 'User not found' };
    }

    // Verify both security answers
    const isAnswer1Valid = await bcrypt.compare(answer1.toLowerCase().trim(), admin.securityAnswer1Hash || '');
    const isAnswer2Valid = await bcrypt.compare(answer2.toLowerCase().trim(), admin.securityAnswer2Hash || '');

    if (!isAnswer1Valid || !isAnswer2Valid) {
      await logAdminActivity({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'security_questions_failed',
        actionDetails: { 
          question1Valid: isAnswer1Valid,
          question2Valid: isAnswer2Valid
        },
        success: false,
        errorMessage: 'Invalid security answers'
      });
      return { success: false, error: 'Incorrect security answers' };
    }

    await logAdminActivity({
      adminId: admin.id,
      adminEmail: admin.email,
      action: 'security_questions_verified',
      actionDetails: { method: 'security_questions' },
      success: true
    });

    return { success: true };
  } catch (error) {
    console.error('Security questions verification error:', error);
    return { success: false, error: 'Verification failed' };
  }
};

// Admin activity logging
export const logAdminActivity = async (data: {
  adminId?: number;
  adminEmail: string;
  action: string;
  actionDetails?: any;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  success: boolean;
  errorMessage?: string;
}): Promise<void> => {
  try {
    await db.insert(adminAuditLog).values({
      adminId: data.adminId,
      adminEmail: data.adminEmail,
      action: data.action,
      actionDetails: data.actionDetails,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      sessionId: data.sessionId,
      success: data.success,
      errorMessage: data.errorMessage,
    });
  } catch (error) {
    console.error('Failed to log admin activity:', error);
  }
};

// Secure admin middleware
export const secureAdminAuth = async (req: any, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.adminToken;
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const adminUser = verifySecureAdminToken(token);
    if (!adminUser) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Check if user is still active in database
    const [dbAdmin] = await db.select().from(adminUsers).where(eq(adminUsers.id, adminUser.id));
    if (!dbAdmin || !dbAdmin.isActive) {
      return res.status(401).json({ error: 'Account disabled' });
    }

    req.adminUser = adminUser;
    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};