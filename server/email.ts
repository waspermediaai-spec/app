import sgMail from '@sendgrid/mail';
import { getEmailUrls } from './config';

// Initialize SendGrid with optimized configuration for fast delivery
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  // Set timeout for faster response
  sgMail.setTimeout(10000); // 10 second timeout instead of default 30s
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
        email: 'noreply@wasper.ai', // Use verified sender for guaranteed delivery
        name: 'Wasper AI'
      },
      subject: data.subject,
      html: htmlContent.replace('{{to}}', data.to),
      text: data.content, // Plain text fallback
      mail_settings: {
        bypass_list_management: {
          enable: false
        }
      },
      tracking_settings: {
        click_tracking: {
          enable: false  // Disable to prevent URL rewriting
        },
        open_tracking: {
          enable: true
        }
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
        email: 'noreply@wasper.ai', // Use verified sender for guaranteed delivery  
        name: 'Wasper AI'
      },
      subject: data.subject,
      html: htmlContent.replace('{{to}}', data.to),
      text: data.content,
      mail_settings: {
        bypass_list_management: {
          enable: false
        }
      },
      tracking_settings: {
        click_tracking: {
          enable: false  // Disable to prevent URL rewriting
        },
        open_tracking: {
          enable: true
        }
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
      url: getEmailUrls().dashboard
    }
  });
}

// Send admin account creation welcome email
export async function sendAdminWelcomeEmail(email: string, adminName: string, temporaryPassword: string, role: string): Promise<boolean> {
  return await sendSystemEmail({
    to: email,
    subject: `Welcome to Wasper.ai Admin Dashboard - Secure Account Created`,
    content: `<div class="welcome-title">🛡️ Admin Account Created</div>
      
      <div class="welcome-text">
        Hello ${adminName},<br><br>
        Your secure admin account for Wasper.ai has been successfully created with <strong>${role}</strong> privileges.
      </div>

      <div style="margin: 25px 0; padding: 25px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #F5C72E;">
        <h3 style="color: #333; margin: 0 0 15px 0; font-size: 18px;">🔐 Login Credentials</h3>
        <p style="color: #666; margin: 8px 0; font-size: 16px;"><strong>Email:</strong> ${email}</p>
        <p style="color: #666; margin: 8px 0; font-size: 16px;"><strong>Temporary Password:</strong> <code style="background: #e9ecef; padding: 4px 8px; border-radius: 4px; font-family: monospace; color: #d63384;">${temporaryPassword}</code></p>
      </div>

      <div style="margin: 30px 0; padding: 25px; background: #fff3cd; border-radius: 8px; border-left: 4px solid #ffc107;">
        <h3 style="color: #856404; margin: 0 0 15px 0; font-size: 18px;">⚠️ Security Requirements</h3>
        <ul style="color: #856404; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.6;">
          <li><strong>Must change password</strong> on first login</li>
          <li><strong>Set up security questions</strong> for account recovery</li>
          <li><strong>Review security settings</strong> and enable 2FA if required</li>
          <li><strong>Temporary password expires</strong> in 24 hours</li>
        </ul>
      </div>

      <div style="margin: 30px 0; padding: 20px; background: #e3f2fd; border-radius: 8px; border-left: 4px solid #2196f3;">
        <h4 style="color: #1976d2; margin: 0 0 10px 0; font-size: 16px;">Admin Dashboard Features:</h4>
        <ul style="color: #1565c0; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.5;">
          <li>User management and subscription oversight</li>
          <li>Revenue analytics and financial reporting</li>
          <li>Marketing plan review and approval system</li>
          <li>Staff management and audit logging</li>
          <li>System security and compliance tools</li>
        </ul>
      </div>`,
    type: 'system',
    cta: {
      text: 'Access Admin Dashboard',
      url: getEmailUrls().baseUrl + '/admin-login'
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
            <div style="width: 32px; height: 32px; background: #F5C72E; border-radius: 16px; position: relative;">
              <span style="position: absolute; top: 7px; left: 12px; color: #000000; font-weight: bold; font-size: 14px; font-family: Arial, sans-serif;">1</span>
            </div>
          </td>
          <td style="vertical-align: top; padding: 10px 0 10px 16px; color: #555; font-size: 16px;">
            Log in to your staff dashboard using the credentials above
          </td>
        </tr>
        <tr>
          <td style="width: 40px; vertical-align: top; padding: 10px 0;">
            <div style="width: 32px; height: 32px; background: #F5C72E; border-radius: 16px; position: relative;">
              <span style="position: absolute; top: 7px; left: 11px; color: #000000; font-weight: bold; font-size: 14px; font-family: Arial, sans-serif;">2</span>
            </div>
          </td>
          <td style="vertical-align: top; padding: 10px 0 10px 16px; color: #555; font-size: 16px;">
            Complete your profile setup and personal preferences
          </td>
        </tr>
        <tr>
          <td style="width: 40px; vertical-align: top; padding: 10px 0;">
            <div style="width: 32px; height: 32px; background: #F5C72E; border-radius: 16px; position: relative;">
              <span style="position: absolute; top: 7px; left: 11px; color: #000000; font-weight: bold; font-size: 14px; font-family: Arial, sans-serif;">3</span>
            </div>
          </td>
          <td style="vertical-align: top; padding: 10px 0 10px 16px; color: #555; font-size: 16px;">
            Review your department's current projects and active campaigns
          </td>
        </tr>
        <tr>
          <td style="width: 40px; vertical-align: top; padding: 10px 0;">
            <div style="width: 32px; height: 32px; background: #F5C72E; border-radius: 16px; position: relative;">
              <span style="position: absolute; top: 7px; left: 11px; color: #000000; font-weight: bold; font-size: 14px; font-family: Arial, sans-serif;">4</span>
            </div>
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
            <a href="${getEmailUrls().staffLogin}" 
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

// Task Assignment Email
export async function sendTaskAssignmentEmail(
  taskData: {
    assignedToName: string;
    assignedToEmail: string;
    taskTitle: string;
    taskDescription: string;
    assignedBy: string;
    dueDate: string;
    priority: string;
    clientName?: string;
  }
): Promise<boolean> {
  const premiumContent = `
    <div class="welcome-title">New Task Assigned</div>
    <div class="welcome-text">
      Hello ${taskData.assignedToName},<br><br>
      You have been assigned a new task by <strong>${taskData.assignedBy}</strong>.
    </div>

    <div class="credentials-section">
      <div class="credentials-title">Task Details</div>
      <table width="100%" style="margin: 20px 0; border-spacing: 0;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Task Title:</strong><br>
            <span style="color: #555; font-size: 16px;">${taskData.taskTitle}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Description:</strong><br>
            <span style="color: #555; font-size: 16px;">${taskData.taskDescription}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Due Date:</strong><br>
            <span style="color: #555; font-size: 16px;">${taskData.dueDate}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Priority:</strong><br>
            <span style="color: #555; font-size: 16px;">${taskData.priority}</span>
          </td>
        </tr>
        ${taskData.clientName ? `
        <tr>
          <td style="padding: 12px 0;">
            <strong style="color: #333132;">Client:</strong><br>
            <span style="color: #555; font-size: 16px;">${taskData.clientName}</span>
          </td>
        </tr>
        ` : ''}
      </table>
    </div>

    <div class="cta-section">
      <table style="margin: 0 auto;">
        <tr>
          <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
            <a href="${getEmailUrls().staffDashboard}" 
               style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
              View Task in Dashboard
            </a>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 32px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        <strong>Need Help?</strong><br>
        Contact ${taskData.assignedBy} or reach out to our team at <a href="mailto:team@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">team@wasper.ai</a>
      </p>
    </div>
  `;

  return await sendSystemEmail({
    to: taskData.assignedToEmail,
    subject: `New Task Assigned: ${taskData.taskTitle}`,
    content: premiumContent,
    type: 'system'
  });
}

// Holiday Request Status Email
export async function sendHolidayRequestStatusEmail(
  requestData: {
    staffName: string;
    staffEmail: string;
    requestType: string;
    startDate: string;
    endDate: string;
    status: 'approved' | 'denied';
    reviewedBy: string;
    reviewNotes?: string;
  }
): Promise<boolean> {
  const statusColor = requestData.status === 'approved' ? '#22c55e' : '#ef4444';
  const statusText = requestData.status === 'approved' ? 'Approved' : 'Denied';

  const premiumContent = `
    <div class="welcome-title">Holiday Request ${statusText}</div>
    <div class="welcome-text">
      Hello ${requestData.staffName},<br><br>
      Your holiday request has been <strong style="color: ${statusColor};">${statusText.toLowerCase()}</strong> by <strong>${requestData.reviewedBy}</strong>.
    </div>

    <div class="credentials-section">
      <div class="credentials-title">Request Details</div>
      <table width="100%" style="margin: 20px 0; border-spacing: 0;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Request Type:</strong><br>
            <span style="color: #555; font-size: 16px;">${requestData.requestType}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Start Date:</strong><br>
            <span style="color: #555; font-size: 16px;">${requestData.startDate}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">End Date:</strong><br>
            <span style="color: #555; font-size: 16px;">${requestData.endDate}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Status:</strong><br>
            <span style="color: ${statusColor}; font-size: 16px; font-weight: bold;">${statusText}</span>
          </td>
        </tr>
        ${requestData.reviewNotes ? `
        <tr>
          <td style="padding: 12px 0;">
            <strong style="color: #333132;">Review Notes:</strong><br>
            <span style="color: #555; font-size: 16px;">${requestData.reviewNotes}</span>
          </td>
        </tr>
        ` : ''}
      </table>
    </div>

    <div class="cta-section">
      <table style="margin: 0 auto;">
        <tr>
          <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
            <a href="${getEmailUrls().staffDashboard}" 
               style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
              View in Dashboard
            </a>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 32px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        <strong>Need Help?</strong><br>
        Contact ${requestData.reviewedBy} or reach out to our team at <a href="mailto:team@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">team@wasper.ai</a>
      </p>
    </div>
  `;

  return await sendSystemEmail({
    to: requestData.staffEmail,
    subject: `Holiday Request ${statusText}: ${requestData.requestType}`,
    content: premiumContent,
    type: 'system'
  });
}

// Project Team Assignment Email
export async function sendProjectTeamAssignmentEmail(
  assignmentData: {
    staffName: string;
    staffEmail: string;
    projectName: string;
    clientName: string;
    role: string;
    assignedBy: string;
    teamMembers: string[];
    deadline: string;
    description?: string;
  }
): Promise<boolean> {
  const premiumContent = `
    <div class="welcome-title">New Project Assignment</div>
    <div class="welcome-text">
      Hello ${assignmentData.staffName},<br><br>
      You have been assigned to a new project: <strong>${assignmentData.projectName}</strong> by <strong>${assignmentData.assignedBy}</strong>.
    </div>

    <div class="credentials-section">
      <div class="credentials-title">Project Details</div>
      <table width="100%" style="margin: 20px 0; border-spacing: 0;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Project:</strong><br>
            <span style="color: #555; font-size: 16px;">${assignmentData.projectName}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Client:</strong><br>
            <span style="color: #555; font-size: 16px;">${assignmentData.clientName}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Your Role:</strong><br>
            <span style="color: #555; font-size: 16px;">${assignmentData.role}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Deadline:</strong><br>
            <span style="color: #555; font-size: 16px;">${assignmentData.deadline}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Team Members:</strong><br>
            <span style="color: #555; font-size: 16px;">${assignmentData.teamMembers.join(', ')}</span>
          </td>
        </tr>
        ${assignmentData.description ? `
        <tr>
          <td style="padding: 12px 0;">
            <strong style="color: #333132;">Description:</strong><br>
            <span style="color: #555; font-size: 16px;">${assignmentData.description}</span>
          </td>
        </tr>
        ` : ''}
      </table>
    </div>

    <div class="cta-section">
      <table style="margin: 0 auto;">
        <tr>
          <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
            <a href="${getEmailUrls().staffDashboard}" 
               style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
              View Project Dashboard
            </a>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 32px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        <strong>Need Help?</strong><br>
        Contact ${assignmentData.assignedBy} or reach out to our team at <a href="mailto:team@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">team@wasper.ai</a>
      </p>
    </div>
  `;

  return await sendSystemEmail({
    to: assignmentData.staffEmail,
    subject: `New Project Assignment: ${assignmentData.projectName}`,
    content: premiumContent,
    type: 'system'
  });
}

// Attendance Alert Email (for managers)
export async function sendAttendanceAlertEmail(
  alertData: {
    managerName: string;
    managerEmail: string;
    staffName: string;
    alertType: 'late' | 'absent' | 'no_checkout';
    date: string;
    time?: string;
    location: string;
  }
): Promise<boolean> {
  const alertMessages = {
    late: 'arrived late',
    absent: 'is absent without notice',
    no_checkout: 'has not checked out'
  };

  const premiumContent = `
    <div class="welcome-title">Attendance Alert</div>
    <div class="welcome-text">
      Hello ${alertData.managerName},<br><br>
      <strong>${alertData.staffName}</strong> ${alertMessages[alertData.alertType]} today.
    </div>

    <div class="credentials-section">
      <div class="credentials-title">Alert Details</div>
      <table width="100%" style="margin: 20px 0; border-spacing: 0;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Staff Member:</strong><br>
            <span style="color: #555; font-size: 16px;">${alertData.staffName}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Alert Type:</strong><br>
            <span style="color: #ef4444; font-size: 16px; font-weight: bold;">${alertData.alertType.replace('_', ' ').toUpperCase()}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Date:</strong><br>
            <span style="color: #555; font-size: 16px;">${alertData.date}</span>
          </td>
        </tr>
        ${alertData.time ? `
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Time:</strong><br>
            <span style="color: #555; font-size: 16px;">${alertData.time}</span>
          </td>
        </tr>
        ` : ''}
        <tr>
          <td style="padding: 12px 0;">
            <strong style="color: #333132;">Location:</strong><br>
            <span style="color: #555; font-size: 16px;">${alertData.location}</span>
          </td>
        </tr>
      </table>
    </div>

    <div class="cta-section">
      <table style="margin: 0 auto;">
        <tr>
          <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
            <a href="${getEmailUrls().accountManagerDashboard}" 
               style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
              View Attendance Dashboard
            </a>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 32px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        <strong>Need Help?</strong><br>
        This is an automated alert from your Wasper.ai attendance system.<br>
        Contact our team at <a href="mailto:team@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">team@wasper.ai</a>
      </p>
    </div>
  `;

  return await sendSystemEmail({
    to: alertData.managerEmail,
    subject: `Attendance Alert: ${alertData.staffName} - ${alertData.alertType.replace('_', ' ')}`,
    content: premiumContent,
    type: 'system'
  });
}

// Department Update Email
export async function sendDepartmentUpdateEmail(
  updateData: {
    departmentName: string;
    recipientName: string;
    recipientEmail: string;
    updateType: 'new_task' | 'deadline_reminder' | 'team_update' | 'announcement';
    subject: string;
    message: string;
    actionRequired?: string;
    deadline?: string;
  }
): Promise<boolean> {
  const updateIcons = {
    new_task: '📋',
    deadline_reminder: '⏰',
    team_update: '👥',
    announcement: '📢'
  };

  const premiumContent = `
    <div class="welcome-title">${updateIcons[updateData.updateType]} ${updateData.subject}</div>
    <div class="welcome-text">
      Hello ${updateData.recipientName},<br><br>
      This is an important update from the <strong>${updateData.departmentName}</strong> department.
    </div>

    <div class="credentials-section">
      <div class="credentials-title">Update Details</div>
      <table width="100%" style="margin: 20px 0; border-spacing: 0;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Department:</strong><br>
            <span style="color: #555; font-size: 16px;">${updateData.departmentName}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Update Type:</strong><br>
            <span style="color: #555; font-size: 16px;">${updateData.updateType.replace('_', ' ').toUpperCase()}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Message:</strong><br>
            <span style="color: #555; font-size: 16px; line-height: 1.6;">${updateData.message}</span>
          </td>
        </tr>
        ${updateData.actionRequired ? `
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Action Required:</strong><br>
            <span style="color: #ef4444; font-size: 16px; font-weight: bold;">${updateData.actionRequired}</span>
          </td>
        </tr>
        ` : ''}
        ${updateData.deadline ? `
        <tr>
          <td style="padding: 12px 0;">
            <strong style="color: #333132;">Deadline:</strong><br>
            <span style="color: #ef4444; font-size: 16px; font-weight: bold;">${updateData.deadline}</span>
          </td>
        </tr>
        ` : ''}
      </table>
    </div>

    <div class="cta-section">
      <table style="margin: 0 auto;">
        <tr>
          <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
            <a href="${getEmailUrls().staffDashboard}" 
               style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
              View Department Dashboard
            </a>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 32px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        <strong>Questions?</strong><br>
        Contact your department head or reach out to our team at <a href="mailto:team@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">team@wasper.ai</a>
      </p>
    </div>
  `;

  return await sendSystemEmail({
    to: updateData.recipientEmail,
    subject: `${updateData.departmentName} Department: ${updateData.subject}`,
    content: premiumContent,
    type: 'system'
  });
}

// Invoice Reminder Email
export async function sendInvoiceReminderEmail(
  invoiceData: {
    staffName: string;
    staffEmail: string;
    invoiceNumber: string;
    amount: number;
    currency: 'EUR' | 'PKR';
    dueDate: string;
    overdueDays?: number;
    reminderType: 'upcoming' | 'due' | 'overdue';
  }
): Promise<boolean> {
  const reminderColors = {
    upcoming: '#22c55e',
    due: '#f59e0b',
    overdue: '#ef4444'
  };

  const reminderMessages = {
    upcoming: 'Invoice Due Soon',
    due: 'Invoice Due Today',
    overdue: 'Invoice Overdue'
  };

  const currencySymbol = invoiceData.currency === 'EUR' ? '€' : 'PKR ';

  const premiumContent = `
    <div class="welcome-title" style="color: ${reminderColors[invoiceData.reminderType]};">
      ${reminderMessages[invoiceData.reminderType]}
    </div>
    <div class="welcome-text">
      Hello ${invoiceData.staffName},<br><br>
      This is a ${invoiceData.reminderType === 'upcoming' ? 'friendly reminder' : 'notice'} regarding your invoice payment.
    </div>

    <div class="credentials-section">
      <div class="credentials-title">Invoice Details</div>
      <table width="100%" style="margin: 20px 0; border-spacing: 0;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Invoice Number:</strong><br>
            <span style="color: #555; font-size: 16px;">${invoiceData.invoiceNumber}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Amount:</strong><br>
            <span style="color: #555; font-size: 18px; font-weight: bold;">${currencySymbol}${invoiceData.amount.toLocaleString()}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Due Date:</strong><br>
            <span style="color: ${reminderColors[invoiceData.reminderType]}; font-size: 16px; font-weight: bold;">${invoiceData.dueDate}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Status:</strong><br>
            <span style="color: ${reminderColors[invoiceData.reminderType]}; font-size: 16px; font-weight: bold;">
              ${reminderMessages[invoiceData.reminderType]}
              ${invoiceData.overdueDays ? ` (${invoiceData.overdueDays} days overdue)` : ''}
            </span>
          </td>
        </tr>
      </table>
    </div>

    ${invoiceData.reminderType === 'overdue' ? `
    <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 20px 0;">
      <h4 style="color: #dc2626; margin: 0 0 8px 0;">Urgent Action Required</h4>
      <p style="color: #7f1d1d; margin: 0; font-size: 14px;">
        This invoice is now ${invoiceData.overdueDays} days overdue. Please submit your invoice immediately to avoid any delays in processing.
      </p>
    </div>
    ` : ''}

    <div class="cta-section">
      <table style="margin: 0 auto;">
        <tr>
          <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
            <a href="${getEmailUrls().staffDashboard}/invoices" 
               style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
              Submit Invoice
            </a>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 32px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        <strong>Need Help?</strong><br>
        If you have any questions about invoice submission, contact our finance team at <a href="mailto:finance@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">finance@wasper.ai</a>
      </p>
    </div>
  `;

  return await sendSystemEmail({
    to: invoiceData.staffEmail,
    subject: `${reminderMessages[invoiceData.reminderType]}: Invoice ${invoiceData.invoiceNumber}`,
    content: premiumContent,
    type: 'system'
  });
}

// WhatsApp Backup Email (for when WhatsApp messaging fails)
export async function sendWhatsAppBackupEmail(
  messageData: {
    recipientName: string;
    recipientEmail: string;
    originalMessage: string;
    messageType: 'urgent_task' | 'client_update' | 'team_notification' | 'deadline_alert';
    senderName: string;
    attemptedPhoneNumber?: string;
  }
): Promise<boolean> {
  const messageIcons = {
    urgent_task: '🚨',
    client_update: '📢',
    team_notification: '👥',
    deadline_alert: '⏰'
  };

  const premiumContent = `
    <div class="welcome-title">${messageIcons[messageData.messageType]} WhatsApp Message Backup</div>
    <div class="welcome-text">
      Hello ${messageData.recipientName},<br><br>
      We attempted to send you an urgent message via WhatsApp but were unable to deliver it. Here's the message content for your immediate attention.
    </div>

    <div class="credentials-section">
      <div class="credentials-title">Message Details</div>
      <table width="100%" style="margin: 20px 0; border-spacing: 0;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">From:</strong><br>
            <span style="color: #555; font-size: 16px;">${messageData.senderName}</span>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Message Type:</strong><br>
            <span style="color: #555; font-size: 16px;">${messageData.messageType.replace('_', ' ').toUpperCase()}</span>
          </td>
        </tr>
        ${messageData.attemptedPhoneNumber ? `
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #eee;">
            <strong style="color: #333132;">Attempted WhatsApp:</strong><br>
            <span style="color: #555; font-size: 16px;">${messageData.attemptedPhoneNumber}</span>
          </td>
        </tr>
        ` : ''}
        <tr>
          <td style="padding: 12px 0;">
            <strong style="color: #333132;">Original Message:</strong><br>
            <div style="background: #f8f9fa; padding: 16px; border-radius: 8px; margin-top: 8px; border-left: 4px solid #F5C72E;">
              <span style="color: #333132; font-size: 16px; line-height: 1.6;">${messageData.originalMessage}</span>
            </div>
          </td>
        </tr>
      </table>
    </div>

    <div class="cta-section">
      <table style="margin: 0 auto;">
        <tr>
          <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
            <a href="${getEmailUrls().staffDashboard}" 
               style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
              View Full Context in Dashboard
            </a>
          </td>
        </tr>
      </table>
    </div>

    <div style="margin-top: 32px; padding: 20px; background: #fff3cd; border-radius: 8px; text-align: center; border: 1px solid #ffeaa7;">
      <p style="margin: 0; color: #856404; font-size: 14px;">
        <strong>Important Note:</strong><br>
        This message was originally intended for WhatsApp delivery. Please check your WhatsApp settings and contact IT support if you continue experiencing delivery issues.
      </p>
    </div>

    <div style="margin-top: 16px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #666; font-size: 14px;">
        <strong>Need Help?</strong><br>
        Contact ${messageData.senderName} directly or reach out to our team at <a href="mailto:team@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">team@wasper.ai</a>
      </p>
    </div>
  `;

  return await sendSystemEmail({
    to: messageData.recipientEmail,
    subject: `Urgent: WhatsApp Message Backup - ${messageData.messageType.replace('_', ' ')}`,
    content: premiumContent,
    type: 'system'
  });
}

// Send password reset email
export async function sendPasswordResetEmail(email: string, resetToken: string, adminName?: string): Promise<boolean> {
  try {
    const emailUrls = getEmailUrls();
    const resetUrl = emailUrls.adminResetPassword(resetToken, email);
    
    console.log('🔗 Admin reset URL generated:', resetUrl);
    console.log('📧 Email URLs config:', emailUrls);
    console.log('🌍 Environment check - FRONTEND_URL:', process.env.FRONTEND_URL);
    console.log('🌍 Environment check - REPLIT_DOMAINS:', process.env.REPLIT_DOMAINS);
    
    const premiumContent = `
      <div class="welcome-title">🔐 Admin Password Reset Request</div>
      <div class="welcome-text">
        Hello ${adminName || 'Admin'},<br><br>
        We received a request to reset the password for your Wasper.ai admin account: <strong>${email}</strong>
      </div>

      <div style="margin: 30px 0; padding: 25px; background: #fff3cd; border-radius: 8px; border-left: 4px solid #ffc107;">
        <h3 style="color: #856404; margin: 0 0 15px 0; font-size: 18px;">🔒 Security Notice</h3>
        <p style="color: #856404; margin: 0; font-size: 14px; line-height: 1.6;">
          If you requested this password reset, please click the button below to set a new password. 
          This link will expire in 1 hour for security reasons.
        </p>
      </div>

      <div class="cta-section">
        <table style="margin: 0 auto;">
          <tr>
            <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
              <a href="${resetUrl}" 
                 style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; font-family: Arial, sans-serif; display: block;">
                Reset My Password →
              </a>
            </td>
          </tr>
        </table>
      </div>

      <div style="margin: 30px 0; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
        <p style="margin: 0 0 10px 0; color: #666; font-size: 14px; font-weight: bold;">
          If the button doesn't work, copy and paste this link:
        </p>
        <p style="margin: 0; color: #F5C72E; font-size: 12px; word-break: break-all; font-family: monospace;">
          ${resetUrl}
        </p>
      </div>

      <div style="margin: 30px 0; padding: 20px; background: #e3f2fd; border-radius: 8px; border-left: 4px solid #2196f3;">
        <h4 style="color: #1976d2; margin: 0 0 10px 0; font-size: 16px;">Important Security Information:</h4>
        <ul style="color: #1565c0; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.5;">
          <li>This reset link expires in 1 hour</li>
          <li>Only the most recent reset request will work</li>
          <li>If you didn't request this reset, please ignore this email</li>
          <li>Your password won't change unless you click the link above</li>
        </ul>
      </div>

      <div style="margin-top: 32px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center;">
        <p style="margin: 0; color: #666; font-size: 14px;">
          <strong>Need Help?</strong><br>
          If you didn't request a password reset, you can safely ignore this email.<br>
          Contact our security team at <a href="mailto:team@wasper.ai" style="color: #F5C72E !important; font-weight: 600; text-decoration: none;">team@wasper.ai</a>
        </p>
      </div>
    `;

    return await sendSystemEmail({
      to: email,
      subject: '🔐 Admin Password Reset Request - Wasper.ai',
      content: premiumContent,
      type: 'system'
    });
  } catch (error) {
    console.error('❌ Error sending password reset email:', error);
    return false;
  }
}