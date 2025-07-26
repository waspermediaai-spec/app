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
  Globe, 
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar, 
  MessageSquare, 
  Settings, 
  Eye,
  Share2,
  Edit,
  Plus,
  BarChart3,
  Users,
  TrendingUp,
  FileText,
  Send,
  Newspaper
} from 'lucide-react';

// Mock publishing data
const mockPublications = [
  { 
    id: 1, 
    title: 'Dublin Tech Scene: The Rise of AI Startups', 
    author: 'James Kelly',
    status: 'Published', 
    publishDate: '2025-07-25',
    platform: 'Website',
    views: 3420,
    shares: 127,
    comments: 23,
    category: 'Technology',
    publisher: 'Mary O\'Neill'
  },
  { 
    id: 2, 
    title: 'Cork\'s Manufacturing Renaissance: A Deep Dive', 
    author: 'Staff Writer',
    status: 'Scheduled', 
    publishDate: '2025-07-28',
    platform: 'Website',
    views: 0,
    shares: 0,
    comments: 0,
    category: 'Business',
    publisher: 'Publisher'
  },
  { 
    id: 3, 
    title: 'Irish Healthcare Innovation: Digital Transformation', 
    author: 'James Kelly',
    status: 'In Review', 
    publishDate: '2025-07-29',
    platform: 'Newsletter',
    views: 0,
    shares: 0,
    comments: 0,
    category: 'Healthcare',
    publisher: 'Editor'
  },
  { 
    id: 4, 
    title: 'Galway Tourism Recovery Post-Pandemic', 
    author: 'Reporter',
    status: 'Ready to Publish', 
    publishDate: '2025-07-30',
    platform: 'Social Media',
    views: 0,
    shares: 0,
    comments: 0,
    category: 'Travel',
    publisher: 'Manager'
  }
];

const mockDistributionChannels = [
  { name: 'Website', publications: 45, avgViews: 2840, status: 'Active' },
  { name: 'Newsletter', publications: 12, avgViews: 1650, status: 'Active' },
  { name: 'Social Media', publications: 28, avgViews: 3200, status: 'Active' },  
  { name: 'RSS Feed', publications: 45, avgViews: 890, status: 'Active' },
  { name: 'Partner Sites', publications: 8, avgViews: 1200, status: 'Inactive' }
];

const mockSchedule = [
  { date: '2025-07-28', title: 'Cork Manufacturing Renaissance', time: '09:00', platform: 'Website', author: 'Staff Writer' },
  { date: '2025-07-29', title: 'Healthcare Digital Transformation', time: '14:00', platform: 'Newsletter', author: 'James Kelly' },
  { date: '2025-07-30', title: 'Galway Tourism Recovery', time: '10:00', platform: 'Social Media', author: 'Reporter' },
  { date: '2025-08-01', title: 'Dublin Startup Ecosystem Analysis', time: '09:00', platform: 'Website', author: 'James Kelly' }
];

const mockMetrics = {
  totalPublications: 93,
  publishedThisMonth: 12,
  scheduledForWeek: 4,
  avgViewsPerArticle: 2450,
  totalEngagement: 89.2,
  platforms: {
    website: { publications: 45, views: 127800 },
    newsletter: { publications: 12, views: 19800 },
    social: { publications: 28, views: 89600 },
    rss: { publications: 45, views: 40050 }
  }
};

export default function IrishInsiderPublishingDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewPublication, setShowNewPublication] = useState(false);
  const [newPublication, setNewPublication] = useState({
    title: '',
    platform: '',
    publishDate: '',
    publishTime: '',
    notes: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Published': return 'bg-green-100 text-green-800';
      case 'Scheduled': return 'bg-blue-100 text-blue-800';
      case 'Ready to Publish': return 'bg-yellow-100 text-yellow-800';
      case 'In Review': return 'bg-orange-100 text-orange-800';
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Website': return <Globe className="w-4 h-4" />;
      case 'Newsletter': return <MessageSquare className="w-4 h-4" />;
      case 'Social Media': return <Share2 className="w-4 h-4" />;
      case 'RSS Feed': return <Send className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const handleCreatePublication = () => {
    toast({
      title: "Publication Scheduled",
      description: "Content has been scheduled for publication.",
    });
    setShowNewPublication(false);
    setNewPublication({ title: '', platform: '', publishDate: '', publishTime: '', notes: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Irish Insider - Publishing Dashboard</h1>
            <p className="text-gray-600">Content publishing, distribution, and performance management</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Irish Insider Publishing Team
            </Badge>
            <Button 
              onClick={() => setShowNewPublication(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Schedule Publication
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="publications">Publications</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="distribution">Distribution</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Publications</CardTitle>
                  <Newspaper className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalPublications}</div>
                  <p className="text-xs text-muted-foreground">All time</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Published This Month</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.publishedThisMonth}</div>
                  <p className="text-xs text-muted-foreground">+15% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Scheduled This Week</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.scheduledForWeek}</div>
                  <p className="text-xs text-muted-foreground">Ready to publish</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Views</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.avgViewsPerArticle.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Per article</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Engagement Score</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalEngagement}/100</div>
                  <p className="text-xs text-muted-foreground">Overall performance</p>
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
                  {Object.entries(mockMetrics.platforms).map(([platform, data]) => (
                    <div key={platform} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        {getPlatformIcon(platform === 'social' ? 'Social Media' : platform === 'rss' ? 'RSS Feed' : platform.charAt(0).toUpperCase() + platform.slice(1))}
                        <span className="font-medium text-sm capitalize">{platform === 'social' ? 'Social' : platform}</span>
                      </div>
                      <p className="text-lg font-bold">{data.publications}</p>
                      <p className="text-sm text-gray-600">publications</p>
                      <p className="text-sm font-medium text-green-600">{data.views.toLocaleString()} views</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Publications */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Publications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockPublications.slice(0, 3).map((publication) => (
                    <div key={publication.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getPlatformIcon(publication.platform)}
                        <div>
                          <p className="font-medium">{publication.title}</p>
                          <p className="text-sm text-gray-600">By {publication.author} • {publication.platform}</p>
                          <p className="text-xs text-gray-500">Published by: {publication.publisher}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          {publication.status === 'Published' ? (
                            <>
                              <p className="font-medium">{publication.views.toLocaleString()} views</p>
                              <p className="text-sm text-gray-500">{publication.shares} shares • {publication.comments} comments</p>
                            </>
                          ) : (
                            <>
                              <p className="font-medium">{publication.publishDate}</p>
                              <p className="text-sm text-gray-500">Scheduled</p>
                            </>
                          )}
                        </div>
                        <Badge className={getStatusColor(publication.status)}>
                          {publication.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Publishing Schedule */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Publications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockSchedule.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded bg-blue-100 flex flex-col items-center justify-center">
                          <span className="text-xs font-medium text-blue-600">
                            {new Date(item.date).toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-sm font-bold text-blue-800">
                            {new Date(item.date).getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-gray-600">{item.time} • {item.platform}</p>
                          <p className="text-xs text-gray-500">By {item.author}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Publications Tab */}
          <TabsContent value="publications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Publications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockPublications.map((publication) => (
                    <div key={publication.id} className="p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          {getPlatformIcon(publication.platform)}
                          <div>
                            <h3 className="font-medium">{publication.title}</h3>
                            <p className="text-sm text-gray-600">{publication.author} • {publication.category}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(publication.status)}>
                          {publication.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 mb-3 text-sm">
                        <div>
                          <p className="text-gray-500">Platform</p>
                          <p className="font-medium">{publication.platform}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Publish Date</p>
                          <p className="font-medium">{publication.publishDate}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Publisher</p>
                          <p className="font-medium">{publication.publisher}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Performance</p>
                          {publication.status === 'Published' ? (
                            <p className="font-medium">{publication.views} views</p>
                          ) : (
                            <p className="font-medium">-</p>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        {publication.status !== 'Published' && (
                          <Button 
                            size="sm" 
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                          >
                            <Upload className="w-4 h-4 mr-1" />
                            Publish
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Publication Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockSchedule.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 rounded bg-blue-100 flex flex-col items-center justify-center">
                          <span className="text-xs font-medium text-blue-600">
                            {new Date(item.date).toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-lg font-bold text-blue-800">
                            {new Date(item.date).getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-gray-600">
                            <Clock className="w-4 h-4 inline mr-1" />
                            {item.time} • {item.platform}
                          </p>
                          <p className="text-sm text-gray-600">By {item.author}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        >
                          <Upload className="w-4 h-4 mr-1" />
                          Publish Now
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Distribution Tab */}
          <TabsContent value="distribution" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Distribution Channels</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockDistributionChannels.map((channel, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getPlatformIcon(channel.name)}
                        <div>
                          <p className="font-medium">{channel.name}</p>
                          <p className="text-sm text-gray-600">{channel.publications} publications</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{channel.avgViews.toLocaleString()}</p>
                          <p className="text-sm text-gray-500">avg views</p>
                        </div>
                        <Badge className={getStatusColor(channel.status)}>
                          {channel.status}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <Settings className="w-4 h-4" />
                        </Button>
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
                <CardTitle>Publication Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Advanced analytics coming soon</p>
                  <p className="text-sm text-gray-400">Track engagement, reach, and performance metrics</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Publishing Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="defaultPublishTime">Default Publish Time</Label>
                  <Input
                    id="defaultPublishTime"
                    type="time"
                    defaultValue="09:00"
                  />
                </div>
                <div>
                  <Label htmlFor="autoPublish">Auto-publish Scheduled Content</Label>
                  <Select defaultValue="enabled">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="enabled">Enabled</SelectItem>
                      <SelectItem value="disabled">Disabled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="notificationSettings">Notification Settings</Label>
                  <Select defaultValue="all">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All publications</SelectItem>
                      <SelectItem value="errors">Errors only</SelectItem>
                      <SelectItem value="none">None</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="backupSchedule">Content Backup</Label>
                  <Select defaultValue="daily">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Publication Modal */}
      <Dialog open={showNewPublication} onOpenChange={setShowNewPublication}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Schedule New Publication</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="publicationTitle">Content Title</Label>
              <Input
                id="publicationTitle"
                value={newPublication.title}
                onChange={(e) => setNewPublication({...newPublication, title: e.target.value})}
                placeholder="Enter content title"
              />
            </div>
            <div>
              <Label htmlFor="publicationPlatform">Publishing Platform</Label>
              <Select value={newPublication.platform} onValueChange={(value) => setNewPublication({...newPublication, platform: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select platform" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Website">Website</SelectItem>
                  <SelectItem value="Newsletter">Newsletter</SelectItem>
                  <SelectItem value="Social Media">Social Media</SelectItem>
                  <SelectItem value="RSS Feed">RSS Feed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="publicationDate">Publish Date</Label>
                <Input
                  id="publicationDate"
                  type="date"
                  value={newPublication.publishDate}
                  onChange={(e) => setNewPublication({...newPublication, publishDate: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="publicationTime">Publish Time</Label>
                <Input
                  id="publicationTime"
                  type="time"
                  value={newPublication.publishTime}
                  onChange={(e) => setNewPublication({...newPublication, publishTime: e.target.value})}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="publicationNotes">Publishing Notes</Label>
              <Textarea
                id="publicationNotes"
                value={newPublication.notes}
                onChange={(e) => setNewPublication({...newPublication, notes: e.target.value})}
                placeholder="Special instructions for publication..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewPublication(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreatePublication} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Schedule Publication
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}