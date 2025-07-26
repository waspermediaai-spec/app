import { sendBulkMarketingEmail } from '../email';

interface PlanningCallEmailData {
  userEmail: string;
  userName: string;
  adminEmail?: string;
  callDate: string;
  callTime: string;
  meetingLink: string;
  bookingId: number;
  shootBookingId?: string;
}

// Send confirmation email to the user who booked the planning call
export async function sendPlanningCallConfirmation(data: PlanningCallEmailData): Promise<boolean> {
  const subject = "Planning Call Confirmed - Wasper Media";
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Planning Call Confirmed</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background-color: #f4f4f4;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
        <!-- Header with Wasper branding -->
        <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #F5C72E;">
          <h1 style="color: #333132; font-size: 28px; margin: 0;">Planning Call Confirmed</h1>
          <p style="color: #666; margin: 5px 0 0 0; font-size: 16px;">Wasper Media - Video Production Team</p>
        </div>

        <!-- Main Content -->
        <div style="margin-bottom: 30px;">
          <p style="color: #333132; font-size: 16px; margin-bottom: 20px;">
            Hello <strong>${data.userName}</strong>,
          </p>
          
          <p style="color: #333132; font-size: 16px; margin-bottom: 20px;">
            Great news! Your pre-shoot planning call has been successfully scheduled with our video production team.
          </p>

          <!-- Call Details Box -->
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #F5C72E; margin: 20px 0;">
            <h3 style="color: #333132; margin: 0 0 15px 0; font-size: 18px;">📅 Call Details</h3>
            <div style="color: #666; line-height: 1.8;">
              <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(data.callDate).toLocaleDateString('en-IE', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</p>
              <p style="margin: 5px 0;"><strong>Time:</strong> ${data.callTime} (Irish Time)</p>
              <p style="margin: 5px 0;"><strong>Duration:</strong> 20 minutes</p>
              <p style="margin: 5px 0;"><strong>Booking ID:</strong> #${data.bookingId}</p>
            </div>
          </div>

          <!-- Meeting Link -->
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.meetingLink}" 
               style="display: inline-block; background-color: #F5C72E; color: #333132; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">
              Join Planning Call
            </a>
          </div>

          <!-- What to Expect -->
          <div style="margin: 30px 0;">
            <h3 style="color: #333132; margin-bottom: 15px;">What to Expect During Your Call:</h3>
            <ul style="color: #666; padding-left: 20px;">
              <li style="margin-bottom: 8px;">Discuss your vision and creative goals for the shoot</li>
              <li style="margin-bottom: 8px;">Review technical requirements and equipment needs</li>
              <li style="margin-bottom: 8px;">Finalize shooting location and logistics</li>
              <li style="margin-bottom: 8px;">Address any questions or special requests</li>
              <li style="margin-bottom: 8px;">Confirm final shooting schedule and timeline</li>
            </ul>
          </div>

          <!-- Preparation Tips -->
          <div style="background-color: #e8f4fd; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333132; margin: 0 0 15px 0;">💡 How to Prepare:</h3>
            <ul style="color: #666; margin: 10px 0; padding-left: 20px;">
              <li style="margin-bottom: 5px;">Have your reference materials ready to share</li>
              <li style="margin-bottom: 5px;">Prepare a list of key shots or moments you want captured</li>
              <li style="margin-bottom: 5px;">Think about your ideal timeline and deadlines</li>
              <li style="margin-bottom: 5px;">Consider any special requirements or challenges</li>
            </ul>
          </div>
        </div>

        <!-- Footer -->
        <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center;">
          <p style="color: #666; font-size: 14px; margin-bottom: 10px;">
            Need to reschedule or have questions? Contact our team:
          </p>
          <p style="color: #333132; font-weight: bold; margin: 5px 0;">
            📧 hello@wasper.ai | 📞 +353 1 XXX XXXX
          </p>
          <p style="color: #999; font-size: 12px; margin-top: 20px;">
            © ${new Date().getFullYear()} Wasper Media Company, Dublin, Ireland
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
Planning Call Confirmed - Wasper Media

Hello ${data.userName},

Great news! Your pre-shoot planning call has been successfully scheduled with our video production team.

CALL DETAILS:
- Date: ${new Date(data.callDate).toLocaleDateString('en-IE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })}
- Time: ${data.callTime} (Irish Time)
- Duration: 20 minutes
- Booking ID: #${data.bookingId}

Meeting Link: ${data.meetingLink}

WHAT TO EXPECT:
• Discuss your vision and creative goals for the shoot
• Review technical requirements and equipment needs
• Finalize shooting location and logistics
• Address any questions or special requests
• Confirm final shooting schedule and timeline

HOW TO PREPARE:
• Have your reference materials ready to share
• Prepare a list of key shots or moments you want captured
• Think about your ideal timeline and deadlines
• Consider any special requirements or challenges

Need to reschedule or have questions? Contact our team:
📧 hello@wasper.ai | 📞 +353 1 XXX XXXX

© ${new Date().getFullYear()} Wasper Media Company, Dublin, Ireland
  `;

  try {
    const result = await sendBulkMarketingEmail(
      [data.userEmail],
      subject,
      htmlContent
    );
    const success = result?.sent > 0;

    console.log('📧 Planning call confirmation email sent:', {
      to: data.userEmail,
      success,
      bookingId: data.bookingId
    });

    return success;
  } catch (error) {
    console.error('Failed to send planning call confirmation:', error);
    return false;
  }
}

// Send notification email to admin about new planning call booking
export async function sendPlanningCallAdminNotification(data: PlanningCallEmailData): Promise<boolean> {
  const adminEmail = data.adminEmail || 'hello@wasper.ai';
  const subject = `New Planning Call Booked - ${data.userName}`;
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Planning Call Booking</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background-color: #f4f4f4;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #F5C72E;">
          <h1 style="color: #333132; font-size: 24px; margin: 0;">🎬 New Planning Call Booking</h1>
          <p style="color: #666; margin: 5px 0 0 0;">Wasper Media Admin Notification</p>
        </div>

        <!-- Booking Details -->
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #F5C72E; margin: 20px 0;">
          <h3 style="color: #333132; margin: 0 0 15px 0;">Client Information</h3>
          <div style="color: #666; line-height: 1.8;">
            <p style="margin: 5px 0;"><strong>Name:</strong> ${data.userName}</p>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${data.userEmail}</p>
            <p style="margin: 5px 0;"><strong>Booking ID:</strong> #${data.bookingId}</p>
            ${data.shootBookingId ? `<p style="margin: 5px 0;"><strong>Shoot Booking:</strong> ${data.shootBookingId}</p>` : ''}
          </div>
        </div>

        <!-- Call Schedule -->
        <div style="background-color: #e8f4fd; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #333132; margin: 0 0 15px 0;">📅 Scheduled Call</h3>
          <div style="color: #666; line-height: 1.8;">
            <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(data.callDate).toLocaleDateString('en-IE', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</p>
            <p style="margin: 5px 0;"><strong>Time:</strong> ${data.callTime} (Irish Time)</p>
            <p style="margin: 5px 0;"><strong>Duration:</strong> 20 minutes</p>
          </div>
        </div>

        <!-- Action Items -->
        <div style="margin: 30px 0;">
          <h3 style="color: #333132; margin-bottom: 15px;">Action Items:</h3>
          <ul style="color: #666; padding-left: 20px;">
            <li style="margin-bottom: 8px;">Add this call to your calendar</li>
            <li style="margin-bottom: 8px;">Review any attached reference materials from the shoot booking</li>
            <li style="margin-bottom: 8px;">Prepare questions about project scope and timeline</li>
            <li style="margin-bottom: 8px;">Join the call using the meeting link below</li>
          </ul>
        </div>

        <!-- Meeting Link -->
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.meetingLink}" 
             style="display: inline-block; background-color: #F5C72E; color: #333132; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">
            Join Planning Call
          </a>
        </div>

        <!-- Footer -->
        <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center;">
          <p style="color: #999; font-size: 12px;">
            This notification was sent to the admin team for planning call #${data.bookingId}
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const textContent = `
NEW PLANNING CALL BOOKING - Wasper Media

Client Information:
- Name: ${data.userName}
- Email: ${data.userEmail}
- Booking ID: #${data.bookingId}
${data.shootBookingId ? `- Shoot Booking: ${data.shootBookingId}` : ''}

Scheduled Call:
- Date: ${new Date(data.callDate).toLocaleDateString('en-IE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })}
- Time: ${data.callTime} (Irish Time)
- Duration: 20 minutes

Meeting Link: ${data.meetingLink}

Action Items:
• Add this call to your calendar
• Review any attached reference materials from the shoot booking
• Prepare questions about project scope and timeline
• Join the call using the meeting link above

This notification was sent to the admin team for planning call #${data.bookingId}
  `;

  try {
    const result = await sendBulkMarketingEmail(
      [adminEmail],
      subject,
      htmlContent
    );
    const success = result?.sent > 0;

    console.log('📧 Planning call admin notification sent:', {
      to: adminEmail,
      success,
      bookingId: data.bookingId
    });

    return success;
  } catch (error) {
    console.error('Failed to send planning call admin notification:', error);
    return false;
  }
}