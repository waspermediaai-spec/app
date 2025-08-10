// Domain and URL configuration
export const getBaseUrl = (): string => {
  // Production
  if (process.env.NODE_ENV === 'production' && process.env.FRONTEND_URL) {
    return process.env.FRONTEND_URL;
  }

  // Replit dev (REPLIT_DOMAINS can be comma-separated)
  if (process.env.REPLIT_DOMAINS) {
    const first = process.env.REPLIT_DOMAINS.split(",")[0].trim();
    return `https://${first}`;
  }

  // Last resort: use same-origin in dev
  return '';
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
  // For development on Replit, use the first domain from comma-separated list
  else if (process.env.REPLIT_DOMAINS) {
    const first = process.env.REPLIT_DOMAINS.split(",")[0].trim();
    baseUrl = `https://${first}`;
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