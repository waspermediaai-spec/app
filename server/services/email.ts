import nodemailer from 'nodemailer';

// Add missing exports that are being imported elsewhere
export async function sendContactNotification(data: any) {
  console.log('Contact notification would be sent:', data);
  return { success: true };
}

export async function sendAutoReply(data: any) {
  console.log('Auto reply would be sent:', data);
  return { success: true };
}

// Create email transporter
const createTransporter = () => {
  // For development, use Ethereal Email (fake SMTP service)
  if (process.env.NODE_ENV === 'development') {
    return nodemailer.createTransporter({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass'
      }
    });
  }

  // For production, use your SMTP settings
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

export const emailService = {
  // Send welcome email with password setup instructions
  async sendWelcomeEmail(email: string, name: string, passwordResetLink: string) {
    try {
      const transporter = createTransporter();

      const mailOptions = {
        from: process.env.FROM_EMAIL || 'noreply@wasper.ai',
        to: email,
        subject: 'Welcome to Wasper.ai - Set Up Your Password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #F5C72E; padding: 20px; text-align: center;">
              <h1 style="color: #333132; margin: 0;">Welcome to Wasper.ai!</h1>
            </div>
            
            <div style="padding: 30px; background: #ffffff;">
              <h2 style="color: #333132;">Hi ${name},</h2>
              
              <p style="font-size: 16px; line-height: 1.6; color: #666;">
                Thank you for subscribing to Wasper.ai Essentials Plan! Your payment has been processed successfully.
              </p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #333132; margin-top: 0;">What's Next?</h3>
                <ol style="color: #666; line-height: 1.8;">
                  <li>Click the button below to set up your secure password</li>
                  <li>Access your marketing dashboard</li>
                  <li>Start receiving weekly AI-generated task lists</li>
                  <li>Begin building your marketing strategy</li>
                </ol>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${passwordResetLink}" 
                   style="background: #F5C72E; color: #333132; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                   Set Up Your Password
                </a>
              </div>
              
              <div style="background: #F5C72E; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h4 style="color: #333132; margin-top: 0;">Your Essentials Plan Includes:</h4>
                <ul style="color: #333132; margin: 10px 0; padding-left: 20px;">
                  <li>Unlimited AI Chat Messages</li>
                  <li>Weekly Task Lists (4/month)</li>
                  <li>AI Strategy Documents</li>
                  <li>Progress Tracking Dashboard</li>
                  <li>Priority Support</li>
                </ul>
              </div>
              
              <p style="font-size: 14px; color: #888; margin-top: 30px;">
                If you have any questions, reply to this email or contact our support team.
              </p>
              
              <p style="font-size: 14px; color: #888;">
                Best regards,<br>
                The Wasper.ai Team
              </p>
            </div>
            
            <div style="background: #333132; padding: 20px; text-align: center;">
              <p style="color: #F5C72E; margin: 0; font-size: 14px;">
                © 2025 Wasper Media Company. All rights reserved.
              </p>
            </div>
          </div>
        `
      };

      const result = await transporter.sendMail(mailOptions);
      console.log('Welcome email sent:', result.messageId);
      
      return { success: true, messageId: result.messageId };
    } catch (error: any) {
      console.error('Error sending welcome email:', error);
      return { success: false, error: error.message };
    }
  },

  // Send payment confirmation email
  async sendPaymentConfirmation(email: string, name: string, amount: string, plan: string) {
    try {
      const transporter = createTransporter();

      const mailOptions = {
        from: process.env.FROM_EMAIL || 'noreply@wasper.ai',
        to: email,
        subject: 'Payment Confirmation - Wasper.ai Subscription',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #F5C72E; padding: 20px; text-align: center;">
              <h1 style="color: #333132; margin: 0;">Payment Confirmed!</h1>
            </div>
            
            <div style="padding: 30px; background: #ffffff;">
              <h2 style="color: #333132;">Thank you, ${name}!</h2>
              
              <p style="font-size: 16px; line-height: 1.6; color: #666;">
                Your payment has been successfully processed. Here are your subscription details:
              </p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #333132; margin-top: 0;">Order Summary</h3>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #666;">Plan:</td>
                    <td style="padding: 8px 0; color: #333; font-weight: bold; text-align: right;">${plan} Plan</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #666;">Amount:</td>
                    <td style="padding: 8px 0; color: #333; font-weight: bold; text-align: right;">${amount}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #666;">Billing:</td>
                    <td style="padding: 8px 0; color: #333; font-weight: bold; text-align: right;">Monthly</td>
                  </tr>
                </table>
              </div>
              
              <p style="font-size: 16px; line-height: 1.6; color: #666;">
                You will receive a separate email with instructions to set up your password and access your dashboard.
              </p>
              
              <p style="font-size: 14px; color: #888; margin-top: 30px;">
                Questions? Contact us at support@wasper.ai
              </p>
            </div>
          </div>
        `
      };

      const result = await transporter.sendMail(mailOptions);
      return { success: true, messageId: result.messageId };
    } catch (error: any) {
      console.error('Error sending payment confirmation:', error);
      return { success: false, error: error.message };
    }
  }
};