// DEPRECATED: This file has been replaced with secure-admin-auth.ts
// All admin authentication now goes through the database-backed secure system
// NO MORE HARDCODED CREDENTIALS

import { 
  authenticateSecureAdmin,
  generateSecureAdminToken,
  verifySecureAdminToken,
  secureAdminAuth,
  type SecureAdminUser
} from './secure-admin-auth';

// Re-export secure functions for backward compatibility
export const authenticateAdmin = authenticateSecureAdmin;
export const generateAdminToken = generateSecureAdminToken;
export const verifyAdminToken = verifySecureAdminToken;
export const checkAdminAuth = secureAdminAuth;
export const checkSecureAdminAuth = secureAdminAuth;

// Type alias for compatibility
export type AdminUser = SecureAdminUser;

// Log deprecation warning
console.warn('⚠️  admin-auth.ts is deprecated. All authentication now uses secure-admin-auth.ts with database-backed credentials.');