import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Mail, CheckCircle, ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';

export default function AdminForgotPassword() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      setMessage({ type: 'error', text: 'Please enter your email address' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      await apiRequest('POST', '/api/admin/forgot-password', { email });
      
      setMessage({ 
        type: 'success', 
        text: 'If an admin account exists with this email, password reset instructions have been sent.' 
      });
    } catch (error: any) {
      setMessage({ 
        type: 'error', 
        text: error.message || 'Failed to send password reset email. Please try again.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-[#F5C72E] rounded-full flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-black" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Reset Admin Password</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Enter your admin email address to receive password reset instructions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Admin Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  placeholder="Enter your admin email"
                  required
                  data-testid="input-email"
                />
              </div>
            </div>

            {message && (
              <Alert className={message.type === 'error' ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20' : 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20'}>
                <div className="flex items-center">
                  {message.type === 'error' ? (
                    <Shield className="h-4 w-4 text-red-600 dark:text-red-400" />
                  ) : (
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                  )}
                  <AlertDescription className={`ml-2 text-sm ${message.type === 'error' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                    {message.text}
                  </AlertDescription>
                </div>
              </Alert>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#F5C72E] hover:bg-[#E6B325] text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="button-send-reset"
            >
              {isSubmitting ? 'Sending Reset Email...' : 'Send Reset Instructions'}
            </Button>

            <div className="text-center space-y-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setLocation('/admin-login')}
                className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                data-testid="link-back-to-login"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Admin Login
              </Button>
            </div>
          </form>

          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">Security Information</h4>
            <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Reset links expire after 1 hour for security</li>
              <li>• Only the most recent reset request will work</li>
              <li>• Check your email inbox and spam folder</li>
              <li>• Contact support if you don't receive the email</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}