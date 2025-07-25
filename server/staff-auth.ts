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
}

// Staff members database (in production, this would be in the database)
const staffUsers: Record<string, { 
  password: string; 
  name: string; 
  role: string; 
  department: string;
  email: string;
}> = {
  'sarah.connor': {
    password: bcrypt.hashSync('sarah2025', 10),
    name: 'Sarah Connor',
    role: 'Marketing Manager',
    department: 'Marketing',
    email: 'sarah@wasper.ai'
  },
  'john.smith': {
    password: bcrypt.hashSync('john2025', 10),
    name: 'John Smith',
    role: 'Content Specialist',
    department: 'Content',
    email: 'john@wasper.ai'
  },
  'emma.watson': {
    password: bcrypt.hashSync('emma2025', 10),
    name: 'Emma Watson',
    role: 'Social Media Manager',
    department: 'Social Media',
    email: 'emma@wasper.ai'
  },
  'michael.brown': {
    password: bcrypt.hashSync('michael2025', 10),
    name: 'Michael Brown',
    role: 'Analytics Specialist', 
    department: 'Analytics',
    email: 'michael@wasper.ai'
  },
  'lisa.jones': {
    password: bcrypt.hashSync('lisa2025', 10),
    name: 'Lisa Jones',
    role: 'Client Success Manager',
    department: 'Client Success',
    email: 'lisa@wasper.ai'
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
    email: staff.email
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
    email: data.email
  }));
};

export const createStaffMember = async (staffData: {
  username: string;
  name: string;
  email: string;
  role: string;
  department: string;
  password: string;
}): Promise<StaffUser> => {
  // Check if username already exists
  if (staffUsers[staffData.username]) {
    throw new Error('Staff member with this username already exists');
  }

  // Create new staff member
  staffUsers[staffData.username] = {
    password: bcrypt.hashSync(staffData.password, 10),
    name: staffData.name,
    role: staffData.role,
    department: staffData.department,
    email: staffData.email
  };

  console.log(`✅ Created staff member: ${staffData.name} (@${staffData.username})`);

  return {
    id: staffData.username,
    username: staffData.username,
    name: staffData.name,
    role: staffData.role,
    department: staffData.department,
    email: staffData.email
  };
};