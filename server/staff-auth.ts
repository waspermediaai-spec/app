import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import type { Request, Response, NextFunction } from 'express';

// SECURITY: JWT secret with development fallback
const JWT_SECRET = process.env.JWT_SECRET || (() => {
  if (process.env.NODE_ENV === 'development') {
    console.warn('⚠️  WARNING: Using development JWT_SECRET for staff auth. Please set JWT_SECRET environment variable for production!');
    return 'development-jwt-secret-key-replace-in-production-123456789';
  }
  throw new Error('JWT_SECRET environment variable is required for staff authentication. Server will not start without it.');
})();

export interface StaffUser {
  id: string;
  username: string;
  name: string;
  role: string;
  department: string;
  email: string;
  permissions?: string;
  location: 'ireland' | 'pakistan';
  currency: 'EUR' | 'PKR';
}

// SECURITY: All hardcoded staff credentials removed
// Staff authentication now uses secure-staff-auth.ts with database-backed credentials
// NO MORE HARDCODED PASSWORDS

// This object is now empty - staff data comes from database only
export const staffUsers: Record<string, { 
  password: string; 
  name: string; 
  role: string; 
  department: string;
  email: string;
  permissions: string;
  location: 'ireland' | 'pakistan';
  currency: 'EUR' | 'PKR';
}> = {
  // All staff credentials moved to database
  // Use secure-staff-auth.ts for authentication
};

export const authenticateStaff = async (username: string, password: string): Promise<StaffUser | null> => {
  // SECURITY: Hardcoded authentication removed
  // All staff authentication now goes through secure-staff-auth.ts
  console.error('⚠️  Legacy staff authentication called. Use secure-staff-auth.ts instead.');
  
  // Always return null to force use of secure authentication
  return null;
};

export const generateStaffToken = (staff: StaffUser): string => {
  return jwt.sign(
    { 
      id: staff.id, 
      username: staff.username,
      name: staff.name,
      role: staff.role,
      department: staff.department,
      email: staff.email
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

export const verifyStaffToken = (token: string): StaffUser | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as StaffUser;
    return decoded;
  } catch {
    return null;
  }
};

export const staffAuthMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    res.status(401).json({ error: 'No token provided' });
    return;
  }

  const staff = verifyStaffToken(token);
  if (!staff) {
    res.status(401).json({ error: 'Invalid token' });
    return;
  }

  req.staffUser = staff;
  next();
};

export const getAllStaffMembers = (): StaffUser[] => {
  // SECURITY: Hardcoded staff list removed
  // Use secure-staff-auth.ts for staff management
  console.error('⚠️  Legacy getAllStaffMembers called. Use secure-staff-auth.ts instead.');
  
  return [];
};

// Access level definitions and permissions
export const ACCESS_LEVELS = {
  standard: {
    level: 1,
    name: 'Standard Access',
    description: 'Basic dashboard access with limited functionality',
    permissions: {
      viewOwnTasks: true,
      editOwnTasks: true,
      viewBasicMetrics: true,
      viewClientList: false,
      editClientData: false,
      viewRevenue: false,
      viewSystemHealth: false,
      manageTeam: false,
      accessAnalytics: false,
      sendEmails: false,
      viewAllProjects: false,
      createProjects: false,
      deleteProjects: false
    }
  },
  advanced: {
    level: 2,
    name: 'Advanced Access',
    description: 'Enhanced access with analytics and client management',
    permissions: {
      viewOwnTasks: true,
      editOwnTasks: true,
      viewBasicMetrics: true,
      viewClientList: true,
      editClientData: true,
      viewRevenue: false,
      viewSystemHealth: false,
      manageTeam: false,
      accessAnalytics: true,
      sendEmails: true,
      viewAllProjects: true,
      createProjects: true,
      deleteProjects: false
    }
  },
  manager: {
    level: 3,
    name: 'Manager Access',
    description: 'Full access including team management and revenue data',
    permissions: {
      viewOwnTasks: true,
      editOwnTasks: true,
      viewBasicMetrics: true,
      viewClientList: true,
      editClientData: true,
      viewRevenue: true,
      viewSystemHealth: true,
      manageTeam: true,
      accessAnalytics: true,
      sendEmails: true,
      viewAllProjects: true,
      createProjects: true,
      deleteProjects: true
    }
  }
};

// Permission checking utilities
export const hasPermission = (userPermissions: string, permission: string): boolean => {
  const accessLevel = ACCESS_LEVELS[userPermissions as keyof typeof ACCESS_LEVELS];
  if (!accessLevel) return false;
  
  return accessLevel.permissions[permission as keyof typeof accessLevel.permissions] || false;
};

export const getAccessLevel = (permissions: string) => {
  return ACCESS_LEVELS[permissions as keyof typeof ACCESS_LEVELS] || ACCESS_LEVELS.standard;
};

export const canAccess = (userPermissions: string, requiredLevel: string): boolean => {
  const userLevel = ACCESS_LEVELS[userPermissions as keyof typeof ACCESS_LEVELS]?.level || 0;
  const requiredLevelValue = ACCESS_LEVELS[requiredLevel as keyof typeof ACCESS_LEVELS]?.level || 999;
  
  return userLevel >= requiredLevelValue;
};

export const createStaffMember = async (staffData: {
  username: string;
  name: string;
  email: string;
  role: string;
  department: string;
  password: string;
  location?: 'ireland' | 'pakistan';
  currency?: 'EUR' | 'PKR';
}): Promise<StaffUser> => {
  // Check if username already exists
  if (staffUsers[staffData.username]) {
    throw new Error('Staff member with this username already exists');
  }

  // Validate password
  if (!staffData.password || typeof staffData.password !== 'string') {
    throw new Error('Password is required and must be a string');
  }

  // Default to Ireland location and EUR currency if not specified
  const location = staffData.location || 'ireland';
  const currency = staffData.currency || 'EUR';

  // Create new staff member
  staffUsers[staffData.username] = {
    password: bcrypt.hashSync(staffData.password, 10),
    name: staffData.name,
    role: staffData.role,
    department: staffData.department,
    email: staffData.email,
    permissions: 'standard',
    location: location,
    currency: currency
  };

  console.log(`✅ Created staff member: ${staffData.name} (@${staffData.username})`);

  return {
    id: staffData.username,
    username: staffData.username,
    name: staffData.name,
    role: staffData.role,
    department: staffData.department,
    email: staffData.email,
    permissions: 'standard',
    location: location,
    currency: currency
  };
};