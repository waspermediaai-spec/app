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
  Camera,
  Film,
  Play,
  Calendar, 
  MessageSquare, 
  Settings, 
  Clock,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Users,
  Plus,
  Edit,
  Eye,
  FileVideo,
  Mic,
  Sun,
  Battery
} from 'lucide-react';

// Mock video production data
const mockProjects = [
  { 
    id: 1, 
    title: 'TechStart Product Launch Video', 
    client: 'TechStart Solutions', 
    type: 'Product Video',
    status: 'Filming', 
    director: 'Michael Brown',
    shootDate: '2025-07-27',
    location: 'Dublin Studio A',
    duration: '3:00',
    crew: ['Director', 'Camera Op', 'Sound Engineer', 'Lighting'],
    equipment: ['RED Camera', 'Wireless Mics', 'LED Panel Kit']
  },
  { 
    id: 2, 
    title: 'Dental Care Patient Testimonials', 
    client: 'Dublin Dental Care', 
    type: 'Testimonial',
    status: 'Pre-Production', 
    director: 'Video Producer',
    shootDate: '2025-07-29',
    location: 'Client Location',
    duration: '2:30',
    crew: ['Director', 'Camera Op', 'Sound Engineer'],
    equipment: ['DSLR Kit', 'Lavalier Mics', 'Portable Lighting']
  },
  { 
    id: 3, 
    title: 'Manufacturing Process Documentary', 
    client: 'Cork Manufacturing Ltd', 
    type: 'Documentary',
    status: 'Planning', 
    director: 'Videographer',
    shootDate: '2025-08-05',
    location: 'Cork Factory',
    duration: '8:00',
    crew: ['Director', 'Camera Op', 'Assistant', 'Safety Officer'],
    equipment: ['Cinema Camera', 'Drone', 'Industrial Lighting']
  },
  { 
    id: 4, 
    title: 'Tourism Promotional Series', 
    client: 'Galway Tourism Board', 
    type: 'Promotional',
    status: 'Completed', 
    director: 'Michael Brown',
    shootDate: '2025-07-20',
    location: 'Galway Countryside',
    duration: '5:00',
    crew: ['Director', 'Camera Op', 'Drone Pilot', 'Sound Engineer'],
    equipment: ['Cinema Camera', 'Drone', 'Wireless Audio', 'Stabilizer']
  }
];

const mockEquipment = [
  { id: 1, name: 'RED Digital Cinema Camera', type: 'Camera', status: 'Available', location: 'Studio A', lastUsed: '2025-07-22' },
  { id: 2, name: 'Sony FX9 Full-Frame Camera', type: 'Camera', status: 'In Use', location: 'On Location', lastUsed: '2025-07-25' },
  { id: 3, name: 'DJI Mavic 3 Drone', type: 'Drone', status: 'Available', location: 'Equipment Room', lastUsed: '2025-07-24' },
  { id: 4, name: 'Wireless Microphone System', type: 'Audio', status: 'Maintenance', location: 'Repair Shop', lastUsed: '2025-07-23' },
  { id: 5, name: 'LED Light Panel Kit', type: 'Lighting', status: 'Available', location: 'Studio B', lastUsed: '2025-07-21' }
];

const mockSchedule = [
  { date: '2025-07-27', project: 'TechStart Product Launch Video', time: '09:00-17:00', location: 'Dublin Studio A', crew: 4 },
  { date: '2025-07-29', project: 'Dental Care Patient Testimonials', time: '14:00-18:00', location: 'Client Location', crew: 3 },
  { date: '2025-08-01', project: 'Corporate Interview Series', time: '10:00-16:00', location: 'Dublin Office', crew: 3 },
  { date: '2025-08-05', project: 'Manufacturing Process Documentary', time: '08:00-20:00', location: 'Cork Factory', crew: 4 }
];

const mockMetrics = {
  activeProjects: 8,
  completedThisMonth: 6,
  totalFootage: '45 hours',
  equipmentUtilization: 78,
  clientSatisfaction: 9.3,
  upcomingShoots: 12
};

export default function VideoProductionDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    client: '',
    type: '',
    shootDate: '',
    location: '',
    notes: ''
  });
  const { toast } = useToast();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Filming': return 'bg-red-100 text-red-800';
      case 'Pre-Production': return 'bg-yellow-100 text-yellow-800';
      case 'Planning': return 'bg-purple-100 text-purple-800';
      case 'Available': return 'bg-green-100 text-green-800';
      case 'In Use': return 'bg-blue-100 text-blue-800';
      case 'Maintenance': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Product Video': return <Video className="w-4 h-4" />;
      case 'Testimonial': return <Users className="w-4 h-4" />;
      case 'Documentary': return <Film className="w-4 h-4" />;
      case 'Promotional': return <Play className="w-4 h-4" />;
      default: return <Camera className="w-4 h-4" />;
    }
  };

  const getEquipmentIcon = (type: string) => {
    switch (type) {
      case 'Camera': return <Camera className="w-4 h-4" />;
      case 'Audio': return <Mic className="w-4 h-4" />;
      case 'Lighting': return <Sun className="w-4 h-4" />;
      case 'Drone': return <Video className="w-4 h-4" />;
      default: return <Video className="w-4 h-4" />;
    }
  };

  const handleCreateProject = () => {
    toast({
      title: "Video Project Created",
      description: "New video production project has been added to your dashboard.",
    });
    setShowNewProject(false);
    setNewProject({ title: '', client: '', type: '', shootDate: '', location: '', notes: '' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Video Production Dashboard</h1>
            <p className="text-gray-600">Manage video shoots, equipment, and production schedules</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Video Production Team
            </Badge>
            <Button 
              onClick={() => setShowNewProject(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Production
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
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="equipment">Equipment</TabsTrigger>
            <TabsTrigger value="crew">Crew</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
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
                  <CardTitle className="text-sm font-medium">Completed</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.completedThisMonth}</div>
                  <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Footage</CardTitle>
                  <FileVideo className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.totalFootage}</div>
                  <p className="text-xs text-muted-foreground">Captured</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Equipment Usage</CardTitle>
                  <Battery className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.equipmentUtilization}%</div>
                  <p className="text-xs text-muted-foreground">Utilization rate</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Client Rating</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.clientSatisfaction}/10</div>
                  <p className="text-xs text-muted-foreground">Average score</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Upcoming Shoots</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{mockMetrics.upcomingShoots}</div>
                  <p className="text-xs text-muted-foreground">Scheduled</p>
                </CardContent>
              </Card>
            </div>

            {/* Active Productions */}
            <Card>
              <CardHeader>
                <CardTitle>Active Productions</CardTitle>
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
                          <p className="text-xs text-gray-500">
                            Director: {project.director} • Shoot: {project.shootDate} • {project.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">{project.duration} duration</p>
                          <p className="text-sm text-gray-500">{project.crew.length} crew members</p>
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

            {/* Upcoming Schedule */}
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Shoots</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockSchedule.slice(0, 3).map((shoot, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded bg-blue-100 flex flex-col items-center justify-center">
                          <span className="text-xs font-medium text-blue-600">
                            {new Date(shoot.date).toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-sm font-bold text-blue-800">
                            {new Date(shoot.date).getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{shoot.project}</p>
                          <p className="text-sm text-gray-600">{shoot.time} • {shoot.location}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{shoot.crew} crew</p>
                        <p className="text-xs text-gray-500">members</p>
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
                <CardTitle>All Video Projects</CardTitle>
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
                      
                      <div className="grid grid-cols-4 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-gray-500">Director</p>
                          <p className="text-sm font-medium">{project.director}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Shoot Date</p>
                          <p className="text-sm font-medium">{project.shootDate}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Location</p>
                          <p className="text-sm font-medium">{project.location}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Duration</p>
                          <p className="text-sm font-medium">{project.duration}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {project.crew.map((member, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {member}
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
                            <Calendar className="w-4 h-4" />
                          </Button>
                        </div>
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
                <CardTitle>Production Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockSchedule.map((shoot, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 rounded bg-blue-100 flex flex-col items-center justify-center">
                          <span className="text-xs font-medium text-blue-600">
                            {new Date(shoot.date).toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-lg font-bold text-blue-800">
                            {new Date(shoot.date).getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{shoot.project}</p>
                          <p className="text-sm text-gray-600">
                            <Clock className="w-4 h-4 inline mr-1" />
                            {shoot.time}
                          </p>
                          <p className="text-sm text-gray-600">
                            <MapPin className="w-4 h-4 inline mr-1" />
                            {shoot.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <p className="font-medium">{shoot.crew} crew members</p>
                          <p className="text-sm text-gray-500">assigned</p>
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

          {/* Equipment Tab */}
          <TabsContent value="equipment" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Equipment Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockEquipment.map((equipment) => (
                    <div key={equipment.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded bg-gray-100 flex items-center justify-center">
                          {getEquipmentIcon(equipment.type)}
                        </div>
                        <div>
                          <p className="font-medium">{equipment.name}</p>
                          <p className="text-sm text-gray-600">{equipment.type}</p>
                          <p className="text-xs text-gray-500">
                            Location: {equipment.location} • Last used: {equipment.lastUsed}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(equipment.status)}>
                          {equipment.status}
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

          {/* Crew Tab */}
          <TabsContent value="crew" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Production Crew</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Crew management coming soon</p>
                  <p className="text-sm text-gray-400">Assign crew members to productions</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Video Production Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="defaultFrameRate">Default Frame Rate</Label>
                  <Select defaultValue="24fps">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="24fps">24 FPS (Cinema)</SelectItem>
                      <SelectItem value="30fps">30 FPS (Standard)</SelectItem>
                      <SelectItem value="60fps">60 FPS (Smooth)</SelectItem>
                      <SelectItem value="120fps">120 FPS (Slow Motion)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="defaultResolution">Default Resolution</Label>
                  <Select defaultValue="4k">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="4k">4K Ultra HD</SelectItem>
                      <SelectItem value="1080p">1080p Full HD</SelectItem>
                      <SelectItem value="720p">720p HD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="equipmentCheckout">Equipment Checkout Period</Label>
                  <Select defaultValue="24hours">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12hours">12 Hours</SelectItem>
                      <SelectItem value="24hours">24 Hours</SelectItem>
                      <SelectItem value="48hours">48 Hours</SelectItem>
                      <SelectItem value="week">1 Week</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="autoBackup">Auto-backup Footage</Label>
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

      {/* Create Project Modal */}
      <Dialog open={showNewProject} onOpenChange={setShowNewProject}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Video Production</DialogTitle>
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
                <Label htmlFor="videoType">Video Type</Label>
                <Select value={newProject.type} onValueChange={(value) => setNewProject({...newProject, type: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Product Video">Product Video</SelectItem>
                    <SelectItem value="Testimonial">Testimonial</SelectItem>
                    <SelectItem value="Documentary">Documentary</SelectItem>
                    <SelectItem value="Promotional">Promotional</SelectItem>
                    <SelectItem value="Corporate">Corporate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="shootDate">Shoot Date</Label>
                <Input
                  id="shootDate"
                  type="date"
                  value={newProject.shootDate}
                  onChange={(e) => setNewProject({...newProject, shootDate: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newProject.location}
                  onChange={(e) => setNewProject({...newProject, location: e.target.value})}
                  placeholder="Shoot location"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="notes">Production Notes</Label>
              <Textarea
                id="notes"
                value={newProject.notes}
                onChange={(e) => setNewProject({...newProject, notes: e.target.value})}
                placeholder="Special requirements, crew notes, etc..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowNewProject(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateProject} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Create Production
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}