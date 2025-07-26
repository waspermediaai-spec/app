import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Video, 
  Film, 
  Camera, 
  Edit3,
  Play,
  Pause,
  Upload,
  Download,
  Calendar,
  Clock,
  Users,
  Settings,
  LogOut,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  FileVideo,
  Mic,
  Palette,
  Target,
  TrendingUp,
  MessageSquare,
  Folder,
  Star,
  Eye,
  Share2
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

interface VideoProject {
  id: string;
  title: string;
  client: string;
  status: 'planning' | 'filming' | 'editing' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  progress: number;
  dueDate: string;
  type: 'promotional' | 'tutorial' | 'testimonial' | 'event' | 'commercial' | 'social';
  assignedTo: string;
  videoLength: string;
  format: 'vertical' | 'horizontal' | 'square';
}

const VideoProductionDashboard: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [staffUser, setStaffUser] = useState<StaffUser | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedProject, setSelectedProject] = useState<VideoProject | null>(null);

  // Sample video projects data
  const [videoProjects] = useState<VideoProject[]>([
    {
      id: 'vp001',
      title: 'Wasper.ai Product Demo',
      client: 'Wasper Media',
      status: 'editing',
      priority: 'high',
      progress: 75,
      dueDate: '2025-07-30',
      type: 'promotional',
      assignedTo: 'michael.brown',
      videoLength: '2:30',
      format: 'horizontal'
    },
    {
      id: 'vp002',
      title: 'Client Testimonial - Impact Plan',
      client: 'Dublin Tech Solutions',
      status: 'review',
      priority: 'medium',
      progress: 90,
      dueDate: '2025-07-28',
      type: 'testimonial',
      assignedTo: 'michael.brown',
      videoLength: '1:45',
      format: 'square'
    },
    {
      id: 'vp003',
      title: 'Social Media Campaign - TikTok',
      client: 'Green Energy Co.',
      status: 'planning',
      priority: 'urgent',
      progress: 25,
      dueDate: '2025-07-27',
      type: 'social',
      assignedTo: 'michael.brown',
      videoLength: '0:15',
      format: 'vertical'
    }
  ]);

  // Video production equipment status
  const [equipmentStatus] = useState([
    { name: 'Camera A (Sony FX6)', status: 'available', location: 'Studio 1' },
    { name: 'Camera B (Canon R5)', status: 'in-use', location: 'Location Shoot', project: 'vp003' },
    { name: 'Drone (DJI Air 2S)', status: 'maintenance', location: 'Equipment Room' },
    { name: 'Audio Kit 1', status: 'available', location: 'Studio 1' },
    { name: 'Lighting Kit Pro', status: 'in-use', location: 'Studio 2', project: 'vp001' }
  ]);

  useEffect(() => {
    const token = localStorage.getItem('staff_token');
    const userData = localStorage.getItem('staff_user');
    
    if (!token || !userData) {
      setLocation('/staff-login');
      return;
    }

    try {
      const user = JSON.parse(userData);
      if (user.role !== 'Video Production' && user.department !== 'Video Production') {
        toast({
          title: 'Access Denied',
          description: 'This dashboard is only for Video Production staff.',
          variant: 'destructive'
        });
        setLocation('/staff-dashboard');
        return;
      }
      setStaffUser(user);
    } catch (error) {
      console.error('Error parsing user data:', error);
      setLocation('/staff-login');
    }
  }, [setLocation, toast]);

  const handleLogout = () => {
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
    setLocation('/staff-login');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning': return 'bg-blue-100 text-blue-800';
      case 'filming': return 'bg-purple-100 text-purple-800';
      case 'editing': return 'bg-yellow-100 text-yellow-800';
      case 'review': return 'bg-orange-100 text-orange-800';
      case 'completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!staffUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
                <Video className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Video Production Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome back, {staffUser.name}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </Button>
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
            <TabsTrigger value="projects" className="flex items-center space-x-2">
              <FileVideo className="w-4 h-4" />
              <span>Projects</span>
            </TabsTrigger>
            <TabsTrigger value="equipment" className="flex items-center space-x-2">
              <Camera className="w-4 h-4" />
              <span>Equipment</span>
            </TabsTrigger>
            <TabsTrigger value="calendar" className="flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Schedule</span>
            </TabsTrigger>
            <TabsTrigger value="library" className="flex items-center space-x-2">
              <Folder className="w-4 h-4" />
              <span>Media Library</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{videoProjects.length}</p>
                      <p className="text-sm text-gray-500">Active Projects</p>
                    </div>
                    <FileVideo className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{videoProjects.filter(p => p.status === 'completed').length}</p>
                      <p className="text-sm text-gray-500">Completed</p>
                    </div>
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{videoProjects.filter(p => p.priority === 'urgent').length}</p>
                      <p className="text-sm text-gray-500">Urgent</p>
                    </div>
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{equipmentStatus.filter(e => e.status === 'available').length}</p>
                      <p className="text-sm text-gray-500">Available Equipment</p>
                    </div>
                    <Camera className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Current Projects Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>Project Progress Overview</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {videoProjects.map((project) => (
                    <div key={project.id} className="p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium">{project.title}</h3>
                          <Badge className={getStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                          <Badge className={getPriorityColor(project.priority)}>
                            {project.priority}
                          </Badge>
                        </div>
                        <span className="text-sm text-gray-500">{project.dueDate}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex-1">
                          <Progress value={project.progress} className="h-2" />
                        </div>
                        <span className="text-sm font-medium">{project.progress}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Projects Tab */}
          <TabsContent value="projects" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Video Projects</h2>
              <Button style={{ backgroundColor: '#9333EA', color: 'white' }}>
                <Video className="w-4 h-4 mr-2" />
                New Project
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {videoProjects.map((project) => (
                <Card key={project.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{project.title}</CardTitle>
                        <p className="text-sm text-gray-500">{project.client}</p>
                      </div>
                      <Badge className={getPriorityColor(project.priority)}>
                        {project.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Status:</span>
                        <Badge className={getStatusColor(project.status)}>
                          {project.status}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Duration:</span>
                        <span>{project.videoLength}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Format:</span>
                        <span className="capitalize">{project.format}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Due Date:</span>
                        <span>{project.dueDate}</span>
                      </div>
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-gray-500">Progress</span>
                          <span className="text-sm font-medium">{project.progress}%</span>
                        </div>
                        <Progress value={project.progress} className="h-2" />
                      </div>
                      <div className="flex space-x-2 mt-4">
                        <Button variant="outline" size="sm" className="flex-1">
                          <Edit3 className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1">
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Equipment Tab */}
          <TabsContent value="equipment" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Equipment Status</h2>
              <Button variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Manage Equipment
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {equipmentStatus.map((equipment, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          equipment.status === 'available' ? 'bg-green-500' :
                          equipment.status === 'in-use' ? 'bg-yellow-500' : 'bg-red-500'
                        }`} />
                        <div>
                          <h3 className="font-medium">{equipment.name}</h3>
                          <p className="text-sm text-gray-500 capitalize">{equipment.status}</p>
                        </div>
                      </div>
                      <Camera className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Location:</span>
                        <span>{equipment.location}</span>
                      </div>
                      {equipment.project && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">Project:</span>
                          <span className="text-blue-600">{equipment.project}</span>
                        </div>
                      )}
                    </div>
                    {equipment.status === 'available' && (
                      <Button size="sm" className="w-full mt-4" style={{ backgroundColor: '#9333EA', color: 'white' }}>
                        Reserve Equipment
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Production Schedule</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-xl font-semibold mb-2">Production Calendar</h3>
                  <p className="text-gray-600 mb-6">
                    Integrated calendar for shooting schedules, equipment bookings, and project deadlines.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                    <div className="p-4 border rounded-lg bg-purple-50">
                      <h4 className="font-medium mb-2">Today's Schedule</h4>
                      <p className="text-sm text-gray-600">Studio filming for Wasper.ai demo</p>
                    </div>
                    <div className="p-4 border rounded-lg bg-blue-50">
                      <h4 className="font-medium mb-2">Equipment Bookings</h4>
                      <p className="text-sm text-gray-600">Camera B reserved until 6 PM</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Media Library Tab */}
          <TabsContent value="library" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Folder className="w-5 h-5" />
                  <span>Media Asset Library</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Folder className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-xl font-semibold mb-2">Video Asset Management</h3>
                  <p className="text-gray-600 mb-6">
                    Centralized storage and management for video files, templates, and project assets.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
                    <div className="p-4 border rounded-lg bg-green-50">
                      <h4 className="font-medium mb-2">Raw Footage</h4>
                      <p className="text-sm text-gray-600">Unedited video files and source material</p>
                    </div>
                    <div className="p-4 border rounded-lg bg-blue-50">
                      <h4 className="font-medium mb-2">Project Files</h4>
                      <p className="text-sm text-gray-600">Premiere Pro, After Effects project files</p>
                    </div>
                    <div className="p-4 border rounded-lg bg-yellow-50">
                      <h4 className="font-medium mb-2">Final Exports</h4>
                      <p className="text-sm text-gray-600">Completed videos ready for delivery</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Video Production Settings</CardTitle>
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
                    <p className="text-gray-600 text-purple-600 font-medium">{staffUser.department}</p>
                  </div>
                  <div className="border-t pt-4">
                    <label className="text-sm font-medium">Production Preferences</label>
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Default Export Quality</span>
                        <span className="text-sm text-gray-500">4K UHD</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Preferred Frame Rate</span>
                        <span className="text-sm text-gray-500">30fps</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Auto-backup Interval</span>
                        <span className="text-sm text-gray-500">15 minutes</span>
                      </div>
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

export default VideoProductionDashboard;