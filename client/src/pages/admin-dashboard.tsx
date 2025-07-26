import { useState, useEffect } from 'react';
import { useNavigate } from 'wouter';
import { 
  Shield, 
  RefreshCw, 
  LogOut, 
  Users, 
  Activity, 
  Database, 
  Mail, 
  MessageSquare, 
  Calendar, 
  Camera, 
  BarChart3,
  UserPlus,
  Eye,
  Edit,
  Trash2,
  Download,
  TrendingUp,
  DollarSign,
  Target
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import GamifiedTracker from '@/components/gamified-tracker';

interface UserStats {
  id: number;
  email: string;
  companyName: string;
  plan: string;
  subscriptionStatus: string;
  lastLogin: string;
  createdAt: string;
  integrationAccess: boolean;
}

interface SystemHealth {
  database: string;
  email: string;
  ai: string;
  stripe: string;
  auth: string;
  storage: string;
  apis: string;
}

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  monthlyRevenue: number;
  subscriptionRevenue: number;
  growthRate: number;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // State management
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showSeatManager, setShowSeatManager] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  
  // Data state
  const [users, setUsers] = useState<UserStats[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats>({
    totalUsers: 0,
    activeUsers: 0,
    monthlyRevenue: 0,
    subscriptionRevenue: 0,
    growthRate: 0
  });
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    database: 'checking',
    email: 'checking',
    ai: 'checking',
    stripe: 'checking',
    auth: 'checking',
    storage: 'checking',
    apis: 'checking'
  });

  // Derived state
  const { totalUsers, activeUsers, monthlyRevenue, subscriptionRevenue } = adminStats;

  useEffect(() => {
    loadDashboardData();
    checkSystemHealth();
    
    const interval = setInterval(() => {
      checkSystemHealth();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        apiRequest('GET', '/api/admin/stats'),
        apiRequest('GET', '/api/admin/users')
      ]);

      if (statsRes.ok && usersRes.ok) {
        const stats = await statsRes.json();
        const userData = await usersRes.json();
        
        setAdminStats(stats);
        setUsers(userData);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast({
        title: "Error Loading Data",
        description: "Failed to load dashboard information",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const checkSystemHealth = async () => {
    try {
      const response = await apiRequest('GET', '/api/admin/system-health');
      if (response.ok) {
        const health = await response.json();
        setSystemHealth(health);
      }
    } catch (error) {
      console.error('System health check failed:', error);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await Promise.all([loadDashboardData(), checkSystemHealth()]);
    setRefreshing(false);
    toast({
      title: "Data Refreshed",
      description: "Dashboard data has been updated"
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin-login');
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    // Add user logic here
    setShowAddUser(false);
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': 
      case 'running': 
      case 'active': 
        return 'bg-green-100 text-green-800 border-green-200';
      case 'warning': 
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'error': 
      case 'failed': 
      case 'not_configured': 
        return 'bg-red-100 text-red-800 border-red-200';
      default: 
        return 'bg-gray-100 text-gray-800 border-gray-200';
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
                <div className="w-8 h-8 flex items-center justify-center text-green-600 font-bold text-xl">€</div>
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
                  <p className="text-2xl font-bold text-gray-900">{totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0}%</p>
                  <p className="text-xs text-blue-600">User engagement</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="w-8 h-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Growth Rate</p>
                  <p className="text-2xl font-bold text-gray-900">+12%</p>
                  <p className="text-xs text-purple-600">30-day average</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Health */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>System Health Status</CardTitle>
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
                <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 font-bold text-xl">€</div>
                <Badge className={getHealthColor(systemHealth.stripe)}>
                  Payments: {systemHealth.stripe}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="wasper-ai" style={{ backgroundColor: activeTab === 'wasper-ai' ? '#F5C72E' : '', color: activeTab === 'wasper-ai' ? '#333132' : '' }}>Wasper AI</TabsTrigger>
            <TabsTrigger value="revenue">Revenue & Costs</TabsTrigger>
            <TabsTrigger value="staff">Wasper Media Staff</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                  <h3 className="text-lg font-semibold mb-2">Wasper AI</h3>
                  <p className="text-gray-600 text-sm mb-4">AI Marketing Platform Operations</p>
                  <Button 
                    onClick={() => setActiveTab('wasper-ai')}
                    className="w-full"
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  >
                    Access Dashboard
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                  <h3 className="text-lg font-semibold mb-2">Growth Inquiries</h3>
                  <p className="text-gray-600 text-sm mb-4">Consultation bookings & leads</p>
                  <Button 
                    className="w-full" 
                    variant="outline"
                  >
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <Camera className="w-12 h-12 mx-auto mb-4 text-purple-600" />
                  <h3 className="text-lg font-semibold mb-2">Impact Shoots</h3>
                  <p className="text-gray-600 text-sm mb-4">Photography & video schedules</p>
                  <Button 
                    className="w-full" 
                    variant="outline"
                  >
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 text-green-600" />
                  <h3 className="text-lg font-semibold mb-2">Business Intel</h3>
                  <p className="text-gray-600 text-sm mb-4">Cross-platform analytics</p>
                  <Button 
                    className="w-full" 
                    variant="outline"
                  >
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="wasper-ai">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Wasper AI Business Dashboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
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
                            <Button style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                              <UserPlus className="w-4 h-4 mr-2" />
                              Add User
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="border-b">
                                  <th className="text-left p-2">User</th>
                                  <th className="text-left p-2">Plan</th>
                                  <th className="text-left p-2">Status</th>
                                  <th className="text-left p-2">Last Login</th>
                                  <th className="text-left p-2">Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {users.map((user) => (
                                  <tr key={user.id} className="border-b">
                                    <td className="p-2">
                                      <div>
                                        <div className="font-medium">{user.companyName}</div>
                                        <div className="text-sm text-gray-500">{user.email}</div>
                                      </div>
                                    </td>
                                    <td className="p-2">
                                      <Badge className={getPlanColor(user.plan)}>
                                        {user.plan}
                                      </Badge>
                                    </td>
                                    <td className="p-2">
                                      <Badge variant={user.subscriptionStatus === 'active' ? 'default' : 'secondary'}>
                                        {user.subscriptionStatus}
                                      </Badge>
                                    </td>
                                    <td className="p-2 text-sm text-gray-600">
                                      {new Date(user.lastLogin).toLocaleDateString()}
                                    </td>
                                    <td className="p-2">
                                      <div className="flex gap-2">
                                        <Button variant="outline" size="sm">
                                          <Eye className="w-4 h-4" />
                                        </Button>
                                        <Button variant="outline" size="sm">
                                          <Edit className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="analytics">
                      <Card>
                        <CardHeader>
                          <CardTitle>Analytics Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-600">Analytics dashboard coming soon...</p>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="revenue">
                      <Card>
                        <CardHeader>
                          <CardTitle>Revenue Tracking</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-600">Revenue analytics coming soon...</p>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="system">
                      <Card>
                        <CardHeader>
                          <CardTitle>System Logs</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-600">System monitoring coming soon...</p>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="revenue">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  Revenue & Costs Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">€{subscriptionRevenue.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Monthly Revenue</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-blue-600">{activeUsers}</div>
                      <div className="text-sm text-gray-600">Active Subscriptions</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-purple-600">€{Math.round(subscriptionRevenue / Math.max(activeUsers, 1))}</div>
                      <div className="text-sm text-gray-600">Avg. Revenue Per User</div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="staff">
            <Card>
              <CardHeader>
                <CardTitle>Wasper Media Staff - 13 Departments</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const [staffActiveTab, setStaffActiveTab] = useState('overview');
                  
                  return (
                    <div className="space-y-6">
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2 p-1 bg-gray-100 rounded-lg">
                          {[
                            { value: 'overview', label: 'Staff Overview' },
                            { value: 'activity', label: 'Activity Logs' },
                            { value: 'invoicing', label: 'Invoicing' },
                            { value: 'management', label: 'Management' },
                            { value: 'collaboration', label: 'Collaboration', icon: <Target className="w-4 h-4" /> }
                          ].map(tab => (
                            <button 
                              key={tab.value}
                              onClick={() => setStaffActiveTab(tab.value)}
                              className={`px-3 py-2 text-sm rounded-md flex items-center gap-1 ${
                                staffActiveTab === tab.value 
                                  ? 'bg-white border border-gray-200' 
                                  : 'hover:bg-gray-50'
                              }`}
                              style={tab.value === 'collaboration' ? { backgroundColor: '#F5C72E', color: '#333132' } : {}}
                            >
                              {tab.icon}
                              {tab.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {staffActiveTab === 'overview' && (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                          {[
                            'Account Management',
                            'Social Media',
                            'Creative Design',
                            'Video Production',
                            'Post Production',
                            'SEO',
                            'Lead Generation',
                            'Content Creation',
                            'Analytics',
                            'Caption Writing',
                            'Irish Insider Writing',
                            'Irish Insider Publishing',
                            'Business Intelligence'
                          ].map((dept, index) => (
                            <Card key={index} className="border-yellow-200 hover:border-yellow-300 transition-colors">
                              <CardContent className="p-4 text-center">
                                <div className="text-sm font-medium text-yellow-700">
                                  {dept}
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}

                      {staffActiveTab === 'activity' && (
                        <Card>
                          <CardContent className="p-6 text-center">
                            <h3 className="text-lg font-medium mb-2">Activity Logs</h3>
                            <p className="text-gray-500">Staff activity tracking coming soon...</p>
                          </CardContent>
                        </Card>
                      )}

                      {staffActiveTab === 'invoicing' && (
                        <Card>
                          <CardContent className="p-6 text-center">
                            <h3 className="text-lg font-medium mb-2">Invoicing</h3>
                            <p className="text-gray-500">Staff invoicing system coming soon...</p>
                          </CardContent>
                        </Card>
                      )}

                      {staffActiveTab === 'management' && (
                        <Card>
                          <CardContent className="p-6 text-center">
                            <h3 className="text-lg font-medium mb-2">Management</h3>
                            <p className="text-gray-500">Staff management tools coming soon...</p>
                          </CardContent>
                        </Card>
                      )}

                      {staffActiveTab === 'collaboration' && (
                        <GamifiedTracker userRole="Admin" userDepartment="Business Intelligence" />
                      )}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;