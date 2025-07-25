import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  DollarSign, 
  Activity, 
  AlertTriangle,
  TrendingUp,
  Calendar,
  Mail,
  Database,
  Shield,
  LogOut,
  RefreshCw,
  Eye,
  UserCheck,
  Clock,
  BarChart3,
  MessageSquare,
  Download,
  Settings
} from 'lucide-react';

interface UserStats {
  id: number;
  email: string;
  name: string;
  businessName: string;
  subscriptionTier: string;
  subscriptionStatus: string;
  lastLogin: string;
  createdAt: string;
  totalLogins: number;
  lastActivity: string;
  planValue: number;
}

interface SystemHealth {
  database: 'healthy' | 'warning' | 'error';
  email: 'healthy' | 'warning' | 'error';
  ai: 'healthy' | 'warning' | 'error';
  stripe: 'healthy' | 'warning' | 'error';
}

const AdminDashboard = () => {
  const [users, setUsers] = useState<UserStats[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    database: 'healthy',
    email: 'healthy', 
    ai: 'healthy',
    stripe: 'healthy'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  // Calculate summary stats
  const totalUsers = users.length;
  const activeUsers = users.filter(u => {
    const lastActivity = new Date(u.lastActivity);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return lastActivity > sevenDaysAgo;
  }).length;
  
  const subscriptionRevenue = users.reduce((total, user) => {
    if (user.subscriptionStatus === 'active') {
      return total + user.planValue;
    }
    return total;
  }, 0);

  const planBreakdown = users.reduce((acc, user) => {
    const plan = user.subscriptionTier;
    acc[plan] = (acc[plan] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  useEffect(() => {
    // Check admin authentication
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      window.location.href = '/admin-login';
      return;
    }

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/dashboard-stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
        setSystemHealth(data.systemHealth);
      } else {
        toast({
          title: "Data Load Failed",
          description: "Unable to fetch dashboard statistics",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Connection Error", 
        description: "Unable to connect to admin API",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
    toast({
      title: "Data Refreshed",
      description: "Dashboard statistics updated successfully",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin-login';
  };

  const exportUserData = () => {
    const csvData = users.map(user => ({
      Email: user.email,
      Name: user.name,
      Business: user.businessName,
      Plan: user.subscriptionTier,
      Status: user.subscriptionStatus,
      'Last Login': user.lastLogin,
      'Created': user.createdAt,
      'Plan Value': user.planValue
    }));

    const csv = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wasper-users-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'free': return 'bg-gray-100 text-gray-800';
      case 'essentials': return 'bg-blue-100 text-blue-800';
      case 'growth': return 'bg-green-100 text-green-800';
      case 'impact': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading master dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold" style={{ color: '#333132' }}>
                  Wasper.ai Master Dashboard
                </h1>
                <p className="text-sm text-gray-600">Company Overview & Analytics</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={refreshData}
                disabled={refreshing}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="w-8 h-8" style={{ color: '#F5C72E' }} />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{totalUsers}</p>
                  <p className="text-xs text-gray-500">{activeUsers} active this week</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">€{subscriptionRevenue.toLocaleString()}</p>
                  <p className="text-xs text-green-600">From active subscriptions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Activity className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Rate</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0}%
                  </p>
                  <p className="text-xs text-blue-600">Weekly activity</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="w-8 h-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Growth</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {users.filter(u => {
                      const created = new Date(u.createdAt);
                      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
                      return created > thirtyDaysAgo;
                    }).length}
                  </p>
                  <p className="text-xs text-purple-600">New users this month</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <Database className="w-8 h-8 mx-auto mb-2" />
                <Badge className={getHealthColor(systemHealth.database)}>
                  Database: {systemHealth.database}
                </Badge>
              </div>
              <div className="text-center">
                <Mail className="w-8 h-8 mx-auto mb-2" />
                <Badge className={getHealthColor(systemHealth.email)}>
                  Email: {systemHealth.email}
                </Badge>
              </div>
              <div className="text-center">
                <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                <Badge className={getHealthColor(systemHealth.ai)}>
                  AI: {systemHealth.ai}
                </Badge>
              </div>
              <div className="text-center">
                <DollarSign className="w-8 h-8 mx-auto mb-2" />
                <Badge className={getHealthColor(systemHealth.stripe)}>
                  Payments: {systemHealth.stripe}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="system">System Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>User Management</CardTitle>
                  <Button onClick={exportUserData} variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                            <p className="text-xs text-gray-500">{user.businessName}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <Badge className={getPlanColor(user.subscriptionTier)}>
                            {user.subscriptionTier}
                          </Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            €{user.planValue}/mo
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {user.subscriptionStatus === 'active' ? '🟢' : '🔴'} 
                            {user.subscriptionStatus}
                          </p>
                          <p className="text-xs text-gray-500">
                            Last: {new Date(user.lastActivity).toLocaleDateString()}
                          </p>
                        </div>
                        
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Plan Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(planBreakdown).map(([plan, count]) => (
                      <div key={plan} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge className={getPlanColor(plan)}>
                            {plan}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <span className="font-medium">{count} users</span>
                          <p className="text-xs text-gray-500">
                            {Math.round((count / totalUsers) * 100)}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {users
                      .sort((a, b) => new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime())
                      .slice(0, 5)
                      .map((user) => (
                        <div key={user.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.businessName}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm">
                              {new Date(user.lastActivity).toLocaleDateString()}
                            </p>
                            <Badge className={getPlanColor(user.subscriptionTier)} variant="outline">
                              {user.subscriptionTier}
                            </Badge>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="revenue">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-green-50 rounded-lg">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <p className="text-2xl font-bold text-green-600">
                      €{subscriptionRevenue.toLocaleString()}
                    </p>
                    <p className="text-sm text-green-700">Monthly Recurring Revenue</p>
                  </div>
                  
                  <div className="text-center p-6 bg-blue-50 rounded-lg">
                    <Users className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <p className="text-2xl font-bold text-blue-600">
                      {users.filter(u => u.subscriptionStatus === 'active').length}
                    </p>
                    <p className="text-sm text-blue-700">Active Subscribers</p>
                  </div>
                  
                  <div className="text-center p-6 bg-purple-50 rounded-lg">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                    <p className="text-2xl font-bold text-purple-600">
                      €{users.filter(u => u.subscriptionStatus === 'active').length > 0 
                        ? Math.round(subscriptionRevenue / users.filter(u => u.subscriptionStatus === 'active').length)
                        : 0}
                    </p>
                    <p className="text-sm text-purple-700">Average Revenue Per User</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system">
            <Card>
              <CardHeader>
                <CardTitle>System Diagnostics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="font-medium text-green-800">Database Connection: Healthy</p>
                    </div>
                    <p className="text-sm text-green-700 mt-1">All database operations running normally</p>
                  </div>
                  
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="font-medium text-green-800">Email System: Operational</p>
                    </div>
                    <p className="text-sm text-green-700 mt-1">SendGrid integration active and sending emails</p>
                  </div>

                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="font-medium text-green-800">AI Services: Running</p>
                    </div>
                    <p className="text-sm text-green-700 mt-1">OpenAI API responding normally</p>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <p className="font-medium text-blue-800">Payment System: Monitoring</p>
                    </div>
                    <p className="text-sm text-blue-700 mt-1">Stripe integration active - monitoring transactions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;