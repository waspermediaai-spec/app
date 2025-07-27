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
  interface ImpactClient {
    id: number;
    name: string;
    industry: string;
    monthlyBudget: number;
    status: string;
    tier: string;
    contactPerson: string;
    socialAccounts: Record<string, {
      connected: boolean;
      followers: number;
      handle: string;
      posts: number;
      status: string;
    }>;
    lastActivity: string;
    nextPost: string;
  }

  const [impactClients, setImpactClients] = useState<ImpactClient[]>([]);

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
      case 'calendar':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Monthly Content Calendar</h3>
            <div className="grid grid-cols-7 gap-2">
              {/* Calendar Header */}
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className="p-2 text-center font-medium text-gray-600 bg-gray-50 rounded">
                  {day}
                </div>
              ))}
              
              {/* Calendar Days */}
              {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                <Card key={day} className="h-24 cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-2">
                    <div className="text-sm font-medium">{day}</div>
                    {day % 3 === 0 && (
                      <div className="text-xs text-blue-600 mt-1">
                        📅 Post scheduled
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
        
      case 'analytics':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Social Media Analytics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Total Reach</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>847K</div>
                  <p className="text-xs text-green-600">+12% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Engagement Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>4.2%</div>
                  <p className="text-xs text-green-600">+0.8% from last month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Posts Published</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>156</div>
                  <p className="text-xs text-blue-600">This month</p>
                </CardContent>
              </Card>
            </div>

            {/* Client Performance */}
            <div className="space-y-4">
              <h4 className="font-semibold" style={{ color: '#333132' }}>Client Performance</h4>
              {impactClients.map(client => (
                <Card key={client.id}>
                  <CardHeader>
                    <CardTitle className="text-sm">{client.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-gray-600">Followers</div>
                        <div className="font-semibold">
                          {Object.values(client.socialAccounts || {}).reduce((acc: number, account: any) => 
                            acc + (account.followers || 0), 0).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-600">Posts</div>
                        <div className="font-semibold">
                          {Object.values(client.socialAccounts || {}).reduce((acc: number, account: any) => 
                            acc + (account.posts || 0), 0)}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-600">Engagement</div>
                        <div className="font-semibold">3.8%</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Reach</div>
                        <div className="font-semibold">42K</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
        
      case 'content':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Content Library</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <FileImage className="w-8 h-8" style={{ color: '#F5C72E' }} />
                    <div>
                      <div className="font-medium">Image Templates</div>
                      <div className="text-sm text-gray-600">42 templates</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Video className="w-8 h-8" style={{ color: '#F5C72E' }} />
                    <div>
                      <div className="font-medium">Video Content</div>
                      <div className="text-sm text-gray-600">18 videos</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Plus className="w-8 h-8" style={{ color: '#F5C72E' }} />
                    <div>
                      <div className="font-medium">Create New</div>
                      <div className="text-sm text-gray-600">Upload content</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Content */}
            <div className="space-y-4">
              <h4 className="font-semibold" style={{ color: '#333132' }}>Recent Content</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1,2,3,4,5,6,7,8].map(item => (
                  <Card key={item} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-3">
                      <div className="aspect-square bg-gray-200 rounded mb-2 flex items-center justify-center">
                        <FileImage className="w-8 h-8 text-gray-400" />
                      </div>
                      <div className="text-sm font-medium">Content {item}</div>
                      <div className="text-xs text-gray-600">2 days ago</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        );
        
      case 'transfers':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>File Transfers</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Recent Transfers</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { client: 'Dublin Tech Solutions', file: 'Brand_Assets.zip', status: 'Delivered', date: '2 hours ago' },
                    { client: 'Cork Marketing Experts', file: 'Social_Media_Pack.pdf', status: 'Sent', date: '1 day ago' },
                    { client: 'Dublin Tech Solutions', file: 'Video_Content.mp4', status: 'Pending', date: '2 days ago' }
                  ].map((transfer, index) => (
                    <div key={index} className="flex justify-between items-center p-3 border rounded">
                      <div>
                        <div className="font-medium text-sm">{transfer.file}</div>
                        <div className="text-xs text-gray-600">{transfer.client}</div>
                      </div>
                      <div className="text-right">
                        <Badge variant={transfer.status === 'Delivered' ? 'default' : 
                                      transfer.status === 'Sent' ? 'secondary' : 'outline'}>
                          {transfer.status}
                        </Badge>
                        <div className="text-xs text-gray-600 mt-1">{transfer.date}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Send New Transfer</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Client</label>
                    <select className="w-full mt-1 p-2 border rounded">
                      <option>Select client...</option>
                      {impactClients.map(client => (
                        <option key={client.id} value={client.id}>{client.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Files</label>
                    <div className="mt-1 border-2 border-dashed border-gray-300 rounded p-4 text-center">
                      <Upload className="w-6 h-6 mx-auto text-gray-400 mb-2" />
                      <div className="text-sm text-gray-600">Drop files here or click to browse</div>
                    </div>
                  </div>
                  <Button className="w-full" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                    Send Transfer
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        );
        
      case 'drive':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Google Drive Access</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Client Folders</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {impactClients.map(client => (
                    <div key={client.id} className="flex justify-between items-center p-3 border rounded">
                      <div className="flex items-center gap-3">
                        <FolderOpen className="w-4 h-4" style={{ color: '#F5C72E' }} />
                        <div>
                          <div className="font-medium text-sm">{client.name}</div>
                          <div className="text-xs text-gray-600">Content folder</div>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Open Folder
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start" variant="outline">
                    <FolderOpen className="w-4 h-4 mr-2" />
                    Main Company Drive
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload New Files
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Folder
                  </Button>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Dublin_Tech_Logo.png uploaded</span>
                    <span className="text-gray-600">2 hours ago</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cork_Marketing_Brief.pdf shared</span>
                    <span className="text-gray-600">1 day ago</span>
                  </div>
                  <div className="flex justify-between">
                    <span>New folder "Q4_Campaign" created</span>
                    <span className="text-gray-600">3 days ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
        
      default:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Tab Content</h3>
            <Card>
              <CardContent className="p-6">
                <p className="text-gray-600">Content for this tab is being loaded...</p>
              </CardContent>
            </Card>
          </div>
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