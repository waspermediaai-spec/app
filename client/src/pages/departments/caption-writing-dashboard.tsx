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
  MessageSquare, 
  Type,
  Hash,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Calendar, 
  Settings, 
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Eye,
  Heart,
  Share2,
  Plus,
  Edit,
  Copy,
  Sparkles
} from 'lucide-react';

// Mock caption data
const mockCaptions = [
  { 
    id: 1, 
    title: 'TechStart Product Launch Post', 
    client: 'TechStart Solutions', 
    platform: 'Instagram',
    status: 'Approved', 
    writer: 'Sophie Collins',
    wordCount: 45,
    hashtags: '#TechInnovation #StartupLife #Dublin #ProductLaunch',
    engagement: 8.5,
    caption: '🚀 Exciting news! Our latest innovation is here to revolutionize how you work. Experience the future of productivity with cutting-edge technology designed right here in Dublin. ✨',
    dueDate: '2025-07-28'
  },
  { 
    id: 2, 
    title: 'Dental Care Tips Series', 
    client: 'Dublin Dental Care', 
    platform: 'Facebook',
    status: 'In Review', 
    writer: 'Caption Specialist',
    wordCount: 52,
    hashtags: '#DentalHealth #DublinDental #HealthySmile #OralCare',
    engagement: 0,
    caption: 'Did you know that regular dental checkups can prevent serious health issues? Our expert team in Dublin is here to keep your smile bright and healthy. Book your appointment today! 😊',
    dueDate: '2025-07-27'
  },
  { 
    id: 3, 
    title: 'Manufacturing Excellence Story', 
    client: 'Cork Manufacturing Ltd', 
    platform: 'LinkedIn',
    status: 'Draft', 
    writer: 'Copy Writer',
    wordCount: 68,
    hashtags: '#Manufacturing #Quality #Cork #Excellence #IndustryLeaders',
    engagement: 0,
    caption: 'Behind every quality product is a commitment to excellence. Our Cork facility represents decades of manufacturing expertise, combining traditional craftsmanship with modern innovation.',
    dueDate: '2025-07-30'
  },
  { 
    id: 4, 
    title: 'Tourism Campaign - Wild Atlantic Way', 
    client: 'Galway Tourism Board', 
    platform: 'Instagram',
    status: 'Published', 
    writer: 'Sophie Collins',
    wordCount: 38,
    hashtags: '#WildAtlanticWay #Galway #Ireland #Tourism #Adventure',
    engagement: 9.2,
    caption: '🌊 Discover the magic of the Wild Atlantic Way! From dramatic cliffs to charming villages, Galway offers unforgettable experiences. #VisitGalway',
    dueDate: '2025-07-24'
  }
];

const mockProjects = [
  { id: 1, name: 'Summer Social Campaign', client: 'TechStart Solutions', captions: 15, platform: 'Multi-platform', status: 'Active', deadline: '2025-08-15' },
  { id: 2, name: 'Health Awareness Series', client: 'Dublin Dental Care', captions: 8, platform: 'Facebook', status: 'In Progress', deadline: '2025-07-30' },
  { id: 3, name: 'Corporate Storytelling', client: 'Cork Manufacturing Ltd', captions: 12, platform: 'LinkedIn', status: 'Planning', deadline: '2025-08-20' },
  { id: 4, name: 'Tourism Promotion', client: 'Galway Tourism Board', captions: 20, platform: 'Instagram', status: 'Completed', deadline: '2025-07-25' }
];

const mockMetrics = {
  totalCaptions: 342,
  publishedThisMonth: 48,
  avgEngagement: 7.6,
  avgWordCount: 45,
  topPerformers: [
    { caption: 'Wild Atlantic Way Adventure', engagement: 9.2, platform: 'Instagram' },
    { caption: 'TechStart Innovation Reveal', engagement: 8.9, platform: 'Instagram' },
    { caption: 'Dental Health Tips #3', engagement: 8.4, platform: 'Facebook' }
  ],
  platformBreakdown: {
    Instagram: { count: 156, avgEngagement: 8.2 },
    Facebook: { count: 89, avgEngagement: 7.8 },
    LinkedIn: { count: 67, avgEngagement: 6.9 },
    Twitter: { count: 30, avgEngagement: 7.1 }
  }
};

export default function CaptionWritingDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewCaption, setShowNewCaption] = useState(false);
  const [newCaption, setNewCaption] = useState({
    title: '',
    client: '',
    platform: '',
    brief: '',
    dueDate: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Published': return 'bg-green-100 text-green-800';
      case 'Approved': return 'bg-blue-100 text-blue-800';
      case 'In Review': return 'bg-yellow-100 text-yellow-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Active': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Planning': return 'bg-purple-100 text-purple-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Instagram': return <Instagram className="w-4 h-4" />;
      case 'Facebook': return <Facebook className="w-4 h-4" />;
      case 'LinkedIn': return <Linkedin className="w-4 h-4" />;
      case 'Twitter': return <Twitter className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const handleCreateCaption = () => {
    toast({
      title: "Caption Created",
      description: "New caption has been added to your workflow.",
    });
    setShowNewCaption(false);
    setNewCaption({ title: '', client: '', platform: '', brief: '', dueDate: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Caption Writing Dashboard</h1>
            <p className="text-gray-600">Create engaging social media captions and copy</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Caption Writing Team
            </Badge>
            <Button 
              onClick={() => setShowNewCaption(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Caption
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="captions">Captions</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Captions</CardTitle>
                  <Type className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalCaptions}</div>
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
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Engagement</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.avgEngagement}/10</div>
                  <p className="text-xs text-muted-foreground">+0.8 improvement</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Word Count</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.avgWordCount}</div>
                  <p className="text-xs text-muted-foreground">Words per caption</p>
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
                  {Object.entries(mockMetrics.platformBreakdown).map(([platform, data]) => (
                    <div key={platform} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        {getPlatformIcon(platform)}
                        <span className="font-medium">{platform}</span>
                      </div>
                      <p className="text-2xl font-bold">{data.count}</p>
                      <p className="text-sm text-gray-600">Captions</p>
                      <p className="text-sm font-medium text-green-600">{data.avgEngagement}/10 avg</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Captions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Captions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockCaptions.slice(0, 3).map((caption) => (
                    <div key={caption.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getPlatformIcon(caption.platform)}
                        <div className="flex-1">
                          <p className="font-medium">{caption.title}</p>
                          <p className="text-sm text-gray-600">{caption.client} • {caption.platform}</p>
                          <p className="text-sm text-gray-500 max-w-md truncate">{caption.caption}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{caption.wordCount} words</p>
                          {caption.engagement > 0 && (
                            <p className="text-sm text-green-600">{caption.engagement}/10 engagement</p>
                          )}
                        </div>
                        <Badge className={getStatusColor(caption.status)}>
                          {caption.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Performers */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Captions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockMetrics.topPerformers.map((caption, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" 
                             style={{ backgroundColor: '#F5C72E' }}>
                          <span className="font-bold text-sm" style={{ color: '#333132' }}>
                            {index + 1}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{caption.caption}</p>
                          <p className="text-sm text-gray-600">{caption.platform}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">{caption.engagement}/10</p>
                        <p className="text-xs text-gray-500">Engagement</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Captions Tab */}
          <TabsContent value="captions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Captions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockCaptions.map((caption) => (
                    <div key={caption.id} className="p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          {getPlatformIcon(caption.platform)}
                          <div>
                            <h3 className="font-medium">{caption.title}</h3>
                            <p className="text-sm text-gray-600">{caption.client} • {caption.platform}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(caption.status)}>
                          {caption.status}
                        </Badge>
                      </div>
                      
                      <div className="mb-3">
                        <p className="text-sm text-gray-700 bg-white p-3 rounded border">
                          {caption.caption}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-3 text-sm">
                        <div>
                          <p className="text-gray-500">Word Count</p>
                          <p className="font-medium">{caption.wordCount} words</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Due Date</p>
                          <p className="font-medium">{caption.dueDate}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Writer</p>
                          <p className="font-medium">{caption.writer}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                          <Hash className="w-3 h-3 inline mr-1" />
                          {caption.hashtags}
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          {caption.status === 'Published' && (
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4" />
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

          {/* Projects Tab */}
          <TabsContent value="projects" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Caption Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProjects.map((project) => (
                    <div key={project.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium">{project.name}</h3>
                          <p className="text-sm text-gray-600">{project.client}</p>
                        </div>
                        <Badge className={getStatusColor(project.status)}>
                          {project.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Captions</p>
                          <p className="font-medium">{project.captions} total</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Platform</p>
                          <p className="font-medium">{project.platform}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Deadline</p>
                          <p className="font-medium">{project.deadline}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Caption Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Sparkles className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Caption templates coming soon</p>
                  <p className="text-sm text-gray-400">Pre-built templates for different content types</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Caption Performance Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <TrendingUp className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Advanced analytics coming soon</p>
                  <p className="text-sm text-gray-400">Track engagement, reach, and conversion metrics</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Caption Writing Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="defaultTone">Default Writing Tone</Label>
                  <Select defaultValue="friendly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="friendly">Friendly</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="maxWordCount">Max Word Count</Label>
                  <Input
                    id="maxWordCount"
                    type="number"
                    defaultValue="60"
                    placeholder="60"
                  />
                </div>
                <div>
                  <Label htmlFor="hashtagCount">Default Hashtag Count</Label>
                  <Select defaultValue="5">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 hashtags</SelectItem>
                      <SelectItem value="5">5 hashtags</SelectItem>
                      <SelectItem value="10">10 hashtags</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="approvalWorkflow">Approval Required</Label>
                  <Select defaultValue="yes">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Yes - Manager approval</SelectItem>
                      <SelectItem value="no">No - Direct publish</SelectItem>
                      <SelectItem value="client">Client approval required</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Caption Modal */}
      <Dialog open={showNewCaption} onOpenChange={setShowNewCaption}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Caption</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="captionTitle">Caption Title</Label>
              <Input
                id="captionTitle"
                value={newCaption.title}
                onChange={(e) => setNewCaption({...newCaption, title: e.target.value})}
                placeholder="Caption title/reference"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="captionClient">Client</Label>
                <Input
                  id="captionClient"
                  value={newCaption.client}
                  onChange={(e) => setNewCaption({...newCaption, client: e.target.value})}
                  placeholder="Client name"
                />
              </div>
              <div>
                <Label htmlFor="captionPlatform">Platform</Label>
                <Select value={newCaption.platform} onValueChange={(value) => setNewCaption({...newCaption, platform: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Instagram">Instagram</SelectItem>
                    <SelectItem value="Facebook">Facebook</SelectItem>
                    <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                    <SelectItem value="Twitter">Twitter</SelectItem>
                    <SelectItem value="Multi-platform">Multi-platform</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="captionBrief">Caption Brief</Label>
              <Textarea
                id="captionBrief"
                value={newCaption.brief}
                onChange={(e) => setNewCaption({...newCaption, brief: e.target.value})}
                placeholder="Describe the content, tone, and key messages..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="captionDueDate">Due Date</Label>
              <Input
                id="captionDueDate"
                type="date"
                value={newCaption.dueDate}
                onChange={(e) => setNewCaption({...newCaption, dueDate: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewCaption(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateCaption} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Create Caption
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}