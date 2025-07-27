import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Home,
  Calendar, 
  BarChart3,
  FileImage,
  Upload,
  FolderOpen,
  Plus,
  LogOut,
  Video,
  Check,
  AlertCircle
} from 'lucide-react';
import { 
  FaFacebook as Facebook, 
  FaInstagram as Instagram, 
  FaLinkedin as Linkedin, 
  FaTwitter as Twitter, 
  FaYoutube as Youtube, 
  FaTiktok as TikTok 
} from 'react-icons/fa';

const SocialMediaDashboard: React.FC = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [impactClients, setImpactClients] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem('staff_token');
        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        };

        const clientsResponse = await fetch('/api/social-media/impact-clients', { headers });
        if (clientsResponse.ok) {
          const clientsData = await clientsResponse.json();
          setImpactClients(clientsData.clients || []);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    toast({
      title: 'Logged Out',
      description: 'You have been logged out successfully',
    });
    setLocation('/admin-login');
  };

  const connectSocialAccount = async (clientId: number, platform: string) => {
    try {
      // Simulate social media platform authentication
      const credentials = {
        accessToken: `demo_token_${platform}_${Date.now()}`,
        pageId: platform === 'facebook' ? `page_${clientId}` : undefined,
        userId: platform !== 'facebook' ? `user_${clientId}` : undefined,
        companyId: platform === 'linkedin' ? `company_${clientId}` : undefined
      };

      const response = await fetch('/api/social-media/connect-account', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('staff_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accountId: clientId,
          platform,
          credentials
        })
      });

      if (response.ok) {
        toast({
          title: 'Account Connected',
          description: `${platform} account connected successfully`,
        });
        // Reload client data
        const loadData = async () => {
          const token = localStorage.getItem('staff_token');
          const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          };
          const clientsResponse = await fetch('/api/social-media/impact-clients', { headers });
          if (clientsResponse.ok) {
            const clientsData = await clientsResponse.json();
            setImpactClients(clientsData.clients || []);
          }
        };
        loadData();
      } else {
        throw new Error('Connection failed');
      }
    } catch (error) {
      toast({
        title: 'Connection Failed',
        description: 'Failed to connect social media account',
        variant: 'destructive'
      });
    }
  };

  const createPost = async (clientId: number, platform: string) => {
    try {
      const postContent = `New post for ${impactClients.find(c => c.id === clientId)?.name} on ${platform}! 🚀 #marketing #business #growth`;
      
      const response = await fetch('/api/social-media/create-post', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('staff_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          clientOnboardingId: clientId,
          accountId: clientId,
          platform,
          content: postContent,
          postType: 'text',
          hashtags: ['marketing', 'business', 'growth']
        })
      });

      if (response.ok) {
        toast({
          title: 'Post Created',
          description: `Post published successfully on ${platform}`,
        });
      } else {
        throw new Error('Post creation failed');
      }
    } catch (error) {
      toast({
        title: 'Post Failed',
        description: 'Failed to create social media post',
        variant: 'destructive'
      });
    }
  };

  const getTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Active Clients</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>{impactClients.length}</div>
                  <p className="text-xs text-gray-600 mt-1">Impact & Growth clients</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Connected Accounts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>
                    {impactClients.reduce((acc, client) => {
                      return acc + Object.values(client.socialAccounts || {}).filter((account: any) => account.connected).length;
                    }, 0)}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Social media accounts</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Monthly Budget</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>
                    €{impactClients.reduce((acc, client) => acc + (client.monthlyBudget || 0), 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Total client budgets</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Recent Posts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>24</div>
                  <p className="text-xs text-gray-600 mt-1">Published this week</p>
                </CardContent>
              </Card>
            </div>

            {/* Client Social Media Accounts */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Client Social Media Management</h3>
              {impactClients.map((client) => (
                <Card key={client.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle style={{ color: '#333132' }}>{client.name}</CardTitle>
                        <p className="text-sm text-gray-600">{client.industry} • €{client.monthlyBudget}/month</p>
                      </div>
                      <Badge variant="outline" style={{ color: '#333132' }}>
                        {client.tier?.toUpperCase()} Plan
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {[
                        { platform: 'facebook', icon: Facebook, color: '#1877F2' },
                        { platform: 'instagram', icon: Instagram, color: '#E4405F' },
                        { platform: 'linkedin', icon: Linkedin, color: '#0A66C2' },
                        { platform: 'twitter', icon: Twitter, color: '#1DA1F2' },
                        { platform: 'youtube', icon: Youtube, color: '#FF0000' },
                        { platform: 'tiktok', icon: TikTok, color: '#000000' }
                      ].map(({ platform, icon: Icon, color }) => {
                        const account = client.socialAccounts?.[platform];
                        const isConnected = account?.connected || false;
                        
                        return (
                          <div key={platform} className="border rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <Icon className="w-4 h-4" style={{ color }} />
                              <span className="text-sm font-medium capitalize">{platform}</span>
                            </div>
                            
                            {isConnected ? (
                              <div className="space-y-2">
                                <div className="flex items-center gap-1">
                                  <Check className="w-3 h-3 text-green-600" />
                                  <span className="text-xs text-green-600">Connected</span>
                                </div>
                                <div className="text-xs text-gray-600">
                                  <div>{account.followers?.toLocaleString()} followers</div>
                                  <div>{account.posts} posts</div>
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() => createPost(client.id, platform)}
                                  className="w-full text-xs"
                                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                                >
                                  Create Post
                                </Button>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <div className="flex items-center gap-1">
                                  <AlertCircle className="w-3 h-3 text-orange-500" />
                                  <span className="text-xs text-orange-500">Not connected</span>
                                </div>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => connectSocialAccount(client.id, platform)}
                                  className="w-full text-xs border-gray-300 hover:border-yellow-400"
                                >
                                  Connect
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      default:
        return (
          <Card>
            <CardHeader>
              <CardTitle style={{ color: '#333132' }}>Feature Coming Soon</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">This feature is under development.</p>
            </CardContent>
          </Card>
        );
    }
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
              onClick={handleLogout}
              className="hover:opacity-90 transition-all duration-200 font-semibold px-6 py-3 border-2"
              style={{ 
                backgroundColor: 'transparent', 
                color: '#F5C72E',
                borderColor: '#F5C72E'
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