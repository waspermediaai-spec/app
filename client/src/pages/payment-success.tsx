import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Check, Mail, Calendar, ArrowRight, Download } from 'lucide-react';

export default function PaymentSuccessPage() {
  const [, navigate] = useLocation();
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    // Simulate email sending
    const timer = setTimeout(() => {
      setEmailSent(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Payment Successful! 🎉
          </h1>
          <p className="text-lg text-gray-600">
            Welcome to Wasper.ai Essentials Plan
          </p>
        </div>

        {/* Payment Details */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Order Summary
              <Badge className="bg-green-100 text-green-800">Paid</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span>Essentials Plan (Monthly)</span>
              <span>€49.00</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>VAT (23%)</span>
              <span>€11.27</span>
            </div>
            <div className="border-t pt-3">
              <div className="flex justify-between font-bold text-lg">
                <span>Total Paid</span>
                <span className="text-wasper-dark">€60.27</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Mail className="w-5 h-5 mr-2" />
              Next Steps
            </CardTitle>
            <CardDescription>
              We're setting up your account and sending you access details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  emailSent ? 'bg-green-100' : 'bg-wasper-gold'
                }`}>
                  {emailSent ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <span className="text-wasper-dark font-bold">1</span>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold">
                    {emailSent ? 'Email Sent!' : 'Sending Login Credentials'}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {emailSent 
                      ? 'Check your inbox for login details and setup instructions'
                      : 'We\'re creating your account and sending login details...'
                    }
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-600 font-bold">2</span>
                </div>
                <div>
                  <h4 className="font-semibold">Sign In & Complete Setup</h4>
                  <p className="text-sm text-gray-600">
                    Use your credentials to sign in and complete onboarding
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-600 font-bold">3</span>
                </div>
                <div>
                  <h4 className="font-semibold">Access Your Dashboard</h4>
                  <p className="text-sm text-gray-600">
                    Start getting weekly task lists and AI marketing guidance
                  </p>
                </div>
              </div>
            </div>

            {emailSent && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-6">
                <div className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-green-800 mb-1">
                      Welcome Email Sent!
                    </h4>
                    <p className="text-green-700 text-sm mb-3">
                      We've sent your login credentials and setup guide to your email. 
                      If you don't see it, check your spam folder.
                    </p>
                    <Button 
                      onClick={() => navigate('/login')}
                      className="bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark"
                      size="sm"
                    >
                      Sign In Now
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* What's Included */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Your Essentials Plan Includes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'Unlimited AI Chat Messages',
                'Weekly Task Lists (4/month)',
                'AI Strategy Documents',
                'Progress Tracking Dashboard',
                'AI Content Video Credits (10/month)',
                'Priority Support (4 working days)'
              ].map((feature, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-green-600" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Support */}
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-4">
            Need help? Our support team is here for you.
          </p>
          <div className="flex justify-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => navigate('/contact')}
              size="sm"
            >
              Contact Support
            </Button>
            <Button 
              variant="outline" 
              onClick={() => navigate('/')}
              size="sm"
            >
              Return Home
            </Button>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}