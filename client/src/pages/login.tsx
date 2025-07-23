import { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { auth } from '@/lib/supabase';
import { Crown, Star, Zap } from 'lucide-react';

export default function LoginPage() {
  const [, navigate] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    businessName: '',
  });
  const { toast } = useToast();

  // Get the intended plan from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('plan') || null;
  
  const planInfo = {
    essentials: { price: '€49', icon: Star, label: 'ESSENTIALS PLAN' },
    growth: { price: '€399', icon: Zap, label: 'GROWTH PLAN' },
    impact: { price: '€899+', icon: Crown, label: 'IMPACT PLAN' }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        // Sign up new user
        const { data, error } = await auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              name: formData.name,
              business_name: formData.businessName,
              subscription_tier: plan,
            }
          }
        });

        if (error) throw error;

        toast({
          title: 'Account Created!',
          description: 'Please check your email to verify your account.',
        });

        // Redirect to onboarding
        navigate(`/onboarding?plan=${plan}`);
      } else {
        // Handle demo login differently
        if (formData.email === 'demo@wasper.ai' && formData.password === 'demo123') {
          // Set demo login flag and navigate to dashboard
          sessionStorage.setItem('demoLogin', 'true');
          toast({
            title: 'Demo login successful!',
            description: 'Welcome to your demo dashboard.',
          });
          navigate('/dashboard');
          return;
        }

        // Sign in existing user
        try {
          const { data, error } = await auth.signInWithPassword({
            email: formData.email,
            password: formData.password,
          });

          if (error) throw error;

          toast({
            title: 'Welcome back!',
            description: 'You have been successfully logged in.',
          });

          // Redirect to dashboard
          navigate('/dashboard');
        } catch (authError: any) {
          // If Supabase auth fails, check if this might be a demo attempt
          if (formData.email === 'demo@wasper.ai') {
            toast({
              title: 'Demo Login Info',
              description: 'Use the "Load Demo Login" button for quick access.',
              variant: 'destructive',
            });
          } else {
            throw authError;
          }
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      toast({
        title: 'Authentication Error',
        description: error.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      });

      if (error) throw error;
    } catch (error: any) {
      console.error('Google sign in error:', error);
      toast({
        title: 'Google Sign In Error',
        description: error.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Plan Info Card - Only show if user has a plan */}
          {plan && planInfo[plan as keyof typeof planInfo] && (
            <Card style={{ borderColor: '#F5C72E' }} className="border-2">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center mb-3">
                  {(() => {
                    const PlanIcon = planInfo[plan as keyof typeof planInfo].icon;
                    return <PlanIcon className="w-6 h-6 mr-2" style={{ color: '#F5C72E' }} />;
                  })()}
                  <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }} className="text-sm font-bold">
                    {planInfo[plan as keyof typeof planInfo].label} - {planInfo[plan as keyof typeof planInfo].price}/month
                  </Badge>
                </div>
                <p className="text-sm" style={{ color: '#333132' }}>
                  Continue with your account to access your {plan} plan features
                </p>
              </CardContent>
            </Card>
          )}

          {/* Show pricing info for users without a plan */}
          {!plan && (
            <Card className="border-gray-200">
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-semibold mb-2" style={{ color: '#333132' }}>
                  Don't have a plan yet?
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Choose from our flexible pricing options to get started
                </p>
                <Link href="/#pricing">
                  <Button style={{ backgroundColor: '#F5C72E', color: '#333132' }} className="font-semibold">
                    View Pricing Plans
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Auth Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-center" style={{ color: '#333132' }}>
                {isSignUp ? 'Create Your Account' : plan ? 'Welcome Back' : 'Sign In'}
              </CardTitle>
              <CardDescription className="text-center">
                {isSignUp 
                  ? 'Start your marketing journey with Wasper.ai'
                  : plan 
                    ? 'Sign in to access your marketing dashboard'
                    : 'Access your Wasper.ai account'
                }
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Email/Password Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {isSignUp && (
                  <>
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        required
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="businessName">Business Name</Label>
                      <Input
                        id="businessName"
                        type="text"
                        value={formData.businessName}
                        onChange={(e) => setFormData(prev => ({ ...prev, businessName: e.target.value }))}
                        className="mt-1"
                        placeholder="Optional"
                      />
                    </div>
                  </>
                )}

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    required
                    className="mt-1"
                    minLength={6}
                  />
                  {isSignUp && (
                    <p className="text-xs text-gray-500 mt-1">
                      Must be at least 6 characters long
                    </p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  className="w-full font-semibold hover:opacity-90"
                  disabled={isLoading}
                >
                  {isLoading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
                </Button>
              </form>

              {/* Toggle between sign in/up or link to pricing */}
              <div className="text-center">
                {isSignUp ? (
                  <button
                    type="button"
                    onClick={() => setIsSignUp(false)}
                    className="text-sm hover:underline"
                    style={{ color: '#333132' }}
                  >
                    Already have an account? Sign in
                  </button>
                ) : (
                  <Link href="/#pricing">
                    <span className="text-sm hover:underline cursor-pointer" style={{ color: '#333132' }}>
                      Don't have an account? Sign up
                    </span>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Free AI Chat Highlight */}
          <Card style={{ borderColor: '#F5C72E', backgroundColor: '#FDF8E1' }} className="border-2">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center mb-3">
                <Zap className="w-6 h-6 mr-2" style={{ color: '#F5C72E' }} />
                <h3 className="text-lg font-bold" style={{ color: '#333132' }}>
                  Want to try our free AI chat first?
                </h3>
              </div>
              <p className="text-sm mb-4" style={{ color: '#333132' }}>
                Experience our AI marketing assistant with no signup required!
              </p>
              <Link href="/#chat">
                <Button 
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  className="w-full font-semibold hover:opacity-90"
                >
                  Try Free AI Chat Instead
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Demo Login for Testing */}
          <Card className="border-gray-200">
            <CardContent className="p-4 text-center">
              <p className="text-xs text-gray-500 mb-2">For Testing:</p>
              <Button 
                variant="outline" 
                onClick={() => {
                  setFormData({
                    ...formData,
                    email: 'demo@wasper.ai',
                    password: 'demo123'
                  });
                  toast({
                    title: 'Demo credentials loaded',
                    description: 'Click Sign In to access the dashboard',
                  });
                }}
                size="sm"
              >
                Load Demo Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}