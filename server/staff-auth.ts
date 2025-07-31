import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import type { Request, Response, NextFunction } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'wasper-staff-secret-key-2025';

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

// Staff members database (in production, this would be in the database)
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
  'sarah.connor': {
    password: bcrypt.hashSync('account2025', 10),
    name: 'Sarah Connor',
    role: 'Account Manager',
    department: 'Account Management',
    email: 'sarah@wasper.ai',
    permissions: 'manager',
    location: 'ireland',
    currency: 'EUR'
  },
  'sidra.manager': {
    password: bcrypt.hashSync('Test1234', 10),
    name: 'Sidra',
    role: 'Account Manager',
    department: 'Account Management',
    email: 'sidra@wspermedia.ie',
    permissions: 'manager',
    location: 'ireland',
    currency: 'EUR'
  },
  'john.smith': {
    password: bcrypt.hashSync('social2025', 10),
    name: 'John Smith',
    role: 'Social Media Manager',
    department: 'Social Media',
    email: 'john@wasper.ai',
    permissions: 'manager',
    location: 'pakistan',
    currency: 'PKR'
  },
  'emma.watson': {
    password: bcrypt.hashSync('design2025', 10),
    name: 'Emma Watson',
    role: 'Creative Design Manager',
    department: 'Creative Design',
    email: 'emma@wasper.ai',
    permissions: 'manager',
    location: 'ireland',
    currency: 'EUR'
  },
  'michael.brown': {
    password: bcrypt.hashSync('video2025', 10),
    name: 'Michael Brown',
    role: 'Video Production', 
    department: 'Video Production',
    email: 'michael@wasper.ai',
    permissions: 'manager',
    location: 'ireland',
    currency: 'EUR'
  },

  'dace': {
    password: bcrypt.hashSync('azbr9olh3tdnvhl5', 10),
    name: 'Dace',
    role: 'Social Media Manager',
    department: 'Social Media',
    email: 'dace@waspermedia.ie',
    permissions: 'standard',
    location: 'ireland',
    currency: 'EUR'
  },
  'hamza.designer': {
    password: bcrypt.hashSync('hamza2025', 10),
    name: 'Hamza',
    role: 'Creative Designer',
    department: 'Creative Design',
    email: 'hamza@wasper.ai',
    permissions: 'manager',
    location: 'ireland',
    currency: 'EUR'
  }
};

export const authenticateStaff = async (username: string, password: string): Promise<StaffUser | null> => {
  const staff = staffUsers[username];
  if (!staff) return null;

  const isValid = await bcrypt.compare(password, staff.password);
  if (!isValid) return null;

  return {
    id: username,
    username,
    name: staff.name,
    role: staff.role,
    department: staff.department,
    email: staff.email,
    permissions: staff.permissions,
    location: staff.location,
    currency: staff.currency
  };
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
  return Object.entries(staffUsers).map(([username, data]) => ({
    id: username,
    username,
    name: data.name,
    role: data.role,
    department: data.department,
    email: data.email,
    permissions: data.permissions,
    location: data.location,
    currency: data.currency
  }));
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