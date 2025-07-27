import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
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
  AlertCircle,
  Users,
  Lightbulb,
  MessageSquare,
  Star,
  Share2,
  Trash2,
  Download,
  ExternalLink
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  
  // Ideas state
  const [ideas, setIdeas] = useState<any[]>([]);
  const [newIdea, setNewIdea] = useState({ title: '', description: '', category: 'campaign' });
  
  // Account Manager communication state
  const [accountManagerTasks, setAccountManagerTasks] = useState<any[]>([]);
  const [newTaskRequest, setNewTaskRequest] = useState({ title: '', description: '', priority: 'medium' });
  
  // Storage usage state
  const [storageInfo, setStorageInfo] = useState({
    used: '0.00 GB',
    available: '10.00 GB',
    usedBytes: 0,
    limitBytes: 10 * 1024 * 1024 * 1024, // 10GB for Social Media department
    fileCount: 0
  });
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

        // Load all dashboard data
        const [clientsResponse, ideasResponse, tasksResponse, storageResponse] = await Promise.all([
          fetch('/api/social-media/impact-clients', { headers }).catch(() => null),
          fetch('/api/social-media/ideas', { headers }).catch(() => null),
          fetch('/api/account-manager/tasks', { headers }).catch(() => null),
          fetch('/api/storage/usage', { headers }).catch(() => null)
        ]);

        // Handle clients data with fallback
        if (clientsResponse?.ok) {
          const clientsData = await clientsResponse.json();
          setImpactClients(clientsData.clients || []);
        } else {
          // Provide sample data for demonstration
          setImpactClients([
            {
              id: 1,
              name: "Tech Startup Ireland",
              industry: "Technology",
              monthlyBudget: 2500,
              status: "active",
              tier: "impact",
              contactPerson: "Sarah Johnson",
              socialAccounts: {
                instagram: { connected: true, followers: 15240, handle: "@techstartupie", posts: 42, status: "active" },
                facebook: { connected: true, followers: 8930, handle: "Tech Startup Ireland", posts: 28, status: "active" },
                linkedin: { connected: false, followers: 0, handle: "", posts: 0, status: "disconnected" }
              },
              lastActivity: "2 hours ago",
              nextPost: "Today at 3:00 PM"
            }
          ]);
        }

        // Handle ideas data
        if (ideasResponse?.ok) {
          const ideasData = await ideasResponse.json();
          setIdeas(ideasData.ideas || []);
        }

        // Handle tasks data
        if (tasksResponse?.ok) {
          const tasksData = await tasksResponse.json();
          setAccountManagerTasks(tasksData.tasks || []);
        }

        // Handle storage data
        if (storageResponse?.ok) {
          const storageData = await storageResponse.json();
          setStorageInfo(storageData);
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
        window.location.reload();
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

  // File upload handler for Ideas tab
  const handleFileUpload = async (files: FileList) => {
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append('files', file);
      });

      const response = await fetch('/api/storage/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('staff_token')}`
        },
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: 'Files Uploaded',
          description: `${files.length} file(s) uploaded successfully`,
        });
        
        // Refresh storage info
        const storageResponse = await fetch('/api/storage/usage', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('staff_token')}` }
        });
        if (storageResponse.ok) {
          const storageData = await storageResponse.json();
          setStorageInfo(storageData);
        }
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      toast({
        title: 'Upload Failed',
        description: 'Failed to upload files',
        variant: 'destructive'
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  // Add new idea
  const addIdea = async () => {
    if (!newIdea.title.trim() || !newIdea.description.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please provide both title and description',
        variant: 'destructive'
      });
      return;
    }

    try {
      const response = await fetch('/api/social-media/ideas', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('staff_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newIdea)
      });

      if (response.ok) {
        const ideaData = await response.json();
        setIdeas(prev => [ideaData.idea, ...prev]);
        setNewIdea({ title: '', description: '', category: 'campaign' });
        toast({
          title: 'Idea Added',
          description: 'Your creative idea has been saved',
        });
      }
    } catch (error) {
      toast({
        title: 'Failed to Save',
        description: 'Could not save idea',
        variant: 'destructive'
      });
    }
  };

  // Send task request to Account Manager
  const sendTaskRequest = async () => {
    if (!newTaskRequest.title.trim() || !newTaskRequest.description.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please provide both title and description',
        variant: 'destructive'
      });
      return;
    }

    try {
      const response = await fetch('/api/account-manager/task-request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('staff_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...newTaskRequest,
          department: 'Social Media',
          requesterName: JSON.parse(localStorage.getItem('staff_user') || '{}').name || 'Social Media Team'
        })
      });

      if (response.ok) {
        setNewTaskRequest({ title: '', description: '', priority: 'medium' });
        toast({
          title: 'Task Request Sent',
          description: 'Account Manager has been notified',
        });
      }
    } catch (error) {
      toast({
        title: 'Failed to Send',
        description: 'Could not send task request',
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
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Storage Used</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>{storageInfo.used}</div>
                  <p className="text-xs text-gray-600 mt-1">of {storageInfo.available} available</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium" style={{ color: '#333132' }}>Creative Ideas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>{ideas.length}</div>
                  <p className="text-xs text-gray-600 mt-1">Saved concepts</p>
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
                      <div className="mt-1">
                        <div className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded mb-1">
                          Instagram Post
                        </div>
                        <div className="text-xs bg-green-100 text-green-800 px-1 py-0.5 rounded">
                          Facebook Story
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'ideas':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Creative Ideas Hub</h3>
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600">
                  Storage: {storageInfo.used} / {storageInfo.available}
                </div>
                <Progress 
                  value={(storageInfo.usedBytes / storageInfo.limitBytes) * 100} 
                  className="w-24"
                />
              </div>
            </div>

            {/* File Upload Area */}
            <Card>
              <CardHeader>
                <CardTitle style={{ color: '#333132' }}>Upload Creative Assets</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-yellow-400 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileUpload(e.dataTransfer.files);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    Images, videos, documents (max 25MB each)
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept="image/*,video/*,.pdf,.doc,.docx"
                  onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                />
                {isUploading && (
                  <div className="mt-4">
                    <Progress value={uploadProgress} />
                    <p className="text-sm text-gray-600 mt-1">Uploading files...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Add New Idea */}
            <Card>
              <CardHeader>
                <CardTitle style={{ color: '#333132' }}>Add Creative Idea</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Idea title..."
                  value={newIdea.title}
                  onChange={(e) => setNewIdea(prev => ({ ...prev, title: e.target.value }))}
                />
                <Textarea
                  placeholder="Describe your creative concept..."
                  value={newIdea.description}
                  onChange={(e) => setNewIdea(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
                <div className="flex justify-between items-center">
                  <select
                    value={newIdea.category}
                    onChange={(e) => setNewIdea(prev => ({ ...prev, category: e.target.value }))}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="campaign">Campaign</option>
                    <option value="content">Content</option>
                    <option value="design">Design</option>
                    <option value="strategy">Strategy</option>
                  </select>
                  <Button 
                    onClick={addIdea}
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Save Idea
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Ideas List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ideas.map((idea, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base" style={{ color: '#333132' }}>
                        {idea.title || `Creative Idea ${index + 1}`}
                      </CardTitle>
                      <Badge variant="outline">
                        {idea.category || 'General'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-3">
                      {idea.description || 'Sample creative concept for social media campaigns'}
                    </p>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="ghost">
                          <Star className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Share2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date().toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {/* Add sample ideas if empty */}
              {ideas.length === 0 && (
                <>
                  <Card>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base" style={{ color: '#333132' }}>
                          Instagram Story Series
                        </CardTitle>
                        <Badge variant="outline">Campaign</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-3">
                        Behind-the-scenes content showing daily office life and team culture
                      </p>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost">
                            <Star className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <span className="text-xs text-gray-500">Today</span>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base" style={{ color: '#333132' }}>
                          Client Success Spotlight
                        </CardTitle>
                        <Badge variant="outline">Content</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-3">
                        Monthly feature highlighting client achievements and growth metrics
                      </p>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost">
                            <Star className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <span className="text-xs text-gray-500">2 days ago</span>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </div>
        );

      case 'account-manager':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Account Manager Connection</h3>
              <Badge variant="outline" style={{ color: '#333132' }}>
                <Users className="w-4 h-4 mr-1" />
                Cross-Department Communication
              </Badge>
            </div>

            {/* Send Task Request */}
            <Card>
              <CardHeader>
                <CardTitle style={{ color: '#333132' }}>Request Task from Account Manager</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Task title..."
                  value={newTaskRequest.title}
                  onChange={(e) => setNewTaskRequest(prev => ({ ...prev, title: e.target.value }))}
                />
                <Textarea
                  placeholder="Describe what assistance you need..."
                  value={newTaskRequest.description}
                  onChange={(e) => setNewTaskRequest(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
                <div className="flex justify-between items-center">
                  <select
                    value={newTaskRequest.priority}
                    onChange={(e) => setNewTaskRequest(prev => ({ ...prev, priority: e.target.value }))}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">Urgent</option>
                  </select>
                  <Button 
                    onClick={sendTaskRequest}
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Send Request
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Active Tasks from Account Manager */}
            <Card>
              <CardHeader>
                <CardTitle style={{ color: '#333132' }}>Tasks from Account Manager</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {accountManagerTasks.length > 0 ? (
                    accountManagerTasks.map((task, index) => (
                      <div key={index} className="border rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium" style={{ color: '#333132' }}>
                            {task.title}
                          </h4>
                          <Badge 
                            variant={task.priority === 'high' ? 'destructive' : 'outline'}
                          >
                            {task.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            Assigned by: {task.assignedBy || 'Account Manager'}
                          </span>
                          <Button size="sm" variant="outline">
                            Mark Complete
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <MessageSquare className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                      <p>No active tasks from Account Manager</p>
                      <p className="text-sm">Use the form above to request assistance</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <Users className="mx-auto h-8 w-8 text-blue-500 mb-2" />
                  <h4 className="font-medium" style={{ color: '#333132' }}>Client Updates</h4>
                  <p className="text-sm text-gray-600">Get latest client information</p>
                </CardContent>
              </Card>
              
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <BarChart3 className="mx-auto h-8 w-8 text-green-500 mb-2" />
                  <h4 className="font-medium" style={{ color: '#333132' }}>Performance Reports</h4>
                  <p className="text-sm text-gray-600">Request analytics data</p>
                </CardContent>
              </Card>
              
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <Calendar className="mx-auto h-8 w-8 text-purple-500 mb-2" />
                  <h4 className="font-medium" style={{ color: '#333132' }}>Schedule Meeting</h4>
                  <p className="text-sm text-gray-600">Book consultation time</p>
                </CardContent>
              </Card>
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

      case 'files':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>File Storage Management</h3>
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-600">
                  Storage: {storageInfo.used} / {storageInfo.available}
                </div>
                <Progress 
                  value={(storageInfo.usedBytes / storageInfo.limitBytes) * 100} 
                  className="w-24"
                />
              </div>
            </div>

            {/* File Upload Area */}
            <Card>
              <CardHeader>
                <CardTitle style={{ color: '#333132' }}>Upload Files</CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-yellow-400 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileUpload(e.dataTransfer.files);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    Images, videos, documents (max 25MB each)
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  accept="image/*,video/*,.pdf,.doc,.docx"
                  onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                />
                {isUploading && (
                  <div className="mt-4">
                    <Progress value={uploadProgress} />
                    <p className="text-sm text-gray-600 mt-1">Uploading files...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Storage Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Department Limit</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>{storageInfo.available}</div>
                  <p className="text-xs text-gray-600">Allocated storage</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Files Stored</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: '#F5C72E' }}>{storageInfo.fileCount || 0}</div>
                  <p className="text-xs text-gray-600">Total files</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" style={{ color: storageInfo.usedBytes > storageInfo.limitBytes * 0.8 ? '#EF4444' : '#F5C72E' }}>
                    {Math.round((storageInfo.usedBytes / storageInfo.limitBytes) * 100)}%
                  </div>
                  <p className="text-xs text-gray-600">Storage used</p>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <FileImage className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a tab to view content</h3>
            <p className="text-gray-600">Choose from Overview, Content Calendar, Creative Ideas, Account Manager, Analytics, or File Storage</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Social Media Dashboard...</p>
        </div>
      </div>
    );
  }

  const staffUser = JSON.parse(localStorage.getItem('staff_user') || '{}');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Wasper Golden Header & Tab Style */}
      <div 
        className="px-6 py-4 border-b border-gray-200"
        style={{ backgroundColor: '#F5C72E' }}
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <FileImage className="h-6 w-6" style={{ color: '#333132' }} />
              <div>
                <h1 className="text-xl font-bold" style={{ color: '#333132' }}>
                  Social Media Dashboard
                </h1>
                <p className="text-sm" style={{ color: '#333132', opacity: 0.8 }}>
                  Welcome back, {staffUser.name || 'Team Member'} 
                  <span className="ml-2 px-2 py-1 bg-white bg-opacity-20 rounded text-xs">
                    🇮🇪 Ireland
                  </span>
                </p>
              </div>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-white border-opacity-30 text-black hover:bg-white hover:bg-opacity-20"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 bg-white">
        <div className="px-6">
          <nav className="flex space-x-1">
            {[
              { id: 'overview', name: 'Overview', icon: Home },
              { id: 'calendar', name: 'Content Calendar', icon: Calendar },
              { id: 'ideas', name: 'Creative Ideas', icon: Lightbulb },
              { id: 'account-manager', name: 'Account Manager', icon: Users },
              { id: 'analytics', name: 'Analytics', icon: BarChart3 },
              { id: 'files', name: 'File Storage', icon: FolderOpen }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-all ${
                    isActive 
                      ? 'text-black border-b-2' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                  style={isActive ? { 
                    backgroundColor: '#F5C72E',
                    borderBottomColor: '#F5C72E',
                    borderBottomWidth: '2px'
                  } : {}}
                >
                  <Icon className="w-4 h-4" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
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
