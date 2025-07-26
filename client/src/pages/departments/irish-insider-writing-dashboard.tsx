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
  Newspaper,
  Edit,
  Eye,
  Calendar, 
  MessageSquare, 
  Settings, 
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Users,
  Globe,
  Plus,
  Search,
  BookOpen,
  Mic,
  Camera
} from 'lucide-react';

// Mock Irish Insider content data
const mockArticles = [
  { 
    id: 1, 
    title: 'Dublin Tech Scene: The Rise of AI Startups', 
    category: 'Technology',
    status: 'Published', 
    writer: 'James Kelly',
    wordCount: 1850,
    publishDate: '2025-07-25',
    views: 3420,
    readingTime: '7 min',
    tags: ['Dublin', 'Technology', 'AI', 'Startups'],
    excerpt: 'Dublin\'s artificial intelligence sector is experiencing unprecedented growth, with over 40 new AI startups launched in the past year...'
  },
  { 
    id: 2, 
    title: 'Cork\'s Manufacturing Renaissance: A Deep Dive', 
    category: 'Business',
    status: 'In Review', 
    writer: 'Staff Writer',
    wordCount: 2200,
    publishDate: '2025-07-28',
    views: 0,
    readingTime: '9 min',
    tags: ['Cork', 'Manufacturing', 'Industry', 'Innovation'],
    excerpt: 'Cork County is witnessing a remarkable revival in manufacturing, driven by sustainable practices and technological innovation...'
  },
  { 
    id: 3, 
    title: 'Galway\'s Tourism Recovery: Post-Pandemic Insights', 
    category: 'Travel & Tourism',
    status: 'Draft', 
    writer: 'Reporter',
    wordCount: 1600,
    publishDate: '',
    views: 0,
    readingTime: '6 min',
    tags: ['Galway', 'Tourism', 'Recovery', 'Travel'],
    excerpt: 'As international travel returns to pre-pandemic levels, Galway is adapting its tourism strategy for a new generation of travelers...'
  },
  { 
    id: 4, 
    title: 'Irish Healthcare Innovation: Digital Transformation', 
    category: 'Healthcare',
    status: 'Published', 
    writer: 'James Kelly',
    wordCount: 2100,
    publishDate: '2025-07-23',
    views: 2890,
    readingTime: '8 min',
    tags: ['Healthcare', 'Digital', 'Innovation', 'Ireland'],
    excerpt: 'The Irish healthcare system is undergoing a digital revolution, with telemedicine and AI diagnostics leading the charge...'
  }
];

const mockCategories = [
  { name: 'Technology', articles: 24, avgViews: 2840 },
  { name: 'Business', articles: 18, avgViews: 2150 },
  { name: 'Travel & Tourism', articles: 15, avgViews: 3200 },
  { name: 'Healthcare', articles: 12, avgViews: 1980 },
  { name: 'Politics', articles: 8, avgViews: 1650 },
  { name: 'Culture', articles: 16, avgViews: 2400 }
];

const mockAssignments = [
  { id: 1, title: 'Interview with Dublin Mayor on Smart City Initiative', writer: 'James Kelly', deadline: '2025-07-30', priority: 'High', type: 'Interview' },
  { id: 2, title: 'Analysis: Ireland\'s Green Energy Progress', writer: 'Staff Writer', deadline: '2025-08-02', priority: 'Medium', type: 'Analysis' },
  { id: 3, title: 'Feature: Traditional Irish Crafts in Modern Times', writer: 'Reporter', deadline: '2025-08-05', priority: 'Low', type: 'Feature' }
];

const mockMetrics = {
  totalArticles: 93,
  publishedThisMonth: 12,
  totalViews: 145230,
  avgReadingTime: '7.2 min',
  topWriters: [
    { name: 'James Kelly', articles: 28, views: 78450 },
    { name: 'Staff Writer', articles: 22, views: 45200 },
    { name: 'Reporter', articles: 18, views: 31580 }
  ]
};

export default function IrishInsiderWritingDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewArticle, setShowNewArticle] = useState(false);
  const [newArticle, setNewArticle] = useState({
    title: '',
    category: '',
    brief: '',
    deadline: '',
    writer: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Published': return 'bg-green-100 text-green-800';
      case 'In Review': return 'bg-yellow-100 text-yellow-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Technology': return <Globe className="w-4 h-4" />;
      case 'Business': return <TrendingUp className="w-4 h-4" />;
      case 'Travel & Tourism': return <Camera className="w-4 h-4" />;
      case 'Healthcare': return <Users className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Interview': return <Mic className="w-4 h-4" />;
      case 'Analysis': return <TrendingUp className="w-4 h-4" />;
      case 'Feature': return <BookOpen className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const handleCreateArticle = () => {
    toast({
      title: "Article Created",
      description: "New article assignment has been added to The Irish Insider.",
    });
    setShowNewArticle(false);
    setNewArticle({ title: '', category: '', brief: '', deadline: '', writer: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Irish Insider - Writing Dashboard</h1>
            <p className="text-gray-600">Editorial content creation for The Irish Insider publication</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Irish Insider Writing Team
            </Badge>
            <Button 
              onClick={() => setShowNewArticle(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Article
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="articles">Articles</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Articles</CardTitle>
                  <Newspaper className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalArticles}</div>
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
                  <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalViews.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+22% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Reading Time</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.avgReadingTime}</div>
                  <p className="text-xs text-muted-foreground">Per article</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Articles */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Articles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockArticles.slice(0, 3).map((article) => (
                    <div key={article.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getCategoryIcon(article.category)}
                        <div className="flex-1">
                          <p className="font-medium">{article.title}</p>
                          <p className="text-sm text-gray-600">{article.category} • By {article.writer}</p>
                          <p className="text-sm text-gray-500 max-w-md truncate">{article.excerpt}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{article.wordCount} words</p>
                          <p className="text-sm text-gray-500">{article.readingTime} read</p>
                          {article.status === 'Published' && (
                            <p className="text-sm text-green-600">{article.views} views</p>
                          )}
                        </div>
                        <Badge className={getStatusColor(article.status)}>
                          {article.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Writers */}
            <Card>
              <CardHeader>
                <CardTitle>Top Contributing Writers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockMetrics.topWriters.map((writer, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center" 
                             style={{ backgroundColor: '#F5C72E' }}>
                          <span className="font-medium text-sm" style={{ color: '#333132' }}>
                            {writer.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{writer.name}</p>
                          <p className="text-sm text-gray-600">{writer.articles} articles</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{writer.views.toLocaleString()}</p>
                        <p className="text-sm text-gray-500">total views</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Category Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {mockCategories.slice(0, 6).map((category, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        {getCategoryIcon(category.name)}
                        <span className="font-medium text-sm">{category.name}</span>
                      </div>
                      <p className="text-lg font-bold">{category.articles}</p>
                      <p className="text-sm text-gray-600">articles</p>
                      <p className="text-sm text-green-600">{category.avgViews} avg views</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Articles Tab */}
          <TabsContent value="articles" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>All Articles</CardTitle>
                  <Button variant="outline">
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockArticles.map((article) => (
                    <div key={article.id} className="p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          {getCategoryIcon(article.category)}
                          <div>
                            <h3 className="font-medium">{article.title}</h3>
                            <p className="text-sm text-gray-600">{article.category} • By {article.writer}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(article.status)}>
                          {article.status}
                        </Badge>
                      </div>
                      
                      <div className="mb-3">
                        <p className="text-sm text-gray-700">{article.excerpt}</p>
                      </div>

                      <div className="grid grid-cols-4 gap-4 mb-3 text-sm">
                        <div>
                          <p className="text-gray-500">Word Count</p>
                          <p className="font-medium">{article.wordCount}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Reading Time</p>
                          <p className="font-medium">{article.readingTime}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Publish Date</p>
                          <p className="font-medium">{article.publishDate || 'Not set'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Views</p>
                          <p className="font-medium">{article.status === 'Published' ? article.views.toLocaleString() : '-'}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {article.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Assignments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockAssignments.map((assignment) => (
                    <div key={assignment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getTypeIcon(assignment.type)}
                        <div>
                          <p className="font-medium">{assignment.title}</p>
                          <p className="text-sm text-gray-600">Assigned to: {assignment.writer}</p>
                          <p className="text-xs text-gray-500">Type: {assignment.type} • Due: {assignment.deadline}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(assignment.priority)}>
                          {assignment.priority}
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

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockCategories.map((category, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          {getCategoryIcon(category.name)}
                          <h3 className="font-medium">{category.name}</h3>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Articles</p>
                          <p className="text-xl font-bold">{category.articles}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Avg Views</p>
                          <p className="text-xl font-bold">{category.avgViews.toLocaleString()}</p>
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
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Editorial calendar coming soon</p>
                  <p className="text-sm text-gray-400">Schedule and track publication dates</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Irish Insider Writing Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="publicationSchedule">Default Publication Time</Label>
                  <Input
                    id="publicationSchedule"
                    type="time"
                    defaultValue="09:00"
                  />
                </div>
                <div>
                  <Label htmlFor="editorialStandard">Editorial Standard</Label>
                  <Select defaultValue="high">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High - Professional journalism</SelectItem>
                      <SelectItem value="medium">Medium - Standard publication</SelectItem>
                      <SelectItem value="blog">Blog - Casual writing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="targetWordCount">Target Word Count</Label>
                  <Input
                    id="targetWordCount"
                    type="number"
                    defaultValue="1800"
                    placeholder="1800"
                  />
                </div>
                <div>
                  <Label htmlFor="reviewProcess">Review Process</Label>
                  <Select defaultValue="editor">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="editor">Editor Review Required</SelectItem>
                      <SelectItem value="peer">Peer Review</SelectItem>
                      <SelectItem value="none">No Review</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Article Modal */}
      <Dialog open={showNewArticle} onOpenChange={setShowNewArticle}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Article Assignment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="articleTitle">Article Title</Label>
              <Input
                id="articleTitle"
                value={newArticle.title}
                onChange={(e) => setNewArticle({...newArticle, title: e.target.value})}
                placeholder="Enter article title"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="articleCategory">Category</Label>
                <Select value={newArticle.category} onValueChange={(value) => setNewArticle({...newArticle, category: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Technology">Technology</SelectItem>
                    <SelectItem value="Business">Business</SelectItem>
                    <SelectItem value="Travel & Tourism">Travel & Tourism</SelectItem>
                    <SelectItem value="Healthcare">Healthcare</SelectItem>
                    <SelectItem value="Politics">Politics</SelectItem>
                    <SelectItem value="Culture">Culture</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="articleWriter">Assign Writer</Label>
                <Select value={newArticle.writer} onValueChange={(value) => setNewArticle({...newArticle, writer: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select writer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="James Kelly">James Kelly</SelectItem>
                    <SelectItem value="Staff Writer">Staff Writer</SelectItem>
                    <SelectItem value="Reporter">Reporter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="articleBrief">Article Brief</Label>
              <Textarea
                id="articleBrief"
                value={newArticle.brief}
                onChange={(e) => setNewArticle({...newArticle, brief: e.target.value})}
                placeholder="Describe the article concept, angle, and key points to cover..."
                rows={4}
              />
            </div>
            <div>
              <Label htmlFor="articleDeadline">Deadline</Label>
              <Input
                id="articleDeadline"
                type="date"
                value={newArticle.deadline}
                onChange={(e) => setNewArticle({...newArticle, deadline: e.target.value})}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewArticle(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateArticle} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Create Assignment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}