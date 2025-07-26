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
  Palette, 
  Image, 
  Layout,
  Layers,
  Type,
  Calendar, 
  MessageSquare, 
  Settings, 
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Download,
  Upload,
  Edit,
  Eye,
  Share2,
  Folder,
  Star,
  Plus,
  Camera,
  Video,
  FileText
} from 'lucide-react';

// Mock design project data
const mockProjects = [
  { 
    id: 1, 
    name: 'TechStart Brand Identity', 
    client: 'TechStart Solutions', 
    type: 'Branding', 
    status: 'In Progress', 
    progress: 75, 
    dueDate: '2025-07-30',
    assignedTo: 'Emma Watson',
    assets: ['Logo', 'Business Cards', 'Letterhead', 'Brand Guidelines']
  },
  { 
    id: 2, 
    name: 'Social Media Campaign Assets', 
    client: 'Dublin Dental Care', 
    type: 'Social Media', 
    status: 'Review', 
    progress: 90, 
    dueDate: '2025-07-28',
    assignedTo: 'UI/UX Designer',
    assets: ['Instagram Posts', 'Facebook Covers', 'Story Templates']
  },
  { 
    id: 3, 
    name: 'Website Redesign', 
    client: 'Cork Manufacturing Ltd', 
    type: 'Web Design', 
    status: 'Planning', 
    progress: 25, 
    dueDate: '2025-08-15',
    assignedTo: 'Graphic Designer',
    assets: ['Wireframes', 'Mockups', 'Style Guide']
  },
  { 
    id: 4, 
    name: 'Print Advertisement Series', 
    client: 'Galway Tourism Board', 
    type: 'Print Design', 
    status: 'Completed', 
    progress: 100, 
    dueDate: '2025-07-22',
    assignedTo: 'Emma Watson',
    assets: ['Posters', 'Brochures', 'Magazine Ads']
  }
];

const mockAssets = [
  { id: 1, name: 'TechStart_Logo_Final.ai', type: 'Adobe Illustrator', size: '2.4 MB', lastModified: '2025-07-25', project: 'TechStart Brand Identity' },
  { id: 2, name: 'Social_Post_Template.psd', type: 'Photoshop', size: '15.2 MB', lastModified: '2025-07-24', project: 'Social Media Campaign Assets' },
  { id: 3, name: 'Website_Mockup_V2.sketch', type: 'Sketch', size: '8.7 MB', lastModified: '2025-07-23', project: 'Website Redesign' },
  { id: 4, name: 'Brand_Guidelines.pdf', type: 'PDF', size: '3.1 MB', lastModified: '2025-07-25', project: 'TechStart Brand Identity' }
];

const mockBriefs = [
  { 
    id: 1, 
    project: 'TechStart Brand Identity', 
    brief: 'Create a modern, tech-forward brand identity that appeals to young professionals in Dublin tech scene.',
    requirements: ['Modern logo', 'Primary and secondary colors', 'Typography system', 'Business card design'],
    status: 'Active'
  },
  { 
    id: 2, 
    project: 'Social Media Campaign Assets', 
    brief: 'Design Instagram and Facebook assets for summer dental care campaign targeting families.',
    requirements: ['10 Instagram posts', '5 Facebook covers', '3 story templates', 'Consistent branding'],
    status: 'In Review'
  }
];

export default function CreativeDesignDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    client: '',
    type: '',
    dueDate: '',
    description: '',
    assignedTo: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Review': return 'bg-yellow-100 text-yellow-800';
      case 'Planning': return 'bg-purple-100 text-purple-800';
      case 'On Hold': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Branding': return <Palette className="w-4 h-4" />;
      case 'Web Design': return <Layout className="w-4 h-4" />;
      case 'Social Media': return <Share2 className="w-4 h-4" />;
      case 'Print Design': return <FileText className="w-4 h-4" />;
      default: return <Image className="w-4 h-4" />;
    }
  };

  const handleCreateProject = () => {
    toast({
      title: "Project Created",
      description: "New design project has been added to your dashboard.",
    });
    setShowNewProject(false);
    setNewProject({ name: '', client: '', type: '', dueDate: '', description: '', assignedTo: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Creative Design Dashboard</h1>
            <p className="text-gray-600">Manage design projects, assets, and creative workflows</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Creative Design Team
            </Badge>
            <Button 
              onClick={() => setShowNewProject(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="assets">Assets</TabsTrigger>
            <TabsTrigger value="briefs">Briefs</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
                  <Layers className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12</div>
                  <p className="text-xs text-muted-foreground">3 due this week</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completed This Month</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">8</div>
                  <p className="text-xs text-muted-foreground">+3 from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Assets Created</CardTitle>
                  <Image className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">247</div>
                  <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Client Satisfaction</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">9.2/10</div>
                  <p className="text-xs text-muted-foreground">Average rating</p>
                </CardContent>
              </Card>
            </div>

            {/* Project Status Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Current Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProjects.filter(p => p.status !== 'Completed').map((project) => (
                    <div key={project.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getTypeIcon(project.type)}
                        <div>
                          <p className="font-medium">{project.name}</p>
                          <p className="text-sm text-gray-600">{project.client} • {project.type}</p>
                          <p className="text-xs text-gray-500">Assigned to: {project.assignedTo}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="flex items-center space-x-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className="h-2 rounded-full" 
                                style={{ 
                                  width: `${project.progress}%`, 
                                  backgroundColor: '#F5C72E' 
                                }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{project.progress}%</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">Due: {project.dueDate}</p>
                        </div>
                        <Badge className={getStatusColor(project.status)}>
                          {project.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Assets */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Assets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockAssets.slice(0, 3).map((asset) => (
                    <div key={asset.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded bg-blue-100 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{asset.name}</p>
                          <p className="text-xs text-gray-600">{asset.project}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right text-xs text-gray-500">
                          <p>{asset.size}</p>
                          <p>{asset.lastModified}</p>
                        </div>
                        <Button variant="outline" size="sm">
                          <Download className="w-4 h-4" />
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
                <CardTitle>All Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProjects.map((project) => (
                    <div key={project.id} className="p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          {getTypeIcon(project.type)}
                          <div>
                            <h3 className="font-medium">{project.name}</h3>
                            <p className="text-sm text-gray-600">{project.client} • {project.type}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(project.status)}>
                          {project.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-gray-500">Progress</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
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
                          <p className="text-xs text-gray-500">Due Date</p>
                          <p className="text-sm font-medium">{project.dueDate}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Assigned To</p>
                          <p className="text-sm font-medium">{project.assignedTo}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {project.assets.map((asset, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {asset}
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

          {/* Assets Tab */}
          <TabsContent value="assets" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Design Assets</CardTitle>
                  <Button variant="outline">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Asset
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockAssets.map((asset) => (
                    <div key={asset.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded bg-blue-100 flex items-center justify-center">
                          <FileText className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{asset.name}</p>
                          <p className="text-sm text-gray-600">{asset.project}</p>
                          <p className="text-xs text-gray-500">{asset.type} • {asset.size}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right text-sm text-gray-500">
                          <p>Modified: {asset.lastModified}</p>
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="w-4 h-4" />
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

          {/* Briefs Tab */}
          <TabsContent value="briefs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Creative Briefs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockBriefs.map((brief) => (
                    <div key={brief.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{brief.project}</h3>
                        <Badge className={getStatusColor(brief.status)}>
                          {brief.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{brief.brief}</p>
                      <div>
                        <p className="text-xs font-medium text-gray-700 mb-2">Requirements:</p>
                        <div className="flex flex-wrap gap-1">
                          {brief.requirements.map((req, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {req}
                            </Badge>
                          ))}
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
                <CardTitle>Project Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Project timeline coming soon</p>
                  <p className="text-sm text-gray-400">Visual timeline for all design projects</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Design Team Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="defaultFileFormat">Default Export Format</Label>
                  <Select defaultValue="png">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="png">PNG</SelectItem>
                      <SelectItem value="jpg">JPG</SelectItem>
                      <SelectItem value="svg">SVG</SelectItem>
                      <SelectItem value="pdf">PDF</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="qualitySettings">Image Quality</Label>
                  <Select defaultValue="high">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High (300 DPI)</SelectItem>
                      <SelectItem value="medium">Medium (150 DPI)</SelectItem>
                      <SelectItem value="web">Web (72 DPI)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="autoBackup">Auto-backup Projects</Label>
                  <Select defaultValue="daily">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Every Hour</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="manual">Manual Only</SelectItem>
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
            <DialogTitle>Create New Design Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="projectName">Project Name</Label>
              <Input
                id="projectName"
                value={newProject.name}
                onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                placeholder="Enter project name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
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
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Branding">Branding</SelectItem>
                    <SelectItem value="Web Design">Web Design</SelectItem>
                    <SelectItem value="Social Media">Social Media</SelectItem>
                    <SelectItem value="Print Design">Print Design</SelectItem>
                    <SelectItem value="UI/UX">UI/UX Design</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={newProject.dueDate}
                  onChange={(e) => setNewProject({...newProject, dueDate: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="assignedTo">Assign To</Label>
                <Select value={newProject.assignedTo} onValueChange={(value) => setNewProject({...newProject, assignedTo: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select designer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Emma Watson">Emma Watson (Manager)</SelectItem>
                    <SelectItem value="Graphic Designer">Graphic Designer</SelectItem>
                    <SelectItem value="UI/UX Designer">UI/UX Designer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Project Description</Label>
              <Textarea
                id="description"
                value={newProject.description}
                onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                placeholder="Describe the project requirements..."
                rows={3}
              />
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