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
  LogOut
} from 'lucide-react';

// Mock social media data
const mockPosts = [
  { id: 1, platform: 'Instagram', content: 'New product launch! Check out our latest innovation...', status: 'Scheduled', scheduledFor: '2025-07-27 10:00', engagement: { likes: 245, comments: 12, shares: 8 } },
  { id: 2, platform: 'Facebook', content: 'Behind the scenes at our Dublin office...', status: 'Published', publishedAt: '2025-07-24 14:30', engagement: { likes: 189, comments: 23, shares: 15 } },
  { id: 3, platform: 'LinkedIn', content: 'Industry insights: The future of digital marketing...', status: 'Draft', scheduledFor: '', engagement: { likes: 0, comments: 0, shares: 0 } },
  { id: 4, platform: 'Twitter', content: 'Quick tip Tuesday: How to improve your SEO...', status: 'Published', publishedAt: '2025-07-25 09:15', engagement: { likes: 156, comments: 8, shares: 32 } }
];

const mockCampaigns = [
  { id: 1, name: 'Summer Product Launch', platforms: ['Instagram', 'Facebook'], status: 'Active', reach: 15420, engagement: 8.4, budget: 500, spent: 287 },
  { id: 2, name: 'Brand Awareness Q3', platforms: ['LinkedIn', 'Twitter'], status: 'Planning', reach: 0, engagement: 0, budget: 750, spent: 0 },
  { id: 3, name: 'Customer Stories', platforms: ['Instagram', 'Facebook', 'LinkedIn'], status: 'Completed', reach: 23650, engagement: 12.1, budget: 300, spent: 295 }
];

const mockImpactClients = [
  { 
    id: 1, 
    name: 'TechCorp Ireland', 
    industry: 'Technology', 
    monthlySpend: '€2,500', 
    accountManager: 'Sarah Connor',
    platforms: ['LinkedIn', 'Twitter', 'Instagram'],
    status: 'Active',
    lastCampaign: 'Enterprise Solutions Launch',
    engagement: 12.4,
    roi: '+185%',
    joinDate: '2024-03-15',
    googleDriveUrl: 'https://drive.google.com/drive/folders/1TechCorp_Ireland_2025',
    socialLinks: {
      Facebook: 'https://facebook.com/techcorp',
      Instagram: 'https://instagram.com/techcorp_ie',
      LinkedIn: 'https://linkedin.com/company/techcorp',
      Twitter: 'https://twitter.com/techcorp_ie',
      YouTube: '',
      Pinterest: ''
    }
  },
  { 
    id: 2, 
    name: 'Green Energy Dublin', 
    industry: 'Renewable Energy', 
    monthlySpend: '€1,800', 
    accountManager: 'John Smith',
    platforms: ['Facebook', 'LinkedIn', 'YouTube'],
    status: 'Active',
    lastCampaign: 'Sustainability Awareness',
    engagement: 9.8,
    roi: '+142%',
    joinDate: '2024-01-22',
    googleDriveUrl: 'https://drive.google.com/drive/folders/1Green_Energy_Dublin_2025',
    socialLinks: {
      Facebook: 'https://facebook.com/greenenergydublin',
      Instagram: '',
      LinkedIn: 'https://linkedin.com/company/green-energy-dublin',
      Twitter: '',
      YouTube: 'https://youtube.com/@greenenergydublin',
      Pinterest: ''
    }
  },
  { 
    id: 3, 
    name: 'Healthcare Plus', 
    industry: 'Healthcare', 
    monthlySpend: '€3,200', 
    accountManager: 'Emma Watson',
    platforms: ['Instagram', 'Facebook', 'TikTok'],
    status: 'Active',
    lastCampaign: 'Mental Health Awareness',
    engagement: 15.2,
    roi: '+201%',
    joinDate: '2023-11-08',
    googleDriveUrl: 'https://drive.google.com/drive/folders/1Healthcare_Plus_2025',
    socialLinks: {
      Facebook: 'https://facebook.com/healthcareplus',
      Instagram: 'https://instagram.com/healthcareplus_ie',
      LinkedIn: '',
      Twitter: '',
      YouTube: '',
      Pinterest: 'https://pinterest.com/healthcareplus'
    }
  },
  { 
    id: 4, 
    name: 'Financial Services Ltd', 
    industry: 'Finance', 
    monthlySpend: '€4,100', 
    accountManager: 'Michael Brown',
    platforms: ['LinkedIn', 'Twitter'],
    status: 'Premium',
    lastCampaign: 'Investment Solutions',
    engagement: 8.7,
    roi: '+156%',
    joinDate: '2023-09-12',
    googleDriveUrl: 'https://drive.google.com/drive/folders/1Financial_Services_Ltd_2025',
    socialLinks: {
      Facebook: '',
      Instagram: '',
      LinkedIn: 'https://linkedin.com/company/financial-services-ltd',
      Twitter: 'https://twitter.com/financialservices_ie',
      YouTube: '',
      Pinterest: ''
    }
  }
];

// Mock content calendar data with enhanced client metrics
const mockContentCalendar = [
  {
    id: 1,
    clientId: 1,
    clientName: 'TechCorp Ireland',
    date: '2025-07-27',
    platform: 'Instagram',
    contentType: 'image',
    thumbnail: 'https://via.placeholder.com/300x300/F5C72E/333132?text=Tech+Post',
    caption: 'Excited to announce our latest AI innovation! 🚀 Revolutionizing how businesses approach digital transformation. #TechCorp #AI #Innovation #Dublin',
    status: 'scheduled',
    scheduledTime: '10:00',
    engagement: { likes: 0, comments: 0, shares: 0, reach: 0 },
    performance: { ctr: 0, engagement_rate: 0 },
    audience: { target: 'Tech professionals 25-45', demographics: '65% Male, 35% Female' }
  },
  {
    id: 2,
    clientId: 2,
    clientName: 'Green Energy Dublin',
    date: '2025-07-27',
    platform: 'Facebook',
    contentType: 'video',
    thumbnail: 'https://via.placeholder.com/300x300/22c55e/ffffff?text=Green+Video',
    caption: 'Solar power is the future! ☀️ Join us in making Dublin greener, one rooftop at a time. #SolarPower #GreenEnergy #Dublin #Environment',
    status: 'posted',
    postedTime: '09:30',
    engagement: { likes: 342, comments: 28, shares: 67, reach: 15420 },
    performance: { ctr: 4.2, engagement_rate: 8.7 },
    audience: { target: 'Environmentally conscious homeowners', demographics: '52% Female, 48% Male' }
  },
  {
    id: 3,
    clientId: 3,
    clientName: 'Healthcare Plus',
    date: '2025-07-28',
    platform: 'Instagram',
    contentType: 'carousel',
    thumbnail: 'https://via.placeholder.com/300x300/3b82f6/ffffff?text=Health+Tips',
    caption: 'Mental Health Monday: 5 simple tips to boost your wellbeing 💙 Swipe to learn more! #MentalHealth #Wellness #HealthcarePlus #MondayMotivation',
    status: 'pending_review',
    reviewDeadline: '2025-07-27',
    engagement: { likes: 0, comments: 0, shares: 0, reach: 0 },
    performance: { ctr: 0, engagement_rate: 0 },
    audience: { target: 'Health-conscious individuals 30-55', demographics: '68% Female, 32% Male' }
  },
  {
    id: 4,
    clientId: 4,
    clientName: 'Financial Services Ltd',
    date: '2025-07-29',
    platform: 'LinkedIn',
    contentType: 'image',
    thumbnail: 'https://via.placeholder.com/300x300/8B5CF6/ffffff?text=Finance+Tips',
    caption: 'Investment wisdom: Diversification is key to building lasting wealth. Our experts share insights on portfolio management. #Investment #Finance #WealthManagement',
    status: 'draft',
    draftNotes: 'Needs approval from compliance team',
    engagement: { likes: 0, comments: 0, shares: 0, reach: 0 },
    performance: { ctr: 0, engagement_rate: 0 },
    audience: { target: 'Business owners & investors', demographics: '58% Male, 42% Female' }
  },
  {
    id: 5,
    clientId: 1,
    clientName: 'TechCorp Ireland',
    date: '2025-07-25',
    platform: 'LinkedIn',
    contentType: 'video',
    thumbnail: 'https://via.placeholder.com/300x300/F5C72E/333132?text=Tech+Video',
    caption: 'Behind the scenes: How our Dublin team develops cutting-edge AI solutions for Irish businesses. #TechCorp #Dublin #AI #TeamWork',
    status: 'posted',
    postedTime: '14:30',
    engagement: { likes: 289, comments: 15, shares: 43, reach: 8750 },
    performance: { ctr: 3.8, engagement_rate: 6.2 },
    audience: { target: 'Tech professionals 25-45', demographics: '65% Male, 35% Female' }
  },
  {
    id: 6,
    clientId: 3,
    clientName: 'Healthcare Plus',
    date: '2025-07-24',
    platform: 'Facebook',
    contentType: 'image',
    thumbnail: 'https://via.placeholder.com/300x300/3b82f6/ffffff?text=Health+Care',
    caption: 'Did you know? Regular check-ups can prevent 80% of serious health issues. Book your appointment today! #HealthcarePlus #Prevention #Health',
    status: 'posted',
    postedTime: '11:15',
    engagement: { likes: 156, comments: 12, shares: 21, reach: 5680 },
    performance: { ctr: 2.9, engagement_rate: 4.8 },
    audience: { target: 'Health-conscious individuals 30-55', demographics: '68% Female, 32% Male' }
  }
];

// Client performance analytics
const clientPerformanceMetrics: Record<number, {
  monthlyReach: number;
  avgEngagement: number;
  totalPosts: number;
  bestPerformingPost: string;
  growthRate: string;
  audienceGrowth: number;
  topHashtags: string[];
  peakTimes: string[];
}> = {
  1: { // TechCorp Ireland
    monthlyReach: 45820,
    avgEngagement: 7.2,
    totalPosts: 12,
    bestPerformingPost: 'AI Innovation Announcement',
    growthRate: '+23%',
    audienceGrowth: 1250,
    topHashtags: ['#TechCorp', '#AI', '#Innovation', '#Dublin'],
    peakTimes: ['9:00 AM', '2:00 PM', '6:00 PM']
  },
  2: { // Green Energy Dublin
    monthlyReach: 38960,
    avgEngagement: 9.1,
    totalPosts: 8,
    bestPerformingPost: 'Solar Installation Time-lapse',
    growthRate: '+31%',
    audienceGrowth: 890,
    topHashtags: ['#SolarPower', '#GreenEnergy', '#Dublin', '#Environment'],
    peakTimes: ['8:00 AM', '12:00 PM', '7:00 PM']
  },
  3: { // Healthcare Plus
    monthlyReach: 52340,
    avgEngagement: 6.8,
    totalPosts: 15,
    bestPerformingPost: 'Mental Health Awareness Campaign',
    growthRate: '+18%',
    audienceGrowth: 2100,
    topHashtags: ['#MentalHealth', '#Wellness', '#HealthcarePlus', '#Health'],
    peakTimes: ['7:00 AM', '1:00 PM', '8:00 PM']
  },
  4: { // Financial Services Ltd
    monthlyReach: 29750,
    avgEngagement: 5.4,
    totalPosts: 10,
    bestPerformingPost: 'Investment Strategy Webinar',
    growthRate: '+15%',
    audienceGrowth: 650,
    topHashtags: ['#Investment', '#Finance', '#WealthManagement', '#Dublin'],
    peakTimes: ['9:00 AM', '3:00 PM', '5:00 PM']
  }
};

// WeTransfer mock data
const mockWeTransferData = [
  {
    id: 1,
    transferId: 'wt_tech_001',
    clientName: 'TechCorp Ireland',
    fileName: 'Tech_Social_Assets_July.zip',
    fileSize: '47.2 MB',
    sender: 'sarah.connor@wasper.ai',
    recipient: 'marketing@techcorp.ie',
    status: 'sent',
    downloadUrl: 'https://wetransfer.com/downloads/tech_assets_001',
    expiresAt: '2025-08-03',
    sentAt: '2025-07-26 14:30'
  },
  {
    id: 2,
    transferId: 'wt_green_002',
    clientName: 'Green Energy Dublin',
    fileName: 'Solar_Campaign_Videos.zip',
    fileSize: '156.8 MB',
    sender: 'john.smith@wasper.ai',
    recipient: 'content@greenenergy.ie',
    status: 'delivered',
    downloadUrl: 'https://wetransfer.com/downloads/green_videos_002',
    expiresAt: '2025-08-02',
    sentAt: '2025-07-25 11:15'
  },
  {
    id: 3,
    transferId: 'wt_health_003',
    clientName: 'Healthcare Plus',
    fileName: 'Mental_Health_Graphics.zip',
    fileSize: '23.4 MB',
    sender: 'emma.watson@wasper.ai',
    recipient: 'team@healthcareplus.ie',
    status: 'pending',
    downloadUrl: '',
    expiresAt: '2025-08-04',
    sentAt: '2025-07-26 16:45'
  }
];

const mockAnalytics = {
  totalFollowers: 12847,
  monthlyReach: 45230,
  engagementRate: 6.8,
  topPerformingPost: 'Product launch announcement',
  platformBreakdown: {
    Instagram: { followers: 5420, growth: '+12%' },
    Facebook: { followers: 3250, growth: '+8%' },
    LinkedIn: { followers: 2890, growth: '+15%' },
    Twitter: { followers: 1287, growth: '+5%' }
  }
};

export default function SocialMediaDashboard() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPost, setNewPost] = useState({
    platform: '',
    content: '',
    scheduledFor: '',
    mediaType: 'text',
    hashtags: ''
  });
  const { toast } = useToast();

  const handleLogout = () => {
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
    setLocation('/staff-login');
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Instagram': return <Instagram className="w-4 h-4" />;
      case 'Facebook': return <Facebook className="w-4 h-4" />;
      case 'LinkedIn': return <Linkedin className="w-4 h-4" />;
      case 'Twitter': return <Twitter className="w-4 h-4" />;
      case 'YouTube': return <Youtube className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Published': return 'bg-green-100 text-green-800';
      case 'Scheduled': return 'bg-blue-100 text-blue-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Planning': return 'bg-yellow-100 text-yellow-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCreatePost = () => {
    toast({
      title: "Post Created",
      description: `New ${newPost.platform} post has been ${newPost.scheduledFor ? 'scheduled' : 'saved as draft'}.`,
    });
    setShowNewPost(false);
    setNewPost({ platform: '', content: '', scheduledFor: '', mediaType: 'text', hashtags: '' });
  };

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
              onClick={() => setShowNewPost(true)}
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

      {/* Main Content */}
      <div className="p-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-10 bg-white border-2 border-gray-200 rounded-xl p-2 shadow-sm">
            <TabsTrigger 
              value="overview"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'overview' ? '#F5C72E' : 'transparent',
                color: activeTab === 'overview' ? '#333132' : '#666666'
              }}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="content"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'content' ? '#F5C72E' : 'transparent',
                color: activeTab === 'content' ? '#333132' : '#666666'
              }}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Content
            </TabsTrigger>
            <TabsTrigger 
              value="campaigns"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'campaigns' ? '#F5C72E' : 'transparent',
                color: activeTab === 'campaigns' ? '#333132' : '#666666'
              }}
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Campaigns
            </TabsTrigger>
            <TabsTrigger 
              value="analytics"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'analytics' ? '#F5C72E' : 'transparent',
                color: activeTab === 'analytics' ? '#333132' : '#666666'
              }}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="calendar"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'calendar' ? '#F5C72E' : 'transparent',
                color: activeTab === 'calendar' ? '#333132' : '#666666'
              }}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Calendar
            </TabsTrigger>
            <TabsTrigger 
              value="content-calendar"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'content-calendar' ? '#F5C72E' : 'transparent',
                color: activeTab === 'content-calendar' ? '#333132' : '#666666'
              }}
            >
              <Grid3X3 className="w-4 h-4 mr-2" />
              Content Calendar
            </TabsTrigger>
            <TabsTrigger 
              value="client-analytics"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'client-analytics' ? '#F5C72E' : 'transparent',
                color: activeTab === 'client-analytics' ? '#333132' : '#666666'
              }}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Client Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="file-transfers"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'file-transfers' ? '#F5C72E' : 'transparent',
                color: activeTab === 'file-transfers' ? '#333132' : '#666666'
              }}
            >
              <Upload className="w-4 h-4 mr-2" />
              File Transfers
            </TabsTrigger>
            <TabsTrigger 
              value="impact"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'impact' ? '#F5C72E' : 'transparent',
                color: activeTab === 'impact' ? '#333132' : '#666666'
              }}
            >
              <Users className="w-4 h-4 mr-2" />
              Impact Clients
            </TabsTrigger>
            <TabsTrigger 
              value="settings"
              className="transition-all duration-200 font-medium"
              style={{ 
                backgroundColor: activeTab === 'settings' ? '#F5C72E' : 'transparent',
                color: activeTab === 'settings' ? '#333132' : '#666666'
              }}
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-8">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #F5C72E' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Total Followers</CardTitle>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <Users className="h-4 w-4" style={{ color: '#333132' }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#333132' }}>{mockAnalytics.totalFollowers.toLocaleString()}</div>
                  <p className="text-sm font-medium text-green-600">+15% from last month</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #F5C72E' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Monthly Reach</CardTitle>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <Eye className="h-4 w-4" style={{ color: '#333132' }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#333132' }}>{mockAnalytics.monthlyReach.toLocaleString()}</div>
                  <p className="text-sm font-medium text-green-600">+22% from last month</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #F5C72E' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Engagement Rate</CardTitle>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <Heart className="h-4 w-4" style={{ color: '#333132' }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#333132' }}>{mockAnalytics.engagementRate}%</div>
                  <p className="text-sm font-medium text-green-600">+1.2% from last month</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #F5C72E' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Posts This Week</CardTitle>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <MessageSquare className="h-4 w-4" style={{ color: '#333132' }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#333132' }}>18</div>
                  <p className="text-sm font-medium text-blue-600">3 scheduled</p>
                </CardContent>
              </Card>
            </div>

            {/* Platform Performance */}
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <BarChart3 className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Platform Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {Object.entries(mockAnalytics.platformBreakdown).map(([platform, data]) => (
                    <div 
                      key={platform} 
                      className="p-5 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border-l-4" 
                      style={{ 
                        backgroundColor: '#FFFBF0',
                        borderLeftColor: '#F5C72E'
                      }}
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                          {getPlatformIcon(platform)}
                        </div>
                        <span className="font-semibold" style={{ color: '#333132' }}>{platform}</span>
                      </div>
                      <p className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>{data.followers.toLocaleString()}</p>
                      <p className="text-sm font-medium text-green-600">{data.growth}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Posts */}
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <MessageSquare className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Recent Content
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {mockPosts.slice(0, 3).map((post) => (
                    <div 
                      key={post.id} 
                      className="flex items-center justify-between p-5 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border-l-4" 
                      style={{ 
                        backgroundColor: '#FFFBF0',
                        borderLeftColor: '#F5C72E'
                      }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                          {getPlatformIcon(post.platform)}
                        </div>
                        <div>
                          <p className="font-semibold" style={{ color: '#333132' }}>{post.platform}</p>
                          <p className="text-sm text-gray-700 max-w-md truncate">{post.content}</p>
                          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-600">
                            <span className="flex items-center font-medium">
                              <Heart className="w-3 h-3 mr-1" style={{ color: '#F5C72E' }} />
                              {post.engagement.likes}
                            </span>
                            <span className="flex items-center font-medium">
                              <MessageSquare className="w-3 h-3 mr-1" style={{ color: '#F5C72E' }} />
                              {post.engagement.comments}
                            </span>
                            <span className="flex items-center font-medium">
                              <Share2 className="w-3 h-3 mr-1" style={{ color: '#F5C72E' }} />
                              {post.engagement.shares}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Badge 
                        className="font-semibold px-3 py-1"
                        style={{ 
                          backgroundColor: post.status === 'Published' ? '#22c55e' : 
                                         post.status === 'Scheduled' ? '#3b82f6' : '#6b7280',
                          color: 'white'
                        }}
                      >
                        {post.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content" className="space-y-8">
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <MessageSquare className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Content Library
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {mockPosts.map((post) => (
                    <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        {getPlatformIcon(post.platform)}
                        <div className="flex-1">
                          <p className="font-medium">{post.platform}</p>
                          <p className="text-sm text-gray-600">{post.content}</p>
                          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                            {post.status === 'Published' ? (
                              <span>Published: {post.publishedAt}</span>
                            ) : post.status === 'Scheduled' ? (
                              <span>Scheduled: {post.scheduledFor}</span>
                            ) : (
                              <span>Draft</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right text-sm">
                          <div className="flex items-center space-x-3">
                            <span className="flex items-center"><Heart className="w-3 h-3 mr-1" />{post.engagement.likes}</span>
                            <span className="flex items-center"><MessageSquare className="w-3 h-3 mr-1" />{post.engagement.comments}</span>
                            <span className="flex items-center"><Share2 className="w-3 h-3 mr-1" />{post.engagement.shares}</span>
                          </div>
                        </div>
                        <Badge className={getStatusColor(post.status)}>
                          {post.status}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Campaigns Tab */}
          <TabsContent value="campaigns" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Campaign Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockCampaigns.map((campaign) => (
                    <div key={campaign.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium">{campaign.name}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            {campaign.platforms.map((platform) => (
                              <div key={platform} className="flex items-center space-x-1">
                                {getPlatformIcon(platform)}
                                <span className="text-xs">{platform}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Reach</p>
                          <p className="font-medium">{campaign.reach.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Engagement</p>
                          <p className="font-medium">{campaign.engagement}%</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Budget</p>
                          <p className="font-medium">€{campaign.budget}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Spent</p>
                          <p className="font-medium">€{campaign.spent}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Advanced analytics coming soon</p>
                  <p className="text-sm text-gray-400">Detailed performance metrics and insights</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Content calendar coming soon</p>
                  <p className="text-sm text-gray-400">Visual timeline for all scheduled content</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Impact Clients Tab */}
          <TabsContent value="impact" className="space-y-8">
            {/* Impact Clients Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #F5C72E' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Total Impact Clients</CardTitle>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <Users className="h-4 w-4" style={{ color: '#333132' }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#333132' }}>{mockImpactClients.length}</div>
                  <p className="text-sm font-medium text-green-600">Premium Tier Clients</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #F5C72E' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Monthly Revenue</CardTitle>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <TrendingUp className="h-4 w-4" style={{ color: '#333132' }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#333132' }}>€11,600</div>
                  <p className="text-sm font-medium text-green-600">+18% from last month</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #F5C72E' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Avg. ROI</CardTitle>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <BarChart3 className="h-4 w-4" style={{ color: '#333132' }} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-1" style={{ color: '#333132' }}>+171%</div>
                  <p className="text-sm font-medium text-green-600">Above industry avg</p>
                </CardContent>
              </Card>
            </div>

            {/* Client List */}
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <Users className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Impact Client Portfolio
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {mockImpactClients.map((client) => (
                    <div 
                      key={client.id} 
                      className="p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border-l-4" 
                      style={{ 
                        backgroundColor: '#FFFBF0',
                        borderLeftColor: '#F5C72E'
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-3">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                              <Users className="w-6 h-6" style={{ color: '#333132' }} />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold" style={{ color: '#333132' }}>{client.name}</h3>
                              <p className="text-sm text-gray-600">{client.industry}</p>
                            </div>
                            <Badge 
                              className="font-semibold px-3 py-1"
                              style={{ 
                                backgroundColor: client.status === 'Premium' ? '#8B5CF6' : '#22c55e',
                                color: 'white'
                              }}
                            >
                              {client.status}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <div>
                              <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Monthly Spend</p>
                              <p className="text-lg font-bold" style={{ color: '#333132' }}>{client.monthlySpend}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Account Manager</p>
                              <p className="text-sm font-medium" style={{ color: '#333132' }}>{client.accountManager}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Engagement Rate</p>
                              <p className="text-lg font-bold text-green-600">{client.engagement}%</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 uppercase font-semibold mb-1">ROI</p>
                              <p className="text-lg font-bold text-green-600">{client.roi}</p>
                            </div>
                          </div>

                          <div className="mt-6 space-y-4">
                            {/* Google Drive Access */}
                            <div className="flex items-center justify-between p-4 rounded-lg border-2 border-dashed" style={{ borderColor: '#F5C72E', backgroundColor: '#FFFBF0' }}>
                              <div className="flex items-center gap-3">
                                <FolderOpen className="w-5 h-5" style={{ color: '#F5C72E' }} />
                                <div>
                                  <p className="font-semibold" style={{ color: '#333132' }}>Google Drive Folder</p>
                                  <p className="text-xs text-gray-600">All client assets & content</p>
                                </div>
                              </div>
                              <Button
                                onClick={() => {
                                  const driveUrl = 'https://drive.google.com/drive/folders/1jtbZbjxN7D3CixbtcVD_ipyUG6xEi20J?usp=sharing';
                                  alert('Client Google Drive Folder:\n\n' + driveUrl + '\n\nCopy this link and paste it in a new browser tab to access the client folder.');
                                }}
                                className="hover:opacity-80 transition-all duration-200 font-medium"
                                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              >
                                <ExternalLink className="w-4 h-4 mr-2" />
                                Show Drive Link
                              </Button>
                            </div>

                            {/* Social Platform Links */}
                            <div>
                              <p className="text-xs text-gray-500 uppercase font-semibold mb-3">Social Platform Access</p>
                              <div className="grid grid-cols-3 gap-3">
                                {Object.entries(client.socialLinks).map(([platform, url]) => (
                                  <div 
                                    key={platform}
                                    className={`flex items-center gap-2 p-3 rounded-lg border transition-all duration-200 ${
                                      url ? 'border-green-200 bg-green-50 hover:bg-green-100 cursor-pointer' : 'border-gray-200 bg-gray-50'
                                    }`}
                                    onClick={() => url && window.open(url, '_blank')}
                                  >
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                      url ? 'bg-green-500' : 'bg-gray-400'
                                    }`}>
                                      {getPlatformIcon(platform)}
                                    </div>
                                    <div className="flex-1">
                                      <p className="text-xs font-medium" style={{ color: '#333132' }}>{platform}</p>
                                      <div className="flex items-center gap-1">
                                        {url ? (
                                          <>
                                            <CheckCircle2 className="w-3 h-3 text-green-500" />
                                            <span className="text-xs text-green-600">Linked</span>
                                          </>
                                        ) : (
                                          <>
                                            <AlertCircle className="w-3 h-3 text-gray-400" />
                                            <span className="text-xs text-gray-500">Not linked</span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Last Campaign Info */}
                            <div className="flex items-center justify-between pt-2 border-t" style={{ borderTopColor: '#F5C72E', borderTopWidth: '1px' }}>
                              <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Last Campaign</p>
                                <p className="text-sm font-medium" style={{ color: '#333132' }}>{client.lastCampaign}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Client Since</p>
                                <p className="text-sm font-medium" style={{ color: '#333132' }}>{new Date(client.joinDate).toLocaleDateString('en-IE')}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Calendar Tab */}
          <TabsContent value="content-calendar" className="space-y-8">
            {/* Calendar Header */}
            <div className="flex items-center justify-between">
              <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
                <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                  <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                      <Grid3X3 className="w-4 h-4" style={{ color: '#333132' }} />
                    </div>
                    Monthly Content Calendar - July 2025
                  </CardTitle>
                </CardHeader>
              </Card>
              
              <div className="flex gap-4">
                <Button
                  onClick={() => window.open('https://drive.google.com/drive/folders/monthly-content-calendar-2025', '_blank')}
                  className="hover:opacity-80 transition-all duration-200 font-medium"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  <FolderOpen className="w-4 h-4 mr-2" />
                  Calendar Drive
                </Button>
                <div className="flex items-center gap-2">
                  <input 
                    type="text" 
                    value="https://drive.google.com/drive/folders/1jtbZbjxN7D3CixbtcVD_ipyUG6xEi20J?usp=sharing"
                    readOnly
                    className="flex-1 p-2 text-xs font-mono border rounded bg-gray-50"
                    onFocus={(e) => e.target.select()}
                  />
                  <Button
                    onClick={() => {
                      const input = document.querySelector('input[type="text"]') as HTMLInputElement;
                      if (input) {
                        input.select();
                        document.execCommand('copy');
                        alert('Copied! Paste in new browser tab');
                      }
                    }}
                    className="hover:opacity-80 transition-all duration-200 font-medium px-3"
                    style={{ backgroundColor: '#4285f4', color: 'white' }}
                  >
                    Copy
                  </Button>
                </div>
                <Button
                  onClick={() => window.open('/caption-writing-dashboard', '_blank')}
                  className="hover:opacity-80 transition-all duration-200 font-medium border-2"
                  style={{ borderColor: '#F5C72E', color: '#F5C72E', backgroundColor: 'white' }}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Caption Manager
                </Button>
              </div>
            </div>

            {/* Status Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #22c55e' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Posted</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                    {mockContentCalendar.filter(item => item.status === 'posted').length}
                  </div>
                  <p className="text-xs text-green-600">Live content</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #3b82f6' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Scheduled</CardTitle>
                  <Clock className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                    {mockContentCalendar.filter(item => item.status === 'scheduled').length}
                  </div>
                  <p className="text-xs text-blue-600">Ready to post</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #f59e0b' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Pending Review</CardTitle>
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                    {mockContentCalendar.filter(item => item.status === 'pending_review').length}
                  </div>
                  <p className="text-xs text-amber-600">Awaiting approval</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #6b7280' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Drafts</CardTitle>
                  <Edit className="h-4 w-4 text-gray-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                    {mockContentCalendar.filter(item => item.status === 'draft').length}
                  </div>
                  <p className="text-xs text-gray-600">In progress</p>
                </CardContent>
              </Card>
            </div>

            {/* Instagram-Style Visual Calendar */}
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <Calendar className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Visual Content Feed
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {mockContentCalendar.map((content) => (
                    <div 
                      key={content.id}
                      className="group relative rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer"
                      onClick={() => {
                        // Show enhanced content details
                        const metrics = clientPerformanceMetrics[content.clientId];
                        const details = `
📱 CONTENT DETAILS
Client: ${content.clientName}
Platform: ${content.platform}
Status: ${content.status.replace('_', ' ').toUpperCase()}
${content.status === 'posted' ? `Posted: ${content.postedTime}` : ''}
${content.status === 'scheduled' ? `Scheduled: ${content.scheduledTime}` : ''}

📝 CAPTION
${content.caption}

📊 PERFORMANCE (This Post)
${content.status === 'posted' ? `
Likes: ${content.engagement.likes}
Comments: ${content.engagement.comments} 
Shares: ${content.engagement.shares}
Reach: ${content.engagement.reach}
Engagement Rate: ${content.performance.engagement_rate}%
` : 'Performance data available after posting'}

🎯 TARGET AUDIENCE
${content.audience.target}
Demographics: ${content.audience.demographics}

📈 CLIENT OVERVIEW
Monthly Reach: ${metrics.monthlyReach.toLocaleString()}
Avg Engagement: ${metrics.avgEngagement}%
Growth Rate: ${metrics.growthRate}
Best Post: ${metrics.bestPerformingPost}
                        `;
                        alert(details);
                      }}
                    >
                      {/* Thumbnail */}
                      <div className="aspect-square relative">
                        <img 
                          src={content.thumbnail} 
                          alt={`${content.clientName} content`}
                          className="w-full h-full object-cover"
                        />
                        
                        {/* Content Type Indicator */}
                        <div className="absolute top-3 right-3">
                          {content.contentType === 'video' && (
                            <div className="w-8 h-8 rounded-full bg-black bg-opacity-60 flex items-center justify-center">
                              <Play className="w-4 h-4 text-white" />
                            </div>
                          )}
                          {content.contentType === 'carousel' && (
                            <div className="w-8 h-8 rounded-full bg-black bg-opacity-60 flex items-center justify-center">
                              <Grid3X3 className="w-4 h-4 text-white" />
                            </div>
                          )}
                        </div>

                        {/* Status Badge */}
                        <div className="absolute top-3 left-3">
                          <Badge 
                            className="font-semibold px-2 py-1 text-xs"
                            style={{ 
                              backgroundColor: 
                                content.status === 'posted' ? '#22c55e' :
                                content.status === 'scheduled' ? '#3b82f6' :
                                content.status === 'pending_review' ? '#f59e0b' :
                                '#6b7280',
                              color: 'white'
                            }}
                          >
                            {content.status === 'posted' ? 'POSTED' :
                             content.status === 'scheduled' ? 'SCHEDULED' :
                             content.status === 'pending_review' ? 'REVIEW' :
                             'DRAFT'}
                          </Badge>
                        </div>

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 text-center text-white p-4">
                            <Eye className="w-6 h-6 mx-auto mb-2" />
                            <p className="text-sm font-medium">View Details</p>
                          </div>
                        </div>
                      </div>

                      {/* Content Info */}
                      <div className="p-4 bg-white">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                            {getPlatformIcon(content.platform)}
                          </div>
                          <span className="text-sm font-semibold" style={{ color: '#333132' }}>{content.platform}</span>
                        </div>
                        
                        <h4 className="font-bold text-sm mb-1" style={{ color: '#333132' }}>{content.clientName}</h4>
                        <p className="text-xs text-gray-600 line-clamp-2 mb-2">{content.caption}</p>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{content.date}</span>
                          {content.status === 'scheduled' && (
                            <span className="text-blue-600 font-medium">{content.scheduledTime}</span>
                          )}
                          {content.status === 'posted' && (
                            <span className="text-green-600 font-medium">{content.postedTime}</span>
                          )}
                          {content.status === 'pending_review' && (
                            <span className="text-amber-600 font-medium">Due: {content.reviewDeadline}</span>
                          )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2 mt-3">
                          {content.status === 'pending_review' && (
                            <Button
                              size="sm"
                              className="flex-1 text-xs font-medium"
                              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                alert(`Review notification sent to ${content.clientName}`);
                              }}
                            >
                              <Bell className="w-3 h-3 mr-1" />
                              Notify Client
                            </Button>
                          )}
                          {content.status === 'scheduled' && (
                            <Button
                              size="sm"
                              className="flex-1 text-xs font-medium"
                              style={{ backgroundColor: '#22c55e', color: 'white' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                alert(`Posted to ${content.platform} for ${content.clientName}`);
                              }}
                            >
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Mark Posted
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

          {/* Client Analytics Tab */}
          <TabsContent value="client-analytics" className="space-y-8">
            {/* Analytics Header */}
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <BarChart3 className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Client Performance Analytics - July 2025
                </CardTitle>
              </CardHeader>
            </Card>

            {/* Client Performance Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {mockImpactClients.map((client) => {
                const metrics = clientPerformanceMetrics[client.id];
                return (
                  <Card key={client.id} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white' }}>
                    <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '1px' }}>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg font-bold" style={{ color: '#333132' }}>
                          {client.name}
                        </CardTitle>
                        <Badge 
                          className="font-semibold px-3 py-1"
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        >
                          {client.monthlySpend}/month
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{client.industry} • {client.accountManager}</p>
                    </CardHeader>
                    <CardContent className="pt-6">
                      {/* Key Performance Metrics */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#FFFBF0' }}>
                          <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                            {metrics.monthlyReach.toLocaleString()}
                          </div>
                          <p className="text-xs text-gray-600 uppercase font-medium">Monthly Reach</p>
                        </div>
                        <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#FFFBF0' }}>
                          <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                            {metrics.avgEngagement}%
                          </div>
                          <p className="text-xs text-gray-600 uppercase font-medium">Avg Engagement</p>
                        </div>
                        <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#FFFBF0' }}>
                          <div className="text-2xl font-bold mb-1 text-green-600">
                            {metrics.growthRate}
                          </div>
                          <p className="text-xs text-gray-600 uppercase font-medium">Growth Rate</p>
                        </div>
                        <div className="text-center p-4 rounded-lg" style={{ backgroundColor: '#FFFBF0' }}>
                          <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                            +{metrics.audienceGrowth.toLocaleString()}
                          </div>
                          <p className="text-xs text-gray-600 uppercase font-medium">New Followers</p>
                        </div>
                      </div>

                      {/* Content Performance */}
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-semibold" style={{ color: '#333132' }}>Total Posts This Month</p>
                            <span className="text-lg font-bold" style={{ color: '#F5C72E' }}>{metrics.totalPosts}</span>
                          </div>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-semibold" style={{ color: '#333132' }}>Best Performing Post</p>
                            <span className="text-sm text-gray-600">{metrics.bestPerformingPost}</span>
                          </div>
                        </div>

                        {/* Top Hashtags */}
                        <div>
                          <p className="text-sm font-semibold mb-2" style={{ color: '#333132' }}>Top Hashtags</p>
                          <div className="flex flex-wrap gap-2">
                            {metrics.topHashtags.map((hashtag: string, index: number) => (
                              <span 
                                key={index}
                                className="px-2 py-1 rounded-full text-xs font-medium"
                                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              >
                                {hashtag}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Optimal Posting Times */}
                        <div>
                          <p className="text-sm font-semibold mb-2" style={{ color: '#333132' }}>Peak Engagement Times</p>
                          <div className="flex gap-2">
                            {metrics.peakTimes.map((time: string, index: number) => (
                              <div 
                                key={index}
                                className="flex-1 text-center py-2 px-3 rounded-lg border"
                                style={{ borderColor: '#F5C72E', backgroundColor: '#FFFBF0' }}
                              >
                                <div className="text-sm font-bold" style={{ color: '#333132' }}>{time}</div>
                                <div className="text-xs text-gray-600">High Engagement</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex gap-2 pt-4 border-t" style={{ borderTopColor: '#F5C72E', borderTopWidth: '1px' }}>
                          <Button
                            size="sm"
                            className="flex-1 font-medium"
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                            onClick={() => window.open(client.googleDriveUrl, '_blank')}
                          >
                            <FolderOpen className="w-3 h-3 mr-1" />
                            View Drive
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 font-medium"
                            style={{ borderColor: '#F5C72E', color: '#F5C72E' }}
                            onClick={() => alert(`Detailed monthly report for ${client.name} will be generated and sent to their email.`)}
                          >
                            <Download className="w-3 h-3 mr-1" />
                            Send Report
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Overall Performance Summary */}
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <TrendingUp className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Overall Client Performance Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center p-6 rounded-xl" style={{ backgroundColor: '#FFFBF0' }}>
                    <div className="text-3xl font-bold mb-2" style={{ color: '#333132' }}>
                      {Object.values(clientPerformanceMetrics).reduce((sum, client) => sum + client.monthlyReach, 0).toLocaleString()}
                    </div>
                    <p className="text-sm font-semibold text-gray-600">Total Monthly Reach</p>
                    <p className="text-xs text-gray-500 mt-1">Across all Impact clients</p>
                  </div>
                  <div className="text-center p-6 rounded-xl" style={{ backgroundColor: '#FFFBF0' }}>
                    <div className="text-3xl font-bold mb-2" style={{ color: '#333132' }}>
                      {(Object.values(clientPerformanceMetrics).reduce((sum, client) => sum + client.avgEngagement, 0) / Object.values(clientPerformanceMetrics).length).toFixed(1)}%
                    </div>
                    <p className="text-sm font-semibold text-gray-600">Average Engagement</p>
                    <p className="text-xs text-gray-500 mt-1">Cross-platform average</p>
                  </div>
                  <div className="text-center p-6 rounded-xl" style={{ backgroundColor: '#FFFBF0' }}>
                    <div className="text-3xl font-bold mb-2" style={{ color: '#333132' }}>
                      {Object.values(clientPerformanceMetrics).reduce((sum, client) => sum + client.totalPosts, 0)}
                    </div>
                    <p className="text-sm font-semibold text-gray-600">Total Posts</p>
                    <p className="text-xs text-gray-500 mt-1">Published this month</p>
                  </div>
                  <div className="text-center p-6 rounded-xl" style={{ backgroundColor: '#FFFBF0' }}>
                    <div className="text-3xl font-bold mb-2 text-green-600">
                      +{Object.values(clientPerformanceMetrics).reduce((sum, client) => sum + client.audienceGrowth, 0).toLocaleString()}
                    </div>
                    <p className="text-sm font-semibold text-gray-600">New Followers</p>
                    <p className="text-xs text-gray-500 mt-1">Combined growth</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* File Transfers Tab */}
          <TabsContent value="file-transfers" className="space-y-8">
            {/* WeTransfer Header */}
            <div className="flex items-center justify-between">
              <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
                <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                  <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                      <Upload className="w-4 h-4" style={{ color: '#333132' }} />
                    </div>
                    File Transfer Management
                  </CardTitle>
                </CardHeader>
              </Card>
              
              <div className="flex gap-4">
                <Button
                  onClick={() => window.open('https://drive.google.com/drive/u/0/my-drive', '_blank')}
                  className="hover:opacity-80 transition-all duration-200 font-medium"
                  style={{ backgroundColor: '#4285f4', color: 'white' }}
                >
                  <FolderOpen className="w-4 h-4 mr-2" />
                  Main Google Drive
                </Button>
                <Button
                  onClick={() => {
                    alert(`WeTransfer API Retired ⚠️\n\nWeTransfer discontinued their public API in 2019.\n\nAlternatives:\n• Use WeTransfer manually in browser\n• Share files via Google Drive\n• Send email attachments with SendGrid\n\nClick the "Use WeTransfer Manually" button below for browser access.`);
                  }}
                  className="hover:opacity-80 transition-all duration-200 font-medium"
                  style={{ backgroundColor: '#f59e0b', color: 'white' }}
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  API Retired
                </Button>
              </div>
            </div>

            {/* Transfer Status Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #22c55e' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Received</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                    {mockWeTransferData.filter(item => item.status === 'delivered').length}
                  </div>
                  <p className="text-xs text-green-600">Successfully received</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #3b82f6' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Sent</CardTitle>
                  <Send className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                    {mockWeTransferData.filter(item => item.status === 'sent').length}
                  </div>
                  <p className="text-xs text-blue-600">Awaiting download</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300" style={{ backgroundColor: 'white', borderTop: '4px solid #f59e0b' }}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-semibold" style={{ color: '#333132' }}>Pending</CardTitle>
                  <Clock className="h-4 w-4 text-amber-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-1" style={{ color: '#333132' }}>
                    {mockWeTransferData.filter(item => item.status === 'pending').length}
                  </div>
                  <p className="text-xs text-amber-600">Processing upload</p>
                </CardContent>
              </Card>
            </div>

            {/* Active Transfers List */}
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <FileImage className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Recent File Transfers
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {mockWeTransferData.map((transfer) => (
                    <div 
                      key={transfer.id}
                      className="flex items-center justify-between p-4 rounded-lg border hover:shadow-md transition-all duration-200"
                      style={{ backgroundColor: '#FFFBF0', borderColor: '#F5C72E' }}
                    >
                      {/* Transfer Info */}
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                          <FileImage className="w-6 h-6" style={{ color: '#333132' }} />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm mb-1" style={{ color: '#333132' }}>{transfer.fileName}</h4>
                          <p className="text-xs text-gray-600 mb-1">
                            {transfer.clientName} • {transfer.fileSize}
                          </p>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-gray-500">From: {transfer.sender}</span>
                            <span className="text-gray-400">→</span>
                            <span className="text-gray-500">To: {transfer.recipient}</span>
                          </div>
                        </div>
                      </div>

                      {/* Status & Actions */}
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <Badge 
                            className="font-semibold px-2 py-1 text-xs mb-1"
                            style={{ 
                              backgroundColor: 
                                transfer.status === 'delivered' ? '#22c55e' :
                                transfer.status === 'sent' ? '#3b82f6' :
                                '#f59e0b',
                              color: 'white'
                            }}
                          >
                            {transfer.status === 'delivered' ? 'RECEIVED' : transfer.status.toUpperCase()}
                          </Badge>
                          <div className="text-xs text-gray-500">
                            <div>Sent: {transfer.sentAt}</div>
                            <div>Expires: {transfer.expiresAt}</div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {transfer.downloadUrl && (
                            <Button
                              size="sm"
                              className="font-medium"
                              style={{ backgroundColor: '#22c55e', color: 'white' }}
                              onClick={() => window.open(transfer.downloadUrl, '_blank')}
                            >
                              <Download className="w-3 h-3 mr-1" />
                              Download
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="font-medium"
                            style={{ borderColor: '#F5C72E', color: '#F5C72E' }}
                            onClick={() => {
                              const details = `
📂 TRANSFER DETAILS
Transfer ID: ${transfer.transferId}
File: ${transfer.fileName}
Size: ${transfer.fileSize}
Client: ${transfer.clientName}

📧 DELIVERY INFO  
From: ${transfer.sender}
To: ${transfer.recipient}
Status: ${transfer.status.toUpperCase()}
Sent: ${transfer.sentAt}
Expires: ${transfer.expiresAt}

${transfer.downloadUrl ? `🔗 Download: ${transfer.downloadUrl}` : '⏳ Upload in progress...'}
                              `;
                              alert(details);
                            }}
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Alternative File Transfer Solutions */}
            <Card className="border-0 shadow-lg" style={{ backgroundColor: 'white' }}>
              <CardHeader className="border-b" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
                <CardTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                    <Settings className="w-4 h-4" style={{ color: '#333132' }} />
                  </div>
                  Alternative File Transfer Solutions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="mb-4 p-4 rounded-lg" style={{ backgroundColor: '#fef3c7', borderLeft: '4px solid #f59e0b' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <span className="font-semibold text-amber-800">WeTransfer API Retired</span>
                  </div>
                  <p className="text-sm text-amber-700">WeTransfer discontinued their public API in 2019. We recommend these production-ready alternatives:</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-bold mb-3" style={{ color: '#333132' }}>Recommended Solutions</h4>
                    <div className="space-y-3">
                      <div className="p-4 rounded-lg border" style={{ borderColor: '#F5C72E', backgroundColor: '#FFFBF0' }}>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#4285f4' }}>
                            <FolderOpen className="w-4 h-4 text-white" />
                          </div>
                          <h5 className="font-bold" style={{ color: '#333132' }}>Google Drive API</h5>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">Direct file sharing with clients through Google Drive</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="font-medium"
                            style={{ backgroundColor: '#4285f4', color: 'white' }}
                            onClick={() => window.open('https://developers.google.com/drive/api', '_blank')}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Learn More
                          </Button>
                        </div>
                      </div>

                      <div className="p-4 rounded-lg border" style={{ borderColor: '#F5C72E', backgroundColor: '#FFFBF0' }}>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0078d4' }}>
                            <Upload className="w-4 h-4 text-white" />
                          </div>
                          <h5 className="font-bold" style={{ color: '#333132' }}>SendGrid File Attachments</h5>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">Email files directly with professional branding</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="font-medium"
                            style={{ backgroundColor: '#0078d4', color: 'white' }}
                            onClick={() => window.open('https://docs.sendgrid.com/api-reference/mail-send/mail-send', '_blank')}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Learn More
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-bold mb-3" style={{ color: '#333132' }}>Current File Management</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#FFFBF0' }}>
                        <span className="text-sm font-medium" style={{ color: '#333132' }}>Google Drive Access</span>
                        <Badge style={{ backgroundColor: '#22c55e', color: 'white' }}>Active</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#FFFBF0' }}>
                        <span className="text-sm font-medium" style={{ color: '#333132' }}>Email Attachments</span>
                        <Badge style={{ backgroundColor: '#22c55e', color: 'white' }}>Available</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#FFFBF0' }}>
                        <span className="text-sm font-medium" style={{ color: '#333132' }}>Manual WeTransfer</span>
                        <Badge style={{ backgroundColor: '#3b82f6', color: 'white' }}>Browser Only</Badge>
                      </div>
                    </div>
                    
                    <Button
                      className="w-full mt-4 font-medium"
                      style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      onClick={() => window.open('https://wetransfer.com', '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Use WeTransfer Manually
                    </Button>

                    <div className="space-y-4">
                      <div className="p-6 rounded-lg border-2" style={{ borderColor: '#22c55e', backgroundColor: '#f0fdf4' }}>
                        <h4 className="font-bold text-lg mb-4" style={{ color: '#22c55e' }}>✅ Company Google Drive Access</h4>
                        
                        <div className="bg-white p-4 rounded-lg border-2 mb-4" style={{ borderColor: '#F5C72E' }}>
                          <p className="text-sm font-semibold mb-2" style={{ color: '#333132' }}>STEP 1: Copy this URL</p>
                          <div className="bg-gray-100 p-3 rounded text-sm font-mono break-all select-all cursor-text" style={{ color: '#333132' }}>
                            https://drive.google.com/drive/folders/1jtbZbjxN7D3CixbtcVD_ipyUG6xEi20J?usp=sharing
                          </div>
                        </div>

                        <div className="bg-white p-4 rounded-lg border-2" style={{ borderColor: '#4285f4' }}>
                          <p className="text-sm font-semibold mb-2" style={{ color: '#333132' }}>STEP 2: Instructions</p>
                          <ol className="text-sm space-y-1" style={{ color: '#333132' }}>
                            <li>1. Select and copy the URL above (Ctrl+C or Cmd+C)</li>
                            <li>2. Open a new browser tab</li>
                            <li>3. Paste the URL in the address bar</li>
                            <li>4. Press Enter to access your company folder</li>
                          </ol>
                        </div>
                      </div>
                    </div>

                    <Button
                      className="w-full mt-2 font-medium"
                      style={{ backgroundColor: '#4285f4', color: 'white' }}
                      onClick={() => {
                        // Demo Google Drive API functionality
                        alert('Google Drive API Integration\n\n✅ Create client folders automatically\n✅ Upload files with permissions\n✅ Generate shareable links\n✅ Organize by project\n\n📧 Contact admin for API setup:\n• GOOGLE_DRIVE_CLIENT_EMAIL\n• GOOGLE_DRIVE_PRIVATE_KEY\n• GOOGLE_DRIVE_PROJECT_ID');
                      }}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Google Drive API
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Social Media Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="defaultHashtags">Default Hashtags</Label>
                  <Input
                    id="defaultHashtags"
                    placeholder="#wasper #digitalmarketing #dublin"
                    defaultValue="#wasper #digitalmarketing #dublin"
                  />
                </div>
                <div>
                  <Label htmlFor="postApproval">Post Approval Required</Label>
                  <Select defaultValue="manager">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manager">Manager approval required</SelectItem>
                      <SelectItem value="none">No approval required</SelectItem>
                      <SelectItem value="all">All posts require approval</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Post Modal */}
      <Dialog open={showNewPost} onOpenChange={setShowNewPost}>
        <DialogContent className="sm:max-w-lg border-0 shadow-2xl" style={{ backgroundColor: 'white' }}>
          <DialogHeader className="border-b pb-4" style={{ borderBottomColor: '#F5C72E', borderBottomWidth: '2px' }}>
            <DialogTitle className="text-xl font-bold flex items-center gap-3" style={{ color: '#333132' }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                <Plus className="w-4 h-4" style={{ color: '#333132' }} />
              </div>
              Create New Post
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="postPlatform">Platform</Label>
                <Select value={newPost.platform} onValueChange={(value) => setNewPost({...newPost, platform: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Instagram">Instagram</SelectItem>
                    <SelectItem value="Facebook">Facebook</SelectItem>
                    <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                    <SelectItem value="Twitter">Twitter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="mediaType">Media Type</Label>
                <Select value={newPost.mediaType} onValueChange={(value) => setNewPost({...newPost, mediaType: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text Only</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="carousel">Carousel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="postContent">Content</Label>
              <Textarea
                id="postContent"
                value={newPost.content}
                onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                placeholder="Write your post content..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="postHashtags">Hashtags</Label>
              <Input
                id="postHashtags"
                value={newPost.hashtags}
                onChange={(e) => setNewPost({...newPost, hashtags: e.target.value})}
                placeholder="#hashtag1 #hashtag2 #hashtag3"
              />
            </div>
            <div>
              <Label htmlFor="scheduleTime">Schedule For (Optional)</Label>
              <Input
                id="scheduleTime"
                type="datetime-local"
                value={newPost.scheduledFor}
                onChange={(e) => setNewPost({...newPost, scheduledFor: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderTopColor: '#F5C72E', borderTopWidth: '1px' }}>
              <Button 
                variant="outline" 
                onClick={() => setShowNewPost(false)}
                className="border-2 hover:bg-gray-50 font-medium px-6"
                style={{ borderColor: '#333132', color: '#333132' }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleCreatePost} 
                className="hover:opacity-90 transition-all duration-200 font-semibold px-6"
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
              >
                <Send className="w-4 h-4 mr-2" />
                {newPost.scheduledFor ? 'Schedule Post' : 'Save Draft'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}