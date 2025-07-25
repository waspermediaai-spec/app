import { AdminUser } from '../admin-auth';
import { StaffUser } from '../staff-auth';

declare global {
  namespace Express {
    interface Request {
      adminUser?: AdminUser;
      staffUser?: StaffUser;
    }
  }
}