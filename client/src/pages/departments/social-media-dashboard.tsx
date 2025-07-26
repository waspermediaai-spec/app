import { useState, useEffect } from 'react';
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
  Users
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Social Media Dashboard</h1>
            <p className="text-gray-600">Manage content, campaigns, and social engagement</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Social Media Team
            </Badge>
            <Button 
              onClick={() => setShowNewPost(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Post
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Followers</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockAnalytics.totalFollowers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+15% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Reach</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockAnalytics.monthlyReach.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+22% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
                  <Heart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockAnalytics.engagementRate}%</div>
                  <p className="text-xs text-muted-foreground">+1.2% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Posts This Week</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">18</div>
                  <p className="text-xs text-muted-foreground">3 scheduled</p>
                </CardContent>
              </Card>
            </div>

            {/* Platform Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Platform Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(mockAnalytics.platformBreakdown).map(([platform, data]) => (
                    <div key={platform} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        {getPlatformIcon(platform)}
                        <span className="font-medium">{platform}</span>
                      </div>
                      <p className="text-2xl font-bold">{data.followers.toLocaleString()}</p>
                      <p className="text-sm text-green-600">{data.growth}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Posts */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockPosts.slice(0, 3).map((post) => (
                    <div key={post.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getPlatformIcon(post.platform)}
                        <div>
                          <p className="font-medium">{post.platform}</p>
                          <p className="text-sm text-gray-600 max-w-md truncate">{post.content}</p>
                          <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                            <span className="flex items-center"><Heart className="w-3 h-3 mr-1" />{post.engagement.likes}</span>
                            <span className="flex items-center"><MessageSquare className="w-3 h-3 mr-1" />{post.engagement.comments}</span>
                            <span className="flex items-center"><Share2 className="w-3 h-3 mr-1" />{post.engagement.shares}</span>
                          </div>
                        </div>
                      </div>
                      <Badge className={getStatusColor(post.status)}>
                        {post.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Library</CardTitle>
              </CardHeader>
              <CardContent>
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Post</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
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
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewPost(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreatePost} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                {newPost.scheduledFor ? 'Schedule Post' : 'Save Draft'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}