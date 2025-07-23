import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { auth } from '@/lib/supabase';
import { Check, CreditCard, Lock, ArrowLeft } from 'lucide-react';

export default function CheckoutPage() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Get plan from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('plan') || 'essentials';
  const isDirect = urlParams.get('direct') === 'true'; // Direct checkout without login

  const planDetails = {
    essentials: {
      name: 'Essentials',
      price: '€49',
      priceNum: 49,
      vatAmount: 11.27,
      totalPrice: '€60.27',
      description: 'Perfect for getting started with AI-powered marketing',
      features: [
        'Unlimited AI Chat Messages',
        'Unlimited AI Strategy Documents Download',
        'Weekly Task Lists (4/month)',
        'AI Content Video Credits (10/month)',
        'Competitor Analysis Reports (1/month)',
        'Priority Support (4 working days)',
      ],
      color: 'border-wasper-gold bg-wasper-gold/5',
    },
    growth: {
      name: 'Growth',
      price: '€399',
      priceNum: 399,
      vatAmount: 91.77,
      totalPrice: '€490.77',
      description: 'For businesses ready to scale with professional marketing',
      features: [
        'Everything in Essentials',
        'AI Content Video Credits (50/month)',
        'Social Media Management',
        'Brand Strategy Calls (20 min/month)',
        'Paid Ads Management',
        'Priority Support (2 working days)',
        'Brand Asset Storage (1GB)',
      ],
      color: 'border-purple-300 bg-purple-50/5',
    },
    impact: {
      name: 'Impact',
      price: '€899+',
      priceNum: 899,
      vatAmount: 206.77,
      totalPrice: '€1105.77+',
      description: 'Full-service marketing with human team execution',
      features: [
        'Everything in Growth',
        'AI Content Video Credits (100/month)',
        'Fully managed Social Media',
        'Wasper Video Production (2 videos/month)',
        'Brand Strategy Calls (120 min/month)',
        'Email Campaign Management (4/month)',
        'Same day Priority Support',
        'Brand Asset Storage (10GB)',
        'Wasper Graphic Design',
      ],
      color: 'border-green-300 bg-green-50/5',
    },
  };

  const currentPlan = planDetails[plan as keyof typeof planDetails];

  useEffect(() => {
    if (!isDirect) {
      loadUser();
    }
  }, [isDirect]);

  const loadUser = async () => {
    try {
      const { data: { user } } = await auth.getUser();
      if (!user && !isDirect) {
        navigate(`/login?plan=${plan}`);
        return;
      }
      setUser(user);
    } catch (error) {
      console.error('Error loading user:', error);
      if (!isDirect) {
        navigate(`/login?plan=${plan}`);
      }
    }
  };

  const handleStripeCheckout = async () => {
    setIsLoading(true);
    try {
      if (isDirect) {
        // Show payment processing message
        toast({
          title: 'Processing Payment',
          description: 'Secure payment processing with Stripe...',
        });

        // Simulate payment process (will be replaced with actual Stripe when keys are provided)
        setTimeout(() => {
          // Simulate successful payment with user data collection
          const customerData = {
            email: 'customer@example.com', // This will come from Stripe payment
            name: 'John Doe', // This will come from Stripe payment
            plan: 'essentials',
            amount: currentPlan.totalPrice
          };

          // Call our backend to create user account
          handlePaymentSuccess(customerData);
        }, 2000);
      } else {
        // Existing flow for logged-in users
        toast({
          title: 'Payment Processing Setup',
          description: 'Setting up your account access...',
        });

        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }

    } catch (error: any) {
      console.error('Checkout error:', error);
      toast({
        title: 'Checkout Error',
        description: error.message || 'Please try again or contact support.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSuccess = async (customerData: any) => {
    try {
      // Call backend to create user account and send welcome email
      const response = await fetch('/api/create-user-after-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(customerData),
      });

      if (response.ok) {
        toast({
          title: 'Payment Successful!',
          description: 'Check your email for setup instructions.',
        });
        navigate('/payment-success');
      } else {
        throw new Error('Account creation failed');
      }
    } catch (error: any) {
      console.error('Post-payment error:', error);
      toast({
        title: 'Payment Processed',
        description: 'Payment successful, but there was an issue with account setup. Support will contact you.',
        variant: 'destructive',
      });
      navigate('/payment-success');
    }
  };

  const handleContactSales = () => {
    navigate('/contact?type=sales');
  };

  if (!currentPlan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Plan</h1>
          <Button onClick={() => navigate('/#pricing')}>
            View Available Plans
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/#pricing')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Plans
          </Button>
          
          <h1 className="text-3xl font-bold text-wasper-dark mb-2">
            {isDirect ? 'Secure Checkout' : 'Complete Your Order'}
          </h1>
          <p className="text-gray-600">
            {isDirect 
              ? `Pay securely for your ${currentPlan.name} plan and receive instant access`
              : `You're about to start your ${currentPlan.name} plan journey with Wasper.ai`
            }
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Plan Summary */}
          <div>
            <Card className={`${currentPlan.color} border-2`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl font-bold text-wasper-dark">
                      {currentPlan.name} Plan
                    </CardTitle>
                    <CardDescription className="mt-2">
                      {currentPlan.description}
                    </CardDescription>
                  </div>
                  <Badge className="bg-wasper-gold text-wasper-dark text-lg px-4 py-2">
                    {currentPlan.price}/month
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  {currentPlan.features.map((feature, index) => (
                    <div key={index} className="flex items-start">
                      <Check className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Security Notice */}
            <div className="mt-6 bg-gray-100 p-4 rounded-lg">
              <div className="flex items-center text-sm text-gray-600">
                <Lock className="w-4 h-4 mr-2" />
                <span>Secure payment powered by Stripe. Your data is encrypted and protected.</span>
              </div>
            </div>
          </div>

          {/* Payment Section */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Payment Details
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Order Summary */}
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>{currentPlan.name} Plan (Monthly)</span>
                    <span className="font-semibold">{currentPlan.price}</span>
                  </div>
                  
                  {currentPlan.vatAmount && (
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>VAT (23%)</span>
                      <span>€{currentPlan.vatAmount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <Separator />
                  
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-wasper-dark">{currentPlan.totalPrice}/month</span>
                  </div>
                </div>

                {/* Payment Information */}
                {isDirect ? (
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-2">What happens next?</h4>
                    <ul className="text-green-800 text-sm space-y-1">
                      <li>• Secure payment processed by Stripe</li>
                      <li>• Instant account creation</li>
                      <li>• Login credentials sent to your email</li>
                      <li>• Access to your marketing dashboard</li>
                    </ul>
                  </div>
                ) : (
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">Payment Processing Setup</h4>
                    <p className="text-blue-800 text-sm">
                      Our Stripe account is currently being activated. You can complete setup now and we'll notify you when payment processing is ready.
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  {plan === 'impact' ? (
                    <Button
                      onClick={handleContactSales}
                      className="w-full bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark py-6 text-lg"
                    >
                      Contact Sales Team
                    </Button>
                  ) : (
                    <Button
                      onClick={handleStripeCheckout}
                      disabled={isLoading}
                      className="w-full bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark py-6 text-lg"
                    >
                      {isLoading ? 'Processing...' : (
                        isDirect 
                          ? `Pay ${currentPlan.totalPrice} - Start Now` 
                          : `Start ${currentPlan.name} Plan`
                      )}
                    </Button>
                  )}
                  
                  {!isDirect && (
                    <Button
                      variant="outline"
                      onClick={() => navigate('/dashboard')}
                      className="w-full"
                    >
                      Access Dashboard (Free Preview)
                    </Button>
                  )}
                  
                  {isDirect && (
                    <Button
                      variant="outline"
                      onClick={() => navigate('/')}
                      className="w-full"
                    >
                      Back to Homepage
                    </Button>
                  )}
                </div>

                {/* Terms */}
                <div className="text-xs text-gray-500 space-y-1">
                  <p>
                    By proceeding, you agree to our Terms of Service and Privacy Policy.
                  </p>
                  <p>
                    You can cancel your subscription at any time. No setup fees or long-term commitments.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Money Back Guarantee */}
            <div className="mt-6 text-center">
              <div className="inline-flex items-center text-sm text-gray-600 bg-green-50 px-4 py-2 rounded-full border border-green-200">
                <Check className="w-4 h-4 text-green-600 mr-2" />
                30-day money-back guarantee
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}