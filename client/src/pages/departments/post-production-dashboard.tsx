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
  Video, 
  Film,
  Play,
  Pause,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Calendar, 
  MessageSquare, 
  Settings, 
  Plus,
  Edit,
  Eye,
  Download,
  Upload,
  Scissors,
  Palette,
  Volume2,
  FileVideo,
  Layers
} from 'lucide-react';

// Mock post-production data
const mockProjects = [
  { 
    id: 1, 
    title: 'TechStart Product Demo', 
    client: 'TechStart Solutions', 
    type: 'Product Video',
    status: 'In Edit', 
    editor: 'Lisa Jones',
    duration: '2:45',
    deadline: '2025-07-28',
    progress: 65,
    tasks: ['Color Grading', 'Audio Mix', 'Final Export']
  },
  { 
    id: 2, 
    title: 'Dental Care Commercial', 
    client: 'Dublin Dental Care', 
    type: 'Commercial',
    status: 'Review', 
    editor: 'Motion Graphics Editor',
    duration: '0:30',
    deadline: '2025-07-26',
    progress: 90,
    tasks: ['Client Feedback', 'Final Adjustments']
  },
  { 
    id: 3, 
    title: 'Manufacturing Process Video', 
    client: 'Cork Manufacturing Ltd', 
    type: 'Corporate Video',
    status: 'Planning', 
    editor: 'Post Production Editor',
    duration: '5:20',
    deadline: '2025-08-05',
    progress: 15,
    tasks: ['Footage Review', 'Edit Planning', 'Timeline Creation']
  },
  { 
    id: 4, 
    title: 'Tourism Promotional Video', 
    client: 'Galway Tourism Board', 
    type: 'Promotional',
    status: 'Completed', 
    editor: 'Lisa Jones',
    duration: '3:15',
    deadline: '2025-07-22',
    progress: 100,
    tasks: ['Delivered']
  }
];

const mockAssets = [
  { id: 1, name: 'TechStart_Raw_Footage.mov', type: 'Raw Video', size: '2.4 GB', project: 'TechStart Product Demo', status: 'Processing' },
  { id: 2, name: 'Dental_Logo_Animation.aep', type: 'After Effects', size: '145 MB', project: 'Dental Care Commercial', status: 'Ready' },
  { id: 3, name: 'Manufacturing_Audio.wav', type: 'Audio', size: '89 MB', project: 'Manufacturing Process Video', status: 'Ready' },
  { id: 4, name: 'Tourism_Final_Export.mp4', type: 'Final Video', size: '1.2 GB', project: 'Tourism Promotional Video', status: 'Delivered' }
];

const mockMetrics = {
  activeProjects: 12,
  completedThisMonth: 8,
  totalDuration: '2h 45m',
  avgTurnaround: '4.2 days',
  clientSatisfaction: 9.1,
  renderQueue: [
    { project: 'TechStart Product Demo', progress: 45, eta: '12 min' },
    { project: 'Dental Care Commercial', progress: 78, eta: '5 min' },
    { project: 'Corporate Intro Video', progress: 12, eta: '28 min' }
  ]
};

export default function PostProductionDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    client: '',
    type: '',
    deadline: '',
    notes: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'In Edit': return 'bg-blue-100 text-blue-800';
      case 'Review': return 'bg-yellow-100 text-yellow-800';
      case 'Planning': return 'bg-purple-100 text-purple-800';
      case 'Processing': return 'bg-orange-100 text-orange-800';
      case 'Ready': return 'bg-green-100 text-green-800';
      case 'Delivered': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Product Video': return <Video className="w-4 h-4" />;
      case 'Commercial': return <Film className="w-4 h-4" />;
      case 'Corporate Video': return <FileVideo className="w-4 h-4" />;
      case 'Promotional': return <Play className="w-4 h-4" />;
      default: return <Video className="w-4 h-4" />;
    }
  };

  const handleCreateProject = () => {
    toast({
      title: "Project Created",
      description: "New post-production project has been added to your dashboard.",
    });
    setShowNewProject(false);
    setNewProject({ title: '', client: '', type: '', deadline: '', notes: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Post Production Dashboard</h1>
            <p className="text-gray-600">Video editing, motion graphics, and post-production workflow</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Post Production Team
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
            <TabsTrigger value="render">Render Queue</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
                  <Video className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.activeProjects}</div>
                  <p className="text-xs text-muted-foreground">In production</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Completed This Month</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.completedThisMonth}</div>
                  <p className="text-xs text-muted-foreground">+2 from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Duration</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalDuration}</div>
                  <p className="text-xs text-muted-foreground">Content delivered</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Turnaround</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.avgTurnaround}</div>
                  <p className="text-xs text-muted-foreground">-0.8 days improvement</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Client Satisfaction</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.clientSatisfaction}/10</div>
                  <p className="text-xs text-muted-foreground">Average rating</p>
                </CardContent>
              </Card>
            </div>

            {/* Active Projects */}
            <Card>
              <CardHeader>
                <CardTitle>Active Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProjects.filter(p => p.status !== 'Completed').map((project) => (
                    <div key={project.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getTypeIcon(project.type)}
                        <div>
                          <p className="font-medium">{project.title}</p>
                          <p className="text-sm text-gray-600">{project.client} • {project.type}</p>
                          <p className="text-xs text-gray-500">Assigned to: {project.editor} • Duration: {project.duration}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <div className="flex items-center space-x-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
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
                          <p className="text-xs text-gray-500 mt-1">Due: {project.deadline}</p>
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

            {/* Render Queue */}
            <Card>
              <CardHeader>
                <CardTitle>Current Render Queue</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockMetrics.renderQueue.map((render, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center">
                          <Video className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{render.project}</p>
                          <p className="text-sm text-gray-600">ETA: {render.eta}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full bg-blue-500" 
                            style={{ width: `${render.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{render.progress}%</span>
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
                            <h3 className="font-medium">{project.title}</h3>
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
                          <p className="text-xs text-gray-500">Duration</p>
                          <p className="text-sm font-medium">{project.duration}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Deadline</p>
                          <p className="text-sm font-medium">{project.deadline}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {project.tasks.map((task, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {task}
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
                          <Button variant="outline" size="sm">
                            <Play className="w-4 h-4" />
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
                  <CardTitle>Project Assets</CardTitle>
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
                        <div className="w-12 h-12 rounded bg-purple-100 flex items-center justify-center">
                          <FileVideo className="w-6 h-6 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium">{asset.name}</p>
                          <p className="text-sm text-gray-600">{asset.project}</p>
                          <p className="text-xs text-gray-500">{asset.type} • {asset.size}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(asset.status)}>
                          {asset.status}
                        </Badge>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="w-4 h-4" />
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

          {/* Render Queue Tab */}
          <TabsContent value="render" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Render Queue Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockMetrics.renderQueue.map((render, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{render.project}</h3>
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <Pause className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <AlertTriangle className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-32 bg-gray-200 rounded-full h-3">
                            <div 
                              className="h-3 rounded-full bg-blue-500" 
                              style={{ width: `${render.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium">{render.progress}%</span>
                        </div>
                        <p className="text-sm text-gray-500">ETA: {render.eta}</p>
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
                <CardTitle>Production Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Production calendar coming soon</p>
                  <p className="text-sm text-gray-400">Timeline view for all post-production projects</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Post Production Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="renderQuality">Default Render Quality</Label>
                  <Select defaultValue="high">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High (1080p)</SelectItem>
                      <SelectItem value="4k">4K Ultra HD</SelectItem>
                      <SelectItem value="medium">Medium (720p)</SelectItem>
                      <SelectItem value="web">Web Optimized</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="colorProfile">Color Profile</Label>
                  <Select defaultValue="rec709">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rec709">Rec. 709</SelectItem>
                      <SelectItem value="srgb">sRGB</SelectItem>
                      <SelectItem value="dci-p3">DCI-P3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="audioSampleRate">Audio Sample Rate</Label>
                  <Select defaultValue="48khz">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="48khz">48 kHz</SelectItem>
                      <SelectItem value="44.1khz">44.1 kHz</SelectItem>
                      <SelectItem value="96khz">96 kHz</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="autoBackup">Auto-backup Projects</Label>
                  <Select defaultValue="hourly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Every Hour</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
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
            <DialogTitle>Create New Post Production Project</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="projectTitle">Project Title</Label>
              <Input
                id="projectTitle"
                value={newProject.title}
                onChange={(e) => setNewProject({...newProject, title: e.target.value})}
                placeholder="Enter project title"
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
                    <SelectItem value="Product Video">Product Video</SelectItem>
                    <SelectItem value="Commercial">Commercial</SelectItem>
                    <SelectItem value="Corporate Video">Corporate Video</SelectItem>
                    <SelectItem value="Promotional">Promotional</SelectItem>
                    <SelectItem value="Animation">Animation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="deadline">Deadline</Label>
              <Input
                id="deadline"
                type="date"
                value={newProject.deadline}
                onChange={(e) => setNewProject({...newProject, deadline: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="notes">Project Notes</Label>
              <Textarea
                id="notes"
                value={newProject.notes}
                onChange={(e) => setNewProject({...newProject, notes: e.target.value})}
                placeholder="Additional project requirements..."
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