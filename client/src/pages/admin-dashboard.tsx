import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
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
  Target,
  X,
  CheckCircle,
  Clock,
  Phone,
  Building,
  Euro,
  UserCheck,
  FileText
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
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Textarea } from '@/components/ui/textarea';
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

interface ShootBooking {
  id: string;
  clientName: string;
  clientEmail: string;
  company: string;
  shootType: 'video' | 'still' | 'both';
  preferredDate1: string;
  preferredDate2: string;
  timeRequirement: string;
  preShootCall: boolean;
  clientNotes: string;
  status: 'pending_video_team' | 'pending_admin_approval' | 'approved' | 'scheduled';
  videoTeamNotes?: string;
  selectedDate?: string;
  videoTeamMember?: string;
  submittedAt: string;
}

interface PendingClient {
  id: number;
  businessName: string;
  contactPerson: string;
  email: string;
  phone: string;
  industry: string;
  businessSize: string;
  monthlyBudget: number;
  subscriptionTier: string;
  onboardingStatus: string;
  createdAt: string;
  businessGoals: string[];
  currentMarketingChallenges: string[];
}

// Client Management Component for Admin
const ClientManagement: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('pending');

  // Fetch pending clients
  const { data: pendingClients = [], isLoading: pendingLoading } = useQuery({
    queryKey: ['/api/client-onboarding/pending'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/client-onboarding/pending');
      if (!response.ok) throw new Error('Failed to fetch pending clients');
      const data = await response.json();
      return data.clients || [];
    }
  });

  // Fetch approved clients
  const { data: approvedClients = [], isLoading: approvedLoading } = useQuery({
    queryKey: ['/api/client-onboarding/approved'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/client-onboarding/approved');
      if (!response.ok) throw new Error('Failed to fetch approved clients');
      const data = await response.json();
      return data.clients || [];
    }
  });

  // Approve client mutation
  const approvalMutation = useMutation({
    mutationFn: async (clientId: number) => {
      const response = await apiRequest('POST', `/api/client-onboarding/${clientId}/approve`, {
        accountManagerId: 1
      });
      if (!response.ok) throw new Error('Failed to approve client');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Client Approved',
        description: 'Client has been approved and can now access services',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/client-onboarding/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/client-onboarding/approved'] });
    }
  });

  const formatBudget = (amount: number) => {
    return `€${amount.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Essential': return 'bg-blue-100 text-blue-800';
      case 'Growth': return 'bg-green-100 text-green-800';
      case 'Impact': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserCheck className="w-5 h-5" />
            <span>Client Onboarding Management</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="pending" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Pending Approval ({pendingClients.length})
              </TabsTrigger>
              <TabsTrigger value="approved" className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Approved Clients ({approvedClients.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending">
              {pendingLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full mx-auto" />
                  <p className="mt-2 text-gray-600">Loading pending clients...</p>
                </div>
              ) : pendingClients.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No Pending Clients</h3>
                  <p className="text-gray-600">All client onboarding requests have been processed.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingClients.map((client: PendingClient) => (
                    <Card key={client.id} className="border-l-4 border-l-yellow-400">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold">{client.businessName}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {client.contactPerson}
                              </span>
                              <span className="flex items-center gap-1">
                                <Mail className="w-4 h-4" />
                                {client.email}
                              </span>
                              <span className="flex items-center gap-1">
                                <Building className="w-4 h-4" />
                                {client.industry}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getTierColor(client.subscriptionTier)}>
                              {client.subscriptionTier}
                            </Badge>
                            <div className="text-sm text-gray-600 mt-1">
                              {formatDate(client.createdAt)}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <label className="text-sm font-medium text-gray-700">Business Size</label>
                            <p className="text-sm">{client.businessSize}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Monthly Budget</label>
                            <p className="text-sm font-semibold text-green-600">{formatBudget(client.monthlyBudget)}</p>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Phone</label>
                            <p className="text-sm">{client.phone}</p>
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <Button
                            onClick={() => approvalMutation.mutate(client.id)}
                            disabled={approvalMutation.isPending}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {approvalMutation.isPending ? 'Approving...' : 'Approve Client'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="approved">
              {approvedLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full mx-auto" />
                  <p className="mt-2 text-gray-600">Loading approved clients...</p>
                </div>
              ) : approvedClients.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No Approved Clients</h3>
                  <p className="text-gray-600">No clients have been approved yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {approvedClients.map((client: PendingClient) => (
                    <Card key={client.id} className="border-l-4 border-l-green-400">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-semibold">{client.businessName}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {client.contactPerson}
                              </span>
                              <span className="flex items-center gap-1">
                                <Mail className="w-4 h-4" />
                                {client.email}
                              </span>
                              <span className="flex items-center gap-1">
                                <Building className="w-4 h-4" />
                                {client.industry}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className={getTierColor(client.subscriptionTier)}>
                              {client.subscriptionTier}
                            </Badge>
                            <div className="text-sm text-green-600 mt-1 font-medium">
                              ✓ Active
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

// Shoot Booking Approvals Component for Admin
const ShootBookingApprovals: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedBooking, setSelectedBooking] = useState<ShootBooking | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  // Fetch shoot bookings that need admin approval
  const { data: pendingBookings = [], isLoading } = useQuery({
    queryKey: ['/api/admin/shoot-bookings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/shoot-bookings');
      if (!response.ok) throw new Error('Failed to fetch shoot bookings');
      const bookings = await response.json();
      return bookings.filter((booking: ShootBooking) => booking.status === 'pending_admin_approval');
    }
  });

  // Approve/reject booking mutation
  const approvalMutation = useMutation({
    mutationFn: async (data: { bookingId: string; approved: boolean; adminNotes: string }) => {
      const response = await apiRequest('POST', '/api/admin/approve-shoot-booking', data);
      if (!response.ok) throw new Error('Failed to process approval');
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: variables.approved ? 'Booking Approved' : 'Booking Rejected',
        description: variables.approved 
          ? 'The shoot booking has been approved and client will be notified.'
          : 'The booking has been rejected.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/shoot-bookings'] });
      setSelectedBooking(null);
      setAdminNotes('');
    }
  });

  const handleApproval = (approved: boolean) => {
    if (!selectedBooking) return;

    approvalMutation.mutate({
      bookingId: selectedBooking.id,
      approved,
      adminNotes: adminNotes.trim()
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

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full mx-auto" />
          <p className="mt-2 text-gray-600">Loading pending approvals...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Camera className="w-5 h-5" />
            <span>Shoot Booking Approvals</span>
            <Badge className="bg-yellow-100 text-yellow-800">{pendingBookings.length} Pending</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingBookings.length === 0 ? (
            <div className="text-center py-8">
              <Camera className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No Pending Approvals</h3>
              <p className="text-gray-600">All shoot bookings have been processed.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {pendingBookings.map((booking: ShootBooking) => (
                <div key={booking.id} className="border rounded-lg p-6 bg-yellow-50 border-yellow-200">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-xl">{booking.clientName}</h3>
                      <p className="text-gray-600 font-medium">{booking.company}</p>
                      <p className="text-sm text-gray-500">{booking.clientEmail}</p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">Awaiting Admin Approval</Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <div>
                      <h4 className="font-medium mb-3">Shoot Requirements</h4>
                      <div className="space-y-2 text-sm">
                        <p><span className="text-gray-500">Type:</span> <span className="font-medium">{booking.shootType.charAt(0).toUpperCase() + booking.shootType.slice(1)}</span></p>
                        <p><span className="text-gray-500">Duration:</span> <span className="font-medium">{booking.timeRequirement}</span></p>
                        <p><span className="text-gray-500">Pre-shoot Call:</span> <span className="font-medium">{booking.preShootCall ? 'Required' : 'Not needed'}</span></p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Video Team Response</h4>
                      <div className="space-y-2 text-sm">
                        <p><span className="text-gray-500">Selected Date:</span> <span className="font-medium text-green-600">{booking.selectedDate ? formatDate(booking.selectedDate) : 'Not selected'}</span></p>
                        <p><span className="text-gray-500">Team Member:</span> <span className="font-medium">{booking.videoTeamMember || 'Not assigned'}</span></p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="font-medium mb-2">Client Notes</h4>
                    <p className="text-sm text-gray-700 bg-white p-3 rounded border">{booking.clientNotes}</p>
                  </div>

                  {booking.videoTeamNotes && (
                    <div className="mb-4">
                      <h4 className="font-medium mb-2">Video Team Notes</h4>
                      <p className="text-sm text-gray-700 bg-purple-50 p-3 rounded border border-purple-200">{booking.videoTeamNotes}</p>
                    </div>
                  )}

                  <div className="flex space-x-3">
                    <Button
                      onClick={() => setSelectedBooking(booking)}
                      className="flex-1"
                      style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    >
                      Review & Approve/Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Admin Approval Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-3xl max-h-[90vh] overflow-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Camera className="w-5 h-5" />
                <span>Admin Approval Required</span>
              </CardTitle>
              <p className="text-gray-600">{selectedBooking.clientName} - {selectedBooking.company}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Client Request Summary</h4>
                  <div className="space-y-2 text-sm bg-gray-50 p-4 rounded">
                    <p><span className="font-medium">Type:</span> {selectedBooking.shootType}</p>
                    <p><span className="font-medium">Duration:</span> {selectedBooking.timeRequirement}</p>
                    <p><span className="font-medium">Original Dates:</span></p>
                    <ul className="ml-4 space-y-1">
                      <li>• {formatDate(selectedBooking.preferredDate1)}</li>
                      <li>• {formatDate(selectedBooking.preferredDate2)}</li>
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Video Team Response</h4>
                  <div className="space-y-2 text-sm bg-purple-50 p-4 rounded">
                    <p><span className="font-medium">Selected Date:</span> {selectedBooking.selectedDate ? formatDate(selectedBooking.selectedDate) : 'Not specified'}</p>
                    <p><span className="font-medium">Team Notes:</span> {selectedBooking.videoTeamNotes}</p>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="adminNotes">Admin Notes (Optional)</Label>
                <Textarea
                  id="adminNotes"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add any additional notes or instructions for the client or video team..."
                  className="mt-1"
                  rows={3}
                />
              </div>

              <div className="flex space-x-3">
                <Button
                  onClick={() => handleApproval(true)}
                  disabled={approvalMutation.isPending}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  {approvalMutation.isPending ? 'Processing...' : 'Approve Booking'}
                </Button>
                <Button
                  onClick={() => handleApproval(false)}
                  disabled={approvalMutation.isPending}
                  variant="destructive"
                  className="flex-1"
                >
                  {approvalMutation.isPending ? 'Processing...' : 'Reject Booking'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedBooking(null);
                    setAdminNotes('');
                  }}
                  className="flex-1"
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

const AdminDashboard = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // State management
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [showSeatManager, setShowSeatManager] = useState(false);
  const [showCollaboration, setShowCollaboration] = useState(false);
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
    setLocation('/admin-login');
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
          <TabsList className="flex w-full overflow-x-auto text-sm md:grid md:grid-cols-6">
            <TabsTrigger value="overview" className="min-w-0 flex-1">Overview</TabsTrigger>
            <TabsTrigger value="wasper-ai" className="min-w-0 flex-1" style={{ backgroundColor: activeTab === 'wasper-ai' ? '#F5C72E' : '', color: activeTab === 'wasper-ai' ? '#333132' : '' }}>Wasper AI</TabsTrigger>
            <TabsTrigger value="client-management" className="min-w-0 flex-1 bg-orange-500 text-white font-bold" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>CLIENTS</TabsTrigger>
            <TabsTrigger value="revenue" className="min-w-0 flex-1">Revenue</TabsTrigger>
            <TabsTrigger value="staff" className="min-w-0 flex-1">Staff</TabsTrigger>
            <TabsTrigger value="shoot-approvals" className="min-w-0 flex-1" style={{ backgroundColor: activeTab === 'shoot-approvals' ? '#F5C72E' : '', color: activeTab === 'shoot-approvals' ? '#333132' : '' }}>Shoots</TabsTrigger>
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

          <TabsContent value="client-management">
            <ClientManagement />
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
            <div className="space-y-6">
              {/* Large Prominent Button */}
              <Card className="border-4 border-yellow-400">
                <CardContent className="p-6">
                  <div className="text-center">
                    <button 
                      onClick={() => window.open('/collaboration-tracker', '_blank')}
                      className="px-8 py-4 text-lg font-bold rounded-lg flex items-center gap-3 mx-auto"
                      style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    >
                      <Target className="w-6 h-6" />
                      OPEN DEPARTMENT COLLABORATION TRACKER
                    </button>
                    <p className="mt-2 text-gray-600">Click to access gamified department progress tracking</p>
                  </div>
                </CardContent>
              </Card>

              {/* Staff Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Wasper Media Staff - 13 Departments</CardTitle>
                </CardHeader>
                <CardContent>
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
                </CardContent>
              </Card>
            </div>


          </TabsContent>

          {/* Shoot Approvals Tab */}
          <TabsContent value="shoot-approvals">
            <ShootBookingApprovals />
          </TabsContent>

        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;