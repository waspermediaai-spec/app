import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { Shield, Eye, EyeOff, ArrowLeft } from 'lucide-react';

const AdminLogin = () => {
  const [, setLocation] = useLocation();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Debug logging
    console.log('Login attempt with:', { username: credentials.username, password: credentials.password ? '***masked***' : 'empty' });

    try {
      // First try admin login
      const adminResponse = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      console.log('Admin response status:', adminResponse.status);
      
      if (adminResponse.ok) {
        const adminData = await adminResponse.json();
        localStorage.setItem('adminToken', adminData.token);
        
        toast({
          title: 'Admin Login Successful',
          description: 'Welcome to the Master Dashboard!',
        });

        setLocation('/admin-dashboard');
        return;
      }

      // If admin login fails, try staff login
      console.log('Trying staff login with:', credentials);
      const staffResponse = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      console.log('Staff response status:', staffResponse.status);
      console.log('Staff response headers:', Object.fromEntries(staffResponse.headers.entries()));
      
      if (staffResponse.ok) {
        const staffData = await staffResponse.json();
        localStorage.setItem('staff_token', staffData.token);
        localStorage.setItem('staff_user', JSON.stringify(staffData.staff));
        
        toast({
          title: 'Staff Login Successful',
          description: `Welcome back, ${staffData.staff.name}!`,
        });

        // Redirect to specialized dashboard based on role or department
        if (staffData.staff.role === 'Account Manager' || staffData.staff.department === 'Account Management') {
          setLocation('/account-manager-dashboard');
        } else if (staffData.staff.role === 'Social Media Manager' || staffData.staff.department === 'Social Media') {
          setLocation('/social-media-dashboard');
        } else if (staffData.staff.role === 'Video Production' || staffData.staff.department === 'Video Production') {
          setLocation('/video-production-dashboard');
        } else {
          setLocation('/social-media-dashboard'); // Default to social media dashboard
        }
        return;
      }

      // Both logins failed
      const staffError = await staffResponse.json().catch(() => ({ error: 'Invalid credentials' }));
      toast({
        title: 'Login Failed',
        description: staffError.error || 'Invalid credentials',
        variant: 'destructive',
      });

    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Connection Error',
        description: 'Unable to connect to server',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      {/* Back Button */}
      <div className="absolute top-6 left-6">
        <Button
          variant="ghost"
          onClick={() => setLocation('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-white/50"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Button>
      </div>
      
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mb-4">
            <img 
              src="/wasper-logo.png?v=2" 
              alt="Wasper Media Logo" 
              className="w-8 h-8 object-contain"
            />
          </div>
          <CardTitle className="text-2xl font-bold" style={{ color: '#333132' }}>
            Wasper Media Team
          </CardTitle>
          <p className="text-gray-600">Dashboard Access</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value.trim() }))}
                placeholder="Enter your username"
                required
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value.trim() }))}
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
                'Access Dashboard'
              )}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t text-center">
            <p className="text-xs text-gray-500">
              Wasper Media authorized personnel only. All access is monitored.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;