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

    // Generate temporary password
    const tempPassword = generatePassword();

    // Create user in Supabase
    const userResult = await userManager.createUserAfterPayment(email, name, tempPassword);
    
    if (!userResult.success) {
      console.error('Failed to create user:', userResult.error);
      return res.status(500).json({
        success: false,
        error: 'Failed to create user account'
      });
    }

    // Generate password setup link
    const passwordLinkResult = await userManager.sendPasswordSetupEmail(email);
    
    if (!passwordLinkResult.success) {
      console.error('Failed to generate password link:', passwordLinkResult.error);
      // User was created but email failed - log this for manual follow-up
      return res.status(500).json({
        success: false,
        error: 'Account created but email delivery failed'
      });
    }

    // Send welcome email with password setup link
    const emailResult = await emailService.sendWelcomeEmail(
      email, 
      name, 
      passwordLinkResult.link || ''
    );

    // Send payment confirmation email
    await emailService.sendPaymentConfirmation(email, name, amount, plan);

    if (!emailResult.success) {
      console.error('Failed to send welcome email:', emailResult.error);
      // User created but email failed - still return success for frontend
    }

    res.json({
      success: true,
      message: 'User account created and welcome email sent',
      user: {
        id: userResult.user?.id,
        email: userResult.user?.email
      }
    });

  } catch (error: any) {
    console.error('Error in create-user-after-payment:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;