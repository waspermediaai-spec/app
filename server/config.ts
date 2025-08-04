// Domain and URL configuration
export const getBaseUrl = (): string => {
  // In production, use wasper.ai
  if (process.env.NODE_ENV === 'production' || process.env.FRONTEND_URL) {
    return process.env.FRONTEND_URL || 'https://wasper.ai';
  }
  
  // In development, check if we're on Replit
  if (process.env.REPLIT_DOMAINS) {
    return `https://${process.env.REPLIT_DOMAINS}`;
  }
  
  // Fallback to localhost for local development
  return 'http://localhost:3000';
};

export const getDomainConfig = () => {
  const baseUrl = getBaseUrl();
  
  return {
    baseUrl,
    loginUrl: `${baseUrl}/login`,
    staffLoginUrl: `${baseUrl}/staff-login`,
    adminLoginUrl: `${baseUrl}/admin-login`,
    dashboardUrl: `${baseUrl}/dashboard`,
    staffDashboardUrl: `${baseUrl}/staff-dashboard`,
    accountManagerDashboardUrl: `${baseUrl}/account-manager-dashboard`,
    resetPasswordUrl: (token: string, email: string) => 
      `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`,
  };
};

// Email-specific URL configuration
export const getEmailUrls = () => {
  // Determine the correct base URL for emails
  let baseUrl: string;
  
  // For production deployment, always use wasper.ai
  if (process.env.FRONTEND_URL) {
    baseUrl = process.env.FRONTEND_URL;
  } 
  // For development on Replit, use the current domain
  else if (process.env.REPLIT_DOMAINS) {
    baseUrl = `https://${process.env.REPLIT_DOMAINS}`;
  }
  // Fallback to production domain
  else {
    baseUrl = 'https://wasper.ai';
  }
  
  console.log('📧 Email base URL configured as:', baseUrl);
  
  return {
    baseUrl,
    dashboard: `${baseUrl}/dashboard`,
    staffLogin: `${baseUrl}/staff-login`,
    staffDashboard: `${baseUrl}/staff-dashboard`,
    accountManagerDashboard: `${baseUrl}/account-manager-dashboard`,
    adminResetPassword: (token: string, email: string) => 
      `${baseUrl}/admin-reset-password?token=${token}&email=${encodeURIComponent(email)}`,
    resetPassword: (token: string, email: string) => 
      `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`,
    support: 'mailto:team@wasper.ai',
    docs: `${baseUrl}/docs`,
  };
};