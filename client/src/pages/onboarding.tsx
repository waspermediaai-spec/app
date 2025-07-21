import { useState } from 'react';
import { useLocation } from 'wouter';
import BusinessGoalsForm from '@/components/onboarding/business-goals-form';
import SubscriptionPlans from '@/components/pricing/subscription-plans';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/supabase';
import { subscriptions } from '@/lib/stripe';
import { trackEvent } from '@/lib/analytics';
import Footer from '@/components/layout/footer';

type OnboardingStep = 'goals' | 'plans' | 'checkout';

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('goals');
  const [businessData, setBusinessData] = useState<any>(null);
  const [selectedPlan, setSelectedPlan] = useState<string>('free');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const handleBusinessGoalsSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      setBusinessData(data);
      trackEvent('onboarding_goals_completed', 'onboarding', 'business_goals');
      
      // Move to plan selection
      setCurrentStep('plans');
      
      toast({
        title: 'Goals Saved',
        description: 'Now choose a plan to get started with your marketing tasks.',
      });
    } catch (error) {
      console.error('Error saving business goals:', error);
      toast({
        title: 'Error',
        description: 'Failed to save your goals. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlanSelect = async (planId: string) => {
    setSelectedPlan(planId);
    
    if (planId === 'free') {
      await handleFreePlanSignup();
    } else {
      await handlePaidPlanSignup(planId);
    }
  };

  const handleFreePlanSignup = async () => {
    setIsLoading(true);
    try {
      // Get current user
      const { data: { user } } = await auth.getUser();
      
      if (!user) {
        toast({
          title: 'Please sign up first',
          description: 'You need to create an account to continue.',
          variant: 'destructive',
        });
        navigate('/signup');
        return;
      }

      // Save user profile with business goals
      await db.createUserProfile({
        supabase_id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split('@')[0],
        business_name: businessData.businessName,
        business_type: businessData.businessType,
        goals: {
          industry: businessData.industry,
          challenges: businessData.currentChallenges,
          budget: businessData.monthlyBudget,
          primary_goals: businessData.primaryGoals,
          target_audience: businessData.targetAudience,
          current_marketing: businessData.currentMarketing,
        },
        subscription_tier: 'free',
        subscription_status: 'active',
      });

      trackEvent('onboarding_completed', 'onboarding', 'free_plan');
      
      toast({
        title: 'Welcome to Wasper AI!',
        description: 'Your free account is ready. Start chatting with our AI marketing assistant.',
      });

      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating free account:', error);
      toast({
        title: 'Error',
        description: 'Failed to create your account. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaidPlanSignup = async (planId: string) => {
    setIsLoading(true);
    try {
      // Get current user
      const { data: { user } } = await auth.getUser();
      
      if (!user) {
        toast({
          title: 'Please sign up first',
          description: 'You need to create an account to continue.',
          variant: 'destructive',
        });
        navigate('/signup');
        return;
      }

      // Get the Stripe price ID for the selected plan
      const plans = {
        essentials: import.meta.env.VITE_STRIPE_ESSENTIALS_PRICE_ID,
        growth: import.meta.env.VITE_STRIPE_GROWTH_PRICE_ID,
        impact: import.meta.env.VITE_STRIPE_IMPACT_PRICE_ID,
      };

      const priceId = plans[planId as keyof typeof plans];
      if (!priceId) {
        throw new Error('Invalid plan selected');
      }

      // Create Stripe checkout session
      const { url } = await subscriptions.createCheckoutSession(priceId);
      
      if (url) {
        // Store business data temporarily (you might want to use sessionStorage or pass it via URL params)
        sessionStorage.setItem('pendingBusinessData', JSON.stringify(businessData));
        
        trackEvent('checkout_initiated', 'onboarding', planId);
        
        // Redirect to Stripe checkout
        window.location.href = url;
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (error) {
      console.error('Error initiating checkout:', error);
      toast({
        title: 'Error',
        description: 'Failed to start checkout. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-wasper-light to-white py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              currentStep === 'goals' ? 'bg-wasper-gold text-wasper-dark' : 'bg-green-500 text-white'
            }`}>
              1
            </div>
            <div className={`h-1 w-16 ${currentStep === 'plans' ? 'bg-wasper-gold' : 'bg-gray-300'}`} />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              currentStep === 'plans' ? 'bg-wasper-gold text-wasper-dark' : 'bg-gray-300 text-gray-600'
            }`}>
              2
            </div>
          </div>
          <div className="flex items-center justify-center space-x-12 mt-2">
            <span className={`text-sm ${currentStep === 'goals' ? 'font-semibold' : 'text-gray-500'}`}>
              Business Goals
            </span>
            <span className={`text-sm ${currentStep === 'plans' ? 'font-semibold' : 'text-gray-500'}`}>
              Choose Plan
            </span>
          </div>
        </div>

        {/* Step Content */}
        {currentStep === 'goals' && (
          <BusinessGoalsForm
            onSubmit={handleBusinessGoalsSubmit}
            isLoading={isLoading}
          />
        )}

        {currentStep === 'plans' && (
          <SubscriptionPlans
            onPlanSelect={handlePlanSelect}
            isLoading={isLoading}
          />
        )}
      </div>
      <Footer />
    </div>
  );
}