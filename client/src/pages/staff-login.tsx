import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Users, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

const StaffLogin: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Clear any existing tokens first
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');

    try {
      console.log('Attempting login with credentials:', { username: credentials.username, password: '***' });
      const response = await apiRequest('POST', '/api/staff/login', credentials);
      const data = await response.json();
      console.log('Login response:', { status: response.status, data });

      if (response.ok) {
        localStorage.setItem('staff_token', data.token);
        localStorage.setItem('staff_user', JSON.stringify(data.staff));
        
        toast({
          title: 'Login Successful',
          description: `Welcome back, ${data.staff.name}!`,
        });

        // Check if staff member needs to set up security questions (first-time login)
        if (!data.staff.hasSetupSecurity) {
          toast({
            title: 'Security Setup Required',
            description: 'Please set up your security questions before accessing your dashboard.',
          });
          setLocation('/staff-security-setup');
          return;
        }

        // Redirect to specialized dashboard based on role or department
        if (data.staff.role === 'Account Manager' || data.staff.department === 'Account Management') {
          setLocation('/account-manager-dashboard');
        } else if (data.staff.role === 'Social Media Manager' || data.staff.department === 'Social Media') {
          setLocation('/social-media-dashboard');
        } else if (data.staff.role === 'Video Production' || data.staff.department === 'Video Production') {
          setLocation('/video-production-dashboard');
        } else if (data.staff.role === 'Creative Design Manager' || data.staff.role === 'Creative Designer' || data.staff.department === 'Creative Design') {
          setLocation('/creative-design-dashboard');
        } else {
          setLocation('/social-media-dashboard'); // Default to social media dashboard
        }
      } else {
        toast({
          title: 'Login Failed',
          description: data.error || 'Invalid credentials',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Login Error',
        description: 'Unable to connect to server',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-lg border-0">
        <CardHeader className="text-center space-y-4 pb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/admin-login')}
            className="absolute top-4 left-4 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Use Main Login
          </Button>
          
          <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center" 
               style={{ backgroundColor: '#F5C72E' }}>
            <Users className="w-8 h-8" style={{ color: '#333132' }} />
          </div>
          <CardTitle className="text-2xl font-bold" style={{ color: '#333132' }}>
            Wasper Media Staff
          </CardTitle>
          <p className="text-gray-600">Team Dashboard Access</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="username">Staff Username</Label>
              <Input
                id="username"
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                placeholder="Enter your staff username"
                required
                className="mt-1"
              />
            </div>
            
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/admin-forgot-password">
                  <span className="text-sm hover:underline cursor-pointer" style={{ color: '#F5C72E' }}>
                    Forgot password?
                  </span>
                </Link>
              </div>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter your password"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                  Authenticating...
                </>
              ) : (
                'Access Staff Dashboard'
              )}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t">
            <div className="text-center text-sm text-gray-600 mb-4">
              <strong>Demo Staff Accounts:</strong>
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs text-gray-500">
              <div>• sarah.connor / sarah2025 (Marketing Manager)</div>
              <div>• john.smith / john2025 (Content Specialist)</div>
              <div>• emma.watson / emma2025 (Social Media Manager)</div>
              <div>• michael.brown / michael2025 (Analytics Specialist)</div>
              <div>• lisa.jones / lisa2025 (Client Success Manager)</div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t text-center">
            <p className="text-xs text-gray-500">
              Wasper Media team members only. All activity is monitored.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffLogin;