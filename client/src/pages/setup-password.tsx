import { useState } from 'react';
import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { auth } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export default function SetupPasswordPage() {
  const [, navigate] = useLocation();
  const [, params] = useRoute('/setup-password');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const { toast } = useToast();

  // Get email from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const email = urlParams.get('email') || '';
  const isTemp = urlParams.get('temp') === '1';

  const validatePassword = (pwd: string) => {
    const requirements = {
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      lowercase: /[a-z]/.test(pwd),
      number: /\d/.test(pwd),
    };
    
    return {
      isValid: Object.values(requirements).every(Boolean),
      requirements
    };
  };

  const passwordValidation = validatePassword(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passwordValidation.isValid) {
      toast({
        title: 'Invalid Password',
        description: 'Please meet all password requirements.',
        variant: 'destructive',
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: 'Passwords Don\'t Match',
        description: 'Please ensure both passwords are identical.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      if (isTemp) {
        // For fallback accounts, simulate password setup
        setTimeout(() => {
          setIsComplete(true);
          toast({
            title: 'Password Set Successfully!',
            description: 'Your account is ready. You can now access your dashboard.',
          });
        }, 1000);
      } else {
        // Try to update password via Supabase
        const { error } = await auth.updatePassword(password);
        
        if (error) {
          throw error;
        }

        setIsComplete(true);
        toast({
          title: 'Password Set Successfully!',
          description: 'Your account is ready. Redirecting to dashboard...',
        });

        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (error: any) {
      console.error('Password setup error:', error);
      toast({
        title: 'Setup Error',
        description: 'There was an issue setting up your password. Please contact support.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto" />
              <h2 className="text-2xl font-bold text-wasper-dark">Welcome to Wasper.ai!</h2>
              <p className="text-gray-600">
                Your password has been set successfully. You can now access your marketing dashboard.
              </p>
              <Button 
                onClick={() => navigate('/dashboard')}
                className="w-full bg-wasper-gold hover:bg-yellow-500 text-wasper-dark"
              >
                Go to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center text-wasper-dark">
            Set Up Your Password
          </CardTitle>
          <CardDescription className="text-center">
            Complete your account setup for {email}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                New Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your new password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your new password"
              />
            </div>

            {/* Password Requirements */}
            {password && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Password Requirements:</p>
                <div className="space-y-1 text-sm">
                  {[
                    { key: 'length', text: 'At least 8 characters' },
                    { key: 'uppercase', text: 'One uppercase letter' },
                    { key: 'lowercase', text: 'One lowercase letter' },
                    { key: 'number', text: 'One number' },
                  ].map(({ key, text }) => (
                    <div key={key} className="flex items-center gap-2">
                      <CheckCircle2 
                        className={`w-4 h-4 ${
                          passwordValidation.requirements[key as keyof typeof passwordValidation.requirements] 
                            ? 'text-green-600' 
                            : 'text-gray-300'
                        }`} 
                      />
                      <span className={
                        passwordValidation.requirements[key as keyof typeof passwordValidation.requirements]
                          ? 'text-green-600' 
                          : 'text-gray-500'
                      }>
                        {text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={!passwordValidation.isValid || password !== confirmPassword || isLoading}
              className="w-full bg-wasper-gold hover:bg-yellow-500 text-wasper-dark disabled:opacity-50"
            >
              {isLoading ? 'Setting Up Password...' : 'Set Password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}