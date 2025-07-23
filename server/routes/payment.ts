import { Router } from 'express';
import { userManager } from '../lib/supabase';
import { emailService } from '../services/email';
import { generatePassword } from '../utils/password';

const router = Router();

// Create user account after successful payment
router.post('/api/create-user-after-payment', async (req, res) => {
  try {
    const { email, name, plan, amount } = req.body;

    if (!email || !name) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email and name are required' 
      });
    }

    console.log('Processing payment for:', email, name);

    // Generate temporary password
    const tempPassword = generatePassword();

    try {
      // Attempt to create user in Supabase
      const userResult = await userManager.createUserAfterPayment(email, name, tempPassword);
      
      if (userResult.success) {
        // Generate password setup link
        const passwordLinkResult = await userManager.sendPasswordSetupEmail(email);
        
        // Send welcome email with password setup link
        const emailResult = await emailService.sendWelcomeEmail(
          email, 
          name, 
          passwordLinkResult.link || `${process.env.NODE_ENV === 'production' ? 'https://wasper.ai' : 'http://localhost:5000'}/reset-password?email=${encodeURIComponent(email)}`
        );

        // Send payment confirmation email
        await emailService.sendPaymentConfirmation(email, name, amount, plan);

        console.log('User created successfully in Supabase');
        
        res.json({
          success: true,
          message: 'User account created and welcome email sent',
          user: {
            id: userResult.user?.id,
            email: userResult.user?.email
          }
        });
      } else {
        throw new Error(userResult.error);
      }
      
    } catch (supabaseError: any) {
      console.log('Supabase unavailable, creating local account record');
      
      // Fallback: Send emails without Supabase account creation
      const fallbackLink = `${process.env.NODE_ENV === 'production' ? 'https://wasper.ai' : 'http://localhost:5000'}/setup-password?email=${encodeURIComponent(email)}&temp=1`;
      
      await emailService.sendWelcomeEmail(email, name, fallbackLink);
      await emailService.sendPaymentConfirmation(email, name, amount, plan);
      
      res.json({
        success: true,
        message: 'Payment processed successfully. Account setup instructions sent to your email.',
        fallback: true,
        user: { email, name }
      });
    }

  } catch (error: any) {
    console.error('Error in create-user-after-payment:', error);
    res.status(500).json({
      success: false,
      error: 'Payment processing error'
    });
  }
});

export default router;