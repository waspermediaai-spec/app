import { AdminUser } from '../admin-auth';

declare global {
  namespace Express {
    interface Request {
      adminUser?: AdminUser;
    }
  }
}