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
  Search, 
  TrendingUp, 
  TrendingDown,
  Globe,
  FileText,
  Calendar, 
  MessageSquare, 
  Settings, 
  BarChart3,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Link,
  Target,
  Plus,
  Edit,
  ExternalLink,
  Zap,
  Users
} from 'lucide-react';

// Mock SEO data
const mockKeywords = [
  { id: 1, keyword: 'digital marketing dublin', volume: 1200, difficulty: 65, position: 3, change: '+2', client: 'TechStart Solutions' },
  { id: 2, keyword: 'dental care ireland', volume: 890, difficulty: 45, position: 8, change: '-1', client: 'Dublin Dental Care' },
  { id: 3, keyword: 'manufacturing cork', volume: 320, difficulty: 38, position: 12, change: '+5', client: 'Cork Manufacturing Ltd' },
  { id: 4, keyword: 'tourism galway', volume: 2100, difficulty: 72, position: 6, change: '+1', client: 'Galway Tourism Board' }
];

const mockProjects = [
  { 
    id: 1, 
    client: 'TechStart Solutions', 
    type: 'Technical SEO Audit', 
    status: 'In Progress', 
    progress: 60,
    startDate: '2025-07-15',
    deliverables: ['Site Audit', 'Technical Fixes', 'Content Strategy']
  },
  { 
    id: 2, 
    client: 'Dublin Dental Care', 
    type: 'Local SEO Optimization', 
    status: 'Completed',
    progress: 100,
    startDate: '2025-07-01',
    deliverables: ['Google My Business', 'Local Citations', 'Review Management']
  },
  { 
    id: 3, 
    client: 'Cork Manufacturing Ltd', 
    type: 'Content Marketing SEO', 
    status: 'Planning',
    progress: 25,
    startDate: '2025-07-25',
    deliverables: ['Keyword Research', 'Content Calendar', 'Blog Strategy']
  }
];

const mockMetrics = {
  totalKeywords: 1247,
  avgPosition: 8.4,
  organicTraffic: 45230,
  conversionRate: 3.2,
  clientGrowth: [
    { client: 'TechStart Solutions', growth: '+35%', traffic: 12450 },
    { client: 'Dublin Dental Care', growth: '+28%', traffic: 8920 },
    { client: 'Cork Manufacturing Ltd', growth: '+15%', traffic: 5670 },
    { client: 'Galway Tourism Board', growth: '+42%', traffic: 18190 }
  ]
};

export default function SEODashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProject, setNewProject] = useState({
    client: '',
    type: '',
    keywords: '',
    goals: '',
    timeline: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Planning': return 'bg-yellow-100 text-yellow-800';
      case 'On Hold': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getChangeIcon = (change: string) => {
    if (change.startsWith('+')) {
      return <TrendingUp className="w-4 h-4 text-green-600" />;
    } else if (change.startsWith('-')) {
      return <TrendingDown className="w-4 h-4 text-red-600" />;
    }
    return null;
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty < 30) return 'bg-green-100 text-green-800';
    if (difficulty < 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const handleCreateProject = () => {
    toast({
      title: "SEO Project Created",
      description: "New SEO project has been added to your dashboard.",
    });
    setShowNewProject(false);
    setNewProject({ client: '', type: '', keywords: '', goals: '', timeline: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SEO Dashboard</h1>
            <p className="text-gray-600">Search engine optimization and organic growth management</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              SEO Team
            </Badge>
            <Button 
              onClick={() => setShowNewProject(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              New SEO Project
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="keywords">Keywords</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Keywords</CardTitle>
                  <Search className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalKeywords.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+127 this month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Position</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.avgPosition}</div>
                  <p className="text-xs text-muted-foreground">-1.2 improvement</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Organic Traffic</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.organicTraffic.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+18% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                  <Zap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.conversionRate}%</div>
                  <p className="text-xs text-muted-foreground">+0.4% improvement</p>
                </CardContent>
              </Card>
            </div>

            {/* Client Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Client Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockMetrics.clientGrowth.map((client, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" 
                             style={{ backgroundColor: '#F5C72E' }}>
                          <span className="font-medium text-sm" style={{ color: '#333132' }}>
                            {client.client.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{client.client}</p>
                          <p className="text-sm text-gray-600">Organic Traffic: {client.traffic.toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <p className="font-medium text-green-600">{client.growth}</p>
                          <p className="text-sm text-gray-500">Monthly Growth</p>
                        </div>
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Keywords */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Keywords</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockKeywords.slice(0, 3).map((keyword) => (
                    <div key={keyword.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div>
                          <p className="font-medium">{keyword.keyword}</p>
                          <p className="text-sm text-gray-600">{keyword.client}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="text-center">
                          <p className="font-medium">#{keyword.position}</p>
                          <p className="text-xs text-gray-500">Position</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">{keyword.volume.toLocaleString()}</p>
                          <p className="text-xs text-gray-500">Volume</p>
                        </div>
                        <div className="flex items-center space-x-1">
                          {getChangeIcon(keyword.change)}
                          <span className={keyword.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}>
                            {keyword.change}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Keywords Tab */}
          <TabsContent value="keywords" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Keyword Rankings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockKeywords.map((keyword) => (
                    <div key={keyword.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium">{keyword.keyword}</p>
                          <p className="text-sm text-gray-600">{keyword.client}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <p className="text-lg font-bold">#{keyword.position}</p>
                          <p className="text-xs text-gray-500">Position</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">{keyword.volume.toLocaleString()}</p>
                          <p className="text-xs text-gray-500">Volume</p>
                        </div>
                        <Badge className={getDifficultyColor(keyword.difficulty)}>
                          {keyword.difficulty}% Difficulty
                        </Badge>
                        <div className="flex items-center space-x-1">
                          {getChangeIcon(keyword.change)}
                          <span className={`font-medium ${keyword.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                            {keyword.change}
                          </span>
                        </div>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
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
                <CardTitle>SEO Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProjects.map((project) => (
                    <div key={project.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium">{project.client}</h3>
                          <p className="text-sm text-gray-600">{project.type}</p>
                        </div>
                        <Badge className={getStatusColor(project.status)}>
                          {project.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-gray-500">Progress</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className="h-2 rounded-full" 
                                style={{ 
                                  width: `${project.progress}%`, 
                                  backgroundColor: '#F5C72E' 
                                }}
                              ></div>
                            </div>
                            <span className="text-xs font-medium">{project.progress}%</span>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Start Date</p>
                          <p className="text-sm font-medium">{project.startDate}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {project.deliverables.map((deliverable, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {deliverable}
                            </Badge>
                          ))}
                        </div>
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
                <CardTitle>SEO Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Advanced SEO analytics coming soon</p>
                  <p className="text-sm text-gray-400">Connect Google Analytics and Search Console</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>SEO Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Automated SEO reports coming soon</p>
                  <p className="text-sm text-gray-400">Monthly and weekly client reports</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>SEO Team Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="defaultRegion">Default Target Region</Label>
                  <Select defaultValue="ireland">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ireland">Ireland</SelectItem>
                      <SelectItem value="uk">United Kingdom</SelectItem>
                      <SelectItem value="eu">European Union</SelectItem>
                      <SelectItem value="global">Global</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="reportFrequency">Report Frequency</Label>
                  <Select defaultValue="weekly">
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

      {/* Create Project Modal */}
      <Dialog open={showNewProject} onOpenChange={setShowNewProject}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New SEO Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="client">Client</Label>
              <Input
                id="client"
                value={newProject.client}
                onChange={(e) => setNewProject({...newProject, client: e.target.value})}
                placeholder="Client name"
              />
            </div>
            <div>
              <Label htmlFor="projectType">Project Type</Label>
              <Select value={newProject.type} onValueChange={(value) => setNewProject({...newProject, type: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select project type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technical SEO Audit">Technical SEO Audit</SelectItem>
                  <SelectItem value="Local SEO Optimization">Local SEO Optimization</SelectItem>
                  <SelectItem value="Content Marketing SEO">Content Marketing SEO</SelectItem>
                  <SelectItem value="Link Building Campaign">Link Building Campaign</SelectItem>
                  <SelectItem value="E-commerce SEO">E-commerce SEO</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="keywords">Target Keywords</Label>
              <Input
                id="keywords"
                value={newProject.keywords}
                onChange={(e) => setNewProject({...newProject, keywords: e.target.value})}
                placeholder="keyword1, keyword2, keyword3"
              />
            </div>
            <div>
              <Label htmlFor="goals">Project Goals</Label>
              <Textarea
                id="goals"
                value={newProject.goals}
                onChange={(e) => setNewProject({...newProject, goals: e.target.value})}
                placeholder="Describe the SEO goals and objectives..."
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="timeline">Timeline</Label>
              <Select value={newProject.timeline} onValueChange={(value) => setNewProject({...newProject, timeline: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select timeline" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-month">1 Month</SelectItem>
                  <SelectItem value="3-months">3 Months</SelectItem>
                  <SelectItem value="6-months">6 Months</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewProject(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateProject} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Create Project
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}