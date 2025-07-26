import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  CreditCard, 
  Activity, 
  Shield, 
  Monitor,
  TrendingUp,
  Calendar,
  RefreshCw,
  LogOut,
  Brain,
  BarChart3,
  UserCheck,
  ArrowUpRight,
  DollarSign,
  Star,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  monthlyRevenue: number;
  totalRevenue: number;
  growthRate?: number;
  tierCounts?: {
    essential: number;
    growth: number;
    impact: number;
  };
  tierBreakdown?: {
    essential: { count: number; revenue: number; vat: number; };
    growth: { count: number; revenue: number; vat: number; };
    impact: { count: number; revenue: number; vat: number; };
  };
}

interface SystemHealth {
  database: string;
  email: string;
  ai: string;
  stripe: string;
  auth: string;
  storage: string;
  responseTime?: string;
}

const WasperAIBusinessDashboard: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [healthLoading, setHealthLoading] = useState(true);
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Auto-logout after 5 minutes of inactivity
  useEffect(() => {
    const handleActivity = () => {
      setLastActivity(Date.now());
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    const checkInactivity = setInterval(() => {
      if (Date.now() - lastActivity > 5 * 60 * 1000) { // 5 minutes
        handleLogout();
      }
    }, 60000); // Check every minute

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
      clearInterval(checkInactivity);
    };
  }, [lastActivity]);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    toast({
      title: 'Session Expired',
      description: 'You have been logged out due to inactivity.',
    });
    setLocation('/admin-login');
  };

  const fetchAdminStats = async () => {
    try {
      setStatsLoading(true);
      const response = await apiRequest('GET', '/api/admin/stats');
      if (response.ok) {
        const data = await response.json();
        setAdminStats(data);
      }
    } catch (error) {
      console.error('Error fetching admin stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchSystemHealth = async () => {
    try {
      setHealthLoading(true);
      const response = await apiRequest('GET', '/api/admin/system-health');
      if (response.ok) {
        const data = await response.json();
        setSystemHealth(data);
      }
    } catch (error) {
      console.error('Error fetching system health:', error);
    } finally {
      setHealthLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      setLocation('/admin-login');
      return;
    }

    fetchAdminStats();
    fetchSystemHealth();

    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchAdminStats();
      fetchSystemHealth();
    }, 30000);

    return () => clearInterval(interval);
  }, [setLocation]);

  const getHealthStatus = () => {
    if (!systemHealth) return 'unknown';
    const systems = [systemHealth.database, systemHealth.ai, systemHealth.auth, systemHealth.storage];
    const healthy = systems.filter(s => s === 'healthy' || s === 'running' || s === 'active').length;
    if (healthy === systems.length) return 'excellent';
    if (healthy >= systems.length * 0.75) return 'good';
    if (healthy >= systems.length * 0.5) return 'fair';
    return 'poor';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold"
                style={{ backgroundColor: '#F5C72E' }}
              >
                W
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Wasper AI Business Dashboard
                </h1>
                <p className="text-sm text-gray-600">
                  AI-Powered Marketing Intelligence Platform
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  fetchAdminStats();
                  fetchSystemHealth();
                }}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Button 
                onClick={handleLogout}
                style={{ backgroundColor: '#333132', color: 'white' }}
                className="hover:opacity-90"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <div className="flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Loading...</span>
                </div>
              ) : (
                <>
                  <div className="text-2xl font-bold">
                    {(adminStats?.tierCounts?.essential || 0) + (adminStats?.tierCounts?.growth || 0) + (adminStats?.tierCounts?.impact || 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">Active businesses</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <div className="flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Loading...</span>
                </div>
              ) : (
                <>
                  <div className="text-2xl font-bold">€{adminStats?.monthlyRevenue?.toLocaleString() || 0}</div>
                  <p className="text-xs text-muted-foreground">Including VAT</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI Interactions</CardTitle>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2,847</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              <Monitor className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {healthLoading ? (
                <div className="flex items-center space-x-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Checking...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${getHealthStatus() === 'excellent' ? 'bg-green-500' : getHealthStatus() === 'good' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                  <span className={`text-sm font-medium ${getHealthStatus() === 'excellent' ? 'text-green-700' : getHealthStatus() === 'good' ? 'text-yellow-700' : 'text-red-700'}`}>
                    {getHealthStatus() === 'excellent' ? 'Excellent' : getHealthStatus() === 'good' ? 'Good' : 'Issues Detected'}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Business Overview Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Revenue by Tier
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Essential Plans */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-blue-800">Essential Plans</span>
                    <Badge variant="secondary">€49/mo</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-blue-600">Clients: {adminStats?.tierBreakdown?.essential?.count || 0}</p>
                    </div>
                    <div>
                      <p className="text-blue-600">Revenue: €{adminStats?.tierBreakdown?.essential?.revenue?.toLocaleString() || 0}</p>
                    </div>
                    <div>
                      <p className="text-blue-600">VAT: €{adminStats?.tierBreakdown?.essential?.vat?.toLocaleString() || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Growth Plans */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-green-800">Growth Plans</span>
                    <Badge variant="secondary">€399+/mo</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-green-600">Clients: {adminStats?.tierBreakdown?.growth?.count || 0}</p>
                    </div>
                    <div>
                      <p className="text-green-600">Revenue: €{adminStats?.tierBreakdown?.growth?.revenue?.toLocaleString() || 0}</p>
                    </div>
                    <div>
                      <p className="text-green-600">VAT: €{adminStats?.tierBreakdown?.growth?.vat?.toLocaleString() || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Impact Plans */}
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-purple-800">Impact Plans</span>
                    <Badge variant="secondary">€899+/mo</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-purple-600">Clients: {adminStats?.tierBreakdown?.impact?.count || 0}</p>
                    </div>
                    <div>
                      <p className="text-purple-600">Revenue: €{adminStats?.tierBreakdown?.impact?.revenue?.toLocaleString() || 0}</p>
                    </div>
                    <div>
                      <p className="text-purple-600">VAT: €{adminStats?.tierBreakdown?.impact?.vat?.toLocaleString() || 0}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Staff Payment Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Staff Payment Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Pakistan Staff Payments */}
                <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-400">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🇵🇰</span>
                      <span className="font-semibold text-green-800">Pakistan Staff</span>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">5 Staff</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-green-600">Monthly Total:</p>
                      <p className="text-lg font-bold text-green-800">₨580,000</p>
                    </div>
                    <div>
                      <p className="text-green-600">Departments:</p>
                      <p className="text-sm text-green-700">Creative, Analytics, Content, Writing</p>
                    </div>
                  </div>
                </div>

                {/* Ireland Staff Payments */}
                <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🇮🇪</span>
                      <span className="font-semibold text-blue-800">Ireland Staff</span>
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">8 Staff</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                    <div>
                      <p className="text-blue-600">Base Salary:</p>
                      <p className="text-lg font-bold text-blue-800">€12,500</p>
                    </div>
                    <div>
                      <p className="text-blue-600">Tax (USC + PRSI):</p>
                      <p className="text-lg font-bold text-blue-800">€2,875</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-blue-200">
                    <div className="flex justify-between items-center">
                      <span className="text-blue-600">Total with Tax:</span>
                      <span className="text-xl font-bold text-blue-800">€15,375</span>
                    </div>
                  </div>
                </div>

                {/* Total Combined Payment */}
                <div className="p-4 bg-yellow-50 rounded-lg border-l-4" style={{ borderLeftColor: '#F5C72E' }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold" style={{ color: '#333132' }}>Total Monthly Payroll</p>
                      <p className="text-sm text-gray-600">Including all taxes and regional payments</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>€40,000</p>
                      <p className="text-xs text-gray-500">Approximate combined</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-5 h-5" />
              Wasper AI System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {healthLoading ? (
              <div className="text-center py-4">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                <span className="text-sm text-gray-600">Checking system health...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm font-medium">Database</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${systemHealth?.database === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`text-sm ${systemHealth?.database === 'healthy' ? 'text-green-600' : 'text-red-600'}`}>
                      {systemHealth?.database === 'healthy' ? 'Healthy' : 'Error'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm font-medium">AI Services</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${systemHealth?.ai === 'running' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                    <span className={`text-sm ${systemHealth?.ai === 'running' ? 'text-green-600' : 'text-yellow-600'}`}>
                      {systemHealth?.ai === 'running' ? 'Running' : 'Limited'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm font-medium">Authentication</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${systemHealth?.auth === 'active' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`text-sm ${systemHealth?.auth === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                      {systemHealth?.auth === 'active' ? 'Active' : 'Error'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm font-medium">Storage</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${systemHealth?.storage === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`text-sm ${systemHealth?.storage === 'healthy' ? 'text-green-600' : 'text-red-600'}`}>
                      {systemHealth?.storage === 'healthy' ? 'Healthy' : 'Error'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WasperAIBusinessDashboard;