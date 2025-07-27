import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { format } from 'date-fns';
import { 
  ArrowLeft, 
  Calendar, 
  Share2, 
  MessageSquare, 
  Lightbulb, 
  CheckSquare, 
  User, 
  Clock, 
  Filter,
  Plus,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  CheckCircle,
  AlertCircle,
  Users,
  Building
} from 'lucide-react';

interface ClientDetails {
  id: number;
  businessName: string;
  contactName: string;
  email: string;
  phone?: string;
  industry: string;
  selectedPlan: string;
  goals?: string;
  onboardingStatus: string;
  approvalDate?: string;
  accountManagerId?: string;
  createdAt: string;
  updatedAt: string;
}

interface ClientTask {
  id: number;
  clientId: number;
  taskTitle: string;
  taskDescription: string;
  status: string;
  priority: string;
  assignedToStaff: string;
  dueDate: string;
  createdAt: string;
  completedAt?: string;
}

interface ClientNote {
  id: number;
  clientId: number;
  noteTitle: string;
  noteContent: string;
  noteType: string;
  createdBy: string;
  createdAt: string;
}

interface SocialMediaAccount {
  platform: string;
  connected: boolean;
  username?: string;
  followers?: number;
  lastPost?: string;
}

export default function ClientDetails() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [taskFilter, setTaskFilter] = useState('all');
  const [newTask, setNewTask] = useState({
    taskTitle: '',
    taskDescription: '',
    assignedToStaff: '',
    priority: 'medium',
    dueDate: new Date()
  });
  const [newNote, setNewNote] = useState({
    noteTitle: '',
    noteContent: '',
    noteType: 'general'
  });

  // Fetch client details
  const { data: client, isLoading: clientLoading } = useQuery({
    queryKey: [`/api/client-onboarding/${id}`],
    queryFn: async () => {
      const token = localStorage.getItem('staff_token');
      const response = await fetch(`/api/client-onboarding/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch client details');
      const data = await response.json();
      return data.client;
    },
    enabled: !!id
  });

  // Fetch client tasks
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: [`/api/client-tasks/${id}`],
    queryFn: async () => {
      const token = localStorage.getItem('staff_token');
      const response = await fetch(`/api/client-tasks/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch client tasks');
      const data = await response.json();
      return data.tasks || [];
    },
    enabled: !!id
  });

  // Fetch client notes
  const { data: notes = [], isLoading: notesLoading } = useQuery({
    queryKey: [`/api/client-notes/${id}`],
    queryFn: async () => {
      const token = localStorage.getItem('staff_token');
      const response = await fetch(`/api/client-notes/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to fetch client notes');
      const data = await response.json();
      return data.notes || [];
    },
    enabled: !!id
  });

  // Mock social media data for now
  const socialMediaAccounts: SocialMediaAccount[] = [
    { platform: 'Facebook', connected: true, username: '@dublintech', followers: 2500, lastPost: '2 days ago' },
    { platform: 'Instagram', connected: true, username: '@dublintech_solutions', followers: 1800, lastPost: '1 day ago' },
    { platform: 'Twitter', connected: false },
    { platform: 'LinkedIn', connected: true, username: 'Dublin Tech Solutions', followers: 850, lastPost: '3 days ago' },
    { platform: 'YouTube', connected: false }
  ];

  // Mutations
  const createTaskMutation = useMutation({
    mutationFn: (taskData: any) => apiRequest('POST', `/api/client-tasks/${id}`, taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/client-tasks/${id}`] });
      setNewTask({ taskTitle: '', taskDescription: '', assignedToStaff: '', priority: 'medium', dueDate: new Date() });
      toast({ title: 'Task Created', description: 'New task has been assigned for this client.' });
    }
  });

  const createNoteMutation = useMutation({
    mutationFn: (noteData: any) => apiRequest('POST', `/api/client-notes/${id}`, noteData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/client-notes/${id}`] });
      setNewNote({ noteTitle: '', noteContent: '', noteType: 'general' });
      toast({ title: 'Note Added', description: 'Client note has been saved.' });
    }
  });

  // Filter tasks based on selected filter
  const filteredTasks = tasks.filter((task: ClientTask) => {
    if (taskFilter === 'all') return true;
    if (taskFilter === 'pending') return task.status === 'pending';
    if (taskFilter === 'in_progress') return task.status === 'in_progress';
    if (taskFilter === 'completed') return task.status === 'completed';
    if (taskFilter === 'overdue') return task.status === 'overdue';
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'overdue': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'Facebook': return <Facebook className="w-5 h-5" />;
      case 'Instagram': return <Instagram className="w-5 h-5" />;
      case 'Twitter': return <Twitter className="w-5 h-5" />;
      case 'LinkedIn': return <Linkedin className="w-5 h-5" />;
      case 'YouTube': return <Youtube className="w-5 h-5" />;
      default: return <Share2 className="w-5 h-5" />;
    }
  };

  if (clientLoading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: '#F8F9FA' }}>
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F8F9FA' }}>
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Client Not Found</h2>
          <p className="text-gray-600 mb-4">The client you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => setLocation('/account-manager-dashboard')} variant="outline">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F9FA' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setLocation('/account-manager-dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#333132' }}>{client.businessName}</h1>
            <p className="text-gray-600">Client Details & Management</p>
          </div>
        </div>

        {/* Client Overview Card */}
        <Card className="mb-6">
          <CardHeader style={{ backgroundColor: '#F5C72E' }}>
            <CardTitle className="flex items-center justify-between" style={{ color: '#333132' }}>
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Client Overview
              </div>
              <Badge className={
                client.onboardingStatus === 'completed' ? 'bg-green-100 text-green-800' :
                client.onboardingStatus === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }>
                {client.onboardingStatus || 'pending'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold mb-2">Contact Information</h4>
                <p><strong>Contact:</strong> {client.contactName}</p>
                <p><strong>Email:</strong> {client.email}</p>
                {client.phone && <p><strong>Phone:</strong> {client.phone}</p>}
              </div>
              <div>
                <h4 className="font-semibold mb-2">Business Details</h4>
                <p><strong>Industry:</strong> {client.industry}</p>
                <p><strong>Plan:</strong> {client.selectedPlan}</p>
                <p><strong>Joined:</strong> {format(new Date(client.createdAt), 'PPP')}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Primary Goals</h4>
                <p className="text-sm text-gray-600">{client.goals || 'No goals specified'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for different sections */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="calendar" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Content Calendar
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Social Media
            </TabsTrigger>
            <TabsTrigger value="communication" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Communication
            </TabsTrigger>
            <TabsTrigger value="tasks" className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4" />
              Tasks & Notes
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="text-sm font-medium">Onboarding completed</p>
                        <p className="text-xs text-gray-500">2 days ago</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Users className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="text-sm font-medium">Account manager assigned</p>
                        <p className="text-xs text-gray-500">1 week ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>{tasks.length}</p>
                      <p className="text-sm text-gray-600">Total Tasks</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>{notes.length}</p>
                      <p className="text-sm text-gray-600">Notes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Content Calendar Tab */}
          <TabsContent value="calendar">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Content Calendar for {client.businessName}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Content calendar integration coming soon</p>
                  <p className="text-sm text-gray-500">This will show scheduled posts, campaigns, and content plans</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Social Media Tab */}
          <TabsContent value="social">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="w-5 h-5" />
                  Social Media Accounts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {socialMediaAccounts.map((account) => (
                    <div key={account.platform} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {getSocialIcon(account.platform)}
                          <span className="font-medium">{account.platform}</span>
                        </div>
                        <Badge className={account.connected ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {account.connected ? 'Connected' : 'Not Connected'}
                        </Badge>
                      </div>
                      {account.connected && account.username && (
                        <div className="space-y-1 text-sm text-gray-600">
                          <p><strong>Username:</strong> {account.username}</p>
                          {account.followers && <p><strong>Followers:</strong> {account.followers.toLocaleString()}</p>}
                          {account.lastPost && <p><strong>Last Post:</strong> {account.lastPost}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Communication Tab */}
          <TabsContent value="communication">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Recent Communication
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No recent communications</p>
                  <p className="text-sm text-gray-500">Email threads, calls, and meetings will appear here</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tasks & Notes Tab */}
          <TabsContent value="tasks">
            <div className="space-y-6">
              {/* Tasks Section */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <CheckSquare className="w-5 h-5" />
                      Client Tasks
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Select value={taskFilter} onValueChange={setTaskFilter}>
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Tasks</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="overdue">Overdue</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Add New Task */}
                  <div className="border rounded-lg p-4 mb-4 bg-gray-50">
                    <h4 className="font-medium mb-3">Add New Task</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        placeholder="Task title..."
                        value={newTask.taskTitle}
                        onChange={(e) => setNewTask({...newTask, taskTitle: e.target.value})}
                      />
                      <Select value={newTask.priority} onValueChange={(value) => setNewTask({...newTask, priority: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low Priority</SelectItem>
                          <SelectItem value="medium">Medium Priority</SelectItem>
                          <SelectItem value="high">High Priority</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Textarea
                      placeholder="Task description..."
                      className="mt-4"
                      value={newTask.taskDescription}
                      onChange={(e) => setNewTask({...newTask, taskDescription: e.target.value})}
                    />
                    <div className="flex justify-end mt-4">
                      <Button 
                        onClick={() => createTaskMutation.mutate({
                          ...newTask,
                          clientId: parseInt(id!),
                          managerId: 'sidra.manager',
                          status: 'pending'
                        })}
                        disabled={!newTask.taskTitle || createTaskMutation.isPending}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      >
                        {createTaskMutation.isPending ? 'Adding...' : 'Add Task'}
                      </Button>
                    </div>
                  </div>

                  {/* Tasks List */}
                  <div className="space-y-3">
                    {filteredTasks.length === 0 ? (
                      <div className="text-center py-8">
                        <CheckSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-600">No tasks found</p>
                        <p className="text-sm text-gray-500">Create a new task to get started</p>
                      </div>
                    ) : (
                      filteredTasks.map((task: ClientTask) => (
                        <div key={task.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start">
                            <div className="space-y-2">
                              <h4 className="font-medium">{task.taskTitle}</h4>
                              <p className="text-sm text-gray-600">{task.taskDescription}</p>
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <span>Assigned to: {task.assignedToStaff}</span>
                                <span>Due: {format(new Date(task.dueDate), 'PPP')}</span>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
                              <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                              <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Notes Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Client Notes & Ideas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Add New Note */}
                  <div className="border rounded-lg p-4 mb-4 bg-gray-50">
                    <h4 className="font-medium mb-3">Add New Note</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        placeholder="Note title..."
                        value={newNote.noteTitle}
                        onChange={(e) => setNewNote({...newNote, noteTitle: e.target.value})}
                      />
                      <Select value={newNote.noteType} onValueChange={(value) => setNewNote({...newNote, noteType: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Note</SelectItem>
                          <SelectItem value="idea">Idea</SelectItem>
                          <SelectItem value="feedback">Client Feedback</SelectItem>
                          <SelectItem value="strategy">Strategy Note</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Textarea
                      placeholder="Note content..."
                      className="mt-4"
                      value={newNote.noteContent}
                      onChange={(e) => setNewNote({...newNote, noteContent: e.target.value})}
                    />
                    <div className="flex justify-end mt-4">
                      <Button 
                        onClick={() => createNoteMutation.mutate({
                          ...newNote,
                          clientId: parseInt(id!),
                          createdBy: 'sidra.manager'
                        })}
                        disabled={!newNote.noteTitle || createNoteMutation.isPending}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      >
                        {createNoteMutation.isPending ? 'Adding...' : 'Add Note'}
                      </Button>
                    </div>
                  </div>

                  {/* Notes List */}
                  <div className="space-y-3">
                    {notes.length === 0 ? (
                      <div className="text-center py-8">
                        <Lightbulb className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-600">No notes yet</p>
                        <p className="text-sm text-gray-500">Add notes and ideas about this client</p>
                      </div>
                    ) : (
                      notes.map((note: ClientNote) => (
                        <div key={note.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{note.noteTitle}</h4>
                            <Badge variant="outline">{note.noteType}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{note.noteContent}</p>
                          <div className="text-xs text-gray-500">
                            By {note.createdBy} • {format(new Date(note.createdAt), 'PPP')}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}