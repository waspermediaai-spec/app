const { google } = require('googleapis');

// OAuth2 configuration for Google Drive
const getOAuth2Client = () => {
  if (!process.env.GOOGLE_OAUTH_CLIENT_ID || !process.env.GOOGLE_OAUTH_CLIENT_SECRET) {
    throw new Error('Google OAuth credentials not configured');
  }

  // Get the current domain from Replit environment or use same-origin
  let baseUrl = '';
  if (process.env.REPLIT_DOMAINS) {
    const first = process.env.REPLIT_DOMAINS.split(",")[0].trim();
    baseUrl = `https://${first}`;
  } else if (process.env.FRONTEND_URL) {
    baseUrl = process.env.FRONTEND_URL;
  } else {
    baseUrl = 'http://localhost:5000';
  }
  
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_OAUTH_CLIENT_ID,
    process.env.GOOGLE_OAUTH_CLIENT_SECRET,
    `${baseUrl}/auth/google/callback`
  );

  return oauth2Client;
};

// Generate authorization URL
const getAuthUrl = () => {
  const oauth2Client = getOAuth2Client();
  
  const scopes = [
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/drive.file'
  ];

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
  });

  return url;
};

// Exchange authorization code for tokens
const getTokensFromCode = async (code: string) => {
  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);
  return { oauth2Client, tokens };
};

// Create Drive API instance with OAuth2
const getDriveWithOAuth = (tokens: any) => {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials(tokens);
  return google.drive({ version: 'v3', auth: oauth2Client });
};

module.exports = {
  getOAuth2Client,
  getAuthUrl,
  getTokensFromCode,
  getDriveWithOAuth
};