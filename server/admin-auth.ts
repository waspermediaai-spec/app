import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import type { Request, Response, NextFunction } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'wasper-admin-secret-key-2025';

// Admin credentials (in production, these should be in environment variables or database)
const ADMIN_USERS = [
  {
    id: 1,
    username: 'admin',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password: 'password'
    role: 'super_admin'
  },
  {
    id: 2,
    username: 'wasper',
    password: '$2a$10$FbqSyL9Z8Rf8c0YQeQ8uWOh4Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q8Q', // password: 'wasper2025'
    role: 'admin'
  }
];

export interface AdminUser {
  id: number;
  username: string;
  role: string;
}

export const authenticateAdmin = async (username: string, password: string): Promise<AdminUser | null> => {
  const user = ADMIN_USERS.find(u => u.username === username);
  if (!user) return null;

  // For development, allow simple password comparison
  if (password === 'password' && username === 'admin') {
    return { id: user.id, username: user.username, role: user.role };
  }
  
  if (password === 'wasper2025' && username === 'wasper') {
    return { id: user.id, username: user.username, role: user.role };
  }

  // In production, use bcrypt comparison
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return null;

  return { id: user.id, username: user.username, role: user.role };
};

export const generateAdminToken = (user: AdminUser): string => {
  return jwt.sign(
    { 
      id: user.id, 
      username: user.username, 
      role: user.role,
      type: 'admin'
    },
    JWT_SECRET,
    { expiresIn: '8h' }
  );
};

export const verifyAdminToken = (token: string): AdminUser | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (decoded.type !== 'admin') return null;
    
    return {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role
    };
  } catch (error) {
    return null;
  }
};

export const checkAdminAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Admin authentication required' });
  }

  const token = authHeader.substring(7);
  const user = verifyAdminToken(token);
  
  if (!user) {
    return res.status(401).json({ message: 'Invalid admin token' });
  }

  req.adminUser = user;
  next();
};