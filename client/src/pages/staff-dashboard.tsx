import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  BarChart3, 
  FileText, 
  Calendar, 
  MessageSquare, 
  Settings,
  LogOut,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Target
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface StaffUser {
  id: string;
  username: string;
  name: string;
  role: string;
  department: string;
  email: string;
  permissions?: string;
}

// Access level definitions (mirror from backend)
const ACCESS_LEVELS = {
  standard: {
    level: 1,
    name: 'Standard Access',
    description: 'Basic dashboard access with limited functionality',
    permissions: {
      viewOwnTasks: true,
      editOwnTasks: true,
      viewBasicMetrics: true,
      viewClientList: false,
      editClientData: false,
      viewRevenue: false,
      viewSystemHealth: false,
      manageTeam: false,
      accessAnalytics: false,
      sendEmails: false,
      viewAllProjects: false,
      createProjects: false,
      deleteProjects: false
    }
  },
  advanced: {
    level: 2,
    name: 'Advanced Access',
    description: 'Enhanced access with analytics and client management',
    permissions: {
      viewOwnTasks: true,
      editOwnTasks: true,
      viewBasicMetrics: true,
      viewClientList: true,
      editClientData: true,
      viewRevenue: false,
      viewSystemHealth: false,
      manageTeam: false,
      accessAnalytics: true,
      sendEmails: true,
      viewAllProjects: true,
      createProjects: true,
      deleteProjects: false
    }
  },
  manager: {
    level: 3,
    name: 'Manager Access',
    description: 'Full access including team management and revenue data',
    permissions: {
      viewOwnTasks: true,
      editOwnTasks: true,
      viewBasicMetrics: true,
      viewClientList: true,
      editClientData: true,
      viewRevenue: true,
      viewSystemHealth: true,
      manageTeam: true,
      accessAnalytics: true,
      sendEmails: true,
      viewAllProjects: true,
      createProjects: true,
      deleteProjects: true
    }
  }
};

// Permission checking utilities
const hasPermission = (userPermissions: string | undefined, permission: string): boolean => {
  if (!userPermissions) return false;
  const accessLevel = ACCESS_LEVELS[userPermissions as keyof typeof ACCESS_LEVELS];
  if (!accessLevel) return false;
  
  return accessLevel.permissions[permission as keyof typeof accessLevel.permissions] || false;
};

const getAccessLevel = (permissions?: string) => {
  if (!permissions) return ACCESS_LEVELS.standard;
  return ACCESS_LEVELS[permissions as keyof typeof ACCESS_LEVELS] || ACCESS_LEVELS.standard;
};



const StaffDashboard: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [staffUser, setStaffUser] = useState<StaffUser | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const token = localStorage.getItem('staff_token');
    const userData = localStorage.getItem('staff_user');
    
    if (!token || !userData) {
      setLocation('/staff-login');
      return;
    }

    try {
      setStaffUser(JSON.parse(userData));
    } catch (error) {
      console.error('Error parsing user data:', error);
      setLocation('/staff-login');
    }
  }, [setLocation]);

  const handleLogout = () => {
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
    setLocation('/staff-login');
  };

  if (!staffUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const getDepartmentColor = (department: string) => {
    const colors: Record<string, string> = {
      'Account Management': '#F5C72E',
      'Social Media': '#E91E63',
      'Creative Design': '#9C27B0',
      'Video Production': '#FF5722',
      'Post Production': '#607D8B',
      'SEO': '#4CAF50',
      'Lead Generation': '#2196F3',
      'Content Creation': '#8BC34A',
      'Analytics': '#00BCD4',
      'Caption Writing': '#FF9800',
      'Irish Insider Writing': '#795548',
      'Irish Insider Publishing': '#3F51B5',
      'Wasper AI Business': '#F5C72E'
    };
    return colors[department] || '#6B7280';
  };

  const getTasksForRole = (role: string) => {
    const roleTasks: Record<string, Array<{ task: string; completed: boolean; priority: 'high' | 'medium' | 'low' }>> = {
      'Account Manager': [
        { task: 'Conduct weekly client check-ins and status updates', completed: true, priority: 'high' },
        { task: 'Prepare quarterly business review presentations', completed: false, priority: 'high' },
        { task: 'Develop client retention and growth strategies', completed: false, priority: 'medium' },
        { task: 'Coordinate project timelines across departments', completed: true, priority: 'medium' },
        { task: 'Handle client escalations and feedback', completed: false, priority: 'high' }
      ],
      'Social Media Manager': [
        { task: 'Schedule and publish daily social media content', completed: true, priority: 'high' },
        { task: 'Respond to customer comments and DMs', completed: false, priority: 'medium' },
        { task: 'Create TikTok and Instagram Reels content', completed: false, priority: 'high' },
        { task: 'Analyze social media engagement metrics', completed: true, priority: 'medium' },
        { task: 'Plan influencer collaboration campaigns', completed: false, priority: 'low' }
      ],
      'Creative Design Manager': [
        { task: 'Design brand assets for new client campaigns', completed: true, priority: 'high' },
        { task: 'Review and approve design work from team', completed: false, priority: 'high' },
        { task: 'Create visual guidelines for brand consistency', completed: false, priority: 'medium' },
        { task: 'Develop creative concepts for ad campaigns', completed: true, priority: 'medium' },
        { task: 'Coordinate with video team on motion graphics', completed: false, priority: 'low' }
      ],
      'Video Production Manager': [
        { task: 'Plan and schedule video shoots for clients', completed: true, priority: 'high' },
        { task: 'Coordinate equipment and crew for productions', completed: false, priority: 'high' },
        { task: 'Review video content and provide feedback', completed: false, priority: 'medium' },
        { task: 'Manage video production timelines and budgets', completed: true, priority: 'medium' },
        { task: 'Collaborate with creative team on concepts', completed: false, priority: 'low' }
      ],
      'Post Production Manager': [
        { task: 'Edit and finalize video content for delivery', completed: true, priority: 'high' },
        { task: 'Color grade and optimize video files', completed: false, priority: 'high' },
        { task: 'Add motion graphics and visual effects', completed: false, priority: 'medium' },
        { task: 'Ensure video content meets quality standards', completed: true, priority: 'medium' },
        { task: 'Archive and organize completed projects', completed: false, priority: 'low' }
      ],
      'SEO Manager': [
        { task: 'Conduct keyword research for client websites', completed: true, priority: 'high' },
        { task: 'Optimize website content for search engines', completed: false, priority: 'high' },
        { task: 'Monitor and report on search rankings', completed: false, priority: 'medium' },
        { task: 'Perform technical SEO audits for clients', completed: true, priority: 'medium' },
        { task: 'Develop link building strategies', completed: false, priority: 'low' }
      ],
      'Business Leads Manager': [
        { task: 'Qualify and score incoming sales leads', completed: true, priority: 'high' },
        { task: 'Follow up with prospects via email and calls', completed: false, priority: 'high' },
        { task: 'Update CRM with lead interaction data', completed: false, priority: 'medium' },
        { task: 'Create lead nurturing email sequences', completed: true, priority: 'medium' },
        { task: 'Analyze lead conversion rates and optimize', completed: false, priority: 'low' }
      ],
      'Content Specialist': [
        { task: 'Create blog content for client websites', completed: true, priority: 'high' },
        { task: 'Develop email marketing campaigns', completed: false, priority: 'high' },
        { task: 'Write website copy and landing pages', completed: false, priority: 'medium' },
        { task: 'Optimize existing content for SEO', completed: true, priority: 'medium' },
        { task: 'Create case studies and testimonials', completed: false, priority: 'low' }
      ],
      'Analytics Specialist': [
        { task: 'Set up Google Analytics and tracking', completed: true, priority: 'high' },
        { task: 'Generate monthly performance reports', completed: false, priority: 'high' },
        { task: 'Analyze conversion funnel optimization', completed: false, priority: 'medium' },
        { task: 'Monitor website traffic and user behavior', completed: true, priority: 'medium' },
        { task: 'Create custom dashboard reports', completed: false, priority: 'low' }
      ],
      'Caption Specialist': [
        { task: 'Write engaging social media captions', completed: true, priority: 'high' },
        { task: 'Create hashtag strategies for posts', completed: false, priority: 'high' },
        { task: 'Develop brand voice guidelines', completed: false, priority: 'medium' },
        { task: 'Optimize captions for platform algorithms', completed: true, priority: 'medium' },
        { task: 'A/B test caption performance', completed: false, priority: 'low' }
      ],
      'The Irish Insider Writer': [
        { task: 'Research Irish business trends and news', completed: true, priority: 'high' },
        { task: 'Write weekly Irish market analysis articles', completed: false, priority: 'high' },
        { task: 'Interview local business leaders', completed: false, priority: 'medium' },
        { task: 'Create Dublin startup spotlight features', completed: true, priority: 'medium' },
        { task: 'Develop Irish culture marketing insights', completed: false, priority: 'low' }
      ],
      'The Irish Insider Publisher': [
        { task: 'Schedule and publish Irish Insider content', completed: true, priority: 'high' },
        { task: 'Manage editorial calendar and deadlines', completed: false, priority: 'high' },
        { task: 'Coordinate with writers and contributors', completed: false, priority: 'medium' },
        { task: 'Optimize content for Irish audience SEO', completed: true, priority: 'medium' },
        { task: 'Analyze content performance metrics', completed: false, priority: 'low' }
      ],
      'Business Dashboard Manager': [
        { task: 'Monitor overall business performance metrics', completed: true, priority: 'high' },
        { task: 'Analyze revenue trends and forecasting', completed: false, priority: 'high' },
        { task: 'Review AI system performance and usage', completed: false, priority: 'medium' },
        { task: 'Generate executive business reports', completed: true, priority: 'medium' },
        { task: 'Optimize business intelligence dashboards', completed: false, priority: 'low' }
      ]
    };
    return roleTasks[role] || [];
  };

  const tasks = getTasksForRole(staffUser.role);
  const completedTasks = tasks.filter(task => task.completed).length;
  const completionRate = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

  const getVisibleTabsCount = () => {
    let count = 4; // overview, tasks, calendar, settings are always visible
    if (hasPermission(staffUser?.permissions, 'viewAllProjects')) count++;
    if (hasPermission(staffUser?.permissions, 'sendEmails')) count++;
    return count;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg font-bold"
                style={{ backgroundColor: getDepartmentColor(staffUser.department) }}
              >
                {staffUser.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h1 className="text-xl font-bold" style={{ color: '#333132' }}>
                  {staffUser.name}
                </h1>
                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-600">
                    {staffUser.role} • {staffUser.department}
                  </p>
                  <Badge 
                    variant="outline" 
                    className="text-xs"
                    style={{ 
                      borderColor: '#F5C72E', 
                      color: '#333132',
                      backgroundColor: 'rgba(245, 199, 46, 0.1)'
                    }}
                  >
                    {getAccessLevel(staffUser.permissions).name}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Badge variant="outline" style={{ borderColor: getDepartmentColor(staffUser.department) }}>
                {staffUser.department}
              </Badge>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${getVisibleTabsCount()}, 1fr)` }}>
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="tasks" className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Tasks</span>
            </TabsTrigger>
            {hasPermission(staffUser.permissions, 'viewAllProjects') && (
              <TabsTrigger value="projects" className="flex items-center space-x-2">
                <FileText className="w-4 h-4" />
                <span>Projects</span>
              </TabsTrigger>
            )}
            <TabsTrigger value="calendar" className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Calendar</span>
            </TabsTrigger>
            {hasPermission(staffUser.permissions, 'sendEmails') && (
              <TabsTrigger value="messages" className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4" />
                <span>Messages</span>
              </TabsTrigger>
            )}
            <TabsTrigger value="settings" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Access Level Notice */}
            <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#F5C72E' }}></div>
                  <div>
                    <p className="font-medium text-sm" style={{ color: '#333132' }}>
                      Current Access Level: {getAccessLevel(staffUser.permissions).name}
                    </p>
                    <p className="text-xs text-gray-600">
                      {getAccessLevel(staffUser.permissions).description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Always visible - Task Completion */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Task Completion</p>
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>
                        {completedTasks}/{tasks.length}
                      </p>
                    </div>
                    <Target className="w-8 h-8 text-gray-400" />
                  </div>
                  <Progress value={completionRate} className="mt-3" />
                </CardContent>
              </Card>

              {/* Always visible - Weekly Tasks */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">This Week</p>
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>
                        5 Tasks
                      </p>
                    </div>
                    <Clock className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">2 high priority</p>
                </CardContent>
              </Card>

              {/* Advanced+ only - Team Performance */}
              {hasPermission(staffUser.permissions, 'accessAnalytics') ? (
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Team Performance</p>
                        <p className="text-2xl font-bold text-green-600">Excellent</p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-green-500" />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Above team average</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="opacity-50">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-400">Team Performance</p>
                        <p className="text-2xl font-bold text-gray-400">Locked</p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Requires Advanced Access</p>
                  </CardContent>
                </Card>
              )}

              {/* Advanced+ only - Messages */}
              {hasPermission(staffUser.permissions, 'sendEmails') ? (
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Messages</p>
                        <p className="text-2xl font-bold" style={{ color: '#333132' }}>
                          3 New
                        </p>
                      </div>
                      <MessageSquare className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">1 urgent</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="opacity-50">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-400">Messages</p>
                        <p className="text-2xl font-bold text-gray-400">Locked</p>
                      </div>
                      <MessageSquare className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Requires Advanced Access</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Manager only - Revenue Card */}
            {hasPermission(staffUser.permissions, 'viewRevenue') && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-green-700">Monthly Revenue</p>
                        <p className="text-2xl font-bold text-green-800">€25,847</p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-xs text-green-600 mt-2">+12% from last month</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-700">Active Clients</p>
                        <p className="text-2xl font-bold text-blue-800">47</p>
                      </div>
                      <Users className="w-8 h-8 text-blue-600" />
                    </div>
                    <p className="text-xs text-blue-600 mt-2">3 new this month</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-purple-700">Team Size</p>
                        <p className="text-2xl font-bold text-purple-800">12</p>
                      </div>
                      <Users className="w-8 h-8 text-purple-600" />
                    </div>
                    <p className="text-xs text-purple-600 mt-2">2 positions open</p>
                  </CardContent>
                </Card>
              </div>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#F5C72E' }}></div>
                    <span className="text-sm">Completed quarterly marketing strategy review</span>
                    <span className="text-xs text-gray-500 ml-auto">2 hours ago</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <span className="text-sm">Updated client presentation template</span>
                    <span className="text-xs text-gray-500 ml-auto">4 hours ago</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-sm">Submitted monthly performance report</span>
                    <span className="text-xs text-gray-500 ml-auto">1 day ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Your Tasks</CardTitle>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <span>{completedTasks} completed</span>
                      <span>•</span>
                      <span>{tasks.length - completedTasks} remaining</span>
                    </div>
                  </div>
                  {hasPermission(staffUser.permissions, 'editOwnTasks') && (
                    <Badge variant="outline" style={{ borderColor: '#F5C72E', color: '#333132' }}>
                      Can Edit Tasks
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tasks.map((task, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                      )}
                      <span className={`flex-1 ${task.completed ? 'line-through text-gray-500' : ''}`}>
                        {task.task}
                      </span>
                      <Badge variant={
                        task.priority === 'high' ? 'destructive' : 
                        task.priority === 'medium' ? 'default' : 'secondary'
                      }>
                        {task.priority}
                      </Badge>
                      {hasPermission(staffUser.permissions, 'editOwnTasks') && !task.completed && (
                        <Button size="sm" variant="outline" className="ml-2">
                          Complete
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                
                {!hasPermission(staffUser.permissions, 'editOwnTasks') && (
                  <div className="mt-4 p-3 bg-gray-100 rounded-lg">
                    <p className="text-sm text-gray-600">
                      <AlertCircle className="w-4 h-4 inline mr-1" />
                      Task editing requires Standard Access or higher
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {hasPermission(staffUser.permissions, 'viewAllProjects') && (
            <TabsContent value="projects" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Department Projects</CardTitle>
                    <div className="flex items-center space-x-2">
                      {hasPermission(staffUser.permissions, 'createProjects') && (
                        <Badge variant="outline" style={{ borderColor: '#F5C72E', color: '#333132' }}>
                          Can Create Projects
                        </Badge>
                      )}
                      {hasPermission(staffUser.permissions, 'deleteProjects') && (
                        <Badge variant="outline" style={{ borderColor: '#F5C72E', color: '#333132' }}>
                          Can Delete Projects
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Project management features coming soon...</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          <TabsContent value="calendar" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Calendar integration coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Team Messages</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Internal messaging system coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Full Name</label>
                    <p className="text-gray-600">{staffUser.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <p className="text-gray-600">{staffUser.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Role</label>
                    <p className="text-gray-600">{staffUser.role}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Department</label>
                    <p className="text-gray-600">{staffUser.department}</p>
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

export default StaffDashboard;