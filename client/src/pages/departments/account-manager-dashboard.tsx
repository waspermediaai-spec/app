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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { format } from 'date-fns';
import NotificationBell from '@/components/ui/notification-bell';
import EmbeddedChat from '@/components/dashboard/embedded-chat';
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
  RefreshCw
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

export default function AccountManagerDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Main navigation state
  const [activeTab, setActiveTab] = useState('dashboard');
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
      return response.json();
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

  // Comprehensive tabs for Account Manager Dashboard
  const tabs = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: Home },
    { id: 'clients', label: 'Client Management', icon: User },
    { id: 'tasks-whatsapp', label: 'Tasks & WhatsApp Hub', icon: CheckCircle },
    { id: 'attendance', label: 'Staff Check-In/Out', icon: UserCheck },
    { id: 'calendar', label: 'Calendar & Notes', icon: CalendarIcon },
    { id: 'ai', label: 'AI Chatbot', icon: Bot },
    { id: 'invoices', label: 'Invoice Checklist', icon: FileText },
    { id: 'ideas', label: 'Idea Panel', icon: Lightbulb },
    { id: 'notifications', label: 'Email & Dashboard', icon: Bell },
    { id: 'holidays', label: 'Holiday Tracking', icon: CalendarDays }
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

      case 'tasks-whatsapp':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Tasks & WhatsApp Integration Hub</h3>
              <NotificationBell dashboardType="account-manager" />
            </div>

            {/* Staff Selection & Task Assignment Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Left Column: Task Assignment */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Assign Task to Staff
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                      Select Staff Member
                      <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                        Enables WhatsApp
                      </Badge>
                    </label>
                    <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                      <SelectTrigger className={selectedStaff ? "border-green-300 bg-green-50" : ""}>
                        <SelectValue placeholder="Choose staff member to unlock file sharing..." />
                      </SelectTrigger>
                      <SelectContent>
                        {staffList.map((staff) => (
                          <SelectItem key={staff.username} value={staff.username}>
                            <div className="flex items-center justify-between w-full">
                              <span>{staff.name} ({staff.department})</span>
                              <Badge variant="outline" className="ml-2">
                                {staff.location === 'ireland' ? '🇮🇪 EUR' : '🇵🇰 PKR'}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Task Title</label>
                    <Input
                      placeholder="Enter task title..."
                      value={newTask.taskTitle}
                      onChange={(e) => setNewTask({...newTask, taskTitle: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Task Description</label>
                    <Textarea
                      placeholder="Describe the task details..."
                      value={newTask.taskDescription}
                      onChange={(e) => setNewTask({...newTask, taskDescription: e.target.value})}
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Priority</label>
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
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {newTask.dueDate ? format(newTask.dueDate, 'PPP') : 'Pick a date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={newTask.dueDate}
                            onSelect={(date) => date && setNewTask({...newTask, dueDate: date})}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  <Button 
                    onClick={handleCreateTask}
                    disabled={createTaskMutation.isPending || !selectedStaff}
                    className="w-full hover:shadow-lg transition-all duration-200"
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  >
                    {createTaskMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Creating Task...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Create & Assign Task
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Right Column: WhatsApp Integration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-green-600" />
                    WhatsApp File Sharing
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedStaff ? (
                    <>
                      <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                            <MessageSquare className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-green-800">
                              {staffList.find((s) => s.username === selectedStaff)?.name}
                            </h4>
                            <p className="text-sm text-green-600">
                              {staffList.find((s) => s.username === selectedStaff)?.department}
                            </p>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          {/* Drag & Drop File Zone */}
                          <div 
                            className="border-2 border-dashed border-green-300 rounded-lg p-6 text-center bg-green-25 hover:bg-green-100 transition-colors cursor-pointer"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              const files = Array.from(e.dataTransfer.files);
                              handleFileShare(files, selectedStaff);
                            }}
                          >
                            <div className="space-y-2">
                              <div className="w-12 h-12 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                                <Plus className="w-6 h-6 text-green-600" />
                              </div>
                              <p className="text-sm font-medium text-green-800">
                                Drag & Drop Files Here
                              </p>
                              <p className="text-xs text-green-600">
                                Images, Videos, Documents (Max 25MB each)
                              </p>
                            </div>
                          </div>

                          {/* File Upload Button */}
                          <input
                            type="file"
                            multiple
                            accept="image/*,video/*,.pdf,.doc,.docx"
                            onChange={(e) => {
                              const files = Array.from(e.target.files || []);
                              handleFileShare(files, selectedStaff);
                            }}
                            className="hidden"
                            id="file-upload"
                          />
                          <label htmlFor="file-upload">
                            <Button 
                              variant="outline" 
                              className="w-full border-green-300 text-green-700 hover:bg-green-50"
                              asChild
                            >
                              <span>
                                <ExternalLink className="w-4 h-4 mr-2" />
                                Browse Files to Share
                              </span>
                            </Button>
                          </label>

                          {/* Send WhatsApp Message */}
                          <div className="space-y-3">
                            <div className="flex gap-2">
                              <Input
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter') {
                                    sendWhatsAppMessage(selectedStaff, newMessage);
                                    setNewMessage('');
                                  }
                                }}
                              />
                              <Button
                                onClick={() => {
                                  if (newMessage.trim()) {
                                    sendWhatsAppMessage(selectedStaff, newMessage);
                                    setNewMessage('');
                                  }
                                }}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <Send className="w-4 h-4" />
                              </Button>
                            </div>
                            
                            <Button 
                              onClick={() => handleWhatsAppContact(selectedStaff)}
                              variant="outline"
                              className="w-full border-green-300 text-green-700 hover:bg-green-50"
                            >
                              <Phone className="w-4 h-4 mr-2" />
                              Open WhatsApp Web
                            </Button>
                          </div>

                          {/* Selected Files Display */}
                          {selectedFiles.length > 0 && (
                            <div className="bg-white border border-green-200 rounded-lg p-4">
                              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Selected Files ({selectedFiles.length})
                              </h4>
                              <div className="space-y-2">
                                {selectedFiles.map((file, index) => (
                                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                    <div className="flex items-center gap-2">
                                      <FileText className="w-4 h-4 text-gray-500" />
                                      <span className="text-sm font-medium">{file.name}</span>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                      {(file.size / (1024 * 1024)).toFixed(1)}MB
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedFiles([])}
                                className="mt-3 w-full"
                              >
                                <X className="w-4 h-4 mr-2" />
                                Clear Selected Files
                              </Button>
                            </div>
                          )}

                          {/* In-App Chat History */}
                          {chatMessages.length > 0 && (
                            <div className="bg-white border border-green-200 rounded-lg p-4 max-h-64 overflow-y-auto">
                              <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                                <MessageSquare className="w-4 h-4" />
                                Chat History
                              </h4>
                              <div className="space-y-3">
                                {chatMessages.map((message) => (
                                  <div key={message.id} className="border-l-2 border-green-300 pl-3">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs font-medium text-green-700">
                                        {message.sender} → {message.recipient}
                                      </span>
                                      <span className="text-xs text-gray-500">
                                        {format(message.timestamp, 'HH:mm')}
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-700">{message.content}</p>
                                    {message.files && (
                                      <div className="mt-1">
                                        {message.files.map((file: any, idx: number) => (
                                          <span key={idx} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded mr-1">
                                            {file.name}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                        <MessageSquare className="w-8 h-8 text-green-600" />
                      </div>
                      <h4 className="font-medium text-gray-900 mb-2">Ready for WhatsApp Integration</h4>
                      <p className="text-sm text-gray-600 mb-4">
                        Select a staff member above to access:
                      </p>
                      <div className="text-left max-w-xs mx-auto space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          Drag & drop file sharing
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          Direct messaging system
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          Chat history tracking
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          File preview & management
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            {/* Create New Task */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Assign New Task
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
                    <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select staff member" />
                      </SelectTrigger>
                      <SelectContent>
                        {staffList.map((staff: StaffMember) => (
                          <SelectItem key={staff.username} value={staff.username}>
                            {staff.name} ({staff.department})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Task Description</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Describe the task details..."
                    value={newTask.taskDescription}
                    onChange={(e) => setNewTask({...newTask, taskDescription: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Priority</label>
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
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {newTask.dueDate ? format(newTask.dueDate, 'PPP') : 'Pick a date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={newTask.dueDate}
                          onSelect={(date) => date && setNewTask({...newTask, dueDate: date})}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                
                <Button 
                  onClick={handleCreateTask}
                  disabled={createTaskMutation.isPending}
                  className="w-full hover:shadow-lg transition-all duration-200"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  {createTaskMutation.isPending ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Creating Task...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Create & Assign Task
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Active Tasks List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Active Tasks ({tasks.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tasksLoading ? (
                  <div className="space-y-4">
                    <TaskSkeleton />
                    <TaskSkeleton />
                    <TaskSkeleton />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tasks.map((task: Task) => (
                      <div key={task.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-lg" style={{ color: '#333132' }}>{task.taskTitle}</h4>
                            <p className="text-gray-600 mt-1">{task.taskDescription}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getPriorityColor(task.taskPriority)}>{task.taskPriority}</Badge>
                            <Badge className={getStatusColor(task.status)}>{task.status}</Badge>
                          </div>
                        </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span>Assigned: {task.assignedToStaff}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>Due: {task.dueDate && !isNaN(new Date(task.dueDate).getTime()) 
                            ? format(new Date(task.dueDate), 'MMM dd, yyyy')
                            : 'No due date'
                          }</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" />
                          <span>WhatsApp: {task.whatsappSent ? 'Sent' : 'Not sent'}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {!task.whatsappSent && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const staff = staffList.find((s: StaffMember) => s.username === task.assignedToStaff);
                              if (staff) handleSendWhatsAppTask(task.id, staff);
                            }}
                            disabled={sendWhatsAppTaskMutation.isPending}
                          >
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Send WhatsApp
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Task
                        </Button>
                        <Button size="sm" variant="outline">
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                    {tasks.length === 0 && (
                      <div className="text-center py-8">
                        <CheckCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-600">No tasks assigned yet</p>
                        <p className="text-sm text-gray-500 mt-2">Create your first task above to get started</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case 'attendance':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Staff Check-In/Out Tracking</h3>
              <div className="flex items-center gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(currentDate, 'PPP')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={currentDate}
                      onSelect={(date) => date && setCurrentDate(date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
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

      case 'invoices':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Invoice Checklist Management</h3>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Monthly Invoice Checklist
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {invoiceChecklist.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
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

      case 'ideas':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Idea Panel & Innovation</h3>
            </div>
            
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

      case 'holidays':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>Holiday Tracking & Leave Management</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Current Leave Requests */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="w-5 h-5" />
                    Current Leave Requests
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {staffLeave.map((leave: any) => (
                      <div key={leave.id} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium">{leave.staffUsername}</p>
                          <Badge className={
                            leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                            leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }>
                            {leave.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          {leave.startDate && !isNaN(new Date(leave.startDate).getTime()) 
                            ? format(new Date(leave.startDate), 'MMM dd') 
                            : 'Invalid start'} - {leave.endDate && !isNaN(new Date(leave.endDate).getTime()) 
                            ? format(new Date(leave.endDate), 'MMM dd, yyyy')
                            : 'Invalid end'}
                        </p>
                        <p className="text-sm text-gray-600">{leave.leaveType} • {leave.totalDays} days</p>
                        {leave.reason && (
                          <p className="text-xs text-gray-500 mt-1">Reason: {leave.reason}</p>
                        )}
                      </div>
                    ))}
                    
                    {staffLeave.length === 0 && (
                      <div className="text-center py-6">
                        <CalendarDays className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">No leave requests</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Holiday Calendar */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Upcoming Company Holidays
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="border rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">Christmas Day</p>
                        <span className="text-sm text-gray-600">Dec 25, 2025</span>
                      </div>
                      <p className="text-sm text-gray-600">Public Holiday</p>
                    </div>
                    
                    <div className="border rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">New Year's Day</p>
                        <span className="text-sm text-gray-600">Jan 1, 2026</span>
                      </div>
                      <p className="text-sm text-gray-600">Public Holiday</p>
                    </div>
                    
                    <div className="border rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">St. Patrick's Day</p>
                        <span className="text-sm text-gray-600">Mar 17, 2026</span>
                      </div>
                      <p className="text-sm text-gray-600">Public Holiday</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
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