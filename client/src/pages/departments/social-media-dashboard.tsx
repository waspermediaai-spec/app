import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Instagram, 
  Twitter, 
  Facebook,
  Linkedin,
  Youtube,
  Calendar, 
  MessageSquare, 
  Settings, 
  TrendingUp,
  Clock,
  Eye,
  Heart,
  Share2,
  BarChart3,
  Plus,
  Edit,
  Send,
  Image,
  Video,
  Users,
  FolderOpen,
  ExternalLink,
  Check,
  AlertTriangle,
  Bell,
  Grid3X3,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Upload,
  FileImage,
  Play,
  Download,
  LogOut,
  Home
} from 'lucide-react';

const SocialMediaDashboard: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // State for social media data - will be populated from APIs
  const [posts, setPosts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [impactClients, setImpactClients] = useState([]);
  const [loading, setLoading] = useState(true);

  // Additional state for UI tabs
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Load data on component mount
  useEffect(() => {
    // Replace mock data with API calls
    const loadData = async () => {
      try {
        // TODO: Implement API calls to fetch real data
        // const postsData = await fetch('/api/social-media/posts');
        // const campaignData = await fetch('/api/social-media/campaigns'); 
        // const clientData = await fetch('/api/impact-clients');
        
        setLoading(false);
      } catch (error) {
        console.error('Error loading data:', error);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Handler functions
  const handleLogout = () => {
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    toast({
      title: 'Logged Out',
      description: 'You have been logged out successfully',
    });
    setLocation('/admin-login');
  };

  // UI state management
  const getTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverviewTab();
      case 'calendar':
        return renderCalendarTab();
      case 'analytics':
        return renderAnalyticsTab();
      case 'content':
        return renderContentTab();
      case 'files':
        return renderFilesTab();
      case 'drive':
        return renderDriveTab();
      default:
        return renderOverviewTab();
    }
  };

  // Render functions for each tab
  const renderOverviewTab = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-lg" style={{ color: '#333132' }}>Loading dashboard data...</div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Empty state cards - will be populated with real data */}
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold" style={{ color: '#333132' }}>0</div>
              <p className="text-sm text-gray-600">Total Posts</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold" style={{ color: '#333132' }}>0</div>
              <p className="text-sm text-gray-600">Active Campaigns</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold" style={{ color: '#333132' }}>0</div>
              <p className="text-sm text-gray-600">Total Reach</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold" style={{ color: '#333132' }}>0%</div>
              <p className="text-sm text-gray-600">Engagement Rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Empty state for posts */}
        <Card>
          <CardHeader>
            <CardTitle style={{ color: '#333132' }}>Recent Posts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600">No posts available</p>
              <p className="text-sm text-gray-500">Connect social media accounts to view posts</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderCalendarTab = () => (
    <Card>
      <CardHeader>
        <CardTitle style={{ color: '#333132' }}>Content Calendar</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">No scheduled content</p>
          <p className="text-sm text-gray-500">Create and schedule posts to see them here</p>
        </div>
      </CardContent>
    </Card>
  );

  const renderAnalyticsTab = () => (
    <Card>
      <CardHeader>
        <CardTitle style={{ color: '#333132' }}>Analytics Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">No analytics data available</p>
          <p className="text-sm text-gray-500">Connect accounts to view performance metrics</p>
        </div>
      </CardContent>
    </Card>
  );

  const renderContentTab = () => (
    <Card>
      <CardHeader>
        <CardTitle style={{ color: '#333132' }}>Content Library</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <FileImage className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">Content library is empty</p>
          <p className="text-sm text-gray-500">Upload media assets to build your library</p>
        </div>
      </CardContent>
    </Card>
  );

  const renderFilesTab = () => (
    <Card>
      <CardHeader>
        <CardTitle style={{ color: '#333132' }}>File Transfers</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">No file transfers</p>
          <p className="text-sm text-gray-500">File transfer history will appear here</p>
        </div>
      </CardContent>
    </Card>
  );

  const renderDriveTab = () => (
    <Card>
      <CardHeader>
        <CardTitle style={{ color: '#333132' }}>Google Drive Access</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <FolderOpen className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">Drive integration not configured</p>
          <p className="text-sm text-gray-500">Configure Google Drive access to manage files</p>
        </div>
      </CardContent>
    </Card>
  );

  // Main render function
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FEFCF7' }}>
      {/* Header */}
      <div className="border-b-2 px-6 py-6" style={{ 
        backgroundColor: '#333132',
        borderBottomColor: '#F5C72E' 
      }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Social Media Dashboard</h1>
            <p className="text-gray-300 mt-1">Manage content, campaigns, and social engagement</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ 
              backgroundColor: '#F5C72E', 
              color: '#333132',
              fontSize: '14px',
              padding: '8px 16px',
              fontWeight: '600'
            }}>
              Social Media Team
            </Badge>
            <Button 
              onClick={() => setShowModal(true)}
              className="hover:opacity-90 transition-all duration-200 font-semibold px-6 py-3"
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Post
            </Button>
            <Button 
              onClick={handleLogout}
              className="hover:opacity-90 transition-all duration-200 font-semibold px-6 py-3 border-2"
              style={{ 
                backgroundColor: 'transparent', 
                color: '#F5C72E',
                borderColor: '#F5C72E'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#F5C72E';
                e.currentTarget.style.color = '#333132';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#F5C72E';
              }}
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: <Home className="w-4 h-4" /> },
            { id: 'calendar', label: 'Content Calendar', icon: <Calendar className="w-4 h-4" /> },
            { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
            { id: 'content', label: 'Content Library', icon: <FileImage className="w-4 h-4" /> },
            { id: 'files', label: 'File Transfers', icon: <Upload className="w-4 h-4" /> },
            { id: 'drive', label: 'Google Drive', icon: <FolderOpen className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'border-b-2 font-semibold'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
              style={activeTab === tab.id ? {
                borderBottomColor: '#F5C72E',
                color: '#333132'
              } : {}}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {getTabContent()}
      </div>
    </div>
  );
};

export default SocialMediaDashboard;
