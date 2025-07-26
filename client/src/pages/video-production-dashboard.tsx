import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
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
import { apiRequest } from '@/lib/queryClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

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

interface ShootBooking {
  id: string;
  clientName: string;
  clientEmail: string;
  company: string;
  shootType: 'video' | 'still' | 'both';
  preferredDate1: string;
  preferredDate2: string;
}

interface WeTransferNotification {
  id: number;
  transferId: string;
  senderName: string;
  senderEmail: string;
  recipientName: string;
  recipientEmail: string;
  fileName: string;
  fileCount: number;
  transferSize: string;
  projectRef: string | null;
  status: string;
  transferUrl: string;
  expiresAt: string | null;
  createdAt: string;
  notifiedAt: string;
}

// Shoot Booking Schedule Component
const ShootBookingSchedule: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedBooking, setSelectedBooking] = useState<ShootBooking | null>(null);
  const [videoTeamNotes, setVideoTeamNotes] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  // Fetch shoot bookings
  const { data: shootBookings = [], isLoading } = useQuery({
    queryKey: ['/api/admin/shoot-bookings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/shoot-bookings');
      if (!response.ok) throw new Error('Failed to fetch shoot bookings');
      return response.json();
    }
  });

  // Submit video team response
  const submitResponseMutation = useMutation({
    mutationFn: async (data: { bookingId: string; selectedDate: string; notes: string }) => {
      const response = await apiRequest('POST', '/api/video-team/respond-booking', data);
      if (!response.ok) throw new Error('Failed to submit response');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Response Submitted',
        description: 'Your response has been sent to admin for approval.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/shoot-bookings'] });
      setSelectedBooking(null);
      setVideoTeamNotes('');
      setSelectedDate('');
    }
  });

  const handleSubmitResponse = () => {
    if (!selectedBooking || !selectedDate.trim() || !videoTeamNotes.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please select a date and add your notes.',
        variant: 'destructive'
      });
      return;
    }

    submitResponseMutation.mutate({
      bookingId: selectedBooking.id,
      selectedDate: selectedDate,
      notes: videoTeamNotes
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_video_team':
        return <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>Awaiting Your Response</Badge>;
      case 'pending_admin_approval':
        return <Badge className="bg-orange-100 text-orange-800">Pending Admin Approval</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'scheduled':
        return <Badge style={{ backgroundColor: '#333132', color: '#F5C72E' }}>Scheduled</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto" />
          <p className="mt-2 text-gray-600">Loading shoot bookings...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="w-5 h-5" />
            <span>Impact Plan Shoot Bookings</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {shootBookings.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No Shoot Bookings</h3>
              <p className="text-gray-600">Impact plan clients haven't booked any shoots yet.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {shootBookings.map((booking: ShootBooking) => (
                <div key={booking.id} className="border rounded-xl p-6 bg-white shadow-sm hover:shadow-md transition-shadow border-gray-200">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-xl" style={{ color: '#333132' }}>{booking.clientName}</h3>
                      <p className="text-lg font-medium text-gray-700">{booking.company}</p>
                      <p className="text-sm text-gray-500">{booking.clientEmail}</p>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-medium mb-2">Shoot Details</h4>
                      <div className="space-y-1 text-sm">
                        <p><span className="text-gray-500">Type:</span> {booking.shootType.charAt(0).toUpperCase() + booking.shootType.slice(1)}</p>
                        <p><span className="text-gray-500">Time Required:</span> {booking.timeRequirement}</p>
                        <p><span className="text-gray-500">Pre-shoot Call:</span> {booking.preShootCall ? 'Yes' : 'No'}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3" style={{ color: '#333132' }}>Preferred Dates</h4>
                      <div className="space-y-2">
                        <div className="p-3 rounded-lg border-2 border-yellow-200 bg-yellow-50">
                          <p className="font-semibold" style={{ color: '#333132' }}>Option 1: {formatDate(booking.preferredDate1)}</p>
                        </div>
                        <div className="p-3 rounded-lg border-2 border-yellow-200 bg-yellow-50">
                          <p className="font-semibold" style={{ color: '#333132' }}>Option 2: {formatDate(booking.preferredDate2)}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="font-semibold mb-3" style={{ color: '#333132' }}>Client Notes</h4>
                    <div className="bg-gray-50 border-l-4 p-4 rounded-r-lg" style={{ borderLeftColor: '#F5C72E' }}>
                      <p className="text-gray-700 leading-relaxed">{booking.clientNotes}</p>
                    </div>
                  </div>

                  {booking.videoTeamNotes && (
                    <div className="mb-4">
                      <h4 className="font-medium mb-2">Video Team Response</h4>
                      <p className="text-sm text-gray-700 bg-purple-50 p-3 rounded">{booking.videoTeamNotes}</p>
                      {booking.selectedDate && (
                        <p className="text-sm mt-2"><span className="font-medium">Selected Date:</span> {formatDate(booking.selectedDate)}</p>
                      )}
                    </div>
                  )}

                  {booking.status === 'pending_video_team' && (
                    <Button
                      onClick={() => setSelectedBooking(booking)}
                      className="w-full py-3 font-semibold text-lg transition-all hover:shadow-md"
                      style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    >
                      <Clock className="w-5 h-5 mr-3" />
                      Respond to Booking Request
                    </Button>
                  )}

                  {booking.status === 'pending_admin_approval' && (
                    <div className="text-center py-6">
                      <div className="inline-flex items-center px-6 py-3 rounded-full text-base font-medium" style={{ backgroundColor: '#333132', color: '#F5C72E' }}>
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Your response submitted - Awaiting admin approval
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Response Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto">
            <CardHeader>
              <CardTitle>Respond to Shoot Booking</CardTitle>
              <CardDescription>
                {selectedBooking.clientName} - {selectedBooking.company}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Select Preferred Date</Label>
                <div className="mt-2 space-y-2">
                  <label className="flex items-center space-x-3 p-3 rounded-lg border-2 hover:border-yellow-400 cursor-pointer" style={{ borderColor: selectedDate === selectedBooking.preferredDate1 ? '#F5C72E' : '#e5e7eb', backgroundColor: selectedDate === selectedBooking.preferredDate1 ? '#fef3c7' : 'transparent' }}>
                    <input
                      type="radio"
                      name="selectedDate"
                      value={selectedBooking.preferredDate1}
                      checked={selectedDate === selectedBooking.preferredDate1}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#F5C72E' }}
                    />
                    <span className="font-medium">{formatDate(selectedBooking.preferredDate1)}</span>
                  </label>
                  <label className="flex items-center space-x-3 p-3 rounded-lg border-2 hover:border-yellow-400 cursor-pointer" style={{ borderColor: selectedDate === selectedBooking.preferredDate2 ? '#F5C72E' : '#e5e7eb', backgroundColor: selectedDate === selectedBooking.preferredDate2 ? '#fef3c7' : 'transparent' }}>
                    <input
                      type="radio"
                      name="selectedDate"
                      value={selectedBooking.preferredDate2}
                      checked={selectedDate === selectedBooking.preferredDate2}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-4 h-4"
                      style={{ accentColor: '#F5C72E' }}
                    />
                    <span className="font-medium">{formatDate(selectedBooking.preferredDate2)}</span>
                  </label>
                </div>
              </div>

              <div>
                <Label htmlFor="videoTeamNotes">Your Notes & Requirements</Label>
                <Textarea
                  id="videoTeamNotes"
                  value={videoTeamNotes}
                  onChange={(e) => setVideoTeamNotes(e.target.value)}
                  placeholder="Add any notes about equipment needs, location requirements, crew size, or other considerations..."
                  className="mt-1"
                  rows={4}
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <Button
                  onClick={handleSubmitResponse}
                  disabled={submitResponseMutation.isPending}
                  className="flex-1 py-3 font-semibold"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  {submitResponseMutation.isPending ? 'Submitting...' : 'Submit Response'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedBooking(null);
                    setVideoTeamNotes('');
                    setSelectedDate('');
                  }}
                  className="flex-1 py-3 font-semibold border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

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

  // Fetch WeTransfer notifications
  const { data: notifications = [], isLoading: notificationsLoading } = useQuery({
    queryKey: ['/api/wetransfer-notifications'],
    refetchInterval: 30000, // Refresh every 30 seconds for real-time updates
  });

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
    <div className="min-h-screen" style={{ backgroundColor: '#f8f9fa' }}>
      {/* Header */}
      <div className="shadow-sm border-b" style={{ backgroundColor: '#333132' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                <Video className="w-7 h-7" style={{ color: '#333132' }} />
              </div>
              <div>
                <h1 className="text-2xl font-bold" style={{ color: '#F5C72E' }}>Video Production Dashboard</h1>
                <p className="text-sm text-gray-300">Welcome back, {staffUser.name}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="flex items-center space-x-2 border-gray-500 text-gray-300 hover:bg-gray-700 hover:text-white"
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
          <TabsList className="grid w-full grid-cols-6 bg-white border border-gray-200 rounded-lg p-1">
            <TabsTrigger 
              value="overview" 
              className="flex items-center space-x-2 transition-colors"
              style={{ backgroundColor: activeTab === 'overview' ? '#F5C72E' : 'transparent', color: activeTab === 'overview' ? '#333132' : '' }}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger 
              value="projects" 
              className="flex items-center space-x-2 transition-colors"
              style={{ backgroundColor: activeTab === 'projects' ? '#F5C72E' : 'transparent', color: activeTab === 'projects' ? '#333132' : '' }}
            >
              <FileVideo className="w-4 h-4" />
              <span>Projects</span>
            </TabsTrigger>
            <TabsTrigger 
              value="transfers" 
              className="flex items-center space-x-2 transition-colors"
              style={{ backgroundColor: activeTab === 'transfers' ? '#F5C72E' : 'transparent', color: activeTab === 'transfers' ? '#333132' : '' }}
            >
              <Share2 className="w-4 h-4" />
              <span>File Transfers</span>
            </TabsTrigger>
            <TabsTrigger 
              value="equipment" 
              className="flex items-center space-x-2 transition-colors"
              style={{ backgroundColor: activeTab === 'equipment' ? '#F5C72E' : 'transparent', color: activeTab === 'equipment' ? '#333132' : '' }}
            >
              <Camera className="w-4 h-4" />
              <span>Equipment</span>
            </TabsTrigger>
            <TabsTrigger 
              value="calendar" 
              className="flex items-center space-x-2 transition-colors"
              style={{ backgroundColor: activeTab === 'calendar' ? '#F5C72E' : 'transparent', color: activeTab === 'calendar' ? '#333132' : '' }}
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule</span>
            </TabsTrigger>
            <TabsTrigger 
              value="library" 
              className="flex items-center space-x-2 transition-colors"
              style={{ backgroundColor: activeTab === 'library' ? '#F5C72E' : 'transparent', color: activeTab === 'library' ? '#333132' : '' }}
            >
              <Folder className="w-4 h-4" />
              <span>Media Library</span>
            </TabsTrigger>
            <TabsTrigger 
              value="settings" 
              className="flex items-center space-x-2 transition-colors"
              style={{ backgroundColor: activeTab === 'settings' ? '#F5C72E' : 'transparent', color: activeTab === 'settings' ? '#333132' : '' }}
            >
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
            <ShootBookingSchedule />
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

          {/* File Transfers Tab - WeTransfer Notifications */}
          <TabsContent value="transfers" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">File Transfer Notifications</h2>
              <Badge className="bg-blue-100 text-blue-800">
                Live Updates
              </Badge>
            </div>

            {notificationsLoading ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-gray-600">Loading transfer notifications...</p>
                </CardContent>
              </Card>
            ) : (notifications as any[]).length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Share2 className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-xl font-semibold mb-2">No Transfer Notifications</h3>
                  <p className="text-gray-600 mb-4">
                    WeTransfer file notifications will appear here when cameramen send footage to editors.
                  </p>
                  <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800">
                    <strong>How it works:</strong> When a cameraman uploads footage to WeTransfer, 
                    the system automatically notifies the editor through this dashboard.
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {(notifications as any[]).map((notification: any) => (
                  <Card key={notification.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                            <Share2 className="w-6 h-6" style={{ color: '#333132' }} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">{notification.fileName}</h3>
                            <p className="text-sm text-gray-600">
                              From: {notification.senderName} ({notification.senderEmail})
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          {notification.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Recipient</p>
                          <p className="font-medium">{notification.recipientName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">File Size</p>
                          <p className="font-medium">{notification.transferSize}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">File Count</p>
                          <p className="font-medium">{notification.fileCount} file{notification.fileCount > 1 ? 's' : ''}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Received</p>
                          <p className="font-medium">
                            {new Date(notification.notifiedAt).toLocaleDateString('en-IE', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>

                      {notification.projectRef && (
                        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600">
                            <strong>Project Notes:</strong> {notification.projectRef}
                          </p>
                        </div>
                      )}

                      <div className="flex space-x-3">
                        <Button 
                          size="sm"
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                          onClick={() => window.open(notification.transferUrl, '_blank')}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download Files
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(notification.transferUrl);
                            toast({
                              title: 'Copied!',
                              description: 'Transfer URL copied to clipboard.',
                            });
                          }}
                        >
                          <Share2 className="w-4 h-4 mr-2" />
                          Copy Link
                        </Button>
                      </div>

                      {notification.expiresAt && (
                        <div className="mt-3 text-xs text-orange-600">
                          ⚠️ Expires: {new Date(notification.expiresAt).toLocaleDateString('en-IE', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default VideoProductionDashboard;