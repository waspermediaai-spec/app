import sgMail from '@sendgrid/mail';

// Initialize SendGrid with API key from environment
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Wasper.ai branded email templates
const WASPER_EMAIL_STYLES = `
  <style>
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333132;
    }
    .email-header {
      background: linear-gradient(135deg, #F5C72E 0%, #E6B429 100%);
      padding: 30px 20px;
      text-align: center;
      border-radius: 8px 8px 0 0;
    }
    .email-logo {
      font-size: 28px;
      font-weight: bold;
      color: #333132;
      margin: 0;
    }
    .email-tagline {
      color: #333132;
      font-size: 14px;
      margin: 5px 0 0 0;
      opacity: 0.8;
    }
    .email-content {
      background: #ffffff;
      padding: 40px 30px;
      border-left: 1px solid #e0e0e0;
      border-right: 1px solid #e0e0e0;
    }
    .email-footer {
      background: #333132;
      color: #ffffff;
      padding: 20px 30px;
      text-align: center;
      border-radius: 0 0 8px 8px;
      font-size: 12px;
    }
    .email-footer a {
      color: #F5C72E;
      text-decoration: none;
    }
    .btn-primary {
      background: #F5C72E;
      color: #333132;
      padding: 12px 24px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: bold;
      display: inline-block;
      margin: 20px 0;
    }
    .highlight-box {
      background: #FEF9E7;
      border-left: 4px solid #F5C72E;
      padding: 15px;
      margin: 20px 0;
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

// Generate branded HTML email template
function generateBrandedTemplate(data: EmailData): string {
  const { content, type = 'marketing', cta } = data;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      ${WASPER_EMAIL_STYLES}
    </head>
    <body>
      <div class="email-container">
        <div class="email-header">
          <h1 class="email-logo">Wasper.ai</h1>
          <p class="email-tagline">AI Marketing Intelligence</p>
        </div>
        
        <div class="email-content">
          ${content.split('\n').map(paragraph => 
            paragraph.trim() ? `<p>${paragraph.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>` : ''
          ).join('')}
          
          ${cta ? `<a href="${cta.url}" class="btn-primary">${cta.text}</a>` : ''}
        </div>
        
        <div class="email-footer">
          <p><strong>Wasper Media</strong> - Dublin's AI Marketing Agency</p>
          <p>
            <a href="https://wasper.ai">Visit Website</a> | 
            <a href="https://wasper.ai/dashboard">Login to Dashboard</a> | 
            <a href="mailto:support@wasper.ai">Support</a>
          </p>
          <p style="margin-top: 15px; opacity: 0.7;">
            This email was sent to {{to}}. 
            <a href="#">Unsubscribe</a> | <a href="#">Manage Preferences</a>
          </p>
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
        email: process.env.SENDGRID_FROM_EMAIL || 'noreply@em48.wasper.ai',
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
        email: process.env.SENDGRID_FROM_EMAIL || 'noreply@em48.wasper.ai',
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
  return await sendSystemEmail({
    to: email,
    subject: 'Welcome to Wasper.ai Team - Your Dashboard Access',
    content: `Hi ${staffDetails.name},

Welcome to the Wasper.ai team! You've been added as a ${staffDetails.role} in the ${staffDetails.department} department.

**Your Dashboard Login Credentials:**
- Username: ${staffDetails.username}
- Password: ${staffDetails.password}
- Role: ${staffDetails.role}
- Department: ${staffDetails.department}

**Getting Started:**
1. Log in to your staff dashboard using the credentials above
2. Complete your profile setup
3. Review your department's current projects
4. Connect with your team lead for onboarding

For security, please change your password after your first login.

If you have any questions or need technical support, contact our IT team.`,
    type: 'system',
    cta: {
      text: 'Access Staff Dashboard',
      url: `${process.env.FRONTEND_URL || 'https://wasper.ai'}/staff-login`
    }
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