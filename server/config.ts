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

// Email-specific URL configuration - ALWAYS use wasper.ai for emails
export const getEmailUrls = () => {
  const baseUrl = 'https://wasper.ai'; // Force wasper.ai for all email links
  
  return {
    dashboard: `${baseUrl}/dashboard`,
    staffLogin: `${baseUrl}/staff-login`,
    staffDashboard: `${baseUrl}/staff-dashboard`,
    accountManagerDashboard: `${baseUrl}/account-manager-dashboard`,
    resetPassword: (token: string, email: string) => 
      `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`,
    support: 'mailto:team@wasper.ai',
    docs: `${baseUrl}/docs`,
  };
};