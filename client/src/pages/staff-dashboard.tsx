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
}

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
      'Marketing': '#F5C72E',
      'Content': '#4CAF50',
      'Social Media': '#E91E63',
      'Analytics': '#2196F3',
      'Client Success': '#FF9800'
    };
    return colors[department] || '#6B7280';
  };

  const getTasksForRole = (role: string) => {
    const roleTasks: Record<string, Array<{ task: string; completed: boolean; priority: 'high' | 'medium' | 'low' }>> = {
      'Marketing Manager': [
        { task: 'Review quarterly marketing strategy', completed: true, priority: 'high' },
        { task: 'Approve social media campaign assets', completed: false, priority: 'high' },
        { task: 'Budget planning for Q2 campaigns', completed: false, priority: 'medium' },
        { task: 'Team performance reviews', completed: true, priority: 'medium' },
        { task: 'Client presentation preparation', completed: false, priority: 'high' }
      ],
      'Content Specialist': [
        { task: 'Write blog post on AI marketing trends', completed: true, priority: 'high' },
        { task: 'Create email newsletter content', completed: false, priority: 'medium' },
        { task: 'Update website copy for new services', completed: false, priority: 'high' },
        { task: 'Optimize existing content for SEO', completed: true, priority: 'low' },
        { task: 'Develop case study templates', completed: false, priority: 'medium' }
      ],
      'Social Media Manager': [
        { task: 'Schedule Instagram posts for the week', completed: true, priority: 'high' },
        { task: 'Respond to LinkedIn messages', completed: false, priority: 'medium' },
        { task: 'Create TikTok video content', completed: false, priority: 'high' },
        { task: 'Analyze social media metrics', completed: true, priority: 'medium' },
        { task: 'Plan influencer collaboration', completed: false, priority: 'low' }
      ],
      'Analytics Specialist': [
        { task: 'Generate monthly performance report', completed: true, priority: 'high' },
        { task: 'Set up tracking for new campaigns', completed: false, priority: 'high' },
        { task: 'Analyze website conversion funnel', completed: false, priority: 'medium' },
        { task: 'Update Google Analytics dashboard', completed: true, priority: 'medium' },
        { task: 'Review A/B test results', completed: false, priority: 'high' }
      ],
      'Client Success Manager': [
        { task: 'Schedule quarterly client reviews', completed: true, priority: 'high' },
        { task: 'Follow up on client feedback', completed: false, priority: 'high' },
        { task: 'Prepare client success metrics', completed: false, priority: 'medium' },
        { task: 'Update client onboarding process', completed: true, priority: 'low' },
        { task: 'Plan client appreciation event', completed: false, priority: 'medium' }
      ]
    };
    return roleTasks[role] || [];
  };

  const tasks = getTasksForRole(staffUser.role);
  const completedTasks = tasks.filter(task => task.completed).length;
  const completionRate = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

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
                <p className="text-sm text-gray-600">{staffUser.role} • {staffUser.department}</p>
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
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="tasks" className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Tasks</span>
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Projects</span>
            </TabsTrigger>
            <TabsTrigger value="calendar" className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Calendar</span>
            </TabsTrigger>
            <TabsTrigger value="messages" className="flex items-center space-x-2">
              <MessageSquare className="w-4 h-4" />
              <span>Messages</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Performance</p>
                      <p className="text-2xl font-bold text-green-600">Excellent</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Above team average</p>
                </CardContent>
              </Card>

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
            </div>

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
                <CardTitle>Your Tasks</CardTitle>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>{completedTasks} completed</span>
                  <span>•</span>
                  <span>{tasks.length - completedTasks} remaining</span>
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
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Department Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Project management features coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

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