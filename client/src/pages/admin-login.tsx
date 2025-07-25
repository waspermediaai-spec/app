import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { Shield, Eye, EyeOff } from 'lucide-react';

const AdminLogin = () => {
  const [, setLocation] = useLocation();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First try admin login
      const adminResponse = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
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
      const staffResponse = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      if (staffResponse.ok) {
        const staffData = await staffResponse.json();
        localStorage.setItem('staff_token', staffData.token);
        localStorage.setItem('staff_user', JSON.stringify(staffData.staff));
        
        toast({
          title: 'Staff Login Successful',
          description: `Welcome back, ${staffData.staff.name}!`,
        });

        setLocation('/staff-dashboard');
        return;
      }

      // Both logins failed
      const staffError = await staffResponse.json();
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
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold" style={{ color: '#333132' }}>
            Wasper Media Team
          </CardTitle>
          <p className="text-gray-600">Admin & Staff Dashboard Access</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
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
                'Access Dashboard'
              )}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t">
            <div className="text-center text-sm text-gray-600 mb-4">
              <strong>Admin Access:</strong>
            </div>
            <div className="grid grid-cols-1 gap-1 text-xs text-gray-500 mb-4">
              <div>• admin / password (Master Dashboard)</div>
              <div>• wasper / wasper2025 (Production Access)</div>
            </div>
            
            <div className="text-center text-sm text-gray-600 mb-4">
              <strong>Staff Access:</strong>
            </div>
            <div className="grid grid-cols-1 gap-1 text-xs text-gray-500">
              <div>• sarah.connor / sarah2025 (Marketing Manager)</div>
              <div>• john.smith / john2025 (Content Specialist)</div>
              <div>• emma.watson / emma2025 (Social Media Manager)</div>
              <div>• michael.brown / michael2025 (Analytics Specialist)</div>
              <div>• lisa.jones / lisa2025 (Client Success Manager)</div>
            </div>

            <div className="mt-4 pt-4 border-t text-center">
              <p className="text-xs text-gray-500">
                Wasper Media authorized personnel only. All access is monitored.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;