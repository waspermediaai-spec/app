import nodemailer from 'nodemailer';
import type { Contact } from '@shared/schema';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendContactNotification(contact: Contact): Promise<void> {
  try {
    // Check if SMTP credentials are configured
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('SMTP credentials not configured. Contact saved to database:', contact);
      return; // Gracefully handle missing credentials
    }

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: 'waspermedia.ai@gmail.com',
      subject: `New ${contact.formType} form submission from ${contact.name}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Type:</strong> ${contact.formType}</p>
        <p><strong>Name:</strong> ${contact.name}</p>
        <p><strong>Email:</strong> ${contact.email}</p>
        <p><strong>Company:</strong> ${contact.company || 'Not provided'}</p>
        <p><strong>Marketing Subscription:</strong> ${contact.subscribeToMarketing ? 'Yes' : 'No'}</p>
        <p><strong>Message:</strong></p>
        <p>${contact.message}</p>
        <p><strong>Submitted:</strong> ${contact.createdAt}</p>
      `,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Email sending error:', error);
    // Don't throw error to prevent form submission failure
    console.log('Contact saved to database despite email error:', contact);
  }
}

export async function sendAutoReply(contact: Contact): Promise<void> {
  try {
    // Check if SMTP credentials are configured
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('SMTP credentials not configured. Auto-reply not sent to:', contact.email);
      return; // Gracefully handle missing credentials
    }

    const mailOptions = {
      from: 'waspermedia.ai@gmail.com',
      to: contact.email,
      subject: 'Thank you for contacting Wasper.ai',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #F5C72E; padding: 20px; text-align: center;">
            <h1 style="color: #333132; margin: 0;">Wasper.ai</h1>
          </div>
          
          <div style="padding: 30px; background: white;">
            <h2>Thank you for your interest, ${contact.name}!</h2>
            
            <p>We've received your ${contact.formType} form submission and appreciate you reaching out to Wasper.ai.</p>
            
            <p>Our team will review your message and get back to you within 24 hours. In the meantime, feel free to explore our AI assistant on the website for immediate marketing insights.</p>
            
            <div style="background: #F9FAFB; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #333132; margin-top: 0;">Your Submission Details:</h3>
              <p><strong>Name:</strong> ${contact.name}</p>
              <p><strong>Email:</strong> ${contact.email}</p>
              ${contact.company ? `<p><strong>Company:</strong> ${contact.company}</p>` : ''}
              <p><strong>Message:</strong> ${contact.message}</p>
            </div>
            
            <p>Best regards,<br>The Wasper.ai Team</p>
            
            <div style="border-top: 1px solid #E5E7EB; padding-top: 20px; margin-top: 30px; color: #6B7280; font-size: 14px;">
              <p>Wasper Media Ltd.<br>
              Ely House, Nutgrove Avenue<br>
              Rathfarnham, D14 YX78<br>
              Email: waspermedia.ai@gmail.com<br>
              Phone: +353-1-9109326</p>
            </div>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Auto-reply sending error:', error);
    // Don't throw error for auto-reply failures as it's not critical
  }
}
