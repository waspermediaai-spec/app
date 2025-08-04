import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const emailConfigurationUpdate = {
  to: 'hamza@waspermedia.ie',
  from: {
    email: 'noreply@wasper.ai',
    name: 'Wasper AI'
  },
  subject: 'Staff Dashboard System - Personalized URLs Implemented',
  html: `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Staff Dashboard System Update</title>
    </head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #ffffff;">
        
        <div style="background: #F5C72E; padding: 30px; text-align: center; border-radius: 12px; margin-bottom: 30px;">
            <h1 style="color: #000000; font-size: 28px; margin: 0; font-weight: 900;">Wasper.ai</h1>
            <p style="color: #333132; font-size: 16px; margin: 10px 0 0 0; font-weight: 600;">Staff Dashboard System - Updated</p>
        </div>

        <div style="background: #333132; color: #ffffff; border-radius: 8px; padding: 25px; margin: 20px 0;">
            <h3 style="color: #F5C72E; margin: 0 0 20px 0; font-size: 18px;">✅ Personalized Staff Dashboard System</h3>
            
            <div style="background: #444; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <div style="color: #F5C72E; font-weight: bold; margin-bottom: 5px;">Problem Solved</div>
                <div style="color: #ffffff; font-size: 14px;">Previously all 500+ staff would go to the same URL. Now each staff member gets routed to their personalized dashboard based on their role and department.</div>
            </div>

            <div style="background: #444; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <div style="color: #F5C72E; font-weight: bold; margin-bottom: 10px;">New Dashboard Routes:</div>
                <div style="color: #ffffff; font-size: 14px; line-height: 1.6;">
                    • <strong>Social Media Staff:</strong> /staff-dashboard/social-media<br>
                    • <strong>Account Managers:</strong> /staff-dashboard/account-manager<br>
                    • <strong>Creative Designers:</strong> /staff-dashboard/creative-design<br>
                    • <strong>Video Production:</strong> /staff-dashboard/video-production
                </div>
            </div>

            <div style="background: #444; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <div style="color: #F5C72E; font-weight: bold; margin-bottom: 5px;">Smart Authentication</div>
                <div style="color: #ffffff; font-size: 14px;">System automatically detects staff role, department, location (Ireland/Pakistan), and currency (EUR/PKR) to route to the correct personalized dashboard.</div>
            </div>
        </div>

        <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="color: #333132; margin: 0 0 15px 0; font-size: 18px;">How Staff Routing Works</h3>
            
            <div style="color: #333132; font-size: 14px; line-height: 1.8;">
                <strong>Step 1:</strong> Staff logs in at https://wasper.ai/staff-login<br>
                <strong>Step 2:</strong> System authenticates and detects their profile (role, department, permissions)<br>
                <strong>Step 3:</strong> Automatically routes to personalized dashboard based on their role<br>
                <strong>Step 4:</strong> Dashboard displays role-specific tools, clients, and tasks
            </div>
        </div>

        <div style="text-align: center; margin: 30px 0;">
            <table style="margin: 0 auto;">
                <tr>
                    <td style="background: #F5C72E; padding: 18px 36px; border-radius: 50px; text-align: center;">
                        <a href="https://wasper.ai/staff-login" 
                           style="color: #000000; text-decoration: none; font-weight: 700; font-size: 16px; display: block;">
                            Test Staff Login System
                        </a>
                    </td>
                </tr>
            </table>
        </div>

        <div style="text-align: center; margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px;">
            <p style="margin: 0; color: #333132; font-size: 14px;">
                <strong>Staff Login:</strong> <span style="color: #F5C72E; font-weight: bold;">https://wasper.ai/staff-login</span><br>
                <strong>Email System:</strong> Fixed domain routing (no more url86 issues)<br>
                <strong>Result:</strong> Each staff member gets their own personalized dashboard<br>
                From: noreply@wasper.ai | Wasper.ai Team
            </p>
        </div>

    </body>
    </html>
  `,
  // Disable click tracking to prevent URL rewriting
  tracking_settings: {
    click_tracking: {
      enable: false
    },
    open_tracking: {
      enable: true
    }
  }
};

console.log('Sending Staff Dashboard System Update...');
console.log('✅ Problem: 500 staff → same URL');
console.log('✅ Solution: Personalized dashboard routing by role/department');
console.log('✅ URLs: All use https://wasper.ai domain');

sgMail.send(emailConfigurationUpdate)
  .then(() => {
    console.log('✅ Staff dashboard system update sent!');
    console.log('- Fixed: Individual dashboard routing per staff member');
    console.log('- Fixed: Domain configuration (no url86 issues)');
    console.log('- Staff get role-based personalized dashboards');
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    if (error.response) {
      console.error('Details:', error.response.body);
    }
  });