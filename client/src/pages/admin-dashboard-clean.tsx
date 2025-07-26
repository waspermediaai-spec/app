import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  CreditCard, 
  Activity, 
  Shield, 
  Monitor,
  RefreshCw,
  LogOut,
  Settings,
  User,
  Building,
  DollarSign,
  TrendingUp
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Auto-logout after 5 minutes of inactivity
  useEffect(() => {
    const timeout = setTimeout(() => {
      window.location.href = '/admin-login';
    }, 5 * 60 * 1000); // 5 minutes

    const handleActivity = () => {
      setLastActivity(Date.now());
    };

    document.addEventListener('mousedown', handleActivity);
    document.addEventListener('keydown', handleActivity);

    return () => {
      clearTimeout(timeout);
      document.removeEventListener('mousedown', handleActivity);
      document.removeEventListener('keydown', handleActivity);
    };
  }, [lastActivity]);

  // Mock data for admin stats
  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/admin/stats'],
    queryFn: () => ({
      totalUsers: 47,
      monthlyRevenue: 8950,
      tierCounts: { essential: 32, growth: 12, impact: 3 }
    })
  });

  const { data: systemHealth, isLoading: healthLoading } = useQuery({
    queryKey: ['/api/admin/health'],
    queryFn: () => ({
      database: 'healthy',
      email: 'healthy',
      ai: 'healthy',
      storage: 'healthy'
    })
  });

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin-login';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">
                Wasper Media <span style={{ color: '#F5C72E' }}>Admin Dashboard</span>
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.reload()}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="flex items-center gap-2 text-red-600 hover:text-red-700"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger 
              value="overview"
              style={{ 
                backgroundColor: activeTab === 'overview' ? '#F5C72E' : 'transparent',
                color: activeTab === 'overview' ? '#333132' : 'inherit'
              }}
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="users"
              style={{ 
                backgroundColor: activeTab === 'users' ? '#F5C72E' : 'transparent',
                color: activeTab === 'users' ? '#333132' : 'inherit'
              }}
            >
              Users
            </TabsTrigger>
            <TabsTrigger 
              value="staff"
              style={{ 
                backgroundColor: activeTab === 'staff' ? '#F5C72E' : 'transparent',
                color: activeTab === 'staff' ? '#333132' : 'inherit'
              }}
            >
              Wasper Media Staff
            </TabsTrigger>
            <TabsTrigger 
              value="system"
              style={{ 
                backgroundColor: activeTab === 'system' ? '#F5C72E' : 'transparent',
                color: activeTab === 'system' ? '#333132' : 'inherit'
              }}
            >
              System
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
                  <Building className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {statsLoading ? (
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{(adminStats?.tierCounts?.essential || 0) + (adminStats?.tierCounts?.growth || 0) + (adminStats?.tierCounts?.impact || 0)}</div>
                      <p className="text-xs text-muted-foreground">Businesses signed up</p>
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
                      <p className="text-xs text-muted-foreground">Total monthly revenue</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Platform Users</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {statsLoading ? (
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{adminStats?.totalUsers || 0}</div>
                      <p className="text-xs text-muted-foreground">All user accounts</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
                  <Shield className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {statsLoading ? (
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">13</div>
                      <p className="text-xs text-muted-foreground">Staff access accounts</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">System Status</CardTitle>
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
                      <div className={`w-2 h-2 rounded-full ${systemHealth?.database === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <span className={`text-sm font-medium ${systemHealth?.database === 'healthy' ? 'text-green-700' : 'text-red-700'}`}>
                        {systemHealth?.database === 'healthy' ? 'All Systems Operational' : 'System Issues Detected'}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Wasper AI Users by Plan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium">Essential Plan Users</div>
                      <div className="text-sm text-gray-600">€49/month subscribers</div>
                    </div>
                    <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                      {adminStats?.tierCounts?.essential || 0} users
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium">Growth Plan Users</div>
                      <div className="text-sm text-gray-600">€399/month subscribers</div>
                    </div>
                    <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                      {adminStats?.tierCounts?.growth || 0} users
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium">Impact Plan Users</div>
                      <div className="text-sm text-gray-600">€899+/month subscribers</div>
                    </div>
                    <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                      {adminStats?.tierCounts?.impact || 0} users
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="staff" className="space-y-6">
            {/* All 13 Individual Departments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  All 13 Departments - Individual Staff Display
                </CardTitle>
              </CardHeader>
              <CardContent>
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="w-5 h-5" />
                  System Health Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">Database</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-green-700 font-medium">Healthy</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">Email Services</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-green-700 font-medium">Healthy</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">AI Services</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-green-700 font-medium">Healthy</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium">Storage</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-green-700 font-medium">Healthy</span>
                    </div>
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