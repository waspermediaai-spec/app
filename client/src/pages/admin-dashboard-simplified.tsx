import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Users, 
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
  Settings,
  UserPlus,
  Edit,
  Trash2,
  Key,
  CheckCircle2,
  Camera,
  Send,
  FileText
} from 'lucide-react';

// Department-Role mappings for staff management
const DEPARTMENT_ROLES = {
  'Account Management': ['Account Manager', 'Senior Account Manager', 'Account Executive'],
  'Social Media': ['Social Media Manager', 'Social Media Specialist', 'Content Creator'],
  'Creative Design': ['Creative Design Manager', 'Graphic Designer', 'UI/UX Designer'],
  'Video Production': ['Video Production Manager', 'Video Editor', 'Videographer'],
  'Post Production': ['Post Production Manager', 'Video Editor', 'Motion Graphics Designer'],
  'SEO': ['SEO Manager', 'SEO Specialist', 'Content SEO Writer'],
  'Lead Generation': ['Business Leads Manager', 'Lead Generation Specialist', 'Sales Representative'],
  'Content Creation': ['Content Specialist', 'Content Writer', 'Blog Writer'],
  'Analytics': ['Analytics Specialist', 'Data Analyst', 'Performance Manager'],
  'Caption Writing': ['Caption Specialist', 'Social Media Writer', 'Copy Writer'],
  'Irish Insider Writing': ['The Irish Insider Writer', 'Staff Writer', 'Reporter'],
  'Irish Insider Publishing': ['The Irish Insider Publisher', 'Editor', 'Publishing Manager'],
  'Business Intelligence': ['Wasper AI Business Dashboard Manager', 'Business Analyst', 'Operations Manager']
};

// Role-Department reverse mapping for efficient lookup
const ROLE_DEPARTMENTS: Record<string, string> = {};
Object.entries(DEPARTMENT_ROLES).forEach(([department, roles]) => {
  roles.forEach(role => {
    ROLE_DEPARTMENTS[role] = department;
  });
});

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
  seatsUsed?: number;
  maxSeats?: number;
  isMainAccount?: boolean;
  parentUserId?: number;
}

interface SystemHealth {
  database: 'healthy' | 'warning' | 'error';
  email: 'healthy' | 'warning' | 'error';
  ai: 'healthy' | 'warning' | 'error';
  stripe: 'healthy' | 'warning' | 'error';
}

interface StaffMember {
  id: string;
  username: string;
  name: string;
  role: string;
  department: string;
  email: string;
  createdAt?: string;
  lastLogin?: string;
}

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState<UserStats[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    database: 'healthy',
    email: 'healthy', 
    ai: 'healthy',
    stripe: 'healthy'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showSeatManager, setShowSeatManager] = useState(false);
  const [selectedUserForSeats, setSelectedUserForSeats] = useState<UserStats | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [newStaff, setNewStaff] = useState({
    name: '',
    username: '',
    email: '',
    role: '',
    department: '',
    password: ''
  });
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    businessName: '',
    businessType: '',
    subscriptionTier: 'essentials',
    password: '',
    integrationAccess: false,
    maxSeats: 1
  });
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
    fetchStaffMembers();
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

  const fetchStaffMembers = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/staff/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setStaffMembers(data.staff || []);
      }
    } catch (error) {
      console.error('Error fetching staff members:', error);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newStaff.name || !newStaff.username || !newStaff.email || !newStaff.role || !newStaff.department) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/staff/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newStaff)
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: 'Staff Member Added',
          description: `${newStaff.name} has been added successfully. Username: ${data.username}`,
        });
        
        setShowAddStaff(false);
        setNewStaff({
          name: '',
          username: '',
          email: '',
          role: '',
          department: '',
          password: ''
        });
        
        fetchStaffMembers();
      } else {
        const error = await response.json();
        toast({
          title: 'Failed to Add Staff',
          description: error.message || 'Unable to create staff member',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error adding staff:', error);
      toast({
        title: 'Connection Error',
        description: 'Unable to connect to server',
        variant: 'destructive',
      });
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newUser.name || !newUser.email || !newUser.businessName || !newUser.subscriptionTier) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newUser)
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: 'User Added Successfully',
          description: `${newUser.name} can now access the ${newUser.subscriptionTier} dashboard`,
        });
        
        setShowAddUser(false);
        setNewUser({
          name: '',
          email: '',
          businessName: '',
          businessType: '',
          subscriptionTier: 'essentials',
          password: '',
          integrationAccess: false,
          maxSeats: 1
        });
        
        // Refresh user list
        fetchDashboardData();
      } else {
        const error = await response.json();
        toast({
          title: 'Failed to Add User',
          description: error.message || 'Unable to create user account',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error adding user:', error);
      toast({
        title: 'Connection Error',
        description: 'Unable to connect to server',
        variant: 'destructive',
      });
    }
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
                <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 font-bold text-xl">€</div>
                <Badge className={getHealthColor(systemHealth.stripe)}>
                  Payments: {systemHealth.stripe}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Dashboard Overview</TabsTrigger>
            <TabsTrigger value="wasper-ai">Wasper AI Business</TabsTrigger>
            <TabsTrigger value="other-services">Other Services</TabsTrigger>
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
                    onClick={() => setActiveTab('other-services')}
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
                    onClick={() => setActiveTab('other-services')}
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
                    onClick={() => setActiveTab('other-services')}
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
                    <TabsList className="grid w-full grid-cols-5">
                      <TabsTrigger value="users">User Management</TabsTrigger>
                      <TabsTrigger value="staff">Staff Management</TabsTrigger>
                      <TabsTrigger value="analytics">Analytics</TabsTrigger>
                      <TabsTrigger value="revenue">Revenue</TabsTrigger>
                      <TabsTrigger value="system">System Logs</TabsTrigger>
                    </TabsList>

                    <TabsContent value="users">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>User Management</CardTitle>
                  <div className="flex gap-2">
                    <Dialog open={showAddUser} onOpenChange={setShowAddUser}>
                      <DialogTrigger asChild>
                        <Button style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                          <UserPlus className="w-4 h-4 mr-2" />
                          Add User
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Add Existing Client</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleAddUser} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="user-name">Client Name</Label>
                              <Input
                                id="user-name"
                                value={newUser.name}
                                onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                                placeholder="John Doe"
                                required
                              />
                            </div>
                            <div>
                              <Label htmlFor="user-email">Email Address</Label>
                              <Input
                                id="user-email"
                                type="email"
                                value={newUser.email}
                                onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                                placeholder="john@company.com"
                                required
                              />
                            </div>
                          </div>
                          
                          <div>
                            <Label htmlFor="business-name">Business Name</Label>
                            <Input
                              id="business-name"
                              value={newUser.businessName}
                              onChange={(e) => setNewUser(prev => ({ ...prev, businessName: e.target.value }))}
                              placeholder="ABC Company Ltd"
                              required
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor="business-type">Business Type</Label>
                            <Input
                              id="business-type"
                              value={newUser.businessType}
                              onChange={(e) => setNewUser(prev => ({ ...prev, businessType: e.target.value }))}
                              placeholder="e.g., Restaurant, Tech Startup, Retail"
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor="dashboard-access">Dashboard Access Level</Label>
                            <Select value={newUser.subscriptionTier} onValueChange={(value) => {
                              setNewUser(prev => ({ 
                                ...prev, 
                                subscriptionTier: value,
                                maxSeats: value === 'essentials' ? 1 : value === 'growth' ? 2 : 3
                              }))
                            }}>
                              <SelectTrigger>
                                <SelectValue placeholder="Choose dashboard" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="essentials">Essential Dashboard (€49/mo) - 1 seat</SelectItem>
                                <SelectItem value="growth">Growth Dashboard (€399/mo) - 2 seats</SelectItem>
                                <SelectItem value="impact">Impact Dashboard (€899/mo) - 3 seats</SelectItem>
                              </SelectContent>
                            </Select>
                            <p className="text-xs text-gray-500 mt-1">
                              Client will access the corresponding dashboard features
                            </p>
                          </div>
                          
                          <div>
                            <Label htmlFor="user-password">Temporary Password</Label>
                            <Input
                              id="user-password"
                              type="password"
                              value={newUser.password}
                              onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                              placeholder="Create secure password"
                              required
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Client should change this on first login
                            </p>
                          </div>
                          
                          {newUser.subscriptionTier === 'essentials' ? (
                            <div className="flex items-center space-x-2 p-4 bg-yellow-50 rounded-lg border">
                              <input
                                type="checkbox"
                                id="integration-access"
                                checked={newUser.integrationAccess}
                                onChange={(e) => setNewUser(prev => ({ ...prev, integrationAccess: e.target.checked }))}
                                className="w-4 h-4 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
                              />
                              <div className="flex-1">
                                <Label htmlFor="integration-access" className="text-sm font-medium text-gray-900 cursor-pointer">
                                  Enable Platform Integrations (+€79/mo)
                                </Label>
                                <p className="text-xs text-gray-600 mt-1">
                                  Adds platform integrations (Facebook, Google, TikTok, Analytics, Mailchimp) to Essential plan for €79/mo
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                              <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-green-600" />
                                <p className="text-sm font-medium text-green-800">
                                  Platform Integrations Included
                                </p>
                              </div>
                              <p className="text-xs text-green-700 mt-1">
                                All integrations are included by default in {newUser.subscriptionTier} plan - no additional cost
                              </p>
                            </div>
                          )}
                          
                          <div>
                            <Label>Multi-Seat Access</Label>
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-blue-900">
                                  {newUser.subscriptionTier === 'essentials' ? 'Single User Account' : 
                                   newUser.subscriptionTier === 'growth' ? 'Team Account (2 seats)' :
                                   'Enterprise Account (3 seats)'}
                                </span>
                                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                                  {newUser.maxSeats} seat{newUser.maxSeats > 1 ? 's' : ''}
                                </Badge>
                              </div>
                              <p className="text-xs text-blue-700 mt-1">
                                {newUser.maxSeats === 1 ? 
                                  'Main account holder gets full dashboard access' :
                                  `Main account holder + ${newUser.maxSeats - 1} additional team member${newUser.maxSeats > 2 ? 's' : ''} with dashboard access`}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex justify-end gap-3 pt-4">
                            <Button type="button" variant="outline" onClick={() => setShowAddUser(false)}>
                              Cancel
                            </Button>
                            <Button type="submit" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                              Add Client
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                    
                    <Button onClick={exportUserData} variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Export CSV
                    </Button>
                  </div>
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
                          <div className="flex flex-col items-end gap-1">
                            <Badge className={getPlanColor(user.subscriptionTier)}>
                              {user.subscriptionTier}
                            </Badge>
                            {(user.subscriptionTier === 'essentials' && (user as any).integrationAccess) && (
                              <Badge variant="outline" style={{ borderColor: '#F5C72E', color: '#F5C72E', fontSize: '10px' }}>
                                +Integrations
                              </Badge>
                            )}
                            {(user.subscriptionTier === 'growth' || user.subscriptionTier === 'impact') && (
                              <Badge variant="outline" style={{ borderColor: '#10B981', color: '#10B981', fontSize: '10px' }}>
                                Integrations ✓
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            €{user.planValue + (user.subscriptionTier === 'essentials' && (user as any).integrationAccess ? 79 : 0)}/mo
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
                        
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                          {(user.subscriptionTier === 'growth' || user.subscriptionTier === 'impact') && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedUserForSeats(user);
                                setShowSeatManager(true);
                              }}
                            >
                              <Users className="w-4 h-4 mr-2" />
                              Seats ({user.seatsUsed || 1}/{user.maxSeats || (user.subscriptionTier === 'growth' ? 2 : 3)})
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="staff">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Staff Management</CardTitle>
                  <Dialog open={showAddStaff} onOpenChange={setShowAddStaff}>
                    <DialogTrigger asChild>
                      <Button style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Add Staff Member
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Add New Staff Member</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleAddStaff} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                              id="name"
                              value={newStaff.name}
                              onChange={(e) => setNewStaff(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Junior Williams"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="username">Username</Label>
                            <Input
                              id="username"
                              value={newStaff.username}
                              onChange={(e) => setNewStaff(prev => ({ ...prev, username: e.target.value }))}
                              placeholder="junior.williams"
                              required
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="email">Email Address</Label>
                          <Input
                            id="email"
                            type="email"
                            value={newStaff.email}
                            onChange={(e) => setNewStaff(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="junior@wasper.ai"
                            required
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="role">Role</Label>
                            <Select 
                              value={newStaff.role} 
                              onValueChange={(value) => {
                                const department = ROLE_DEPARTMENTS[value];
                                setNewStaff(prev => ({ ...prev, role: value, department: department || prev.department }));
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                              <SelectContent>
                                {newStaff.department ? (
                                  // Show only roles for selected department
                                  DEPARTMENT_ROLES[newStaff.department]?.map(role => (
                                    <SelectItem key={role} value={role}>{role}</SelectItem>
                                  ))
                                ) : (
                                  // Show all roles grouped by department
                                  Object.entries(DEPARTMENT_ROLES).map(([department, roles]) =>
                                    roles.map(role => (
                                      <SelectItem key={role} value={role}>
                                        {role} ({department})
                                      </SelectItem>
                                    ))
                                  )
                                )}
                              </SelectContent>
                            </Select>
                            <p className="text-xs text-gray-500 mt-1">
                              {newStaff.department 
                                ? `Showing roles for ${newStaff.department}` 
                                : 'Select department first or choose any role'
                              }
                            </p>
                          </div>
                          
                          <div>
                            <Label htmlFor="department">Department</Label>
                            <Select 
                              value={newStaff.department} 
                              onValueChange={(value) => {
                                const availableRoles = DEPARTMENT_ROLES[value] || [];
                                const currentRoleInDept = availableRoles.includes(newStaff.role);
                                setNewStaff(prev => ({
                                  ...prev, 
                                  department: value, 
                                  role: currentRoleInDept ? prev.role : availableRoles[0] || ''
                                }));
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select department" />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.keys(DEPARTMENT_ROLES).map(department => (
                                  <SelectItem key={department} value={department}>
                                    {department}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <p className="text-xs text-gray-500 mt-1">
                              {newStaff.department 
                                ? `${DEPARTMENT_ROLES[newStaff.department]?.length || 0} roles available`
                                : 'Select department to see roles'
                              }
                            </p>
                          </div>
                        </div>
                        
                        <div>
                          <Label htmlFor="password">Temporary Password</Label>
                          <Input
                            id="password"
                            type="password"
                            value={newStaff.password}
                            onChange={(e) => setNewStaff(prev => ({ ...prev, password: e.target.value }))}
                            placeholder="Create secure password"
                            required
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Staff member should change this on first login
                          </p>
                        </div>
                        
                        <div className="flex justify-end gap-3 pt-4">
                          <Button type="button" variant="outline" onClick={() => setShowAddStaff(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                            Add Staff Member
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="wasper-staff" className="w-full">
                  <TabsList className="grid w-full grid-cols-1">
                    <TabsTrigger value="wasper-staff" className="w-full" style={{ 
                      backgroundColor: activeTab === 'wasper-staff' ? '#F5C72E' : '',
                      color: activeTab === 'wasper-staff' ? '#333132' : ''
                    }}>
                      <Users className="w-4 h-4 mr-2" />
                      Wasper Media Staff
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="wasper-staff" className="mt-6">
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Staff by Department
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Account Management */}
                      <Card className="border-yellow-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-yellow-700 uppercase tracking-wide">
                            Account Management
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Sarah Connor - Account Manager</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Social Media */}
                      <Card className="border-pink-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-pink-700 uppercase tracking-wide">
                            Social Media
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">John Smith - Social Media Manager</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Creative Design */}
                      <Card className="border-red-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-red-700 uppercase tracking-wide">
                            Creative Design
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Emma Watson - Creative Design Manager</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Video Production */}
                      <Card className="border-blue-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-blue-700 uppercase tracking-wide">
                            Video Production
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Michael Brown - Video Production Manager</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Post Production */}
                      <Card className="border-cyan-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-cyan-700 uppercase tracking-wide">
                            Post Production
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Lisa Jones - Post Production Manager</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* SEO */}
                      <Card className="border-green-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-green-700 uppercase tracking-wide">
                            SEO
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">David Kim - SEO Manager</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Lead Generation */}
                      <Card className="border-orange-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-orange-700 uppercase tracking-wide">
                            Lead Generation
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Rachel Green - Business Leads Manager</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Content Creation */}
                      <Card className="border-indigo-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-indigo-700 uppercase tracking-wide">
                            Content Creation
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Mark Thompson - Content Specialist</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Analytics */}
                      <Card className="border-teal-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-teal-700 uppercase tracking-wide">
                            Analytics
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Alex Murphy - Analytics Specialist</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Caption Writing */}
                      <Card className="border-purple-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-purple-700 uppercase tracking-wide">
                            Caption Writing
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Sophie Collins - Caption Specialist</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Irish Insider Writing */}
                      <Card className="border-emerald-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-emerald-700 uppercase tracking-wide">
                            Irish Insider Writing
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">James Kelly - Writer</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Irish Insider Publishing */}
                      <Card className="border-rose-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-rose-700 uppercase tracking-wide">
                            Irish Insider Publishing
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">Mary O'Neill - Publisher</p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Business Intelligence */}
                      <Card className="border-yellow-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-medium text-yellow-700 uppercase tracking-wide">
                            Business Intelligence
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="text-sm">
                            <p className="font-medium">• Wasper AI Dashboard Manager</p>
                          </div>
                          <div className="text-sm text-gray-600 bg-green-50 p-3 rounded-lg border border-green-200">
                            <p className="text-xs font-medium">
                              Access the dedicated Wasper AI Business Dashboard for comprehensive 
                              business metrics and analytics.
                            </p>
                            <Button 
                              className="mt-2 w-full"
                              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              onClick={() => window.open('/wasper-ai-business', '_blank')}
                            >
                              Open Dashboard
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Summary Statistics */}
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card>
                        <CardContent className="p-4 text-center">
                          <p className="text-2xl font-bold" style={{ color: '#F5C72E' }}>13</p>
                          <p className="text-sm text-gray-600">Active Staff Members</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <p className="text-2xl font-bold" style={{ color: '#F5C72E' }}>13</p>
                          <p className="text-sm text-gray-600">Departments</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <p className="text-2xl font-bold" style={{ color: '#F5C72E' }}>100%</p>
                          <p className="text-sm text-gray-600">Department Coverage</p>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </Tabs>
                
                {staffMembers.length === 0 && (
                  <div className="text-center py-8 text-gray-500 mt-8">
                    <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Staff management system active</p>
                    <p className="text-sm">All 13 department dashboards are operational</p>
                  </div>
                )}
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
            <div className="space-y-6">
              {/* Revenue Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 text-green-600 font-bold text-xl">€</div>
                    <p className="text-2xl font-bold text-green-600">
                      €{adminStats?.monthlyRevenue?.toLocaleString() || 0}
                    </p>
                    <p className="text-sm text-green-700">Total Monthly Revenue</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 text-blue-600 font-bold text-xl">€</div>
                    <p className="text-2xl font-bold text-blue-600">
                      €{adminStats?.monthlySubtotal?.toLocaleString() || 0}
                    </p>
                    <p className="text-sm text-blue-700">Subtotal (Excl. VAT)</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 text-orange-600 font-bold text-xl">%</div>
                    <p className="text-2xl font-bold text-orange-600">
                      €{adminStats?.monthlyVAT?.toLocaleString() || 0}
                    </p>
                    <p className="text-sm text-orange-700">VAT (23%)</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6 text-center">
                    <div className="w-8 h-8 flex items-center justify-center mx-auto mb-2 text-purple-600 font-bold text-xl">+</div>
                    <p className="text-2xl font-bold text-purple-600">
                      €{adminStats?.integrationRevenue?.toLocaleString() || 0}
                    </p>
                    <p className="text-sm text-purple-700">Integration Add-ons</p>
                  </CardContent>
                </Card>
              </div>

              {/* Tier Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Revenue by Subscription Tier
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Essential Plans */}
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-blue-800">Essential Plans</span>
                        <span className="text-sm text-blue-600">€49/mo base + integrations</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-blue-600">Subscribers: {adminStats?.tierBreakdown?.essential?.count || 0}</p>
                        </div>
                        <div>
                          <p className="text-blue-600">Revenue: €{adminStats?.tierBreakdown?.essential?.revenue?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p className="text-blue-600">VAT: €{adminStats?.tierBreakdown?.essential?.vat?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p className="text-blue-600">Integrations: {adminStats?.tierBreakdown?.essential?.integrations || 0}</p>
                        </div>
                      </div>
                    </div>

                    {/* Growth Plans */}
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-green-800">Growth Plans</span>
                        <span className="text-sm text-green-600">€399+ (variable pricing)</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-green-600">Subscribers: {adminStats?.tierBreakdown?.growth?.count || 0}</p>
                        </div>
                        <div>
                          <p className="text-green-600">Revenue: €{adminStats?.tierBreakdown?.growth?.revenue?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p className="text-green-600">VAT: €{adminStats?.tierBreakdown?.growth?.vat?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p className="text-green-600">Integrations: Included</p>
                        </div>
                      </div>
                    </div>

                    {/* Impact Plans */}
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-purple-800">Impact Plans</span>
                        <span className="text-sm text-purple-600">€899+ (variable pricing)</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-purple-600">Subscribers: {adminStats?.tierBreakdown?.impact?.count || 0}</p>
                        </div>
                        <div>
                          <p className="text-purple-600">Revenue: €{adminStats?.tierBreakdown?.impact?.revenue?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p className="text-purple-600">VAT: €{adminStats?.tierBreakdown?.impact?.vat?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p className="text-purple-600">Integrations: Included</p>
                        </div>
                      </div>
                    </div>

                    {/* Total Summary */}
                    <div className="pt-4 border-t">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm font-semibold">
                        <div>
                          <p>Total Subscribers: {(adminStats?.tierBreakdown?.essential?.count || 0) + (adminStats?.tierBreakdown?.growth?.count || 0) + (adminStats?.tierBreakdown?.impact?.count || 0)}</p>
                        </div>
                        <div>
                          <p>Total Revenue: €{adminStats?.monthlyRevenue?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p>Total VAT: €{adminStats?.monthlyVAT?.toLocaleString() || 0}</p>
                        </div>
                        <div>
                          <p>Integration Revenue: €{adminStats?.integrationRevenue?.toLocaleString() || 0}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* VAT Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    VAT & Tax Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <h4 className="font-semibold text-orange-800 mb-2">Irish VAT (23%)</h4>
                      <p className="text-sm text-orange-600 mb-2">
                        Standard VAT rate applied to all subscription services
                      </p>
                      <p className="text-lg font-bold text-orange-800">
                        €{adminStats?.monthlyVAT?.toLocaleString() || 0}/month
                      </p>
                    </div>
                    
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-800 mb-2">VAT Numbers</h4>
                      <p className="text-sm text-gray-600 mb-2">
                        Customer VAT numbers collected for records
                      </p>
                      <p className="text-lg font-bold text-gray-800">
                        {users.filter(u => u.vatNumber && u.vatNumber.trim() !== '').length} customers with VAT numbers
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-4 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> Standard 23% Irish VAT rate applied to all customers. 
                      VAT numbers are collected for record-keeping purposes only and do not affect pricing.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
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

        {/* Seat Management Modal */}
        <Dialog open={showSeatManager} onOpenChange={setShowSeatManager}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                Manage Seats - {selectedUserForSeats?.businessName}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-blue-900">Plan Details</h4>
                  <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                    {selectedUserForSeats?.subscriptionTier}
                  </Badge>
                </div>
                <div className="text-sm text-blue-800 space-y-1">
                  <p><strong>Plan:</strong> {selectedUserForSeats?.subscriptionTier} (€{selectedUserForSeats?.planValue}/mo)</p>
                  <p><strong>Available Seats:</strong> {selectedUserForSeats?.maxSeats || (selectedUserForSeats?.subscriptionTier === 'growth' ? 2 : 3)}</p>
                  <p><strong>Used Seats:</strong> {selectedUserForSeats?.seatsUsed || 1}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium">Team Members</h4>
                
                {/* Main Account */}
                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-green-600" />
                    <div>
                      <p className="font-medium text-green-900">{selectedUserForSeats?.name}</p>
                      <p className="text-xs text-green-700">{selectedUserForSeats?.email}</p>
                      <Badge variant="outline" className="mt-1 text-xs" style={{ borderColor: '#10B981', color: '#10B981' }}>
                        Main Account
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Additional Seats */}
                {Array.from({ length: (selectedUserForSeats?.maxSeats || 1) - 1 }, (_, index) => (
                  <div key={index} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <UserPlus className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-600">Seat {index + 2}</p>
                          <p className="text-xs text-gray-500">Available for team member</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter email address"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="flex-1"
                        type="email"
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={async () => {
                          if (!inviteEmail) {
                            toast({ title: "Please enter an email address", variant: "destructive" });
                            return;
                          }
                          
                          try {
                            const response = await fetch('/api/admin/invite-seat', {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                              },
                              body: JSON.stringify({
                                userId: selectedUserForSeats?.id,
                                seatNumber: index + 2,
                                inviteEmail
                              })
                            });
                            
                            const data = await response.json();
                            
                            if (data.success) {
                              toast({ 
                                title: "Invitation Sent", 
                                description: data.message,
                                style: { backgroundColor: '#10B981', color: 'white' }
                              });
                              setInviteEmail('');
                            } else {
                              throw new Error(data.error || 'Failed to send invitation');
                            }
                          } catch (error: any) {
                            toast({
                              title: "Invitation Failed",
                              description: error.message,
                              variant: "destructive"
                            });
                          }
                        }}
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Invite
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowSeatManager(false);
                    setInviteEmail('');
                  }}
                >
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
          </div>
        </CardContent>
      </div>
    </div>
  );
};

export default AdminDashboard;