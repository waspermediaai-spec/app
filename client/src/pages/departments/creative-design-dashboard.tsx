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
import { IdeaGallery } from "@/components/ideas/IdeaGallery";
import { GoogleDriveFileBrowser } from "@/components/GoogleDriveFileBrowser";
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
  Monitor,
  FolderOpen,
  File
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
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [communicationMode, setCommunicationMode] = useState<'embedded' | 'external'>('embedded');
  const [sessionTimeout, setSessionTimeout] = useState(300); // 5 minutes
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [newNote, setNewNote] = useState({ title: '', content: '', category: 'personal' });
  const [holidayRequest, setHolidayRequest] = useState({
    startDate: '',
    endDate: '',
    reason: '',
    type: 'sick'
  });
  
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

  // Load notes data
  const { data: notesData, isLoading: notesLoading } = useQuery({
    queryKey: ['/api/staff-notes', staffInfo.id],
    enabled: activeTab === 'notes'
  });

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
    // Skip auto-logout if sessionTimeout is 0 (Never)
    if (sessionTimeout === 0) {
      return;
    }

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

  const handleCheckIn = async () => {
    try {
      const now = new Date();
      const response = await fetch('/api/staff-attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          staffId: staffInfo.id,
          staffName: staffInfo.staffName,
          department: staffInfo.department,
          checkInTime: now.toISOString(),
          action: 'check_in'
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to check in');
      }
      
      setIsCheckedIn(true);
      setCheckInTime(now.toLocaleTimeString());
      toast({
        title: "Checked In",
        description: `Welcome back! Checked in at ${now.toLocaleTimeString()}`,
      });
      updateActivity();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to check in. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCheckOut = async () => {
    try {
      const now = new Date();
      const response = await fetch('/api/staff-attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          staffId: staffInfo.id,
          staffName: staffInfo.staffName,
          department: staffInfo.department,
          checkOutTime: now.toISOString(),
          action: 'check_out'
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to check out');
      }
      
      setIsCheckedIn(false);
      setCheckInTime(null);
      toast({
        title: "Checked Out",
        description: `See you tomorrow! Checked out at ${now.toLocaleTimeString()}`,
      });
      updateActivity();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to check out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitNote = async () => {
    try {
      const response = await fetch('/api/staff-notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          staffId: staffInfo.id,
          staffName: staffInfo.staffName,
          department: staffInfo.department,
          title: newNote.title,
          content: newNote.content,
          category: newNote.category
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save note');
      }
      
      toast({
        title: "Note Saved",
        description: "Your note has been saved successfully.",
      });
      setShowNoteModal(false);
      setNewNote({ title: '', content: '', category: 'personal' });
      queryClient.invalidateQueries({ queryKey: ['/api/staff-notes', staffInfo.id] });
      updateActivity();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save note. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitHoliday = async () => {
    try {
      const response = await fetch('/api/staff-leave', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          staffId: staffInfo.id,
          staffName: staffInfo.staffName,
          department: staffInfo.department,
          startDate: holidayRequest.startDate,
          endDate: holidayRequest.endDate,
          leaveType: holidayRequest.type,
          reason: holidayRequest.reason,
          status: 'pending'
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to submit holiday request');
      }
      
      toast({
        title: "Request Submitted",
        description: "Your request has been sent to the account manager for approval.",
      });
      setShowHolidayModal(false);
      setHolidayRequest({ startDate: '', endDate: '', reason: '', type: 'sick' });
      updateActivity();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit request. Please try again.",
        variant: "destructive",
      });
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6" onClick={updateActivity}>
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
      </div>

      {/* Attendance Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Today's Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <p className={`text-lg font-semibold ${isCheckedIn ? 'text-green-600' : 'text-gray-600'}`}>
                  {isCheckedIn ? `Checked In ${checkInTime ? `at ${checkInTime}` : ''}` : 'Not Checked In'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button 
                  onClick={handleCheckIn} 
                  className="bg-green-600 hover:bg-green-700 text-white"
                  disabled={isCheckedIn}
                  size="sm"
                >
                  <Clock className="w-4 h-4 mr-2" />
                  Check In
                </Button>
                <Button 
                  onClick={handleCheckOut} 
                  className="bg-[#F5C72E] hover:bg-[#E6B827] text-black font-medium"
                  disabled={!isCheckedIn}
                  size="sm"
                >
                  <Clock className="w-4 h-4 mr-2" />
                  Check Out
                </Button>
                <Button 
                  onClick={() => setShowHolidayModal(true)}
                  variant="outline"
                  size="sm"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Request
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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

      {notesLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F5C72E] mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading notes...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(notesData || mockNotes).map((note: any) => (
            <Card key={note.id}>
              <CardHeader>
                <CardTitle className="text-lg">{note.title}</CardTitle>
                <Badge variant="outline">{note.category}</Badge>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-3">{note.content}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {note.tags?.map((tag: string) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      #{tag}
                    </Badge>
                  )) || []}
                </div>
                <p className="text-xs text-gray-500">{new Date(note.createdAt).toLocaleDateString()}</p>
              </CardContent>
            </Card>
          ))}
          {(!notesData || (Array.isArray(notesData) && notesData.length === 0)) && !notesLoading && (
            <Card className="col-span-full">
              <CardContent className="text-center py-8">
                <StickyNote className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notes yet</h3>
                <p className="text-gray-600 mb-4">Create your first note to keep track of important information.</p>
                <Button onClick={() => setShowNoteModal(true)}>
                  <StickyNote className="w-4 h-4 mr-2" />
                  Create First Note
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );

  const renderIdeasTab = () => (
    <div onClick={updateActivity}>
      <IdeaGallery 
        staffId="creative_designer_01"
        staffName={staffInfo.staffName}
        department="Creative Design"
      />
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
                    €{invoice.amount.toLocaleString()} - {invoice.period}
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
                  {invoice.status === 'submitted' && (
                    <Button variant="outline" size="sm">
                      <MessageSquare className="w-4 h-4 mr-1" />
                      Contact Manager
                    </Button>
                  )}
                </div>
              </div>
            ))}
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Invoice Submission Guidelines</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Submit invoices by the 25th of each month</li>
                <li>• Include detailed work descriptions and hours</li>
                <li>• Upload supporting documents if required</li>
                <li>• Account manager approval required before payment</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderFilesTab = () => (
    <div className="space-y-6" onClick={updateActivity}>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Wasper Drive Storage</h2>
        <Badge variant="outline" className="bg-[#F5C72E] text-[#333132] border-[#F5C72E]">
          Creative Design Department
        </Badge>
      </div>
      
      {/* Google Cloud Storage File Browser */}
      <GoogleDriveFileBrowser 
        planType="Growth"
        storageLimit="10GB" 
        companyName="Creative Design Department"
      />
      
      {/* Quick Storage Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <File className="w-5 h-5" />
            Storage Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Department</Label>
              <p className="font-medium">{staffInfo.department}</p>
            </div>
            <div>
              <Label>Allocated Storage</Label>
              <p className="font-medium">10GB</p>
            </div>
            <div>
              <Label>Staff Access</Label>
              <p className="font-medium">{staffInfo.staffName}</p>
            </div>
            <div>
              <Label>Backup Status</Label>
              <p className="font-medium text-green-600">✓ Automated</p>
            </div>
          </div>
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">File Management Guidelines</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• All creative assets are automatically backed up to Google Cloud Storage</li>
              <li>• Use folder structure: Projects → Client Name → Asset Type</li>
              <li>• Maximum file size: 100MB per upload</li>
              <li>• Supported formats: PSD, AI, PNG, JPG, PDF, MP4, AVI</li>
              <li>• Share files with team using the integrated sharing system</li>
            </ul>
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
              value="files"
              className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
            >
              <FolderOpen className="w-4 h-4 mr-2" />
              Files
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

          <TabsContent value="files">
            {renderFilesTab()}
          </TabsContent>
        </Tabs>
      </div>

      {/* Holiday Request Modal */}
      <Dialog open={showHolidayModal} onOpenChange={setShowHolidayModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={holidayRequest.startDate}
                  onChange={(e) => setHolidayRequest({...holidayRequest, startDate: e.target.value})}
                />
              </div>
              <div>
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={holidayRequest.endDate}
                  onChange={(e) => setHolidayRequest({...holidayRequest, endDate: e.target.value})}
                />
              </div>
            </div>
            <div>
              <Label>Holiday Type</Label>
              <Select value={holidayRequest.type} onValueChange={(value) => setHolidayRequest({...holidayRequest, type: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sick">Sick Leave</SelectItem>
                  <SelectItem value="personal">Personal Leave</SelectItem>
                  <SelectItem value="emergency">Emergency Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Reason</Label>
              <Textarea
                value={holidayRequest.reason}
                onChange={(e) => setHolidayRequest({...holidayRequest, reason: e.target.value})}
                placeholder="Please provide a reason for your holiday request..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowHolidayModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitHoliday}>
                Submit Request
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Note Modal */}
      <Dialog open={showNoteModal} onOpenChange={setShowNoteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Note</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={newNote.title}
                onChange={(e) => setNewNote({...newNote, title: e.target.value})}
                placeholder="Enter note title..."
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select value={newNote.category} onValueChange={(value) => setNewNote({...newNote, category: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="project">Project</SelectItem>
                  <SelectItem value="client">Client</SelectItem>
                  <SelectItem value="idea">Idea</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                value={newNote.content}
                onChange={(e) => setNewNote({...newNote, content: e.target.value})}
                placeholder="Write your note content here..."
                rows={6}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowNoteModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitNote}>
                Save Note
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Invoice Submission Modal */}
      <Dialog open={showInvoiceModal} onOpenChange={setShowInvoiceModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Invoice</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Invoice Amount (€)</Label>
              <Input
                type="number"
                placeholder="Enter amount"
                min="0"
                step="0.01"
              />
            </div>
            <div>
              <Label>Work Period</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="july-2025">July 2025</SelectItem>
                  <SelectItem value="august-2025">August 2025</SelectItem>
                  <SelectItem value="september-2025">September 2025</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Work Description</Label>
              <Textarea
                placeholder="Describe the work completed during this period..."
                rows={4}
              />
            </div>
            <div>
              <Label>Supporting Documents</Label>
              <Input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#F5C72E] file:text-black hover:file:bg-[#E6B827]"
              />
              <p className="text-xs text-gray-500 mt-1">Max 10MB per file. PDF, images, or documents only.</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowInvoiceModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                toast({
                  title: "Invoice Submitted",
                  description: "Your invoice has been sent to the account manager for review.",
                });
                setShowInvoiceModal(false);
              }}>
                Submit Invoice
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreativeDesignDashboard;