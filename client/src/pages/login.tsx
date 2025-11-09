import { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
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
  const [rememberMe, setRememberMe] = useState(false);
  const { toast } = useToast();

  // Get the intended plan from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('plan') || null;

  // Load saved credentials on component mount
  useEffect(() => {
    const savedCredentials = localStorage.getItem('wasper_login_credentials');
    if (savedCredentials) {
      try {
        const { email, password } = JSON.parse(savedCredentials);
        setFormData(prev => ({ ...prev, email, password }));
        setRememberMe(true);
      } catch (error) {
        console.error('Error loading saved credentials:', error);
      }
    }
  }, []);

  // Save or clear credentials based on remember me option
  const handleCredentialStorage = (email: string, password: string) => {
    if (rememberMe) {
      localStorage.setItem('wasper_login_credentials', JSON.stringify({ email, password }));
    } else {
      localStorage.removeItem('wasper_login_credentials');
    }
  };
  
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
        // Handle signup through API
        const response = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            name: formData.name,
            businessType: formData.businessName
          }),
        });

        const data = await response.json();

        if (response.ok) {
          // Save credentials if remember me is checked
          handleCredentialStorage(formData.email, formData.password);
          
          // Store user data and token
          localStorage.setItem('user', JSON.stringify(data.user));
          if (data.token) {
            localStorage.setItem('authToken', data.token);
          }
          
          toast({
            title: 'Account created!',
            description: 'Welcome to Wasper.ai!',
          });
          
          // Redirect based on subscription tier
          const tier = data.user.subscriptionTier || 'free';
          if (tier === 'impact') {
            navigate('/dashboard-impact');
          } else if (tier === 'growth') {
            navigate('/dashboard-growth');
          } else {
            navigate('/dashboard');
          }
        } else {
          toast({
            title: 'Sign Up Failed',
            description: data.error || 'Unable to create account. Please try again.',
            variant: 'destructive',
          });
        }
      } else {
        // Handle signin through API
        const response = await fetch('/api/auth/signin', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });

        const data = await response.json();

        if (response.ok) {
          // Save credentials if remember me is checked
          handleCredentialStorage(formData.email, formData.password);
          
          // Store user data and token
          localStorage.setItem('user', JSON.stringify(data.user));
          if (data.token) {
            localStorage.setItem('authToken', data.token);
          }
          
          toast({
            title: 'Login successful!',
            description: `Welcome back, ${data.user.name}!`,
          });
          
          // Redirect based on subscription tier
          const tier = data.user.subscriptionTier || 'free';
          if (tier === 'impact') {
            navigate('/dashboard-impact');
          } else if (tier === 'growth') {
            navigate('/dashboard-growth');
          } else {
            navigate('/dashboard');
          }
        } else {
          toast({
            title: 'Login Failed',
            description: data.error || 'Invalid email or password. Please try again.',
            variant: 'destructive',
          });
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      toast({
        title: 'Authentication Error',
        description: error.message || 'Network error. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const { data, error } = await auth.signInWithOAuth('google', `${window.location.origin}/dashboard`);

      if (error) {
        toast({
          title: 'Google Sign-In Failed',
          description: error.message,
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Google Sign-In Error',
        description: error.message || 'Unable to sign in with Google.',
        variant: 'destructive',
      });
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
                <Button 
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }} 
                  className="font-semibold"
                  onClick={() => {
                    // Navigate to homepage first
                    navigate('/');
                    // Small delay to allow navigation to complete, then scroll to pricing
                    setTimeout(() => {
                      const pricingSection = document.getElementById('pricing');
                      if (pricingSection) {
                        pricingSection.scrollIntoView({ behavior: 'smooth' });
                      }
                    }, 100);
                  }}
                >
                  View Pricing Plans
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Auth Form */}
          <Card>
            <CardHeader>
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center">
                  <img 
                    src="/wasper-logo.png?v=2" 
                    alt="Wasper Media Logo" 
                    className="w-8 h-8 object-contain"
                  />
                </div>
              </div>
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
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    {!isSignUp && (
                      <Link href="/forgot-password">
                        <span className="text-sm hover:underline cursor-pointer" style={{ color: '#F5C72E' }}>
                          Forgot password?
                        </span>
                      </Link>
                    )}
                  </div>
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

                {/* Remember Me Checkbox - Only show for sign in */}
                {!isSignUp && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember-me"
                      checked={rememberMe}
                      onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    />
                    <Label 
                      htmlFor="remember-me" 
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      style={{ color: '#333132' }}
                    >
                      Remember me
                    </Label>
                  </div>
                )}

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
              <Button 
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                className="w-full font-semibold hover:opacity-90"
                onClick={() => {
                  // Navigate to homepage first
                  navigate('/');
                  // Small delay to allow navigation to complete, then scroll to chat
                  setTimeout(() => {
                    const chatSection = document.querySelector('[data-chat-section]');
                    if (chatSection) {
                      chatSection.scrollIntoView({ behavior: 'smooth' });
                    }
                  }, 200);
                }}
              >
                Try Free AI Chat Instead
              </Button>
            </CardContent>
          </Card>


        </div>
      </div>
      
      <Footer />
    </div>
  );
}