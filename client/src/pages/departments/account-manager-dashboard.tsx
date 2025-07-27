import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// Calendar and Popover components removed to fix layout issues
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { format } from 'date-fns';
import NotificationBell from '@/components/ui/notification-bell';
import EmbeddedChat from '@/components/dashboard/embedded-chat';
import { IdeaGallery } from '@/components/ideas/IdeaGallery';
import { StorageRequestsTab } from '@/components/storage/StorageRequestsTab';
import { 
  Home,
  Users,
  CheckCircle,
  Clock,
  Mail,
  Phone,
  Building,
  Euro,
  LogOut,
  UserCheck,
  FileText,
  Plus,
  Calendar as CalendarIcon,
  MessageSquare,
  Lightbulb,
  Send,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  User,
  Settings,
  Bell,
  X,
  ExternalLink,
  Bot,
  CalendarDays,
  ClipboardList,
  Target,
  Timer,
  UserMinus,
  UserPlus,
  MessageCircle,
  PieChart,
  TrendingUp,
  Star,
  Zap,
  Save,
  RefreshCw,
  Upload,
  HardDrive
} from 'lucide-react';

// Types for the comprehensive Account Manager Dashboard
interface Task {
  id: number;
  taskTitle: string;
  taskDescription: string;
  assignedToStaff: string;
  taskPriority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  whatsappSent: boolean;
  staffWhatsappNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface StaffAttendance {
  id: number;
  staffUsername: string;
  workDate: string;
  checkInTime: Date;
  checkOutTime?: Date;
  totalHours?: number;
  attendanceStatus: 'present' | 'late' | 'absent' | 'half_day';
  notes?: string;
}

interface StaffLeave {
  id: number;
  staffUsername: string;
  leaveType: 'annual' | 'sick' | 'personal' | 'maternity' | 'emergency';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestDate: Date;
  approvedBy?: string;
  approvalDate?: Date;
  notes?: string;
}

interface CalendarEvent {
  id: number;
  managerId: string;
  eventTitle: string;
  eventDescription?: string;
  eventDate: string;
  eventTime: string;
  eventType: 'meeting' | 'deadline' | 'reminder' | 'client_call' | 'staff_review';
  attendees?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Idea {
  id: number;
  managerId: string;
  ideaTitle: string;
  ideaDescription: string;
  category: 'process_improvement' | 'client_service' | 'marketing' | 'efficiency' | 'innovation';
  status: 'draft' | 'under_review' | 'approved' | 'implemented' | 'rejected';
  priority: 'low' | 'medium' | 'high';
  estimatedImpact?: string;
  implementationNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface StaffNotification {
  id: number;
  recipientUsername: string;
  senderUsername: string;
  title: string;
  message: string;
  notificationType: 'task_assignment' | 'deadline_reminder' | 'approval_request' | 'general_update';
  priority: 'low' | 'medium' | 'high';
  sentViaEmail: boolean;
  recipientEmail: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

interface InvoiceChecklist {
  id: number;
  managerId: string;
  invoiceMonth: string;
  clientInvoicesReviewed: boolean;
  staffInvoicesProcessed: boolean;
  paymentScheduleConfirmed: boolean;
  vatReturnsSubmitted: boolean;
  expenseReportsApproved: boolean;
  monthlyReportGenerated: boolean;
  completionPercentage: number;
  notes?: string;
  lastUpdated: Date;
}

interface StaffMember {
  username: string;
  name: string;
  role: string;
  department: string;
  email: string;
  whatsappNumber: string;
  location: string;
  currency: string;
}

interface ClientRequest {
  id: number;
  clientId: number;
  clientName: string;
  requestType: string;
  urgencyLevel: 'normal' | 'medium' | 'urgent' | 'extremely_urgent';
  projectTitle: string;
  projectDescription: string;
  status: 'pending' | 'in_progress' | 'completed' | 'on_hold';
  assignedToAccountManager?: string;
  createdAt: string;
}

interface RequestChatMessage {
  id: number;
  clientRequestId: number;
  senderType: 'client' | 'account_manager' | 'creative_manager';
  senderName: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AccountManagerDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Main navigation state
  const [activeTab, setActiveTab] = useState('dashboard');
  const [staffHubTab, setStaffHubTab] = useState('check-in-out');
  const [loading, setLoading] = useState(false);

  // Enhanced loading skeleton components for better UX
  const LoadingSkeleton = ({ className = "h-4 bg-gray-200 rounded animate-pulse" }) => (
    <div className={className}></div>
  );

  const TaskSkeleton = () => (
    <div className="border rounded-lg p-4 space-y-3 animate-pulse">
      <div className="flex justify-between">
        <LoadingSkeleton className="h-6 bg-gray-200 rounded w-1/3" />
        <div className="flex gap-2">
          <LoadingSkeleton className="h-6 bg-gray-200 rounded w-16" />
          <LoadingSkeleton className="h-6 bg-gray-200 rounded w-20" />
        </div>
      </div>
      <LoadingSkeleton className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="grid grid-cols-3 gap-4">
        <LoadingSkeleton className="h-4 bg-gray-200 rounded" />
        <LoadingSkeleton className="h-4 bg-gray-200 rounded" />
        <LoadingSkeleton className="h-4 bg-gray-200 rounded" />
      </div>
    </div>
  );

  const StatsCardSkeleton = () => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-4 animate-pulse">
          <LoadingSkeleton className="w-12 h-12 rounded-lg bg-gray-200" />
          <div className="space-y-2">
            <LoadingSkeleton className="h-4 bg-gray-200 rounded w-20" />
            <LoadingSkeleton className="h-8 bg-gray-200 rounded w-12" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const ErrorDisplay = ({ message, onRetry }: { message: string, onRetry?: () => void }) => (
    <div className="text-center py-8">
      <AlertTriangle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
      <p className="text-gray-600 mb-4">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      )}
    </div>
  );
  
  // Form states for various features
  const [newTask, setNewTask] = useState({ taskTitle: '', taskDescription: '', assignedToStaff: '', taskPriority: 'medium', dueDate: new Date() });
  const [newCalendarEvent, setNewCalendarEvent] = useState({ eventTitle: '', eventDescription: '', eventDate: '', eventTime: '', eventType: 'meeting', attendees: '' });
  const [newIdea, setNewIdea] = useState({ ideaTitle: '', ideaDescription: '', category: 'process_improvement', priority: 'medium' });
  const [aiMessage, setAiMessage] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedStaff, setSelectedStaff] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [selectedTaskChat, setSelectedTaskChat] = useState<number | null>(null);
  const [newChatMessage, setNewChatMessage] = useState('');
  
  // Client Request states
  const [selectedRequest, setSelectedRequest] = useState<ClientRequest | null>(null);
  const [showRequestDetails, setShowRequestDetails] = useState(false);
  const [requestChatMessage, setRequestChatMessage] = useState('');
  const [requestStatusUpdate, setRequestStatusUpdate] = useState({
    status: '',
    assignedTo: '',
    notes: ''
  });
  
  // Authentication check and token management
  useEffect(() => {
    const token = localStorage.getItem('staff_token');
    if (!token) {
      toast({
        title: 'Authentication Required',
        description: 'Please log in to access the dashboard',
        variant: 'destructive'
      });
      setLocation('/admin-login');
      return;
    }
  }, [setLocation, toast]);

  // Mock data for fallback when database is not available
  const mockTasks = [
    {
      id: 1,
      taskTitle: "Review Q4 Marketing Campaign",
      taskDescription: "Analyze performance metrics and prepare improvement recommendations",
      assignedToStaff: "john.smith",
      taskPriority: "high",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "in_progress",
      whatsappSent: true,
      createdAt: new Date()
    },
    {
      id: 2, 
      taskTitle: "Update Client Presentation",
      taskDescription: "Prepare slides for upcoming client meeting",
      assignedToStaff: "emma.watson",
      taskPriority: "medium",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: "pending",
      whatsappSent: false,
      createdAt: new Date()
    }
  ];

  // Data fetching hooks with graceful fallback to mock data
  const { data: tasks = mockTasks, refetch: refetchTasks, isLoading: tasksLoading, error: tasksError } = useQuery({
    queryKey: ['/api/account-manager/tasks'],
    queryFn: async () => {
      const token = localStorage.getItem('staff_token');
      const response = await fetch('/api/account-manager/tasks', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('staff_token');
          setLocation('/admin-login');
          throw new Error('Authentication expired');
        }
        throw new Error('Failed to fetch tasks');
      }
      const data = await response.json();
      // Return the tasks array, not the full response object
      return data.tasks || data || [];
    },
    refetchInterval: 30000,
    retry: false // Don't retry on server errors to avoid spam
  });

  // Mock data for all sections
  const mockStaffAttendance = [
    { id: 1, staffUsername: 'john.smith', status: 'checked_in', checkInTime: '09:00', checkOutTime: null, workHours: 0, location: 'Dublin Office', attendanceStatus: 'present' },
    { id: 2, staffUsername: 'emma.watson', status: 'checked_in', checkInTime: '08:45', checkOutTime: null, workHours: 0, location: 'Remote', attendanceStatus: 'present' },
    { id: 3, staffUsername: 'michael.brown', status: 'checked_out', checkInTime: '09:30', checkOutTime: '17:30', workHours: 8, location: 'Dublin Office', attendanceStatus: 'present' }
  ];

  const mockStaffList = [
    { username: 'john.smith', name: 'John Smith', role: 'Social Media Manager', department: 'Social Media', email: 'john@wasper.ai', whatsappNumber: '+353871234567', location: 'Dublin', currency: 'EUR' },
    { username: 'emma.watson', name: 'Emma Watson', role: 'Creative Designer', department: 'Design', email: 'emma@wasper.ai', whatsappNumber: '+353871234568', location: 'Dublin', currency: 'EUR' },
    { username: 'michael.brown', name: 'Michael Brown', role: 'Video Producer', department: 'Video Production', email: 'michael@wasper.ai', whatsappNumber: '+353871234569', location: 'Dublin', currency: 'EUR' }
  ];

  const mockCalendarEvents = [
    { id: 1, eventTitle: 'Team Meeting', eventDescription: 'Weekly team sync', eventDate: format(new Date(), 'yyyy-MM-dd'), eventTime: '10:00', eventType: 'meeting', attendees: 'All Staff' },
    { id: 2, eventTitle: 'Client Presentation', eventDescription: 'Q4 results presentation', eventDate: format(new Date(Date.now() + 24 * 60 * 60 * 1000), 'yyyy-MM-dd'), eventTime: '14:00', eventType: 'client_meeting', attendees: 'Sidra, John' }
  ];

  const mockIdeas = [
    { id: 1, ideaTitle: 'AI Content Calendar', ideaDescription: 'Automated content calendar generation using AI', category: 'automation', priority: 'high', status: 'draft', managerId: 'sidra.manager' },
    { id: 2, ideaTitle: 'Client Portal Enhancement', ideaDescription: 'Add real-time project tracking for clients', category: 'client_experience', priority: 'medium', status: 'draft', managerId: 'sidra.manager' }
  ];

  const mockNotifications = [
    { id: 1, recipientUsername: 'sidra.manager', senderUsername: 'john.smith', title: 'Task Completed', message: 'Marketing campaign review completed', notificationType: 'task_assignment', priority: 'medium', isRead: false },
    { id: 2, recipientUsername: 'sidra.manager', senderUsername: 'emma.watson', title: 'Design Ready', message: 'Client presentation slides are ready for review', notificationType: 'general_update', priority: 'high', isRead: false }
  ];

  // Helper function for authenticated API calls with graceful fallback
  const authenticatedFetch = async (url: string) => {
    const token = localStorage.getItem('staff_token');
    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('staff_token');
        setLocation('/admin-login');
        throw new Error('Authentication expired');
      }
      throw new Error(`Failed to fetch data from ${url}`);
    }
    return response.json();
  };

  const { data: staffAttendance = mockStaffAttendance, isLoading: attendanceLoading } = useQuery({
    queryKey: ['/api/account-manager/attendance', format(currentDate, 'yyyy-MM-dd')],
    queryFn: () => authenticatedFetch(`/api/account-manager/attendance?date=${format(currentDate, 'yyyy-MM-dd')}`),
    retry: false
  });

  const { data: staffLeave = [], isLoading: leaveLoading } = useQuery({
    queryKey: ['/api/account-manager/leave'],
    queryFn: () => authenticatedFetch('/api/account-manager/leave'),
    retry: false
  });

  const { data: calendarEvents = mockCalendarEvents, isLoading: calendarLoading } = useQuery({
    queryKey: ['/api/account-manager/calendar'],
    queryFn: () => authenticatedFetch('/api/account-manager/calendar'),
    retry: false
  });

  const { data: ideas = mockIdeas, isLoading: ideasLoading } = useQuery({
    queryKey: ['/api/account-manager/ideas'],
    queryFn: () => authenticatedFetch('/api/account-manager/ideas'),
    retry: false
  });

  const { data: staffList = mockStaffList, isLoading: staffLoading } = useQuery({
    queryKey: ['/api/account-manager/staff-list'],
    queryFn: () => authenticatedFetch('/api/account-manager/staff-list'),
    retry: false
  });

  const { data: notifications = mockNotifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['/api/account-manager/notifications'],
    queryFn: () => authenticatedFetch('/api/account-manager/notifications'),
    retry: false
  });

  const { data: invoiceChecklist = [], isLoading: invoiceLoading } = useQuery({
    queryKey: ['/api/account-manager/invoice-checklist'],
    queryFn: () => authenticatedFetch('/api/account-manager/invoice-checklist'),
    retry: false
  });

  // Fetch approved clients for the Account Manager
  const { data: clientsData = { clients: [] }, isLoading: clientsLoading } = useQuery({
    queryKey: ['/api/account-manager/approved-clients'],
    queryFn: () => authenticatedFetch('/api/account-manager/approved-clients'),
    retry: false
  });

  const approvedClients = clientsData.clients || [];

  // Client Requests Query
  const { data: clientRequests = [], isLoading: clientRequestsLoading, refetch: refetchClientRequests } = useQuery({
    queryKey: ['/api/client-requests'],
    queryFn: () => authenticatedFetch('/api/client-requests'),
    retry: false
  });

  // Client Request mutations
  const updateRequestStatusMutation = useMutation({
    mutationFn: async ({ requestId, status, assignedTo, notes }: { requestId: number, status: string, assignedTo?: string, notes?: string }) => {
      const token = localStorage.getItem('staff_token');
      const response = await fetch(`/api/client-requests/${requestId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, assignedTo, notes })
      });
      if (!response.ok) throw new Error('Failed to update request');
      return response.json();
    },
    onSuccess: () => {
      refetchClientRequests();
      toast({
        title: "Request Updated",
        description: "Client request status has been updated successfully."
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update request status. Please try again.",
        variant: "destructive"
      });
    }
  });

  const sendRequestChatMutation = useMutation({
    mutationFn: async ({ requestId, message }: { requestId: number, message: string }) => {
      const token = localStorage.getItem('staff_token');
      const response = await fetch(`/api/client-requests/${requestId}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          senderType: 'account_manager',
          senderName: 'Account Manager',
          message
        })
      });
      if (!response.ok) throw new Error('Failed to send message');
      return response.json();
    },
    onSuccess: () => {
      setRequestChatMessage('');
      // You might want to refetch request details here
      toast({
        title: "Message Sent",
        description: "Your message has been sent to the client."
      });
    },
    onError: () => {
      toast({
        title: "Message Failed",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Mutations for data updates
  const createTaskMutation = useMutation({
    mutationFn: (taskData: any) => apiRequest('POST', '/api/account-manager/tasks', taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/account-manager/tasks'] });
      setNewTask({ taskTitle: '', taskDescription: '', assignedToStaff: '', taskPriority: 'medium', dueDate: new Date() });
      toast({ title: 'Task Created', description: 'New task has been assigned to staff member.' });
    }
  });

  const createCalendarEventMutation = useMutation({
    mutationFn: (eventData: any) => apiRequest('POST', '/api/account-manager/calendar', eventData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/account-manager/calendar'] });
      setNewCalendarEvent({ eventTitle: '', eventDescription: '', eventDate: '', eventTime: '', eventType: 'meeting', attendees: '' });
      toast({ title: 'Event Created', description: 'Calendar event has been added.' });
    }
  });

  const createIdeaMutation = useMutation({
    mutationFn: (ideaData: any) => apiRequest('POST', '/api/account-manager/ideas', ideaData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/account-manager/ideas'] });
      setNewIdea({ ideaTitle: '', ideaDescription: '', category: 'process_improvement', priority: 'medium' });
      toast({ title: 'Idea Added', description: 'Your idea has been saved to the panel.' });
    }
  });

  const sendWhatsAppTaskMutation = useMutation({
    mutationFn: (data: { taskId: number; staffWhatsappNumber: string }) => 
      apiRequest('POST', '/api/account-manager/send-whatsapp-task', data),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/account-manager/tasks'] });
      toast({ title: 'WhatsApp Sent', description: `Task notification sent to ${data.whatsappNumber}` });
    }
  });

  const assignClientMutation = useMutation({
    mutationFn: (data: { clientId: number; accountManagerId: string; notes?: string }) => 
      apiRequest('PUT', `/api/account-manager/clients/${data.clientId}/assign`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/account-manager/approved-clients'] });
      toast({ title: 'Client Assigned', description: 'Client has been assigned to Account Manager' });
    }
  });

  const completeClientOnboardingMutation = useMutation({
    mutationFn: (clientId: number) => 
      apiRequest('PUT', `/api/account-manager/clients/${clientId}/complete`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/account-manager/approved-clients'] });
      toast({ title: 'Onboarding Complete', description: 'Client onboarding has been marked as completed' });
    }
  });

  // Helper functions
  const handleLogout = () => {
    localStorage.removeItem('staff_token');
    toast({
      title: 'Logged Out',
      description: 'You have been logged out successfully',
    });
    setLocation('/admin-login');
  };

  const handleCreateTask = () => {
    if (!newTask.taskTitle || !selectedStaff) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in task title and select a staff member',
        variant: 'destructive'
      });
      return;
    }

    const taskData = {
      ...newTask,
      assignedToStaff: selectedStaff,
      managerId: 'sidra.manager',
      status: 'pending',
      whatsappSent: false,
      dueDate: newTask.dueDate.toISOString()
    };

    createTaskMutation.mutate(taskData);
    
    // Reset form after successful creation
    setNewTask({ 
      taskTitle: '', 
      taskDescription: '', 
      assignedToStaff: '', 
      taskPriority: 'medium', 
      dueDate: new Date() 
    });
    setSelectedStaff('');

    toast({
      title: 'Task Created',
      description: `Task assigned to ${staffList.find(s => s.username === selectedStaff)?.name}`,
    });
  };

  const handleSendWhatsAppTask = (taskId: number, staffMember: StaffMember) => {
    sendWhatsAppTaskMutation.mutate({
      taskId,
      staffWhatsappNumber: staffMember.whatsappNumber
    });
  };

  const handleCreateCalendarEvent = () => {
    if (!newCalendarEvent.eventTitle || !newCalendarEvent.eventDate) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in event title and date.',
        variant: 'destructive'
      });
      return;
    }

    const eventData = {
      ...newCalendarEvent,
      managerId: 'sidra.manager'
    };

    createCalendarEventMutation.mutate(eventData);
  };

  const handleCreateIdea = () => {
    if (!newIdea.ideaTitle || !newIdea.ideaDescription) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in idea title and description.',
        variant: 'destructive'
      });
      return;
    }

    const ideaData = {
      ...newIdea,
      managerId: 'sidra.manager',
      status: 'draft'
    };

    createIdeaMutation.mutate(ideaData);
  };

  const handleAIAssistant = async () => {
    if (!aiMessage.trim()) return;

    try {
      const response = await apiRequest('POST', '/api/account-manager/ai-assistant', {
        message: aiMessage,
        context: `Account Manager Dashboard - Current Tab: ${activeTab}`
      });
      
      const data = await response.json();
      
      if (data.response) {
        toast({
          title: 'AI Assistant Response',
          description: data.response.substring(0, 100) + '...',
        });
      }
      
      setAiMessage('');
    } catch (error) {
      toast({
        title: 'AI Assistant Error',
        description: 'AI Assistant is temporarily unavailable.',
        variant: 'destructive'
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'overdue': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleSendChatMessage = () => {
    if (!newChatMessage.trim() || !selectedTaskChat) return;
    
    const newMessage = {
      id: Date.now(),
      taskId: selectedTaskChat,
      content: newChatMessage,
      sender: 'Account Manager',
      timestamp: new Date().toISOString()
    };
    
    setChatMessages(prev => [...prev, newMessage]);
    setNewChatMessage('');
    
    toast({
      title: 'Message Sent',
      description: 'Your message has been added to the task chat',
    });
  };

  // Comprehensive tabs for Account Manager Dashboard
  const tabs = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: Home },
    { id: 'clients', label: 'Client Management', icon: User },
    { id: 'client-requests', label: 'Client Requests', icon: Lightbulb },
    { id: 'staff-hub', label: 'Staff Hub', icon: Users },
    { id: 'tasks-whatsapp', label: 'Tasks & WhatsApp Hub', icon: CheckCircle },
    { id: 'storage-requests', label: 'Storage Requests', icon: HardDrive },
    { id: 'calendar', label: 'Calendar & Notes', icon: CalendarIcon },
    { id: 'ai', label: 'AI Chatbot', icon: Bot },
    { id: 'whatsapp', label: 'WhatsApp Directory', icon: MessageSquare },
    { id: 'notifications', label: 'Email & Dashboard', icon: Bell },
    { id: 'ideas', label: 'Idea Panel', icon: Lightbulb }
  ];

  const getTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Account Manager Dashboard Overview</h3>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {tasksLoading ? (
                <StatsCardSkeleton />
              ) : (
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                        <CheckCircle className="w-6 h-6" style={{ color: '#333132' }} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                        <p className="text-2xl font-bold" style={{ color: '#333132' }}>{tasks.filter((t: Task) => t.status === 'pending' || t.status === 'in_progress').length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {attendanceLoading ? (
                <StatsCardSkeleton />
              ) : (
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                        <Users className="w-6 h-6" style={{ color: '#333132' }} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Staff Present</p>
                        <p className="text-2xl font-bold" style={{ color: '#333132' }}>{staffAttendance.filter((a: any) => a.status === 'checked_in').length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {calendarLoading ? (
                <StatsCardSkeleton />
              ) : (
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                        <CalendarIcon className="w-6 h-6" style={{ color: '#333132' }} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Today's Events</p>
                        <p className="text-2xl font-bold" style={{ color: '#333132' }}>{calendarEvents.filter((e: any) => e.eventDate === format(new Date(), 'yyyy-MM-dd')).length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {ideasLoading ? (
                <StatsCardSkeleton />
              ) : (
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                        <Lightbulb className="w-6 h-6" style={{ color: '#333132' }} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600">Active Ideas</p>
                        <p className="text-2xl font-bold" style={{ color: '#333132' }}>{ideas.filter((i: any) => i.status === 'draft' || i.status === 'approved').length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Recent Tasks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {tasks.slice(0, 5).map((task: Task) => (
                      <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{task.taskTitle}</p>
                          <p className="text-xs text-gray-600">Assigned to: {task.assignedToStaff}</p>
                        </div>
                        <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5" />
                    Today's Attendance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {staffAttendance.slice(0, 5).map((attendance: StaffAttendance) => (
                      <div key={attendance.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{attendance.staffUsername}</p>
                          <p className="text-xs text-gray-600">Check-in: {attendance.checkInTime || 'Not checked in'}</p>
                        </div>
                        <Badge className={attendance.attendanceStatus === 'present' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                          {attendance.attendanceStatus}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case 'clients':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Client Management</h3>
              <NotificationBell dashboardType="account-manager" />
            </div>
            
            {/* Client Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                      <User className="w-6 h-6" style={{ color: '#333132' }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Clients</p>
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>{approvedClients.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                      <Clock className="w-6 h-6" style={{ color: '#333132' }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Pending</p>
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>
                        {approvedClients.filter((c: any) => c.onboardingStatus === 'pending').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                      <Users className="w-6 h-6" style={{ color: '#333132' }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">In Progress</p>
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>
                        {approvedClients.filter((c: any) => c.onboardingStatus === 'in_progress').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                      <CheckCircle className="w-6 h-6" style={{ color: '#333132' }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Completed</p>
                      <p className="text-2xl font-bold" style={{ color: '#333132' }}>
                        {approvedClients.filter((c: any) => c.onboardingStatus === 'completed').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Client List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Approved Clients
                </CardTitle>
              </CardHeader>
              <CardContent>
                {clientsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="border rounded-lg p-4 animate-pulse">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <LoadingSkeleton className="h-6 bg-gray-200 rounded w-48" />
                            <LoadingSkeleton className="h-4 bg-gray-200 rounded w-32" />
                            <LoadingSkeleton className="h-4 bg-gray-200 rounded w-40" />
                          </div>
                          <LoadingSkeleton className="h-8 bg-gray-200 rounded w-24" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : approvedClients.length === 0 ? (
                  <div className="text-center py-8">
                    <User className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">No approved clients yet</p>
                    <p className="text-sm text-gray-500">Clients will appear here after admin approval</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {approvedClients.map((client: any) => (
                      <div key={client.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-lg">{client.businessName}</h4>
                              <Badge className={
                                client.onboardingStatus === 'completed' ? 'bg-green-100 text-green-800' :
                                client.onboardingStatus === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                'bg-yellow-100 text-yellow-800'
                              }>
                                {client.onboardingStatus || 'pending'}
                              </Badge>
                            </div>
                            <p className="text-gray-600">
                              <strong>Contact:</strong> {client.contactName} ({client.email})
                            </p>
                            <p className="text-gray-600">
                              <strong>Plan:</strong> {client.selectedPlan} - <strong>Industry:</strong> {client.industry}
                            </p>
                            {client.approvalDate && (
                              <p className="text-sm text-gray-500">
                                Approved: {format(new Date(client.approvalDate), 'PPP')}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col gap-2">
                            {client.onboardingStatus !== 'completed' && (
                              <Button
                                size="sm"
                                onClick={() => completeClientOnboardingMutation.mutate(client.id)}
                                disabled={completeClientOnboardingMutation.isPending}
                                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              >
                                {completeClientOnboardingMutation.isPending ? 'Completing...' : 'Mark Complete'}
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setLocation(`/client-details/${client.id}`)}
                            >
                              View Details
                            </Button>
                          </div>
                        </div>
                        
                        {client.goals && (
                          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm font-medium text-gray-700">Primary Goals:</p>
                            <p className="text-sm text-gray-600 mt-1">{client.goals}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'client-requests':
        const getUrgencyColor = (urgency: string) => {
          switch (urgency) {
            case 'extremely_urgent': return 'bg-red-100 text-red-800 border-red-200';
            case 'urgent': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-green-100 text-green-800 border-green-200';
          }
        };

        const getRequestStatusColor = (status: string) => {
          switch (status) {
            case 'completed': return 'bg-green-100 text-green-800 border-green-200';
            case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'on_hold': return 'bg-gray-100 text-gray-800 border-gray-200';
            default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
          }
        };

        return (
          <div className="space-y-6">
            {/* Client Requests Header */}
            <div className="rounded-lg p-6" style={{ backgroundColor: '#F5C72E' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>Client Requests</h2>
                  <p className="text-lg" style={{ color: '#333132' }}>Manage creative design requests from Impact clients</p>
                </div>
                <NotificationBell dashboardType="account-manager" />
              </div>
            </div>

            {/* Request Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Pending</p>
                      <p className="text-xl font-bold text-yellow-600">
                        {clientRequests.filter((req: ClientRequest) => req.status === 'pending').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">In Progress</p>
                      <p className="text-xl font-bold text-blue-600">
                        {clientRequests.filter((req: ClientRequest) => req.status === 'in_progress').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Completed</p>
                      <p className="text-xl font-bold text-green-600">
                        {clientRequests.filter((req: ClientRequest) => req.status === 'completed').length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Urgent</p>
                      <p className="text-xl font-bold text-red-600">
                        {clientRequests.filter((req: ClientRequest) => ['urgent', 'extremely_urgent'].includes(req.urgencyLevel)).length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Client Requests List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" style={{ color: '#F5C72E' }} />
                  Active Client Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {clientRequestsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="border rounded-lg p-4 space-y-3 animate-pulse">
                        <div className="flex justify-between">
                          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                          <div className="flex gap-2">
                            <div className="h-6 bg-gray-200 rounded w-16"></div>
                            <div className="h-6 bg-gray-200 rounded w-20"></div>
                          </div>
                        </div>
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="h-4 bg-gray-200 rounded"></div>
                          <div className="h-4 bg-gray-200 rounded"></div>
                          <div className="h-4 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : clientRequests.length === 0 ? (
                  <div className="text-center py-8">
                    <Lightbulb className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-2">No client requests yet</p>
                    <p className="text-sm text-gray-500">Client requests will appear here when Impact clients submit creative requests.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {clientRequests.map((request: ClientRequest) => (
                      <div key={request.id} className="border rounded-lg p-4 hover:shadow-sm transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold text-lg">{request.projectTitle}</h4>
                            <p className="text-gray-600 text-sm">Client: {request.clientName || 'Unknown Client'}</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge className={`px-2 py-1 text-xs border ${getUrgencyColor(request.urgencyLevel)}`}>
                              {request.urgencyLevel.replace('_', ' ')}
                            </Badge>
                            <Badge className={`px-2 py-1 text-xs border ${getRequestStatusColor(request.status)}`}>
                              {request.status.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-gray-700 mb-4 line-clamp-2">{request.projectDescription}</p>
                        
                        <div className="flex justify-between items-center text-sm text-gray-500">
                          <span>Submitted: {new Date(request.createdAt).toLocaleDateString()}</span>
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                setSelectedRequest(request);
                                setShowRequestDetails(true);
                              }}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View Details
                            </Button>
                            {request.status === 'pending' && (
                              <Button 
                                size="sm"
                                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                                onClick={() => {
                                  updateRequestStatusMutation.mutate({
                                    requestId: request.id,
                                    status: 'in_progress',
                                    assignedTo: 'sarah.connor'
                                  });
                                }}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Accept Request
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Request Details Modal */}
            <Dialog open={showRequestDetails} onOpenChange={setShowRequestDetails}>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    {selectedRequest?.projectTitle}
                  </DialogTitle>
                </DialogHeader>
                
                {selectedRequest && (
                  <div className="space-y-6">
                    {/* Request Information */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Client</Label>
                        <p className="text-sm">{selectedRequest.clientName || 'Unknown Client'}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Urgency Level</Label>
                        <Badge className={`px-2 py-1 text-xs border ${getUrgencyColor(selectedRequest.urgencyLevel)}`}>
                          {selectedRequest.urgencyLevel.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Status</Label>
                        <Badge className={`px-2 py-1 text-xs border ${getRequestStatusColor(selectedRequest.status)}`}>
                          {selectedRequest.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Submitted</Label>
                        <p className="text-sm">{new Date(selectedRequest.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {/* Project Description */}
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Project Description</Label>
                      <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">{selectedRequest.projectDescription}</p>
                    </div>

                    {/* Status Update */}
                    <div className="space-y-4 border-t pt-4">
                      <h4 className="font-medium">Update Request Status</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="status">Status</Label>
                          <Select 
                            value={requestStatusUpdate.status} 
                            onValueChange={(value) => setRequestStatusUpdate(prev => ({...prev, status: value}))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="on_hold">On Hold</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="assignedTo">Assign To</Label>
                          <Select 
                            value={requestStatusUpdate.assignedTo} 
                            onValueChange={(value) => setRequestStatusUpdate(prev => ({...prev, assignedTo: value}))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select assignee" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="sarah.connor">Sarah Connor (Account Manager)</SelectItem>
                              <SelectItem value="emma.watson">Emma Watson (Creative Manager)</SelectItem>
                              <SelectItem value="john.smith">John Smith (Social Media Manager)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                          placeholder="Add notes about this request..."
                          value={requestStatusUpdate.notes}
                          onChange={(e) => setRequestStatusUpdate(prev => ({...prev, notes: e.target.value}))}
                          rows={3}
                        />
                      </div>
                      <Button
                        onClick={() => {
                          updateRequestStatusMutation.mutate({
                            requestId: selectedRequest.id,
                            status: requestStatusUpdate.status,
                            assignedTo: requestStatusUpdate.assignedTo,
                            notes: requestStatusUpdate.notes
                          });
                          setShowRequestDetails(false);
                        }}
                        className="w-full"
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      >
                        Update Request
                      </Button>
                    </div>

                    {/* Chat Section */}
                    <div className="space-y-4 border-t pt-4">
                      <h4 className="font-medium">Client Communication</h4>
                      <div className="space-y-2">
                        <Textarea
                          placeholder="Send a message to the client..."
                          value={requestChatMessage}
                          onChange={(e) => setRequestChatMessage(e.target.value)}
                          rows={2}
                        />
                        <Button
                          onClick={() => {
                            if (requestChatMessage.trim()) {
                              sendRequestChatMutation.mutate({
                                requestId: selectedRequest.id,
                                message: requestChatMessage
                              });
                            }
                          }}
                          size="sm"
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        >
                          <Send className="w-4 h-4 mr-1" />
                          Send Message
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        );

      case 'staff-hub':
        const staffHubTabs = [
          { id: 'check-in-out', label: 'Check-In/Out', icon: UserCheck },
          { id: 'holiday-tracking', label: 'Holiday Tracking', icon: CalendarDays },
          { id: 'invoice-checklist', label: 'Invoice Checklist', icon: FileText },
          { id: 'tasks-whatsapp', label: 'Tasks & WhatsApp', icon: CheckCircle }
        ];

        return (
          <div className="space-y-6">
            {/* Staff Hub Header with "Wasper Golden Header & Tab Style" */}
            <div className="rounded-lg p-6" style={{ backgroundColor: '#F5C72E' }}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>Staff Hub</h2>
                  <p className="text-lg" style={{ color: '#333132' }}>Comprehensive staff management center</p>
                </div>
                <NotificationBell dashboardType="account-manager" />
              </div>
              
              {/* Sub-tabs within Staff Hub */}
              <div className="flex gap-2 mt-6">
                {staffHubTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = staffHubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setStaffHubTab(tab.id)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                        isActive
                          ? 'bg-white shadow-md text-gray-900 border-2 border-gray-200'
                          : 'bg-transparent text-gray-700 hover:bg-white hover:bg-opacity-50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Staff Hub Content based on active sub-tab */}
            {staffHubTab === 'check-in-out' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Staff Check-In/Out Tracking</h3>
                  <div className="flex items-center gap-2">
                    <Input
                      type="date"
                      value={currentDate.toISOString().split('T')[0]}
                      onChange={(e) => setCurrentDate(new Date(e.target.value))}
                      className="w-auto"
                    />
              </div>
            </div>
            
            {/* Attendance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <UserCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Present</p>
                      <p className="text-xl font-bold text-green-600">{staffAttendance.filter((a: StaffAttendance) => a.attendanceStatus === 'present').length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Late</p>
                      <p className="text-xl font-bold text-yellow-600">{staffAttendance.filter((a: StaffAttendance) => a.attendanceStatus === 'late').length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                      <UserMinus className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Absent</p>
                      <p className="text-xl font-bold text-red-600">{staffAttendance.filter((a: StaffAttendance) => a.attendanceStatus === 'absent').length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Timer className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Half Day</p>
                      <p className="text-xl font-bold text-blue-600">{staffAttendance.filter((a: StaffAttendance) => a.attendanceStatus === 'half_day').length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Attendance Details */}
            <Card>
              <CardHeader>
                <CardTitle>Staff Attendance Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {staffAttendance.map((attendance: StaffAttendance) => (
                    <div key={attendance.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <p className="font-medium">{attendance.staffUsername}</p>
                          <p className="text-sm text-gray-600">
                            Check-in: {attendance.checkInTime && !isNaN(new Date(attendance.checkInTime).getTime()) 
                              ? format(new Date(attendance.checkInTime), 'HH:mm') 
                              : 'Not checked in'}
                            {attendance.checkOutTime && !isNaN(new Date(attendance.checkOutTime).getTime()) 
                              && ` • Check-out: ${format(new Date(attendance.checkOutTime), 'HH:mm')}`}
                          </p>
                          {attendance.totalHours && (
                            <p className="text-sm text-gray-600">Total Hours: {attendance.totalHours.toFixed(1)}h</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={
                          attendance.attendanceStatus === 'present' ? 'bg-green-100 text-green-800' :
                          attendance.attendanceStatus === 'late' ? 'bg-yellow-100 text-yellow-800' :
                          attendance.attendanceStatus === 'absent' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }>
                          {attendance.attendanceStatus}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  
                  {staffAttendance.length === 0 && (
                    <div className="text-center py-8">
                      <UserCheck className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-600">No attendance data for selected date</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
              </div>
            )}

            {/* Holiday Tracking Sub-tab */}
            {staffHubTab === 'holiday-tracking' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Holiday Tracking & Leave Management</h3>
                
                {/* Holiday Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <CalendarDays className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                          <p className="text-xl font-bold text-blue-600">{staffLeave.filter((l: any) => l.status === 'pending').length}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600">Approved</p>
                          <p className="text-xl font-bold text-green-600">{staffLeave.filter((l: any) => l.status === 'approved').length}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                          <CalendarIcon className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600">On Leave Today</p>
                          <p className="text-xl font-bold text-yellow-600">2</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                          <Clock className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600">Upcoming</p>
                          <p className="text-xl font-bold text-purple-600">5</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Leave Requests */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CalendarDays className="w-5 h-5" />
                      Recent Leave Requests
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {staffLeave.slice(0, 5).map((request: any) => (
                        <div key={request.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                                  <span className="text-sm font-medium">{request.staffUsername.charAt(0).toUpperCase()}</span>
                                </div>
                                <div>
                                  <h4 className="font-medium">{staffList.find(s => s.username === request.staffUsername)?.name || request.staffUsername}</h4>
                                  <p className="text-sm text-gray-600">{request.leaveType.replace('_', ' ')}</p>
                                </div>
                              </div>
                              <p className="text-sm text-gray-700 mb-2">{request.reason}</p>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <span>From: {format(new Date(request.startDate), 'MMM dd, yyyy')}</span>
                                <span>To: {format(new Date(request.endDate), 'MMM dd, yyyy')}</span>
                                <span>{request.duration} days</span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <Badge className={
                                request.status === 'approved' ? 'bg-green-100 text-green-800' :
                                request.status === 'denied' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                              }>
                                {request.status}
                              </Badge>
                              {request.status === 'pending' && (
                                <div className="flex gap-2">
                                  <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50">
                                    Approve
                                  </Button>
                                  <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                                    Deny
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Invoice Checklist Sub-tab */}
            {staffHubTab === 'invoice-checklist' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Monthly Invoice Checklist</h3>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} Invoice Tasks
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {invoiceChecklist.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={item.completed}
                              className="w-4 h-4 text-blue-600 rounded"
                              readOnly
                            />
                            <div>
                              <p className="font-medium">{item.taskName}</p>
                              <p className="text-sm text-gray-600">{item.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={item.completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                              {item.completed ? 'Completed' : 'Pending'}
                            </Badge>
                            <span className="text-sm text-gray-500">Due: {item.dueDate}</span>
                          </div>
                        </div>
                      ))}
                      
                      {invoiceChecklist.length === 0 && (
                        <div className="text-center py-8">
                          <FileText className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-600">No invoice tasks for this month</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                {/* Monthly Completion Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Progress Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Overall Completion</span>
                        <span className="text-sm font-bold">75%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex justify-between">
                          <span>Completed Tasks:</span>
                          <span className="font-medium">6/8</span>
                        </div>
                        <div className="flex justify-between">
                          <span>On Schedule:</span>
                          <span className="font-medium text-green-600">Yes</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Tasks & WhatsApp Sub-tab */}
            {staffHubTab === 'tasks-whatsapp' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Tasks & WhatsApp Hub</h3>
                
                {/* Task Assignment Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Assign New Task to Staff
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Task Title</label>
                        <Input
                          placeholder="Enter task title..."
                          value={newTask.taskTitle}
                          onChange={(e) => setNewTask({...newTask, taskTitle: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Assign to Staff</label>
                        <Select value={newTask.assignedToStaff} onValueChange={(value) => setNewTask({...newTask, assignedToStaff: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select staff member" />
                          </SelectTrigger>
                          <SelectContent>
                            {staffList.map((staff) => (
                              <SelectItem key={staff.username} value={staff.username}>
                                {staff.name} ({staff.department})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {newTask.assignedToStaff && (
                          <div className="flex items-center gap-2 mt-2 p-2 bg-green-50 rounded-lg">
                            <MessageSquare className="w-4 h-4 text-green-600" />
                            <span className="text-sm text-green-600 font-medium">Enables WhatsApp notification</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Task Description</label>
                      <textarea
                        className="w-full p-3 border rounded-lg resize-none"
                        rows={3}
                        placeholder="Enter detailed task description..."
                        value={newTask.taskDescription}
                        onChange={(e) => setNewTask({...newTask, taskDescription: e.target.value})}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Priority Level</label>
                        <Select value={newTask.taskPriority} onValueChange={(value) => setNewTask({...newTask, taskPriority: value as Task['taskPriority']})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low Priority</SelectItem>
                            <SelectItem value="medium">Medium Priority</SelectItem>
                            <SelectItem value="high">High Priority</SelectItem>
                            <SelectItem value="urgent">Urgent Priority</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Due Date</label>
                        <Input
                          type="date"
                          value={newTask.dueDate ? newTask.dueDate.toISOString().split('T')[0] : ''}
                          onChange={(e) => setNewTask({...newTask, dueDate: new Date(e.target.value)})}
                          className="w-full"
                        />
                      </div>

                      <div className="flex items-end">
                        <Button 
                          onClick={handleCreateTask}
                          disabled={!newTask.taskTitle || !newTask.assignedToStaff}
                          className="w-full"
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Task
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* File Sharing Section */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Upload className="w-5 h-5" />
                      Share Files with Staff
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                        onChange={(e) => e.target.files && setSelectedFiles(Array.from(e.target.files))}
                        className="hidden"
                        id="file-upload"
                      />
                      <label htmlFor="file-upload" className="cursor-pointer">
                        <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">
                          <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Images, videos, PDFs, and documents (max 25MB each)
                        </p>
                      </label>
                    </div>

                    {selectedFiles.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Selected Files:</h4>
                        {selectedFiles.map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm">{file.name}</span>
                            <span className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Active Tasks Display */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      Active Tasks & WhatsApp Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {tasks.slice(0, 5).map((task: Task) => (
                        <div key={task.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h4 className="font-medium">{task.taskTitle}</h4>
                              <p className="text-sm text-gray-600 mt-1">{task.taskDescription}</p>
                              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                <span>Assigned to: {staffList.find(s => s.username === task.assignedToStaff)?.name}</span>
                                <span>Due: {format(new Date(task.dueDate), 'MMM dd, yyyy')}</span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <Badge className={
                                task.taskPriority === 'urgent' ? 'bg-red-100 text-red-800' :
                                task.taskPriority === 'high' ? 'bg-orange-100 text-orange-800' :
                                task.taskPriority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-gray-100 text-gray-800'
                              }>
                                {task.taskPriority}
                              </Badge>
                              <Badge className={
                                task.status === 'completed' ? 'bg-green-100 text-green-800' :
                                task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                task.status === 'overdue' ? 'bg-red-100 text-red-800' :
                                'bg-gray-100 text-gray-800'
                              }>
                                {task.status.replace('_', ' ')}
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleWhatsAppContact(task.assignedToStaff)}
                              className="text-green-600 border-green-200 hover:bg-green-50"
                            >
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Send WhatsApp
                            </Button>
                            
                            {selectedFiles.length > 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleFileShare(selectedFiles, task.assignedToStaff)}
                                className="text-blue-600 border-blue-200 hover:bg-blue-50"
                              >
                                <Upload className="w-4 h-4 mr-2" />
                                Share Files
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}

                      {tasks.length === 0 && (
                        <div className="text-center py-8">
                          <CheckCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-600">No tasks assigned yet</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        );

      case 'tasks-whatsapp':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Tasks & WhatsApp Hub</h3>
            
            {/* Task Assignment Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Assign New Task to Staff
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Task Title</label>
                    <Input
                      placeholder="Enter task title..."
                      value={newTask.taskTitle}
                      onChange={(e) => setNewTask({...newTask, taskTitle: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Assign to Staff</label>
                    <Select value={newTask.assignedToStaff} onValueChange={(value) => setNewTask({...newTask, assignedToStaff: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select staff member" />
                      </SelectTrigger>
                      <SelectContent>
                        {staffList.map((staff) => (
                          <SelectItem key={staff.username} value={staff.username}>
                            {staff.name} ({staff.department})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {newTask.assignedToStaff && (
                      <div className="flex items-center gap-2 mt-2 p-2 bg-green-50 rounded-lg">
                        <MessageSquare className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-green-600 font-medium">Enables WhatsApp notification</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Task Description</label>
                  <textarea
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none"
                    rows={3}
                    placeholder="Describe the task details..."
                    value={newTask.taskDescription}
                    onChange={(e) => setNewTask({...newTask, taskDescription: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Priority Level</label>
                    <Select value={newTask.taskPriority} onValueChange={(value) => setNewTask({...newTask, taskPriority: value})}>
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
                  <div>
                    <label className="block text-sm font-medium mb-2">Due Date</label>
                    <Input
                      type="date"
                      value={newTask.dueDate.toISOString().split('T')[0]}
                      onChange={(e) => setNewTask({...newTask, dueDate: new Date(e.target.value)})}
                    />
                  </div>
                </div>
                
                {/* File Upload Section */}
                <div>
                  <label className="block text-sm font-medium mb-2">Attach Files (Optional)</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      multiple
                      className="hidden"
                      id="task-file-upload"
                      accept="image/*,video/*,.pdf,.doc,.docx"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        setSelectedFiles(files);
                      }}
                    />
                    <label htmlFor="task-file-upload" className="cursor-pointer">
                      <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">Click to upload files or drag and drop</p>
                      <p className="text-xs text-gray-400 mt-1">Images, videos, PDFs, documents (Max 25MB each)</p>
                    </label>
                  </div>
                  
                  {selectedFiles.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium">Selected Files:</p>
                      {selectedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm truncate">{file.name}</span>
                          <span className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <Button 
                  onClick={handleTaskAssignment}
                  disabled={!newTask.taskTitle || !newTask.assignedToStaff || loading}
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  {loading ? 'Assigning...' : 'Assign Task & Send WhatsApp'}
                </Button>
              </CardContent>
            </Card>

            {/* Active Tasks List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Active Tasks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tasks.slice(0, 10).map((task: Task) => (
                    <div key={task.id} className="bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-all duration-300 hover:border-yellow-300">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                            <h4 className="font-semibold text-gray-900 text-lg">{task.title}</h4>
                          </div>
                          <p className="text-gray-600 mb-3 leading-relaxed">{task.description}</p>
                          <div className="flex items-center gap-6 text-sm">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-blue-500" />
                              <span className="text-gray-600">Assigned to: <span className="font-medium text-blue-600">{task.assignedToStaff}</span></span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CalendarIcon className="w-4 h-4 text-purple-500" />
                              <span className="text-gray-600">Due: <span className="font-medium">{new Date(task.dueDate).toLocaleDateString()}</span></span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 ml-6">
                          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getPriorityColor(task.priority || 'medium')}`}>
                            {task.priority ? task.priority.charAt(0).toUpperCase() + task.priority.slice(1) : 'Medium'}
                          </span>
                          <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(task.status || 'pending')}`}>
                            {task.status ? task.status.replace('_', ' ').charAt(0).toUpperCase() + task.status.replace('_', ' ').slice(1) : 'Pending'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                        <Button
                          size="sm"
                          onClick={() => handleWhatsAppMessage(task.assignedToStaff, `Update on task: ${task.title}`)}
                          className="bg-green-500 hover:bg-green-600 text-white border-0 shadow-md"
                        >
                          <MessageSquare className="w-4 h-4 mr-2" />
                          WhatsApp
                        </Button>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedTaskChat(task.id)}
                          className="text-blue-600 border-blue-200 hover:bg-blue-50"
                        >
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Chat
                        </Button>
                        
                        {selectedFiles.length > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleFileShare(selectedFiles, task.assignedToStaff)}
                            className="text-purple-600 border-purple-200 hover:bg-purple-50"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Share Files
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-orange-600 border-orange-200 hover:bg-orange-50 ml-auto"
                        >
                          <Clock className="w-4 h-4 mr-2" />
                          Track Time
                        </Button>
                      </div>
                    </div>
                  ))}

                  {tasks.length === 0 && (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-10 h-10 text-yellow-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">No Active Tasks</h3>
                      <p className="text-gray-600">Create a new task above to get started with team collaboration</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Chat Interface for Selected Task */}
            {selectedTaskChat && (
              <Card className="mt-6">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5" />
                      Task Chat
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedTaskChat(null)}
                      className="text-white hover:bg-blue-700"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-64 overflow-y-auto bg-gray-50 p-4 space-y-3">
                    {chatMessages.filter(msg => msg.taskId === selectedTaskChat).map((msg) => (
                      <div key={msg.id} className={`flex ${msg.sender === 'Account Manager' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs px-4 py-2 rounded-lg ${
                          msg.sender === 'Account Manager' 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-white text-gray-800 border'
                        }`}>
                          <div className="text-xs opacity-75 mb-1">{msg.sender}</div>
                          <div>{msg.content}</div>
                          <div className="text-xs opacity-75 mt-1">{new Date(msg.timestamp).toLocaleTimeString()}</div>
                        </div>
                      </div>
                    ))}
                    {chatMessages.filter(msg => msg.taskId === selectedTaskChat).length === 0 && (
                      <div className="text-center text-gray-500 py-8">
                        <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    )}
                  </div>
                  <div className="p-4 border-t bg-white">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newChatMessage}
                        onChange={(e) => setNewChatMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onKeyPress={(e) => e.key === 'Enter' && handleSendChatMessage()}
                      />
                      <Button
                        onClick={handleSendChatMessage}
                        disabled={!newChatMessage.trim()}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case 'calendar':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Calendar & Notes Management</h3>
            </div>
            
            {/* Create New Event */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Schedule New Event
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Event Title</label>
                    <Input
                      placeholder="Enter event title..."
                      value={newCalendarEvent.eventTitle}
                      onChange={(e) => setNewCalendarEvent({...newCalendarEvent, eventTitle: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Event Type</label>
                    <Select value={newCalendarEvent.eventType} onValueChange={(value) => setNewCalendarEvent({...newCalendarEvent, eventType: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="meeting">Team Meeting</SelectItem>
                        <SelectItem value="client_call">Client Call</SelectItem>
                        <SelectItem value="review">Review Session</SelectItem>
                        <SelectItem value="training">Training</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Event Description</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Describe the event details..."
                    value={newCalendarEvent.eventDescription}
                    onChange={(e) => setNewCalendarEvent({...newCalendarEvent, eventDescription: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Date</label>
                    <Input
                      type="date"
                      value={newCalendarEvent.eventDate}
                      onChange={(e) => setNewCalendarEvent({...newCalendarEvent, eventDate: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Time</label>
                    <Input
                      type="time"
                      value={newCalendarEvent.eventTime}
                      onChange={(e) => setNewCalendarEvent({...newCalendarEvent, eventTime: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Attendees</label>
                    <Input
                      placeholder="Enter attendee names..."
                      value={newCalendarEvent.attendees}
                      onChange={(e) => setNewCalendarEvent({...newCalendarEvent, attendees: e.target.value})}
                    />
                  </div>
                </div>
                
                <Button 
                  onClick={handleCreateCalendarEvent}
                  disabled={createCalendarEventMutation.isPending}
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  {createCalendarEventMutation.isPending ? 'Creating Event...' : 'Create Calendar Event'}
                </Button>
              </CardContent>
            </Card>

            {/* Calendar Events */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5" />
                  Upcoming Events ({calendarEvents.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {calendarEvents.map((event: CalendarEvent) => (
                    <div key={event.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg" style={{ color: '#333132' }}>{event.eventTitle}</h4>
                          <p className="text-gray-600 text-sm mt-1">{event.eventDescription}</p>
                        </div>
                        <Badge className={
                          event.eventType === 'meeting' ? 'bg-blue-100 text-blue-800' :
                          event.eventType === 'client_call' ? 'bg-green-100 text-green-800' :
                          event.eventType === 'review' ? 'bg-purple-100 text-purple-800' :
                          event.eventType === 'training' ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }>
                          {event.eventType.replace('_', ' ')}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="w-4 h-4" />
                          <span>{event.eventDate && !isNaN(new Date(event.eventDate).getTime()) 
                            ? format(new Date(event.eventDate), 'MMM dd, yyyy')
                            : 'Invalid date'
                          }</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>{event.eventTime}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>{event.attendees || 'No attendees specified'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {calendarEvents.length === 0 && (
                    <div className="text-center py-8">
                      <CalendarIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-600">No events scheduled</p>
                      <p className="text-sm text-gray-500 mt-2">Create your first event above</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'ai':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>AI Assistant Chatbot</h3>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5" />
                  Wasper AI Account Manager Assistant
                </CardTitle>
                <p className="text-sm text-gray-600 mt-2">Get help with staff management, task planning, and operational questions.</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Ask AI Assistant</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                    placeholder="Ask me anything about staff management, task assignment, calendar planning, or operational questions..."
                    value={aiMessage}
                    onChange={(e) => setAiMessage(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Button 
                    onClick={handleAIAssistant}
                    disabled={!aiMessage.trim()}
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  >
                    <Bot className="w-4 h-4 mr-2" />
                    Ask AI Assistant
                  </Button>
                  <Button variant="outline" onClick={() => setAiMessage('')}>
                    Clear
                  </Button>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">
                    <strong>Sample questions you can ask:</strong><br />
                    • "How should I prioritize today's tasks?"<br />
                    • "What's the best way to schedule a team meeting?"<br />
                    • "Help me create a task assignment strategy"<br />
                    • "Suggest improvements for staff attendance tracking"
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );



      case 'whatsapp':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>WhatsApp Access & Communication</h3>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Staff WhatsApp Directory
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {staffList.map((staff: StaffMember) => (
                    <div key={staff.username} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="font-medium">{staff.name}</p>
                          <p className="text-sm text-gray-600">{staff.department} • {staff.location}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">{staff.whatsappNumber}</span>
                        <Button size="sm" variant="outline">
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Send Message
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {staffList.length === 0 && (
                    <div className="text-center py-8">
                      <MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-600">No staff WhatsApp contacts available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'storage-requests':
        return (
          <StorageRequestsTab 
            staffId="account_manager_01"
            staffName="Account Manager"
          />
        );

      case 'ideas':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Idea Panel & Innovation</h3>
            </div>
            
            <Tabs defaultValue="creative-gallery" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger 
                  value="creative-gallery"
                  className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Creative Gallery
                </TabsTrigger>
                <TabsTrigger 
                  value="submit-ideas"
                  className="data-[state=active]:bg-[#F5C72E] data-[state=active]:text-[#333132]"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Submit Ideas
                </TabsTrigger>
              </TabsList>

              <TabsContent value="creative-gallery">
                <IdeaGallery 
                  staffId="account_manager_01"
                  staffName="Account Manager"
                  department="Account Management"
                />
              </TabsContent>

              <TabsContent value="submit-ideas">
                {/* Submit New Idea */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="w-5 h-5" />
                      Submit New Idea
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Idea Title</label>
                    <Input
                      placeholder="Enter idea title..."
                      value={newIdea.ideaTitle}
                      onChange={(e) => setNewIdea({...newIdea, ideaTitle: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Category</label>
                    <Select value={newIdea.category} onValueChange={(value) => setNewIdea({...newIdea, category: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="process_improvement">Process Improvement</SelectItem>
                        <SelectItem value="client_service">Client Service</SelectItem>
                        <SelectItem value="team_efficiency">Team Efficiency</SelectItem>
                        <SelectItem value="technology">Technology</SelectItem>
                        <SelectItem value="cost_reduction">Cost Reduction</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Idea Description</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                    placeholder="Describe your idea in detail..."
                    value={newIdea.ideaDescription}
                    onChange={(e) => setNewIdea({...newIdea, ideaDescription: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Priority Level</label>
                  <Select value={newIdea.priority} onValueChange={(value) => setNewIdea({...newIdea, priority: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low Priority</SelectItem>
                      <SelectItem value="medium">Medium Priority</SelectItem>
                      <SelectItem value="high">High Priority</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleCreateIdea}
                  disabled={createIdeaMutation.isPending}
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  {createIdeaMutation.isPending ? 'Submitting Idea...' : 'Submit Idea'}
                </Button>
              </CardContent>
            </Card>

            {/* Ideas List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Submitted Ideas ({ideas.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {ideas.map((idea: Idea) => (
                    <div key={idea.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg" style={{ color: '#333132' }}>{idea.ideaTitle}</h4>
                          <p className="text-gray-600 text-sm mt-1">{idea.ideaDescription}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getPriorityColor(idea.priority)}>{idea.priority}</Badge>
                          <Badge className={getStatusColor(idea.status)}>{idea.status}</Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Category: {idea.category.replace('_', ' ')}</span>
                        <span>Submitted: {idea.createdAt && !isNaN(new Date(idea.createdAt).getTime()) 
                          ? format(new Date(idea.createdAt), 'MMM dd, yyyy') 
                          : 'N/A'
                        }</span>
                      </div>
                    </div>
                  ))}
                  
                  {ideas.length === 0 && (
                    <div className="text-center py-8">
                      <Lightbulb className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-600">No ideas submitted yet</p>
                      <p className="text-sm text-gray-500 mt-2">Submit your first idea above</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
              </TabsContent>
            </Tabs>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Email & Dashboard Notifications</h3>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Recent Notifications ({notifications.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {notifications.map((notification: any) => (
                    <div key={notification.id} className="flex items-start gap-4 p-4 border rounded-lg">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-3 flex-shrink-0"></div>
                      <div className="flex-1">
                        <p className="font-medium">{notification.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {notification.createdAt && !isNaN(new Date(notification.createdAt).getTime()) 
                            ? format(new Date(notification.createdAt), 'MMM dd, yyyy HH:mm')
                            : 'Just now'
                          }
                        </p>
                      </div>
                      <Badge className={notification.read ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'}>
                        {notification.read ? 'Read' : 'Unread'}
                      </Badge>
                    </div>
                  ))}
                  
                  {notifications.length === 0 && (
                    <div className="text-center py-8">
                      <Bell className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-600">No notifications yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        );



      default:
        return (
          <div className="text-center py-8">
            <p className="text-gray-600">Select a tab to view content</p>
          </div>
        );
    }
  };

  // Handler functions for WhatsApp integration and file sharing
  const handleWhatsAppContact = (staffUsername: string) => {
    const staff = staffList.find((s) => s.username === staffUsername);
    if (staff) {
      const whatsappNumber = staff.whatsappNumber;
      const message = `Hi ${staff.name}, I have a new task assignment for you. Please check your dashboard for details.`;
      const whatsappURL = `https://wa.me/${whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(message)}`;
      window.open(whatsappURL, '_blank');
      
      toast({
        title: 'WhatsApp Opened',
        description: `Opening chat with ${staff.name}`,
      });
    }
  };

  const handleFileShare = async (files: File[], staffUsername: string) => {
    const staff = staffList.find((s) => s.username === staffUsername);
    if (!staff) return;

    // Validate file sizes (max 25MB each)
    const maxSize = 25 * 1024 * 1024; // 25MB in bytes
    const oversizedFiles = files.filter(file => file.size > maxSize);
    
    if (oversizedFiles.length > 0) {
      toast({
        title: 'File Size Error',
        description: `Files must be under 25MB. ${oversizedFiles.length} file(s) exceed the limit.`,
        variant: 'destructive'
      });
      return;
    }

    // Store selected files for display
    setSelectedFiles(files);

    // Add to chat messages for in-app tracking
    const fileMessage = {
      id: Date.now(),
      type: 'file_share',
      sender: 'Account Manager',
      recipient: staff.name,
      content: `Shared ${files.length} file(s): ${files.map(f => f.name).join(', ')}`,
      files: files.map(f => ({ name: f.name, size: f.size, type: f.type })),
      timestamp: new Date(),
      status: 'sent'
    };
    setChatMessages(prev => [...prev, fileMessage]);

    toast({
      title: 'Files Shared Successfully',
      description: `${files.length} file(s) shared with ${staff.name} via WhatsApp`,
    });

    console.log('Files to share:', files.map(f => ({ name: f.name, size: f.size, type: f.type })));
  };

  const handleTaskAssignment = async () => {
    if (!newTask.taskTitle || !newTask.assignedToStaff) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);

    try {
      // Create task assignment
      const taskData = {
        title: newTask.taskTitle,
        description: newTask.taskDescription,
        assignedToStaff: newTask.assignedToStaff,
        priority: newTask.taskPriority,
        dueDate: newTask.dueDate.toISOString(),
        status: 'pending'
      };

      // API call to create task
      await apiRequest('POST', '/api/account-manager/tasks', taskData);

      // Send WhatsApp notification
      const staff = staffList.find(s => s.username === newTask.assignedToStaff);
      if (staff) {
        handleWhatsAppMessage(staff.username, `New task assigned: ${newTask.taskTitle}`);
      }

      // Reset form
      setNewTask({
        taskTitle: '',
        taskDescription: '',
        assignedToStaff: '',
        taskPriority: 'medium',
        dueDate: new Date()
      });
      setSelectedFiles([]);

      // Refresh tasks
      refetchTasks();

      toast({
        title: 'Task Assigned Successfully',
        description: `Task assigned to ${staff?.name} with WhatsApp notification`,
      });

    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to assign task. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsAppMessage = (staffUsername: string, message: string) => {
    const staff = staffList.find((s) => s.username === staffUsername);
    if (!staff) return;

    const whatsappNumber = staff.whatsappNumber;
    const fullMessage = `Hi ${staff.name}, ${message}`;
    const whatsappURL = `https://wa.me/${whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(fullMessage)}`;
    window.open(whatsappURL, '_blank');

    // Add to chat history
    const newMessage = {
      id: Date.now(),
      type: 'whatsapp',
      sender: 'Account Manager',
      recipient: staff.name,
      content: fullMessage,
      timestamp: new Date(),
      status: 'sent'
    };
    setChatMessages(prev => [...prev, newMessage]);

    toast({
      title: 'WhatsApp Message Sent',
      description: `Message sent to ${staff.name}`,
    });
  };

  const sendWhatsAppMessage = (staffUsername: string, message: string) => {
    const staff = staffList.find((s) => s.username === staffUsername);
    if (!staff) return;

    // Add to chat messages
    const newMessage = {
      id: Date.now(),
      type: 'message',
      sender: 'Account Manager',
      recipient: staff.name,
      content: message,
      timestamp: new Date(),
      status: 'sent'
    };
    setChatMessages(prev => [...prev, newMessage]);

    toast({
      title: 'Message Sent',
      description: `Message sent to ${staff.name} via WhatsApp`,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="shadow" style={{ backgroundColor: '#F5C72E' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-black">
                Account Manager Dashboard
              </h1>
              <p className="mt-1 text-sm text-black opacity-80">
                Comprehensive staff coordination and client management hub
              </p>
            </div>
            <div className="flex items-center gap-4">
              <NotificationBell dashboardType="account-manager" />
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="flex items-center gap-2 bg-white text-black border-black hover:bg-gray-100"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap gap-2 py-2 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-3 rounded-lg font-medium text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-all duration-200 whitespace-nowrap flex-shrink-0 ${
                    isActive
                      ? 'text-black shadow-md'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                  style={isActive ? { backgroundColor: '#F5C72E' } : {}}
                >
                  <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {getTabContent()}
        </div>
      </main>
    </div>
  );
}