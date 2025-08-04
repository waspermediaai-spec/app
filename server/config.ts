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
  const config = getDomainConfig();
  
  return {
    dashboard: config.dashboardUrl,
    staffLogin: config.staffLoginUrl,
    staffDashboard: config.staffDashboardUrl,
    accountManagerDashboard: config.accountManagerDashboardUrl,
    resetPassword: config.resetPasswordUrl,
    support: 'mailto:team@wasper.ai',
    docs: `${config.baseUrl}/docs`,
  };
};