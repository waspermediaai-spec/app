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
  FileText, 
  Calendar, 
  Clock,
  Edit,
  CheckCircle2,
  AlertTriangle,
  Eye,
  MessageSquare, 
  Settings, 
  Plus,
  Search,
  Filter,
  Upload,
  Download,
  Share2,
  Star,
  BarChart3,
  Users,
  TrendingUp
} from 'lucide-react';

// Mock content data
const mockContent = [
  { 
    id: 1, 
    title: 'Digital Marketing Trends 2025', 
    type: 'Blog Post', 
    client: 'TechStart Solutions',
    status: 'Published', 
    author: 'Mark Thompson',
    wordCount: 2450,
    publishDate: '2025-07-25',
    views: 1247,
    engagement: 8.5
  },
  { 
    id: 2, 
    title: 'Social Media Strategy Guide', 
    type: 'Guide', 
    client: 'Dublin Dental Care',
    status: 'In Review', 
    author: 'Content Specialist',
    wordCount: 3200,
    publishDate: '2025-07-28',
    views: 0,
    engagement: 0
  },
  { 
    id: 3, 
    title: 'SEO Best Practices Checklist', 
    type: 'Checklist', 
    client: 'Cork Manufacturing Ltd',
    status: 'Draft', 
    author: 'Blog Writer',
    wordCount: 1800,
    publishDate: '',
    views: 0,
    engagement: 0
  },
  { 
    id: 4, 
    title: 'Email Marketing Templates', 
    type: 'Template', 
    client: 'Galway Tourism Board',
    status: 'Approved', 
    author: 'Mark Thompson',
    wordCount: 1200,
    publishDate: '2025-07-27',
    views: 324,
    engagement: 9.2
  }
];

const mockCalendar = [
  { date: '2025-07-26', content: 'Blog: AI in Marketing', client: 'TechStart Solutions', type: 'Blog Post' },
  { date: '2025-07-27', content: 'Social Media Guide', client: 'Dublin Dental Care', type: 'Guide' },
  { date: '2025-07-28', content: 'SEO Checklist', client: 'Cork Manufacturing Ltd', type: 'Checklist' },
  { date: '2025-07-29', content: 'Newsletter Template', client: 'Galway Tourism Board', type: 'Template' }
];

const mockMetrics = {
  totalContent: 247,
  publishedThisMonth: 34,
  avgWordCount: 2150,
  totalViews: 45230,
  avgEngagement: 7.8,
  topPerformers: [
    { title: 'Ultimate SEO Guide', views: 5420, engagement: 9.4 },
    { title: 'Social Media Trends', views: 4890, engagement: 8.9 },
    { title: 'Content Marketing Tips', views: 3765, engagement: 8.2 }
  ]
};

const mockTasks = [
  { id: 1, task: 'Write blog post about AI marketing', client: 'TechStart Solutions', due: '2025-07-27', priority: 'High', status: 'In Progress' },
  { id: 2, task: 'Create social media templates', client: 'Dublin Dental Care', due: '2025-07-28', priority: 'Medium', status: 'Pending' },
  { id: 3, task: 'Update website copy', client: 'Cork Manufacturing Ltd', due: '2025-07-30', priority: 'Low', status: 'Planning' }
];

export default function ContentCreationDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewContent, setShowNewContent] = useState(false);
  const [newContent, setNewContent] = useState({
    title: '',
    type: '',
    client: '',
    brief: '',
    deadline: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Published': return 'bg-green-100 text-green-800';
      case 'Approved': return 'bg-blue-100 text-blue-800';
      case 'In Review': return 'bg-yellow-100 text-yellow-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Planning': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-500';
      case 'Medium': return 'bg-yellow-500';
      case 'Low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Blog Post': return <FileText className="w-4 h-4" />;
      case 'Guide': return <FileText className="w-4 h-4" />;
      case 'Checklist': return <CheckCircle2 className="w-4 h-4" />;
      case 'Template': return <FileText className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const handleCreateContent = () => {
    toast({
      title: "Content Created",
      description: "New content piece has been added to your dashboard.",
    });
    setShowNewContent(false);
    setNewContent({ title: '', type: '', client: '', brief: '', deadline: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Content Creation Dashboard</h1>
            <p className="text-gray-600">Manage content creation, editorial calendar, and publishing</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Content Creation Team
            </Badge>
            <Button 
              onClick={() => setShowNewContent(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Content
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
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Content</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalContent}</div>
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
                  <CardTitle className="text-sm font-medium">Avg Word Count</CardTitle>
                  <Edit className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.avgWordCount.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Words per piece</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalViews.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+28% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Engagement</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.avgEngagement}/10</div>
                  <p className="text-xs text-muted-foreground">Engagement score</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Content */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockContent.slice(0, 3).map((content) => (
                    <div key={content.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getTypeIcon(content.type)}
                        <div>
                          <p className="font-medium">{content.title}</p>
                          <p className="text-sm text-gray-600">{content.client} • {content.type}</p>
                          <p className="text-xs text-gray-500">By {content.author} • {content.wordCount} words</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right text-sm">
                          {content.status === 'Published' ? (
                            <>
                              <p className="font-medium">{content.views} views</p>
                              <p className="text-xs text-gray-500">Engagement: {content.engagement}/10</p>
                            </>
                          ) : (
                            <>
                              <p className="font-medium">{content.publishDate || 'No date set'}</p>
                              <p className="text-xs text-gray-500">Scheduled</p>
                            </>
                          )}
                        </div>
                        <Badge className={getStatusColor(content.status)}>
                          {content.status}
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
                <CardTitle>Top Performing Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockMetrics.topPerformers.map((content, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" 
                             style={{ backgroundColor: '#F5C72E' }}>
                          <span className="font-bold text-sm" style={{ color: '#333132' }}>
                            {index + 1}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{content.title}</p>
                          <p className="text-sm text-gray-600">{content.views.toLocaleString()} views</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{content.engagement}/10</p>
                        <p className="text-xs text-gray-500">Engagement</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Tasks */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockTasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`}></div>
                        <div>
                          <p className="font-medium">{task.task}</p>
                          <p className="text-sm text-gray-600">{task.client}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right text-sm">
                          <p className="font-medium">{task.due}</p>
                          <p className="text-xs text-gray-500">{task.priority} Priority</p>
                        </div>
                        <Badge className={getStatusColor(task.status)}>
                          {task.status}
                        </Badge>
                      </div>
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
                <div className="flex items-center justify-between">
                  <CardTitle>Content Library</CardTitle>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Filter className="w-4 h-4 mr-2" />
                      Filter
                    </Button>
                    <Button variant="outline" size="sm">
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockContent.map((content) => (
                    <div key={content.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        {getTypeIcon(content.type)}
                        <div>
                          <p className="font-medium">{content.title}</p>
                          <p className="text-sm text-gray-600">{content.client} • {content.type}</p>
                          <p className="text-xs text-gray-500">
                            By {content.author} • {content.wordCount} words
                            {content.publishDate && ` • Published ${content.publishDate}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right text-sm">
                          {content.status === 'Published' ? (
                            <>
                              <p className="font-bold">{content.views} views</p>
                              <p className="text-gray-500">Engagement: {content.engagement}/10</p>
                            </>
                          ) : (
                            <>
                              <p className="font-bold">{content.publishDate || 'No date set'}</p>
                              <p className="text-gray-500">Scheduled</p>
                            </>
                          )}
                        </div>
                        <Badge className={getStatusColor(content.status)}>
                          {content.status}
                        </Badge>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Editorial Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockCalendar.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded bg-blue-100 flex flex-col items-center justify-center">
                          <span className="text-xs font-medium text-blue-600">
                            {new Date(item.date).toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-sm font-bold text-blue-800">
                            {new Date(item.date).getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{item.content}</p>
                          <p className="text-sm text-gray-600">{item.client} • {item.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Calendar className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tasks Tab */}
          <TabsContent value="tasks" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockTasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`}></div>
                        <div>
                          <p className="font-medium">{task.task}</p>
                          <p className="text-sm text-gray-600">{task.client}</p>
                          <p className="text-xs text-gray-500">Due: {task.due}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge variant="outline">{task.priority}</Badge>
                        <Badge className={getStatusColor(task.status)}>
                          {task.status}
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

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Content performance analytics coming soon</p>
                  <p className="text-sm text-gray-400">Track views, engagement, and conversions</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Creation Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="defaultWordCount">Target Word Count</Label>
                  <Input
                    id="defaultWordCount"
                    type="number"
                    defaultValue="2000"
                    placeholder="2000"
                  />
                </div>
                <div>
                  <Label htmlFor="contentApproval">Content Approval Workflow</Label>
                  <Select defaultValue="required">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="required">Approval Required</SelectItem>
                      <SelectItem value="optional">Optional Review</SelectItem>
                      <SelectItem value="none">No Approval</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="publishingSchedule">Default Publishing Time</Label>
                  <Input
                    id="publishingSchedule"
                    type="time"
                    defaultValue="09:00"
                  />
                </div>
                <div>
                  <Label htmlFor="seoOptimization">SEO Optimization</Label>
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
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Content Modal */}
      <Dialog open={showNewContent} onOpenChange={setShowNewContent}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Content</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="contentTitle">Content Title</Label>
              <Input
                id="contentTitle"
                value={newContent.title}
                onChange={(e) => setNewContent({...newContent, title: e.target.value})}
                placeholder="Enter content title"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contentType">Content Type</Label>
                <Select value={newContent.type} onValueChange={(value) => setNewContent({...newContent, type: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Blog Post">Blog Post</SelectItem>
                    <SelectItem value="Guide">Guide</SelectItem>
                    <SelectItem value="Checklist">Checklist</SelectItem>
                    <SelectItem value="Template">Template</SelectItem>
                    <SelectItem value="Case Study">Case Study</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="contentClient">Client</Label>
                <Input
                  id="contentClient"
                  value={newContent.client}
                  onChange={(e) => setNewContent({...newContent, client: e.target.value})}
                  placeholder="Client name"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="contentBrief">Content Brief</Label>
              <Textarea
                id="contentBrief"
                value={newContent.brief}
                onChange={(e) => setNewContent({...newContent, brief: e.target.value})}
                placeholder="Describe the content requirements..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="contentDeadline">Deadline</Label>
              <Input
                id="contentDeadline"
                type="date"
                value={newContent.deadline}
                onChange={(e) => setNewContent({...newContent, deadline: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewContent(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateContent} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Create Content
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}