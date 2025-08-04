import sgMail from '@sendgrid/mail';

// Initialize SendGrid with API key from environment
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Premium Wasper.ai email templates with modern design
const WASPER_EMAIL_STYLES = `
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      line-height: 1.6;
    }
    .email-wrapper { 
      max-width: 650px; 
      margin: 0 auto; 
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
    }
    .email-header { 
      background: linear-gradient(135deg, #F5C72E 0%, #FFD700 50%, #FFA500 100%);
      padding: 50px 40px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .email-header::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      animation: shimmer 3s ease-in-out infinite;
    }
    @keyframes shimmer {
      0%, 100% { transform: translateX(-50%) translateY(-50%) rotate(0deg); }
      50% { transform: translateX(-50%) translateY(-50%) rotate(180deg); }
    }
    .email-logo { 
      font-size: 48px; 
      font-weight: 900; 
      color: #333132; 
      margin-bottom: 8px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
      position: relative;
      z-index: 2;
    }
    .email-tagline { 
      font-size: 18px; 
      color: #444; 
      font-weight: 500;
      position: relative;
      z-index: 2;
    }
    .email-content { 
      padding: 50px 40px; 
      background: #ffffff;
    }
    .welcome-title { 
      font-size: 28px; 
      color: #333132; 
      margin-bottom: 16px;
      font-weight: 700;
    }
    .welcome-text { 
      font-size: 16px; 
      color: #555; 
      margin-bottom: 32px;
    }
    .credentials-section {
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      border-radius: 12px;
      padding: 32px;
      margin: 32px 0;
      border: 2px solid #F5C72E;
      position: relative;
    }
    .credentials-title {
      font-size: 20px;
      color: #333132;
      margin-bottom: 20px;
      font-weight: 600;
      display: flex;
      align-items: center;
    }
    .credentials-title::before {
      content: '🔐';
      margin-right: 10px;
      font-size: 24px;
    }
    .credential-item {
      background: #ffffff;
      padding: 16px 20px;
      margin: 12px 0;
      border-radius: 8px;
      border-left: 4px solid #F5C72E;
      font-family: 'Courier New', monospace;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }
    .credential-label {
      font-size: 14px;
      color: #666;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .credential-value {
      font-size: 16px;
      color: #333;
      font-weight: bold;
    }
    .steps-section {
      margin: 40px 0;
    }
    .steps-title {
      font-size: 22px;
      color: #333132;
      margin-bottom: 24px;
      font-weight: 600;
    }
    .step {
      display: flex;
      align-items: flex-start;
      margin: 16px 0;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
      transition: transform 0.2s ease;
    }
    .step:hover {
      transform: translateX(4px);
      background: #e9ecef;
    }
    .step-number {
      background: linear-gradient(135deg, #F5C72E 0%, #FFD700 100%);
      color: #000000;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      margin-right: 16px;
      flex-shrink: 0;
      text-align: center;
      line-height: 1;
    }
    .step-text {
      font-size: 16px;
      color: #555;
    }
    .cta-section {
      text-align: center;
      margin: 40px 0;
    }
    .btn-primary {
      display: inline-block;
      background: linear-gradient(135deg, #F5C72E 0%, #FFD700 50%, #FFA500 100%);
      color: #000000;
      padding: 18px 36px;
      text-decoration: none;
      border-radius: 50px;
      font-weight: 700;
      font-size: 16px;
      box-shadow: 0 8px 16px rgba(245, 199, 46, 0.3);
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
    }
    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 24px rgba(245, 199, 46, 0.4);
    }
    .security-note {
      background: #fff3cd;
      border: 1px solid #ffeaa7;
      border-radius: 8px;
      padding: 20px;
      margin: 32px 0;
    }
    .security-note-title {
      font-weight: 600;
      color: #856404;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
    }
    .security-note-title::before {
      content: '⚠️';
      margin-right: 8px;
    }
    .security-note-text {
      color: #856404;
      font-size: 14px;
    }
    .email-footer {
      background: linear-gradient(135deg, #333132 0%, #444 100%);
      color: #ffffff;
      padding: 40px;
      text-align: center;
    }
    .footer-logo {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 16px;
      color: #F5C72E;
    }
    .footer-text {
      font-size: 14px;
      color: #ccc;
      margin: 8px 0;
    }
    .footer-links {
      margin: 20px 0;
    }
    .footer-link {
      color: #F5C72E;
      text-decoration: none;
      margin: 0 12px;
      font-size: 14px;
      font-weight: 500;
    }
    .footer-link:hover {
      color: #FFD700;
      text-decoration: underline;
    }
  </style>
`;

interface EmailData {
  to: string;
  subject: string;
  content: string;
  type?: 'marketing' | 'system' | 'transactional';
  cta?: {
    text: string;
    url: string;
  };
}

// Generate premium branded HTML email template
function generateBrandedTemplate(data: EmailData): string {
  const { content, type = 'marketing', cta } = data;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to Wasper.ai</title>
      ${WASPER_EMAIL_STYLES}
    </head>
    <body>
      <div class="email-wrapper">
        <div class="email-header">
          <div class="email-logo">Wasper.ai</div>
          <div class="email-tagline">AI Marketing Intelligence Platform</div>
        </div>
        
        <div class="email-content">
          ${content}
        </div>
        
        <div class="email-footer">
          <div class="footer-logo">Wasper.ai</div>
          <div class="footer-text">Empowering businesses with AI-driven marketing intelligence</div>
          <div class="footer-links">
            <a href="https://wasper.ai/dashboard" class="footer-link" style="color: #F5C72E !important; text-decoration: none !important;">Dashboard</a>
            <a href="mailto:team@wasper.ai" class="footer-link" style="color: #F5C72E !important; text-decoration: none !important;">Support</a>
            <a href="https://wasper.ai/docs" class="footer-link" style="color: #F5C72E !important; text-decoration: none !important;">Documentation</a>
          </div>
          <div class="footer-text">© 2025 Wasper Media. All rights reserved.</div>
          <div class="footer-text">This is an automated message from our secure system.</div>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Send marketing email (weekly tips, strategies, announcements)
export async function sendMarketingEmail(data: EmailData): Promise<boolean> {
  if (!process.env.SENDGRID_API_KEY) {
    console.log('SendGrid not configured - email would be sent to:', data.to);
    return false;
  }

  try {
    const htmlContent = generateBrandedTemplate(data);
    
    const msg = {
      to: data.to,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL || 'noreply@wasper.ai',
        name: process.env.SENDGRID_FROM_NAME || 'Wasper Media Team'
      },
      subject: data.subject,
      html: htmlContent.replace('{{to}}', data.to),
      text: data.content, // Plain text fallback
      trackingSettings: {
        clickTracking: { enable: true },
        openTracking: { enable: true }
      }
    };

    await sgMail.send(msg);
    console.log(`✅ Marketing email sent to ${data.to}: ${data.subject}`);
    return true;
  } catch (error) {
    console.error('SendGrid marketing email error:', error);
    return false;
  }
}

// Send system email (password resets, welcome emails, notifications)
export async function sendSystemEmail(data: EmailData): Promise<boolean> {
  if (!process.env.SENDGRID_API_KEY) {
    console.log('SendGrid not configured - system email would be sent to:', data.to);
    return false;
  }

  try {
    const htmlContent = generateBrandedTemplate({ ...data, type: 'system' });
    
    const msg = {
      to: data.to,
      from: {
        email: process.env.SENDGRID_FROM_EMAIL || 'noreply@wasper.ai',
        name: process.env.SENDGRID_FROM_NAME || 'Wasper.ai System'
      },
      subject: data.subject,
      html: htmlContent.replace('{{to}}', data.to),
      text: data.content,
      trackingSettings: {
        clickTracking: { enable: true },
        openTracking: { enable: true }
      }
    };

    await sgMail.send(msg);
    console.log(`✅ System email sent to ${data.to}: ${data.subject}`);
    return true;
  } catch (error: any) {
    console.error('SendGrid system email error:', error);
    if (error.response && error.response.body) {
      console.error('SendGrid error details:', JSON.stringify(error.response.body, null, 2));
    }
    return false;
  }
}

// Send password reset email
export async function sendPasswordResetEmail(email: string, resetToken: string): Promise<boolean> {
  const resetUrl = `${process.env.FRONTEND_URL || 'https://wasper.ai'}/reset-password?token=${resetToken}`;
  
  return await sendSystemEmail({
    to: email,
    subject: 'Reset Your Wasper.ai Password',
    content: `You requested a password reset for your Wasper.ai account.

Click the button below to create a new password. This link will expire in 1 hour for security.

If you didn't request this reset, please ignore this email - your account remains secure.

Need help? Contact our support team at support@wasper.ai`,
    type: 'system',
    cta: {
      text: 'Reset Password',
      url: resetUrl
    }
  });
}

// Send welcome email after subscription
export async function sendWelcomeEmail(email: string, userName: string, planName: string): Promise<boolean> {
  return await sendSystemEmail({
    to: email,
    subject: `Welcome to Wasper.ai ${planName} Plan!`,
    content: `Hi ${userName},

Welcome to Wasper.ai! Your ${planName} plan is now active and ready to transform your marketing.

**What's Next:**
1. Complete your business profile in the dashboard
2. Generate your first AI marketing strategy
3. Access your weekly task checklist
4. Explore competitor analysis tools

Our AI marketing experts are ready to help you grow your business with data-driven strategies.`,
    type: 'system',
    cta: {
      text: 'Access Your Dashboard',
      url: `${process.env.FRONTEND_URL || 'https://wasper.ai'}/dashboard`
    }
  });
}

// Send bulk marketing email to all users
export async function sendBulkMarketingEmail(
  users: Array<{ email: string; name?: string }>, 
  subject: string, 
  content: string
): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;

  for (const user of users) {
    const success = await sendMarketingEmail({
      to: user.email,
      subject,
      content,
      type: 'marketing'
    });

    if (success) {
      sent++;
    } else {
      failed++;
    }

    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log(`📧 Bulk email complete: ${sent} sent, ${failed} failed`);
  return { sent, failed };
}

// Send staff creation notification email
export async function sendStaffCreationEmail(email: string, staffDetails: {
  name: string;
  username: string;
  password: string;
  role: string;
  department: string;
}): Promise<boolean> {
  const premiumContent = `
    <div class="welcome-title">Welcome to the Team! 🎉</div>
    <div class="welcome-text">
      Hi <strong>${staffDetails.name}</strong>,<br><br>
      We're excited to welcome you to the Wasper.ai team! You've been added as a <strong>${staffDetails.role}</strong> in our <strong>${staffDetails.department}</strong> department.
    </div>

    <div class="credentials-section">
      <div class="credentials-title">Your Dashboard Login Credentials</div>
      
      <div class="credential-item">
        <div class="credential-label">Username</div>
        <div class="credential-value">${staffDetails.username}</div>
      </div>
      
      <div class="credential-item">
        <div class="credential-label">Temporary Password</div>
        <div class="credential-value">${staffDetails.password}</div>
      </div>
      
      <div class="credential-item">
        <div class="credential-label">Your Role</div>
        <div class="credential-value">${staffDetails.role}</div>
      </div>
      
      <div class="credential-item">
        <div class="credential-label">Department</div>
        <div class="credential-value">${staffDetails.department}</div>
      </div>
    </div>

    <div class="steps-section">
      <div class="steps-title">Getting Started - Your First Steps</div>
      
      <table width="100%" style="margin: 20px 0; border-spacing: 0;">
        <tr>
          <td style="width: 40px; vertical-align: top; padding: 10px 0;">
            <table style="width: 32px; height: 32px; background: #F5C72E; border-radius: 16px; border-spacing: 0; margin: 0; padding: 0;">
              <tr>
                <td style="width: 32px; height: 32px; text-align: center; vertical-align: middle; color: #000000; font-weight: bold; font-size: 14px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 0; border: 0;">1</td>
              </tr>
            </table>
          </td>
          <td style="vertical-align: top; padding: 10px 0 10px 16px; color: #555; font-size: 16px;">
            Log in to your staff dashboard using the credentials above
          </td>
        </tr>
        <tr>
          <td style="width: 40px; vertical-align: top; padding: 10px 0;">
            <table style="width: 32px; height: 32px; background: #F5C72E; border-radius: 16px; border-spacing: 0; margin: 0; padding: 0;">
              <tr>
                <td style="width: 32px; height: 32px; text-align: center; vertical-align: middle; color: #000000; font-weight: bold; font-size: 14px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 0; border: 0;">2</td>
              </tr>
            </table>
          </td>
          <td style="vertical-align: top; padding: 10px 0 10px 16px; color: #555; font-size: 16px;">
            Complete your profile setup and personal preferences
          </td>
        </tr>
        <tr>
          <td style="width: 40px; vertical-align: top; padding: 10px 0;">
            <table style="width: 32px; height: 32px; background: #F5C72E; border-radius: 16px; border-spacing: 0; margin: 0; padding: 0;">
              <tr>
                <td style="width: 32px; height: 32px; text-align: center; vertical-align: middle; color: #000000; font-weight: bold; font-size: 14px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 0; border: 0;">3</td>
              </tr>
            </table>
          </td>
          <td style="vertical-align: top; padding: 10px 0 10px 16px; color: #555; font-size: 16px;">
            Review your department's current projects and active campaigns
          </td>
        </tr>
        <tr>
          <td style="width: 40px; vertical-align: top; padding: 10px 0;">
            <table style="width: 32px; height: 32px; background: #F5C72E; border-radius: 16px; border-spacing: 0; margin: 0; padding: 0;">
              <tr>
                <td style="width: 32px; height: 32px; text-align: center; vertical-align: middle; color: #000000; font-weight: bold; font-size: 14px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 0; padding: 0; border: 0;">4</td>
              </tr>
            </table>
          </td>
          <td style="vertical-align: top; padding: 10px 0 10px 16px; color: #555; font-size: 16px;">
            Connect with your team lead for personalized onboarding
          </td>
        </tr>
      </table>
    </div>

    <div class="security-note">
      <div class="security-note-title">Important Security Notice</div>
      <div class="security-note-text">
        For security reasons, please change your password immediately after your first login. 
        Keep your credentials confidential and never share them with unauthorized personnel.
      </div>
    </div>

    <div class="cta-section">
      <table style="margin: 0 auto;">
        <tr>
          <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'https://wasper.ai'}/staff-login" 
               style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
              Access Your Staff Dashboard
            </a>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 32px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        <strong>Need Help?</strong><br>
        Contact our team at <a href="mailto:team@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">team@wasper.ai</a><br>
        or visit our <a href="https://wasper.ai/docs" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">documentation center</a>
      </p>
    </div>
  `;

  return await sendSystemEmail({
    to: email,
    subject: 'Welcome to Wasper.ai Team - Your Dashboard Access',
    content: premiumContent,
    type: 'system'
  });
}

// Send payment due notification email
export async function sendPaymentDueEmail(email: string, paymentDetails: {
  invoiceNumber: string;
  amount: number;
  dueDate: Date;
  businessName: string;
}): Promise<boolean> {
  return await sendSystemEmail({
    to: email,
    subject: `Payment Due - Invoice ${paymentDetails.invoiceNumber}`,
    content: `Hello ${paymentDetails.businessName},

This is a friendly reminder that your payment is due for our marketing services.

**Payment Details:**
- Invoice Number: ${paymentDetails.invoiceNumber}
- Amount Due: €${paymentDetails.amount}
- Due Date: ${paymentDetails.dueDate.toLocaleDateString()}

Please ensure payment is made by the due date to avoid any service interruptions.

If you have any questions about this payment or need to discuss payment arrangements, please don't hesitate to contact our billing team.

Thank you for choosing Wasper Media for your marketing needs.`,
    type: 'system',
    cta: {
      text: 'Contact Billing Team',
      url: 'mailto:billing@wasper.ai'
    }
  });
}