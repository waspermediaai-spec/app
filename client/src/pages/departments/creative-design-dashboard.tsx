import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Palette,
  MessageSquare,
  StickyNote,
  Lightbulb,
  Receipt,
  Phone,
  ExternalLink,
  Upload,
  Download,
  Eye,
  Clock,
  User,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Send,
  DollarSign,
  Calendar,
  Target,
  Users,
  Activity,
  BarChart3,
  Settings,
  Bell,
  LogOut,
  Smartphone,
  Monitor
} from 'lucide-react';

interface CreativeDesignDashboard {
  id: number;
  staffName: string;
  country: string;
  currency: string;
  department: string;
}

interface Task {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'approved';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedBy: string;
  dueDate: string;
  projectType: string;
  communicationPreference: 'embedded' | 'external';
}

interface Note {
  id: number;
  title: string;
  content: string;
  category: 'personal' | 'project' | 'client' | 'idea';
  createdAt: string;
  tags: string[];
}

interface Idea {
  id: number;
  title: string;
  description: string;
  category: 'branding' | 'social' | 'print' | 'digital' | 'ui/ux';
  status: 'draft' | 'reviewing' | 'approved' | 'implemented';
  createdAt: string;
  images: string[];
}

interface Invoice {
  id: number;
  amount: number;
  currency: string;
  description: string;
  period: string;
  status: 'draft' | 'submitted' | 'approved' | 'paid';
  submittedAt: string;
  filePath: string;
}

const CreativeDesignDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showIdeaModal, setShowIdeaModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [communicationMode, setCommunicationMode] = useState<'embedded' | 'external'>('embedded');
  const [sessionTimeout, setSessionTimeout] = useState(300); // 5 minutes
  const [lastActivity, setLastActivity] = useState(Date.now());
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock data for demonstration
  const staffInfo: CreativeDesignDashboard = {
    id: 1,
    staffName: "Emma Watson",
    country: "Ireland",
    currency: "EUR",
    department: "Creative Design"
  };

  const mockTasks: Task[] = [
    {
      id: 1,
      title: "Brand Identity Design for TechStart",
      description: "Complete brand package including logo, color palette, and typography guidelines",
      status: 'in_progress',
      priority: 'high',
      assignedBy: "Sarah Connor",
      dueDate: "2025-07-30",
      projectType: "Branding",
      communicationPreference: 'embedded'
    },
    {
      id: 2,
      title: "Social Media Graphics - Q3 Campaign",
      description: "Design 15 Instagram posts and 10 LinkedIn graphics for quarterly campaign",
      status: 'pending',
      priority: 'medium',
      assignedBy: "Sarah Connor",
      dueDate: "2025-08-05",
      projectType: "Social Media",
      communicationPreference: 'embedded'
    }
  ];

  const mockNotes: Note[] = [
    {
      id: 1,
      title: "Color Psychology Research",
      content: "Blue conveys trust and stability, perfect for financial brands. Green represents growth and harmony.",
      category: 'project',
      createdAt: "2025-07-27",
      tags: ["psychology", "colors", "branding"]
    }
  ];

  const mockIdeas: Idea[] = [
    {
      id: 1,
      title: "Animated Logo Concept",
      description: "Interactive logo that responds to user hover with smooth morphing animation",
      category: 'branding',
      status: 'draft',
      createdAt: "2025-07-27",
      images: []
    }
  ];

  const mockInvoices: Invoice[] = [
    {
      id: 1,
      amount: 2500,
      currency: "EUR",
      description: "Creative Design Services - July 2025",
      period: "July 2025",
      status: 'approved',
      submittedAt: "2025-07-25",
      filePath: "invoices/emma_july_2025.pdf"
    }
  ];

  // Auto-logout functionality
  useEffect(() => {
    const checkActivity = () => {
      if (Date.now() - lastActivity > sessionTimeout * 1000) {
        toast({
          title: "Session Timeout",
          description: "You've been logged out due to inactivity.",
          variant: "destructive",
        });
        // Redirect to login
        window.location.href = '/admin-login';
      }
    };

    const interval = setInterval(checkActivity, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [lastActivity, sessionTimeout, toast]);

  // Update activity on user interaction
  const updateActivity = () => {
    setLastActivity(Date.now());
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'approved': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-gray-100 text-gray-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'urgent': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleWhatsAppContact = (taskId?: number) => {
    if (communicationMode === 'external') {
      // Open WhatsApp in external app/browser
      const phoneNumber = '+353831234567'; // Account manager's number
      const message = taskId 
        ? `Hi Sarah, I need to discuss Task #${taskId} regarding the creative design project.`
        : 'Hi Sarah, I need to discuss some creative design matters.';
      
      const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    } else {
      // Use embedded WhatsApp functionality
      toast({
        title: "WhatsApp Chat",
        description: "Opening embedded chat with Account Manager",
      });
      // This would open an embedded WhatsApp widget
    }
    updateActivity();
  };

  const handleSubmitInvoice = async (invoiceData: any) => {
    try {
      // This would normally send to account manager for approval
      toast({
        title: "Invoice Submitted",
        description: "Your invoice has been sent to the account manager for approval.",
      });
      setShowInvoiceModal(false);
      updateActivity();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit invoice. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    toast({
      title: "Logging Out",
      description: "You have been successfully logged out.",
    });
    setTimeout(() => {
      window.location.href = '/admin-login';
    }, 1000);
  };

  const renderOverviewTab = () => (
    <div className="space-y-6" onClick={updateActivity}>
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Tasks</p>
                <p className="text-2xl font-bold text-[#333132]">
                  {mockTasks.filter(t => t.status === 'in_progress').length}
                </p>
              </div>
              <Target className="w-8 h-8 text-[#F5C72E]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Tasks</p>
                <p className="text-2xl font-bold text-[#333132]">
                  {mockTasks.filter(t => t.status === 'pending').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-[#F5C72E]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Ideas Created</p>
                <p className="text-2xl font-bold text-[#333132]">{mockIdeas.length}</p>
              </div>
              <Lightbulb className="w-8 h-8 text-[#F5C72E]" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">This Month</p>
                <p className="text-2xl font-bold text-[#333132]">€2,500</p>
              </div>
              <DollarSign className="w-8 h-8 text-[#F5C72E]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Communication Preference */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Communication Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>WhatsApp Communication Mode</Label>
              <Select value={communicationMode} onValueChange={(value: 'embedded' | 'external') => setCommunicationMode(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="embedded">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4" />
                      Embedded Chat (In Dashboard)
                    </div>
                  </SelectItem>
                  <SelectItem value="external">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4" />
                      External App (Your Phone)
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={() => handleWhatsAppContact()}
              className="w-full"
              style={{ backgroundColor: '#25D366', color: 'white' }}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Contact Account Manager
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Tasks */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockTasks.slice(0, 3).map((task) => (
              <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <p className="font-medium">{task.title}</p>
                  <p className="text-sm text-gray-600">{task.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={getStatusColor(task.status)}>
                      {task.status.replace('_', ' ')}
                    </Badge>
                    <Badge className={getPriorityColor(task.priority)}>
                      {task.priority}
                    </Badge>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleWhatsAppContact(task.id)}
                >
                  <MessageSquare className="w-4 h-4 mr-1" />
                  Discuss
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTasksTab = () => (
    <div className="space-y-6" onClick={updateActivity}>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">My Tasks</h2>
        <Button onClick={() => handleWhatsAppContact()}>
          <MessageSquare className="w-4 h-4 mr-2" />
          Contact Manager
        </Button>
      </div>

      <div className="grid gap-4">
        {mockTasks.map((task) => (
          <Card key={task.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold">{task.title}</h3>
                  <p className="text-gray-600 mt-1">{task.description}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <Badge className={getStatusColor(task.status)}>
                      {task.status.replace('_', ' ')}
                    </Badge>
                    <Badge className={getPriorityColor(task.priority)}>
                      {task.priority}
                    </Badge>
                    <span className="text-sm text-gray-500">Due: {task.dueDate}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Assigned by: {task.assignedBy}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWhatsAppContact(task.id)}
                  >
                    <MessageSquare className="w-4 h-4 mr-1" />
                    Discuss
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedTask(task);
                      setShowTaskModal(true);
                    }}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderNotesTab = () => (
    <div className="space-y-6" onClick={updateActivity}>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">My Notes</h2>
        <Button onClick={() => setShowNoteModal(true)}>
          <StickyNote className="w-4 h-4 mr-2" />
          New Note
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockNotes.map((note) => (
          <Card key={note.id}>
            <CardHeader>
              <CardTitle className="text-lg">{note.title}</CardTitle>
              <Badge variant="outline">{note.category}</Badge>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-3">{note.content}</p>
              <div className="flex flex-wrap gap-1 mb-3">
                {note.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    #{tag}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-gray-500">{note.createdAt}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderIdeasTab = () => (
    <div className="space-y-6" onClick={updateActivity}>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Creative Ideas</h2>
        <Button onClick={() => setShowIdeaModal(true)}>
          <Lightbulb className="w-4 h-4 mr-2" />
          New Idea
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockIdeas.map((idea) => (
          <Card key={idea.id}>
            <CardHeader>
              <CardTitle className="text-lg">{idea.title}</CardTitle>
              <div className="flex gap-2">
                <Badge variant="outline">{idea.category}</Badge>
                <Badge className={getStatusColor(idea.status)}>
                  {idea.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-3">{idea.description}</p>
              <p className="text-xs text-gray-500">{idea.createdAt}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderInvoicingTab = () => (
    <div className="space-y-6" onClick={updateActivity}>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Invoicing</h2>
        <Button onClick={() => setShowInvoiceModal(true)}>
          <Receipt className="w-4 h-4 mr-2" />
          Submit Invoice
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Billing Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Staff Member</Label>
              <p className="font-medium">{staffInfo.staffName}</p>
            </div>
            <div>
              <Label>Country</Label>
              <p className="font-medium">{staffInfo.country}</p>
            </div>
            <div>
              <Label>Currency</Label>
              <p className="font-medium">{staffInfo.currency}</p>
            </div>
            <div>
              <Label>Department</Label>
              <p className="font-medium">{staffInfo.department}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockInvoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{invoice.description}</p>
                  <p className="text-sm text-gray-600">
                    {invoice.currency} {invoice.amount.toLocaleString()} - {invoice.period}
                  </p>
                  <Badge className={getStatusColor(invoice.status)}>
                    {invoice.status}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="space-y-6" onClick={updateActivity}>
      <h2 className="text-xl font-semibold">Settings</h2>
      
      <Card>
        <CardHeader>
          <CardTitle>Session Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Auto-logout Timer (minutes)</Label>
              <Select value={sessionTimeout.toString()} onValueChange={(value) => setSessionTimeout(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="300">5 minutes</SelectItem>
                  <SelectItem value="600">10 minutes</SelectItem>
                  <SelectItem value="900">15 minutes</SelectItem>
                  <SelectItem value="1800">30 minutes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              variant="destructive" 
              onClick={() => window.location.href = '/admin-login'}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout Now
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Wasper Golden Header */}
      <div 
        className="w-full py-4 px-6 shadow-sm flex items-center justify-between"
        style={{ backgroundColor: '#F5C72E' }}
      >
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-black bg-opacity-10 rounded-lg flex items-center justify-center">
            <Palette className="h-6 w-6 text-black" />
          </div>
          <div>
            <h1 className="text-xl font-bold" style={{ color: '#333132' }}>
              Creative Design Dashboard
            </h1>
            <p className="text-black opacity-80">Welcome back, {staffInfo.staffName}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Badge 
            variant="outline" 
            className="bg-black bg-opacity-10 text-black border-black border-opacity-20"
          >
            {staffInfo.country}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="bg-black bg-opacity-10 text-black border-black border-opacity-20 hover:bg-black hover:bg-opacity-20"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger 
              value="overview"
              className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
            >
              <Activity className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="tasks"
              className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
            >
              <Target className="w-4 h-4 mr-2" />
              Tasks
            </TabsTrigger>
            <TabsTrigger 
              value="notes"
              className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
            >
              <StickyNote className="w-4 h-4 mr-2" />
              Notes
            </TabsTrigger>
            <TabsTrigger 
              value="ideas"
              className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Ideas
            </TabsTrigger>
            <TabsTrigger 
              value="invoicing"
              className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
            >
              <Receipt className="w-4 h-4 mr-2" />
              Invoicing
            </TabsTrigger>
            <TabsTrigger 
              value="settings"
              className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {renderOverviewTab()}
          </TabsContent>

          <TabsContent value="tasks">
            {renderTasksTab()}
          </TabsContent>

          <TabsContent value="notes">
            {renderNotesTab()}
          </TabsContent>

          <TabsContent value="ideas">
            {renderIdeasTab()}
          </TabsContent>

          <TabsContent value="invoicing">
            {renderInvoicingTab()}
          </TabsContent>

          <TabsContent value="settings">
            {renderSettingsTab()}
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals would go here - keeping the component concise for now */}
    </div>
  );
};

export default CreativeDesignDashboard;