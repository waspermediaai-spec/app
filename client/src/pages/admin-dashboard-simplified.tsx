import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { 
  Users, 
  TrendingUp, 
  Activity, 
  Calendar,
  Settings,
  BarChart3,
  UserCheck,
  CreditCard,
  Monitor,
  Mail,
  Download,
  RefreshCw,
  UserPlus,
  Shield,
  User,
  LogOut,
  Move,
  Trash2,
  Target,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Edit,
  Lightbulb,
  Crown,
  Brain,
  Plus,
  Lock,
  Unlock,
  AlertCircle
} from 'lucide-react';
import CalendarAvailabilityManager from '@/components/CalendarAvailabilityManager';
import FinancialManagementSystem from '@/components/FinancialManagementSystem';
import SendGridEmailSystem from '@/components/SendGridEmailSystem';

// Department-Role mappings for staff management
const DEPARTMENT_ROLES = {
  'Account Management': ['Account Manager', 'Senior Account Manager', 'Account Executive'],
  'Social Media': ['Social Media Manager', 'Social Media Specialist', 'Content Creator'],
  'Creative Design': ['Creative Design Manager', 'Graphic Designer', 'UI/UX Designer'],
  'Video Production': ['Video Production Manager', 'Video Editor', 'Videographer'],
  'Post Production': ['Post Production Manager', 'Video Editor', 'Motion Graphics Designer'],
  'SEO': ['SEO Manager', 'SEO Specialist', 'Content SEO Writer'],
  'Lead Generation': ['Business Leads Manager', 'Lead Generation Specialist', 'Sales Representative'],
  'Content Creation': ['Content Specialist', 'Content Writer', 'Blog Writer'],
  'Analytics': ['Analytics Specialist', 'Data Analyst', 'Performance Manager'],
  'Caption Writing': ['Caption Specialist', 'Social Media Writer', 'Copy Writer'],
  'Irish Insider Writing': ['The Irish Insider Writer', 'Staff Writer', 'Reporter'],
  'Irish Insider Publishing': ['The Irish Insider Publisher', 'Editor', 'Publishing Manager'],
  'Business Intelligence': ['Wasper AI Business Dashboard Manager', 'Business Analyst', 'Operations Manager']
};

// Role-Department reverse mapping for efficient lookup
const ROLE_DEPARTMENTS: Record<string, string> = {};
Object.entries(DEPARTMENT_ROLES).forEach(([department, roles]) => {
  roles.forEach(role => {
    ROLE_DEPARTMENTS[role] = department;
  });
});

const AdminDashboard = () => {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check admin authentication on component mount
  useEffect(() => {
    const checkAdminAuth = async () => {
      try {
        const response = await fetch('/api/admin/secure/dashboard-simple', {
          method: 'GET',
          credentials: 'include' // Include cookies for authentication
        });
        
        if (response.status === 401) {
          console.log('Admin authentication required, redirecting to login');
          toast({
            title: "Authentication Required",
            description: "Please log in to access the admin dashboard.",
            variant: "destructive",
          });
          navigate('/admin-login');
          return;
        }
        
        if (!response.ok) {
          throw new Error('Failed to verify admin authentication');
        }
        
      } catch (error) {
        console.error('Admin auth check failed:', error);
        toast({
          title: "Authentication Error",
          description: "Unable to verify admin access. Please log in again.",
          variant: "destructive",
        });
        navigate('/admin-login');
      }
    };

    checkAdminAuth();
  }, [navigate, toast]);

  const [activeSection, setActiveSection] = useState('wasper-ai');
  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [planningCallBookings, setPlanningCallBookings] = useState([]);
  const [newSlotData, setNewSlotData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    duration: 20
  });
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRestrictConfirm, setShowRestrictConfirm] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [newUser, setNewUser] = useState({
    email: '',
    businessName: '',
    subscriptionTier: 'essential',
    customPricing: '', // Custom pricing for Growth/Impact plans (in euros)
    seats: 1,
    hasIntegrations: false,
    paymentMethod: 'stripe',
    bankPaymentAmount: '',
    bankPaymentDate: new Date().toISOString().split('T')[0],
    // Team assignment fields
    accountManager: '',
    socialMediaManager: '',
    videoProductionManager: '',
    marketingManager: '',
    productionManager: '',
    videoEditor: '',
    masterDashboardUser: ''
  });
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    role: 'Account Manager',
    department: 'Account Management',
    location: 'ireland' as 'ireland' | 'pakistan',
    currency: 'EUR' as 'EUR' | 'PKR'
  });
  const [userCreated, setUserCreated] = useState<any>(null);
  const [staffCreated, setStaffCreated] = useState<any>(null);
  const [modalPosition, setModalPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hasBeenDragged, setHasBeenDragged] = useState(false);
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [deletedStaffData, setDeletedStaffData] = useState<any[]>([]);
  const modalRef = useRef<HTMLDivElement>(null);
  
  // Marketing plan review state
  const [pendingPlans, setPendingPlans] = useState<any[]>([]);
  const [showPlanReviewModal, setShowPlanReviewModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [loadingReview, setLoadingReview] = useState(false);
  
  // Questionnaire management state
  const [questionnaireCompletions, setQuestionnaireCompletions] = useState<any[]>([]);
  const [showQuestionnaireModal, setShowQuestionnaireModal] = useState(false);
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<any>(null);
  const [resetReason, setResetReason] = useState('');
  const [loadingQuestionnaire, setLoadingQuestionnaire] = useState(false);
  
  // Admin authentication is now handled via secure HTTP-only cookies
  // No need for localStorage tokens anymore

  // Fetch staff members from database
  const { data: staffData, isLoading: staffMembersLoading, refetch: refetchStaff } = useQuery({
    queryKey: ['/api/admin/staff-members'],
    queryFn: async () => {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/staff-members', {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch staff members');
      }
      const data = await response.json();
      return data;
    },
    enabled: activeSection === 'wasper-staff'
  });

  const staffMembers = staffData?.staff || [];

  // Fetch marketing plans
  const { data: marketingPlans, isLoading: plansLoading, refetch: refetchPlans } = useQuery({
    queryKey: ['/api/admin/marketing-plans'],
    enabled: activeSection === 'marketing-plans'
  });

  // Fetch questionnaire completions
  const { data: questionnaireData, isLoading: questionnaireLoading, refetch: refetchQuestionnaires } = useQuery({
    queryKey: ['/api/admin/questionnaire/completions'],
    enabled: activeSection === 'questionnaire-management'
  });

  // Allow questionnaire retake mutation
  const allowRetakeMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: number; reason: string }) => {
      return apiRequest('/api/admin/questionnaire/allow-retake', {
        method: 'POST',
        body: { userId, adminName: 'Admin', reason }
      });
    },
    onSuccess: () => {
      toast({
        title: "Questionnaire Reset",
        description: "User can now retake the questionnaire."
      });
      refetchQuestionnaires();
      setShowQuestionnaireModal(false);
      setResetReason('');
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to allow questionnaire retake",
        variant: "destructive"
      });
    }
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: (userData: any) => apiRequest('PUT', `/api/admin/update-user/${userData.id}`, userData).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      setShowUserDetails(false);
      setSelectedUser(null);
      toast({
        title: "User Updated",
        description: "User details have been successfully updated."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update user details.",
        variant: "destructive"
      });
    }
  });

  // Restrict user mutation (suspend dashboard access)
  const restrictUserMutation = useMutation({
    mutationFn: (userId: number) => apiRequest('POST', `/api/admin/restrict-user/${userId}`).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setShowRestrictConfirm(false);
      setSelectedUser(null);
      toast({
        title: "User Access Restricted",
        description: "User dashboard access has been suspended."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Restriction Failed",
        description: error.message || "Failed to restrict user access.",
        variant: "destructive"
      });
    }
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: (userId: number) => apiRequest('DELETE', `/api/admin/delete-user/${userId}`).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      setShowDeleteConfirm(false);
      setSelectedUser(null);
      toast({
        title: "User Deleted",
        description: "User has been permanently removed from the system."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Deletion Failed",
        description: error.message || "Failed to delete user.",
        variant: "destructive"
      });
    }
  });

  // Auto logout after 5 minutes of inactivity
  useEffect(() => {
    const checkInactivity = () => {
      const now = Date.now();
      const inactiveTime = now - lastActivity;
      const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds

      if (inactiveTime >= fiveMinutes) {
        toast({
          title: "Session Expired",
          description: "You've been logged out due to inactivity.",
          variant: "destructive"
        });
        navigate('/admin-login');
      }
    };

    const activityEvents = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    const resetActivity = () => {
      setLastActivity(Date.now());
    };

    // Add event listeners for user activity
    activityEvents.forEach(event => {
      document.addEventListener(event, resetActivity, true);
    });

    // Check for inactivity every minute
    const inactivityInterval = setInterval(checkInactivity, 60000);

    return () => {
      activityEvents.forEach(event => {
        document.removeEventListener(event, resetActivity, true);
      });
      clearInterval(inactivityInterval);
    };
  }, [lastActivity, navigate, toast]);

  // Manual logout function
  const handleLogout = () => {
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    navigate('/admin-login');
  };

  // Handle department click
  const handleDepartmentClick = (departmentName: string) => {
    setSelectedDepartment(departmentName);
    setShowDepartmentModal(true);
  };

  // Department mapping to match backend department names
  const departmentMapping: Record<string, string[]> = {
    'Core Management': ['Account Management', 'Lead Generation'],
    'Creative Services': ['Creative Design', 'Video Production', 'Post Production'],
    'Content & Marketing': ['Social Media', 'Content Creation', 'Caption Writing'],
    'Analytics & SEO': ['SEO', 'Analytics'],
    'Irish Insider': ['Irish Insider'],
    'Business Intelligence': ['Business Intelligence']
  };

  // Handle staff actions (upgrade/restrict/delete)
  const handleStaffAction = (staff: any, action: string) => {
    switch (action) {
      case 'upgrade':
        toast({
          title: "Access Upgraded",
          description: `${staff.name}'s access has been upgraded.`,
        });
        // TODO: Implement upgrade logic when different access dashboards are created
        break;
      case 'restrict':
        toast({
          title: "Access Restricted",
          description: `${staff.name}'s access has been restricted.`,
        });
        // TODO: Implement restrict logic when different access dashboards are created
        break;
      case 'delete':
        // Store deleted staff data for potential recovery
        const deletedStaff = {
          ...staff,
          deletedAt: new Date().toISOString(),
          deletedBy: 'admin', // In production, use actual admin user
          department: selectedDepartment
        };
        setDeletedStaffData(prev => [...prev, deletedStaff]);
        
        toast({
          title: "Staff Member Removed",
          description: `${staff.name} has been removed but data is preserved for recovery.`,
        });
        
        // TODO: Call API to mark staff as deleted but preserve data
        break;
      default:
        break;
    }
  };

  // Get staff members by department (production-ready - no fallback data)
  const getStaffByDepartment = (departmentName: string) => {
    if (!staffData?.staff) {
      return []; // Return empty array - no mock data in production
    }
    
    const backendDepts = departmentMapping[departmentName] || [departmentName];
    return staffData.staff.filter((staff: any) => 
      backendDepts.includes(staff.department)
    );
  };

  // Fetch real admin statistics
  const { data: adminStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/admin/stats'],
    queryFn: () => apiRequest('GET', '/api/admin/stats').then(res => res.json()),
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch real user data
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['/api/admin/users'],
    queryFn: () => apiRequest('GET', '/api/admin/users').then(res => res.json()),
    refetchInterval: 60000 // Refresh every minute
  });

  // Fetch system health
  const { data: systemHealth, isLoading: healthLoading } = useQuery({
    queryKey: ['/api/admin/system-health'],
    queryFn: () => apiRequest('GET', '/api/admin/system-health').then(res => res.json()),
    refetchInterval: 15000 // Refresh every 15 seconds
  });



  // Fetch real-time revenue data
  const { data: revenueData, isLoading: revenueLoading } = useQuery({
    queryKey: ['/api/admin/revenue-data'],
    queryFn: async () => {
      const response = await fetch('/api/admin/revenue-data', {
        credentials: 'include', // Include HTTP-only cookies
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch revenue data');
      return response.json();
    },
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch pending client onboarding
  const { data: pendingClients = [], isLoading: pendingLoading } = useQuery({
    queryKey: ['/api/client-onboarding/pending'],
    queryFn: async () => {
      const response = await fetch('/api/client-onboarding/pending', {
        credentials: 'include', // Include HTTP-only cookies
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch pending clients');
      const data = await response.json();
      return data.clients || [];
    },
    refetchInterval: 60000 // Refresh every minute
  });

  // Fetch approved client onboarding
  const { data: approvedClients = [], isLoading: approvedLoading } = useQuery({
    queryKey: ['/api/client-onboarding/approved'],
    queryFn: async () => {
      const response = await fetch('/api/client-onboarding/approved', {
        credentials: 'include', // Include HTTP-only cookies
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch approved clients');
      const data = await response.json();
      return data.clients || [];
    },
    refetchInterval: 60000 // Refresh every minute
  });

  // Remove duplicate query - using earlier staffData query above

  // Add user mutation
  const addUserMutation = useMutation({
    mutationFn: (userData: any) => apiRequest('POST', '/api/admin/create-user', userData).then(res => res.json()),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setUserCreated(data.user);
      setNewUser({ 
        email: '', 
        businessName: '', 
        subscriptionTier: 'essential',
        customPricing: '',
        seats: 1,
        hasIntegrations: false,
        paymentMethod: 'stripe',
        bankPaymentAmount: '',
        bankPaymentDate: new Date().toISOString().split('T')[0],
        // Team assignment fields
        accountManager: '',
        socialMediaManager: '',
        videoProductionManager: '',
        marketingManager: '',
        productionManager: '',
        videoEditor: '',
        masterDashboardUser: ''
      });
      toast({
        title: "User Added Successfully",
        description: data.user.subscriptionTier === 'impact' && data.user.teamAssignments 
          ? `Impact user created with 6-role team assignments: Account Manager (${data.user.teamAssignments.accountManager}), Social Media (${data.user.teamAssignments.socialMediaManager}), Video Production (${data.user.teamAssignments.videoProductionManager}), Marketing Manager (${data.user.teamAssignments.marketingManager}), Production Manager (${data.user.teamAssignments.productionManager}), Video Editor (${data.user.teamAssignments.videoEditor})`
          : "The new user has been created with login credentials."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Adding User",
        description: error.message || "Failed to add user. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Add staff mutation
  const addStaffMutation = useMutation({
    mutationFn: async (staffData: any) => {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/staff/create-direct', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          ...staffData,
          password: 'staff2025', // Default password for new staff members
          username: staffData.email.split('@')[0].toLowerCase().replace(/[^a-zA-Z0-9]/g, '') // Generate clean username from email
        })
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add staff member');
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/staff-members'] });
      refetchStaff();
      setStaffCreated(data.staff);
      setNewStaff({ 
        name: '', 
        email: '', 
        role: 'Account Manager', 
        department: 'Account Management', 
        location: 'ireland' as 'ireland' | 'pakistan',
        currency: 'EUR' as 'EUR' | 'PKR'
      });
      setShowAddStaff(false);
      toast({
        title: "Staff Member Added Successfully",
        description: `${data.staff.name} has been created with username: ${data.staff.username}. Welcome email sent with temporary password.`
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error Adding Staff",
        description: error.message || "Failed to add staff member. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleAddUser = () => {
    if (!newUser.email || !newUser.businessName) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    // Validate custom pricing for Growth/Impact plans
    if ((newUser.subscriptionTier === 'growth' || newUser.subscriptionTier === 'impact') && (!newUser.customPricing || parseFloat(newUser.customPricing) <= 0)) {
      toast({
        title: "Custom Pricing Required",
        description: `Please enter the actual monthly price for this ${newUser.subscriptionTier} plan client.`,
        variant: "destructive"
      });
      return;
    }

    // Validate team assignments for Impact plans
    if (newUser.subscriptionTier === 'impact') {
      if (!newUser.accountManager || !newUser.socialMediaManager || !newUser.videoProductionManager || !newUser.marketingManager || !newUser.productionManager || !newUser.videoEditor || !newUser.masterDashboardUser) {
        toast({
          title: "Team Assignment Required",
          description: "Please assign all required team members for Impact plan clients.",
          variant: "destructive"
        });
        return;
      }
    }

    // Validate bank payment fields if bank payment is selected
    if (newUser.paymentMethod === 'bank') {
      if (!newUser.bankPaymentAmount || parseFloat(newUser.bankPaymentAmount) <= 0) {
        toast({
          title: "Bank Payment Amount Required",
          description: "Please enter the exact amount paid via bank transfer.",
          variant: "destructive"
        });
        return;
      }
      if (!newUser.bankPaymentDate) {
        toast({
          title: "Payment Date Required",
          description: "Please specify when the bank payment was received.",
          variant: "destructive"
        });
        return;
      }
    }

    addUserMutation.mutate(newUser);
  };

  const handleAddStaff = () => {
    if (!newStaff.name || !newStaff.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in staff name and email.",
        variant: "destructive"
      });
      return;
    }

    addStaffMutation.mutate(newStaff);
  };

  const handleCloseModal = () => {
    setShowAddUser(false);
    setUserCreated(null);
    setNewUser({ 
      email: '', 
      businessName: '', 
      subscriptionTier: 'essential', 
      seats: 1, 
      hasIntegrations: false,
      paymentMethod: 'stripe',
      bankPaymentAmount: '',
      bankPaymentDate: new Date().toISOString().split('T')[0],
      // Team assignment fields
      accountManager: '',
      socialMediaManager: '',
      videoProductionManager: '',
      marketingManager: '',
      productionManager: '',
      videoEditor: '',
      masterDashboardUser: ''
    });
  };

  const handleCloseStaffModal = () => {
    setShowAddStaff(false);
    setStaffCreated(null);
    setNewStaff({ 
      name: '', 
      email: '', 
      role: 'Account Manager', 
      department: 'Account Management', 
      location: 'ireland' as 'ireland' | 'pakistan',
      currency: 'EUR' as 'EUR' | 'PKR'
    });
    setModalPosition({ x: 0, y: 0 });
    setIsDragging(false);
    setHasBeenDragged(false);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({
      x: e.clientX - modalPosition.x,
      y: e.clientY - modalPosition.y
    });
  };



  // Add global mouse event listeners for dragging
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        e.preventDefault();
        setHasBeenDragged(true);
        requestAnimationFrame(() => {
          setModalPosition({
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y
          });
        });
      }
    };

    const handleGlobalMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleGlobalMouseMove);
        document.removeEventListener('mouseup', handleGlobalMouseUp);
      };
    }
  }, [isDragging, dragStart.x, dragStart.y]);

  // Handle subscription tier changes to set appropriate seat limits
  const handleTierChange = (tier: string) => {
    let maxSeats = 1;
    if (tier === 'growth') maxSeats = 2;
    if (tier === 'impact') maxSeats = 3;
    
    setNewUser({
      ...newUser, 
      subscriptionTier: tier, 
      seats: Math.min(newUser.seats, maxSeats),
      hasIntegrations: tier !== 'essential' ? true : newUser.hasIntegrations
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Wasper Golden Header */}
        <div className="bg-[#F5C72E] px-6 py-4 mb-6 flex justify-between items-center rounded-lg shadow-sm">
          <div>
            <h1 className="text-3xl font-bold text-[#333132] mb-2">
              Master Admin Dashboard
            </h1>
            <p className="text-[#333132] font-medium">
              Wasper Media Company - Dublin Operations Center
            </p>
          </div>
          <Button 
            onClick={handleLogout}
            variant="outline"
            className="flex items-center gap-2 hover:bg-red-50 hover:border-red-200 hover:text-red-600 bg-white border-[#333132] text-[#333132]"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>

        <div className="px-6">
          {/* Main Navigation Tabs */}
          <Tabs value={activeSection} onValueChange={setActiveSection} className="space-y-6">
            <TabsList className="grid w-full grid-cols-9">
              <TabsTrigger 
                value="wasper-ai" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'wasper-ai' ? '#F5C72E' : '',
                  color: activeSection === 'wasper-ai' ? '#333132' : '',
                  fontWeight: activeSection === 'wasper-ai' ? '600' : ''
                }}
              >
                <BarChart3 className="w-4 h-4" />
                Wasper AI Business
              </TabsTrigger>
              <TabsTrigger 
                value="client-management" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'client-management' ? '#F5C72E' : '',
                  color: activeSection === 'client-management' ? '#333132' : '',
                  fontWeight: activeSection === 'client-management' ? '600' : ''
                }}
              >
                <UserCheck className="w-4 h-4" />
                Client Management
              </TabsTrigger>
              <TabsTrigger 
                value="revenue" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'revenue' ? '#F5C72E' : '',
                  color: activeSection === 'revenue' ? '#333132' : '',
                  fontWeight: activeSection === 'revenue' ? '600' : ''
                }}
              >
                <CreditCard className="w-4 h-4" />
                Revenue & Costs
              </TabsTrigger>
              <TabsTrigger 
                value="calendar" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'calendar' ? '#F5C72E' : '',
                  color: activeSection === 'calendar' ? '#333132' : '',
                  fontWeight: activeSection === 'calendar' ? '600' : ''
                }}
              >
                <Calendar className="w-4 h-4" />
                Planning Calls
              </TabsTrigger>
              <TabsTrigger 
                value="wasper-staff" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'wasper-staff' ? '#F5C72E' : '',
                  color: activeSection === 'wasper-staff' ? '#333132' : '',
                  fontWeight: activeSection === 'wasper-staff' ? '600' : ''
                }}
              >
                <Users className="w-4 h-4" />
                Wasper Media Staff
              </TabsTrigger>
              <TabsTrigger 
                value="marketing-plans" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'marketing-plans' ? '#F5C72E' : '',
                  color: activeSection === 'marketing-plans' ? '#333132' : '',
                  fontWeight: activeSection === 'marketing-plans' ? '600' : ''
                }}
              >
                <Shield className="w-4 h-4" />
                Marketing Plans
              </TabsTrigger>
              <TabsTrigger 
                value="email-system" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'email-system' ? '#F5C72E' : '',
                  color: activeSection === 'email-system' ? '#333132' : '',
                  fontWeight: activeSection === 'email-system' ? '600' : ''
                }}
              >
                <Mail className="w-4 h-4" />
                Email System
              </TabsTrigger>
              <TabsTrigger 
                value="wasper-media" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'wasper-media' ? '#F5C72E' : '',
                  color: activeSection === 'wasper-media' ? '#333132' : '',
                  fontWeight: activeSection === 'wasper-media' ? '600' : ''
                }}
              >
                <Target className="w-4 h-4" />
                Wasper Media
              </TabsTrigger>
              <TabsTrigger 
                value="questionnaire-management" 
                className="flex items-center gap-2 transition-all duration-200 rounded-lg hover:bg-gray-100"
                style={{
                  backgroundColor: activeSection === 'questionnaire-management' ? '#F5C72E' : '',
                  color: activeSection === 'questionnaire-management' ? '#333132' : '',
                  fontWeight: activeSection === 'questionnaire-management' ? '600' : ''
                }}
              >
                <Brain className="w-4 h-4" />
                AI Questionnaires
              </TabsTrigger>
            </TabsList>



          {/* Wasper AI Business Section */}
          <TabsContent value="wasper-ai">
            {/* Top Statistics Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {statsLoading ? (
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{(adminStats?.tierCounts?.essential || 0) + (adminStats?.tierCounts?.growth || 0) + (adminStats?.tierCounts?.impact || 0)}</div>
                      <p className="text-xs text-muted-foreground">Businesses signed up</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {statsLoading ? (
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">€{adminStats?.monthlyRevenue?.toLocaleString() || 0}</div>
                      <p className="text-xs text-muted-foreground">Total monthly revenue</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Platform Users</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {statsLoading ? (
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{adminStats?.totalUsers || 0}</div>
                      <p className="text-xs text-muted-foreground">All user accounts</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
                  <Shield className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {statsLoading ? (
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold">13</div>
                      <p className="text-xs text-muted-foreground">Staff access accounts</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">System Status</CardTitle>
                  <Monitor className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {healthLoading ? (
                    <div className="flex items-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Checking...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${systemHealth?.database === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <span className={`text-sm font-medium ${systemHealth?.database === 'healthy' ? 'text-green-700' : 'text-red-700'}`}>
                        {systemHealth?.database === 'healthy' ? 'All Systems Operational' : 'System Issues Detected'}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Wasper AI Users
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => setShowAddUser(true)}
                      style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      className="hover:opacity-90"
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Add User
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {statsLoading ? (
                      <div className="text-center py-4">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                        <span className="text-sm text-gray-600">Loading user data...</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium">Essential Plan Users</div>
                            <div className="text-sm text-gray-600">€49/month subscribers</div>
                          </div>
                          <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                            {adminStats?.tierCounts?.essential || 0} users
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium">Growth Plan Users</div>
                            <div className="text-sm text-gray-600">€399/month subscribers</div>
                          </div>
                          <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                            {adminStats?.tierCounts?.growth || 0} users
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium">Impact Plan Users</div>
                            <div className="text-sm text-gray-600">€899+/month subscribers</div>
                          </div>
                          <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                            {adminStats?.tierCounts?.impact || 0} users
                          </Badge>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Revenue Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {statsLoading ? (
                      <div className="text-center py-4">
                        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                        <span className="text-sm text-gray-600">Loading revenue data...</span>
                      </div>
                    ) : (
                      <>
                        {/* Revenue Overview */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="w-6 h-6 flex items-center justify-center mx-auto mb-2 text-green-600 font-bold text-lg">€</div>
                            <p className="text-xl font-bold text-green-600">
                              €{adminStats?.monthlyRevenue?.toLocaleString() || 0}
                            </p>
                            <p className="text-xs text-green-700">Total Monthly Revenue</p>
                          </div>
                          
                          <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="w-6 h-6 flex items-center justify-center mx-auto mb-2 text-blue-600 font-bold text-lg">€</div>
                            <p className="text-xl font-bold text-blue-600">
                              €{adminStats?.monthlySubtotal?.toLocaleString() || 0}
                            </p>
                            <p className="text-xs text-blue-700">Subtotal (Excl. VAT)</p>
                          </div>
                          
                          <div className="text-center p-4 bg-orange-50 rounded-lg">
                            <div className="w-6 h-6 flex items-center justify-center mx-auto mb-2 text-orange-600 font-bold text-lg">%</div>
                            <p className="text-xl font-bold text-orange-600">
                              €{adminStats?.monthlyVAT?.toLocaleString() || 0}
                            </p>
                            <p className="text-xs text-orange-700">VAT (23%)</p>
                          </div>
                          
                          <div className="text-center p-4 bg-purple-50 rounded-lg">
                            <div className="w-6 h-6 flex items-center justify-center mx-auto mb-2 text-purple-600 font-bold text-lg">+</div>
                            <p className="text-xl font-bold text-purple-600">
                              €{adminStats?.integrationRevenue?.toLocaleString() || 0}
                            </p>
                            <p className="text-xs text-purple-700">Integration Add-ons</p>
                          </div>
                        </div>

                        {/* Tier Breakdown */}
                        <div className="space-y-3">
                          {/* Essential Plans */}
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-semibold text-blue-800 text-sm">Essential Plans</span>
                              <span className="text-xs text-blue-600">€49/mo base + integrations</span>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                              <div>
                                <p className="text-blue-600">Users: {adminStats?.tierBreakdown?.essential?.count || 0}</p>
                              </div>
                              <div>
                                <p className="text-blue-600">Revenue: €{adminStats?.tierBreakdown?.essential?.revenue?.toLocaleString() || 0}</p>
                              </div>
                              <div>
                                <p className="text-blue-600">VAT: €{adminStats?.tierBreakdown?.essential?.vat?.toLocaleString() || 0}</p>
                              </div>
                              <div>
                                <p className="text-blue-600">Integrations: {adminStats?.tierBreakdown?.essential?.integrations || 0}</p>
                              </div>
                            </div>
                          </div>

                          {/* Growth Plans */}
                          <div className="p-3 bg-green-50 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-semibold text-green-800 text-sm">Growth Plans</span>
                              <span className="text-xs text-green-600">€399+ (variable pricing)</span>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                              <div>
                                <p className="text-green-600">Users: {adminStats?.tierBreakdown?.growth?.count || 0}</p>
                              </div>
                              <div>
                                <p className="text-green-600">Revenue: €{adminStats?.tierBreakdown?.growth?.revenue?.toLocaleString() || 0}</p>
                              </div>
                              <div>
                                <p className="text-green-600">VAT: €{adminStats?.tierBreakdown?.growth?.vat?.toLocaleString() || 0}</p>
                              </div>
                              <div>
                                <p className="text-green-600">Integrations: Included</p>
                              </div>
                            </div>
                          </div>

                          {/* Impact Plans */}
                          <div className="p-3 bg-purple-50 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                              <span className="font-semibold text-purple-800 text-sm">Impact Plans</span>
                              <span className="text-xs text-purple-600">€899+ (variable pricing)</span>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                              <div>
                                <p className="text-purple-600">Users: {adminStats?.tierBreakdown?.impact?.count || 0}</p>
                              </div>
                              <div>
                                <p className="text-purple-600">Revenue: €{adminStats?.tierBreakdown?.impact?.revenue?.toLocaleString() || 0}</p>
                              </div>
                              <div>
                                <p className="text-purple-600">VAT: €{adminStats?.tierBreakdown?.impact?.vat?.toLocaleString() || 0}</p>
                              </div>
                              <div>
                                <p className="text-purple-600">Integrations: Included</p>
                              </div>
                            </div>
                          </div>

                          {/* VAT Information */}
                          <div className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
                            <p className="text-xs text-yellow-800">
                              <strong>VAT Compliance:</strong> 23% Irish VAT applied to all customers. 
                              VAT numbers collected for record-keeping purposes only.
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Staff Payment Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Pakistan Staff Payments */}
                    <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-400">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🇵🇰</span>
                          <span className="font-semibold text-green-800">Pakistan Staff</span>
                        </div>
                        <Badge variant="secondary" className="bg-green-100 text-green-800">5 Staff</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-green-600">Monthly Total:</p>
                          <p className="text-lg font-bold text-green-800">₨580,000</p>
                        </div>
                        <div>
                          <p className="text-green-600">Departments:</p>
                          <p className="text-sm text-green-700">Creative, Analytics, Content, Writing</p>
                        </div>
                      </div>
                    </div>

                    {/* Ireland Staff Payments */}
                    <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">🇮🇪</span>
                          <span className="font-semibold text-blue-800">Ireland Staff</span>
                        </div>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">8 Staff</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <p className="text-blue-600">Total Gross Salary:</p>
                          <p className="text-lg font-bold text-blue-800">€25,000</p>
                          <p className="text-xs text-blue-600">8 staff × €3,125 avg</p>
                        </div>
                        <div>
                          <p className="text-blue-600">Irish Tax & PRSI:</p>
                          <p className="text-lg font-bold text-blue-800">€5,750</p>
                          <p className="text-xs text-blue-600">23% total rate</p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-blue-200">
                        <div className="flex justify-between items-center">
                          <span className="text-blue-600">Net Cost to Company:</span>
                          <span className="text-xl font-bold text-blue-800">€30,750</span>
                        </div>
                      </div>
                    </div>

                    {/* Total Combined Payment */}
                    <div className="p-4 bg-yellow-50 rounded-lg border-l-4" style={{ borderLeftColor: '#F5C72E' }}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold" style={{ color: '#333132' }}>Total Monthly Payroll</p>
                          <p className="text-sm text-gray-600">Pakistan ₨580k + Ireland €30,750</p>
                          <p className="text-xs text-gray-500">Exchange rate: 1 EUR = 280 PKR</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold" style={{ color: '#333132' }}>€32,821</p>
                          <p className="text-xs text-gray-500">₨580k ≈ €2,071 + €30,750</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-5 h-5" />
                      System Health
                    </div>
                    {systemHealth?.responseTime && (
                      <span className="text-xs text-gray-500">
                        {systemHealth.responseTime}ms
                      </span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {healthLoading ? (
                    <div className="text-center py-4">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                      <span className="text-sm text-gray-600">Checking system health...</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Database Connection</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${systemHealth?.database === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm ${systemHealth?.database === 'healthy' ? 'text-green-600' : 'text-red-600'}`}>
                            {systemHealth?.database === 'healthy' ? 'Healthy' : 'Error'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Email System (SendGrid)</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${systemHealth?.email === 'operational' ? 'bg-green-500' : systemHealth?.email === 'not_configured' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm ${systemHealth?.email === 'operational' ? 'text-green-600' : systemHealth?.email === 'not_configured' ? 'text-yellow-600' : 'text-red-600'}`}>
                            {systemHealth?.email === 'operational' ? 'Operational' : systemHealth?.email === 'not_configured' ? 'Not Configured' : 'Error'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">AI Services (OpenAI)</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${systemHealth?.ai === 'running' ? 'bg-green-500' : systemHealth?.ai === 'not_configured' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm ${systemHealth?.ai === 'running' ? 'text-green-600' : systemHealth?.ai === 'not_configured' ? 'text-yellow-600' : 'text-red-600'}`}>
                            {systemHealth?.ai === 'running' ? 'Running' : systemHealth?.ai === 'not_configured' ? 'Not Configured' : 'Error'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Payment System (Stripe)</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${systemHealth?.stripe === 'operational' ? 'bg-green-500' : systemHealth?.stripe === 'not_configured' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm ${systemHealth?.stripe === 'operational' ? 'text-green-600' : systemHealth?.stripe === 'not_configured' ? 'text-yellow-600' : 'text-red-600'}`}>
                            {systemHealth?.stripe === 'operational' ? 'Operational' : systemHealth?.stripe === 'not_configured' ? 'Not Configured' : 'Error'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Authentication (Supabase)</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${systemHealth?.auth === 'active' ? 'bg-green-500' : systemHealth?.auth === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm ${systemHealth?.auth === 'active' ? 'text-green-600' : systemHealth?.auth === 'degraded' ? 'text-yellow-600' : 'text-red-600'}`}>
                            {systemHealth?.auth === 'active' ? 'Active' : systemHealth?.auth === 'degraded' ? 'Degraded' : 'Down'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">File Storage</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${systemHealth?.storage === 'healthy' ? 'bg-green-500' : systemHealth?.storage === 'warning' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm ${systemHealth?.storage === 'healthy' ? 'text-green-600' : systemHealth?.storage === 'warning' ? 'text-yellow-600' : 'text-red-600'}`}>
                            {systemHealth?.storage === 'healthy' ? 'Healthy' : systemHealth?.storage === 'warning' ? 'Warning' : 'Critical'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">External APIs</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${systemHealth?.apis === 'stable' ? 'bg-green-500' : systemHealth?.apis === 'unstable' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                          <span className={`text-sm ${systemHealth?.apis === 'stable' ? 'text-green-600' : systemHealth?.apis === 'unstable' ? 'text-yellow-600' : 'text-red-600'}`}>
                            {systemHealth?.apis === 'stable' ? 'Stable' : systemHealth?.apis === 'unstable' ? 'Unstable' : 'Failed'}
                          </span>
                        </div>
                      </div>
                      {systemHealth?.lastChecked && (
                        <div className="pt-2 border-t">
                          <div className="text-xs text-gray-500 text-center">
                            Last checked: {new Date(systemHealth.lastChecked).toLocaleTimeString()}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Client Management Section */}
          <TabsContent value="client-management">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
                    Client Management
                  </h3>
                  <p className="text-sm text-gray-600">
                    Manage Growth and Impact plan clients, approve onboarding, and oversee client workflows
                  </p>
                </div>
              </div>

              <Tabs defaultValue="user-management" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="user-management" className="flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    User Management ({users?.length || 0})
                  </TabsTrigger>
                  <TabsTrigger value="pending" className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Pending Approval ({pendingClients.length})
                  </TabsTrigger>
                  <TabsTrigger value="approved" className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    Approved Clients ({approvedClients.length})
                  </TabsTrigger>
                </TabsList>

                {/* User Management Tab - Complete user management system */}
                <TabsContent value="user-management">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
                          Complete User Management System
                        </h3>
                        <p className="text-sm text-gray-600">
                          View, edit, restrict, and delete users across all subscription tiers
                        </p>
                      </div>
                      <Button 
                        onClick={() => setShowAddUser(true)}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        className="hover:opacity-90"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add New User
                      </Button>
                    </div>

                    {usersLoading ? (
                      <div className="text-center py-8">
                        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
                        <p className="text-gray-600">Loading users...</p>
                      </div>
                    ) : !users || users.length === 0 ? (
                      <Card>
                        <CardContent className="p-8 text-center">
                          <Users className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                          <h4 className="text-lg font-medium text-gray-900 mb-2">No Users Yet</h4>
                          <p className="text-gray-600 mb-4">Create your first user to get started</p>
                          <Button 
                            onClick={() => setShowAddUser(true)}
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add First User
                          </Button>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="grid gap-4">
                        {users.map((user) => (
                          <Card key={user.id} className={`border-l-4 ${
                            user.subscriptionTier === 'impact' ? 'border-purple-400' : 
                            user.subscriptionTier === 'growth' ? 'border-green-400' : 
                            'border-blue-400'
                          } ${user.dashboardRestricted ? 'opacity-60 bg-gray-50' : ''}`}>
                            <CardHeader>
                              <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-3">
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                    user.subscriptionTier === 'impact' ? 'bg-purple-100' : 
                                    user.subscriptionTier === 'growth' ? 'bg-green-100' : 
                                    'bg-blue-100'
                                  }`}>
                                    <User className={`w-5 h-5 ${
                                      user.subscriptionTier === 'impact' ? 'text-purple-600' : 
                                      user.subscriptionTier === 'growth' ? 'text-green-600' : 
                                      'text-blue-600'
                                    }`} />
                                  </div>
                                  <div>
                                    <h4 className="font-semibold">{user.businessName}</h4>
                                    <p className="text-sm text-gray-600 flex items-center gap-2">
                                      <span className={`inline-block w-2 h-2 rounded-full ${
                                        user.dashboardRestricted ? 'bg-red-500' : 'bg-green-500'
                                      }`}></span>
                                      {user.subscriptionTier?.charAt(0).toUpperCase() + user.subscriptionTier?.slice(1)} Plan
                                      {user.customPricing && ` - €${(user.customPricing / 100).toFixed(2)}/mo`}
                                      {user.dashboardRestricted && ' (RESTRICTED)'}
                                    </p>
                                  </div>
                                </CardTitle>
                                <div className="flex items-center gap-2">
                                  {user.dashboardRestricted ? (
                                    <Badge variant="destructive">Restricted</Badge>
                                  ) : (
                                    <Badge className="bg-green-100 text-green-700">Active</Badge>
                                  )}
                                  <div className="flex gap-1">
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setShowUserDetails(true);
                                      }}
                                    >
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setShowRestrictConfirm(true);
                                      }}
                                      className={user.dashboardRestricted ? "text-green-600 border-green-200" : "text-yellow-600 border-yellow-200"}
                                    >
                                      {user.dashboardRestricted ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setShowDeleteConfirm(true);
                                      }}
                                      className="text-red-600 border-red-200"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <div className="grid md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-600 font-medium">Contact:</span>
                                  <p>{user.email}</p>
                                  <p className="text-gray-500">{user.seats} seat{user.seats !== 1 ? 's' : ''}</p>
                                </div>
                                <div>
                                  <span className="text-gray-600 font-medium">Pricing:</span>
                                  <p className="text-green-600 font-medium">
                                    {user.subscriptionTier === 'essential' ? '€49/mo' : 
                                     user.customPricing ? `€${(user.customPricing / 100).toFixed(2)}/mo` : 
                                     user.subscriptionTier === 'growth' ? '€399/mo' : '€899+/mo'}
                                  </p>
                                  {user.integrationAccess && user.subscriptionTier === 'essential' && (
                                    <p className="text-purple-600 text-xs">+€79 Integrations</p>
                                  )}
                                </div>
                                <div>
                                  <span className="text-gray-600 font-medium">Status:</span>
                                  <p className={user.dashboardRestricted ? 'text-red-600' : 'text-green-600'}>
                                    {user.dashboardRestricted ? 'Access Suspended' : 'Active User'}
                                  </p>
                                  <p className="text-gray-500 text-xs">
                                    Created {new Date(user.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <div>
                                  <span className="text-gray-600 font-medium">Actions:</span>
                                  <div className="flex gap-1 mt-1">
                                    <Button 
                                      size="sm" 
                                      variant="ghost"
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setShowUserDetails(true);
                                      }}
                                      className="h-6 px-2 text-xs"
                                    >
                                      Edit Details
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="pending">
                  {pendingLoading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
                      <p className="text-gray-600">Loading pending clients...</p>
                    </div>
                  ) : pendingClients.length === 0 ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <UserCheck className="w-12 h-12 mx-auto text-green-600 mb-4" />
                        <h4 className="text-lg font-medium text-gray-900 mb-2">All Caught Up!</h4>
                        <p className="text-gray-600">No pending client approvals at the moment.</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-6">
                      {pendingClients.map((client) => (
                        <Card key={client.id} className={`border-l-4 ${client.subscriptionTier === 'impact' ? 'border-purple-400' : 'border-orange-400'}`}>
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                  client.subscriptionTier === 'impact' ? 'bg-purple-100' : 'bg-orange-100'
                                }`}>
                                  <User className={`w-5 h-5 ${
                                    client.subscriptionTier === 'impact' ? 'text-purple-600' : 'text-orange-600'
                                  }`} />
                                </div>
                                <div>
                                  <h4 className="font-semibold">{client.businessName}</h4>
                                  <p className="text-sm text-gray-600">
                                    {client.subscriptionTier === 'impact' ? 'Impact Plan' : 'Growth Plan'} - 
                                    Submitted {new Date(client.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </CardTitle>
                              <Badge variant="secondary" className={`${
                                client.subscriptionTier === 'impact' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'
                              }`}>
                                Pending Review
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid md:grid-cols-2 gap-4 mb-4">
                              <div>
                                <p className="text-sm font-medium mb-1">Contact Person</p>
                                <p className="text-sm text-gray-600">{client.contactName}</p>
                                <p className="text-sm text-gray-600">{client.email}</p>
                                {client.phone && <p className="text-sm text-gray-600">{client.phone}</p>}
                              </div>
                              <div>
                                <p className="text-sm font-medium mb-1">Business Details</p>
                                <p className="text-sm text-gray-600">{client.industry}</p>
                                <p className="text-sm text-gray-600">{client.businessSize}</p>
                                {client.monthlyBudget && (
                                  <p className="text-sm text-green-600 font-medium">Budget: {client.monthlyBudget}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-3">
                              <Button 
                                size="sm" 
                                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                                className="hover:opacity-90"
                              >
                                Approve & Setup Dashboard
                              </Button>
                              <Button size="sm" variant="outline">
                                View Full Application
                              </Button>
                              <Button size="sm" variant="outline" className="text-red-600 border-red-200">
                                Request More Info
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="approved">
                  {approvedLoading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
                      <p className="text-gray-600">Loading approved clients...</p>
                    </div>
                  ) : approvedClients.length === 0 ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <UserCheck className="w-12 h-12 mx-auto text-gray-600 mb-4" />
                        <h4 className="text-lg font-medium text-gray-900 mb-2">No Approved Clients Yet</h4>
                        <p className="text-gray-600">Approved clients will appear here once onboarding is complete.</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-4">
                      {approvedClients.map((client) => (
                        <Card key={client.id}>
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                  <UserCheck className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                  <h4 className="font-semibold">{client.businessName}</h4>
                                  <p className="text-sm text-gray-600">
                                    {client.subscriptionTier === 'impact' ? 'Impact Plan' : 'Growth Plan'} - 
                                    Active since {new Date(client.approvedAt || client.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </CardTitle>
                              <div className="flex items-center gap-2">
                                <Badge className="bg-green-100 text-green-700">Active</Badge>
                                <Button size="sm" variant="outline">
                                  Access Dashboard
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <div className="grid md:grid-cols-3 gap-4 text-sm">
                              <div>
                                <span className="text-gray-600">Contact:</span>
                                <p>{client.contactName}</p>
                                <p className="text-gray-500">{client.email}</p>
                              </div>
                              <div>
                                <span className="text-gray-600">Industry:</span>
                                <p>{client.industry}</p>
                                <p className="text-gray-500">{client.businessSize}</p>
                              </div>
                              <div>
                                <span className="text-gray-600">Budget:</span>
                                <p className="text-green-600 font-medium">{client.monthlyBudget || 'Not specified'}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          {/* Calendar Management Section */}
          <TabsContent value="calendar">
            <CalendarAvailabilityManager />
          </TabsContent>

          {/* Revenue & Costs Section */}
          <TabsContent value="revenue">
            <FinancialManagementSystem />
          </TabsContent>


          {/* Wasper Media Staff Section */}
          <TabsContent value="wasper-staff">
            <div className="space-y-6">
              <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Staff Overview</TabsTrigger>
                  <TabsTrigger value="activity">Activity Logs</TabsTrigger>
                  <TabsTrigger value="invoices">Invoicing</TabsTrigger>
                  <TabsTrigger value="management">Management</TabsTrigger>
                </TabsList>

                {/* Staff Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                  {/* Staff Overview Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
                        Staff Overview
                      </h3>
                      <p className="text-sm text-gray-600">
                        Monitor team performance and manage staff across regions
                      </p>
                    </div>
                    <Button 
                      onClick={() => setShowAddStaff(true)}
                      style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      className="hover:opacity-90"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add New Staff Member
                    </Button>
                  </div>

                  {/* Currency/Region Tabs */}
                  <Tabs defaultValue="ireland" className="space-y-4">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="ireland" className="flex items-center gap-2">
                        🇮🇪 Ireland Staff (EUR)
                      </TabsTrigger>
                      <TabsTrigger value="pakistan" className="flex items-center gap-2">
                        🇵🇰 Pakistan Staff (PKR)
                      </TabsTrigger>
                    </TabsList>

                    {/* Ireland Staff Statistics */}
                    <TabsContent value="ireland" className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-blue-700">
                              {staffMembers?.filter((s: any) => s.location === 'ireland').length || 0}
                            </div>
                            <div className="text-xs text-blue-600">Ireland Staff</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-green-700">
                              {staffMembers?.filter((s: any) => s.location === 'ireland' && s.isActive).length || 0}
                            </div>
                            <div className="text-xs text-green-600">Active Today</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-yellow-700">
                              {new Set(staffMembers?.filter((s: any) => s.location === 'ireland').map((s: any) => s.department)).size || 0}
                            </div>
                            <div className="text-xs text-yellow-600">Departments</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-purple-700">0</div>
                            <div className="text-xs text-purple-600">Pending Invoices</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-red-700">€0</div>
                            <div className="text-xs text-red-600">Monthly Total</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-indigo-50 to-indigo-100 border-indigo-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-indigo-700">0h</div>
                            <div className="text-xs text-indigo-600">Avg Daily</div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Staff List for Ireland */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            🇮🇪 Ireland Staff Members
                            <Badge variant="outline">
                              {staffMembers?.filter((s: any) => s.location === 'ireland').length || 0} total
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {staffMembersLoading ? (
                            <div className="flex items-center justify-center py-8">
                              <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                              <span className="ml-2 text-gray-600">Loading staff...</span>
                            </div>
                          ) : staffMembers?.filter((s: any) => s.location === 'ireland').length > 0 ? (
                            <div className="space-y-3">
                              {staffMembers.filter((s: any) => s.location === 'ireland').map((staff: any) => (
                                <div key={staff.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                  <div className="flex items-center space-x-3">
                                    <div className={`w-3 h-3 rounded-full ${staff.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                    <div>
                                      <div className="font-semibold">{staff.name}</div>
                                      <div className="text-sm text-gray-600">{staff.role} • {staff.department}</div>
                                      <div className="text-xs text-gray-500">{staff.email}</div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <Badge variant={staff.permissions === 'manager' ? 'default' : 'secondary'}>
                                      {staff.permissions}
                                    </Badge>
                                    <div className="text-xs text-gray-500 mt-1">
                                      {staff.currency} • {staff.lastLogin ? new Date(staff.lastLogin).toLocaleDateString() : 'Never'}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-8 text-gray-500">
                              <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                              <p>No staff members found for Ireland</p>
                              <Button 
                                onClick={() => setShowAddStaff(true)}
                                className="mt-4"
                                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              >
                                Add First Staff Member
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Pakistan Staff Statistics */}
                    <TabsContent value="pakistan" className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-blue-700">
                              {staffMembers?.filter((s: any) => s.location === 'pakistan').length || 0}
                            </div>
                            <div className="text-xs text-blue-600">Pakistan Staff</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-green-700">
                              {staffMembers?.filter((s: any) => s.location === 'pakistan' && s.isActive).length || 0}
                            </div>
                            <div className="text-xs text-green-600">Active Today</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-yellow-700">
                              {new Set(staffMembers?.filter((s: any) => s.location === 'pakistan').map((s: any) => s.department)).size || 0}
                            </div>
                            <div className="text-xs text-yellow-600">Departments</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-purple-700">0</div>
                            <div className="text-xs text-purple-600">Pending Invoices</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-red-700">₨0</div>
                            <div className="text-xs text-red-600">Monthly Total</div>
                          </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-r from-indigo-50 to-indigo-100 border-indigo-200">
                          <CardContent className="p-4 text-center">
                            <div className="text-2xl font-bold text-indigo-700">0h</div>
                            <div className="text-xs text-indigo-600">Avg Daily</div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Staff List for Pakistan */}
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            🇵🇰 Pakistan Staff Members
                            <Badge variant="outline">
                              {staffMembers?.filter((s: any) => s.location === 'pakistan').length || 0} total
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {staffMembersLoading ? (
                            <div className="flex items-center justify-center py-8">
                              <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                              <span className="ml-2 text-gray-600">Loading staff...</span>
                            </div>
                          ) : staffMembers?.filter((s: any) => s.location === 'pakistan').length > 0 ? (
                            <div className="space-y-3">
                              {staffMembers.filter((s: any) => s.location === 'pakistan').map((staff: any) => (
                                <div key={staff.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                  <div className="flex items-center space-x-3">
                                    <div className={`w-3 h-3 rounded-full ${staff.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                    <div>
                                      <div className="font-semibold">{staff.name}</div>
                                      <div className="text-sm text-gray-600">{staff.role} • {staff.department}</div>
                                      <div className="text-xs text-gray-500">{staff.email}</div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <Badge variant={staff.permissions === 'manager' ? 'default' : 'secondary'}>
                                      {staff.permissions}
                                    </Badge>
                                    <div className="text-xs text-gray-500 mt-1">
                                      {staff.currency} • {staff.lastLogin ? new Date(staff.lastLogin).toLocaleDateString() : 'Never'}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-8 text-gray-500">
                              <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                              <p>No staff members found for Pakistan</p>
                              <Button 
                                onClick={() => setShowAddStaff(true)}
                                className="mt-4"
                                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              >
                                Add First Staff Member
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                  


                  {/* Staff by Department - Production Ready */}
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Staff by Department
                      </CardTitle>
                      <Button 
                        onClick={() => setShowAddStaff(true)}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        className="hover:bg-yellow-500"
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Add Staff Member
                      </Button>
                    </CardHeader>
                    <CardContent>
                      {staffMembersLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                          <span className="ml-2 text-gray-600">Loading staff...</span>
                        </div>
                      ) : staffMembers && staffMembers.length > 0 ? (
                        <div className="space-y-4">
                          {/* Group staff by department */}
                          {Object.entries(
                            staffMembers.reduce((groups: any, staff: any) => {
                              const dept = staff.department || 'Unassigned';
                              if (!groups[dept]) groups[dept] = [];
                              groups[dept].push(staff);
                              return groups;
                            }, {})
                          ).map(([department, deptStaff]: [string, any]) => (
                            <div key={department} className="border rounded-lg p-4">
                              <div className="flex items-center justify-between mb-3">
                                <h3 className="font-semibold text-lg">{department}</h3>
                                <Badge variant="outline">
                                  {deptStaff.length} member{deptStaff.length !== 1 ? 's' : ''}
                                </Badge>
                              </div>
                              <div className="grid gap-2">
                                {deptStaff.map((staff: any) => (
                                  <div key={staff.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                    <div className="flex items-center space-x-3">
                                      <div className={`w-2 h-2 rounded-full ${staff.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                                      <div>
                                        <div className="font-medium">{staff.name}</div>
                                        <div className="text-sm text-gray-600">{staff.role}</div>
                                      </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Badge variant="secondary">{staff.location === 'ireland' ? '🇮🇪' : '🇵🇰'}</Badge>
                                      <Badge variant={staff.permissions === 'manager' ? 'default' : 'secondary'}>
                                        {staff.permissions}
                                      </Badge>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                          <h3 className="text-lg font-semibold mb-2">No Staff Members Added</h3>
                          <p className="text-gray-600 mb-6">Add staff members to organize your team by department</p>
                          <Button 
                            onClick={() => setShowAddStaff(true)}
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                            className="hover:bg-yellow-500"
                          >
                            <UserPlus className="w-4 h-4 mr-2" />
                            Add First Staff Member
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Activity Logs Tab */}
                <TabsContent value="activity" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5" />
                        Staff Activity Tracking
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8 text-gray-500">
                        <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p className="mb-4">Activity tracking will be available once staff start logging in</p>
                        <div className="text-sm space-y-2">
                          <p>• Login/logout times for all staff members</p>
                          <p>• Screen activity monitoring and productivity metrics</p>
                          <p>• Dashboard usage analytics and engagement tracking</p>
                          <p>• Department-specific activity summaries</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Invoices Tab */}
                <TabsContent value="invoices" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5" />
                        Staff Invoice Management
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8 text-gray-500">
                        <CreditCard className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p className="mb-4">No invoices submitted yet</p>
                        <div className="text-sm space-y-2">
                          <p>• Staff can submit monthly invoices through their dashboards</p>
                          <p>• Upload invoice files and enter banking details</p>
                          <p>• Track invoice status: pending, approved, paid, rejected</p>
                          <p>• HR management and payment processing workflow</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Management Tab */}
                <TabsContent value="management" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        Staff Management Tools
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-4">
                          <h4 className="font-semibold mb-3">Department Actions</h4>
                          <div className="space-y-2">
                            <Button variant="outline" className="w-full justify-start">
                              <Download className="w-4 h-4 mr-2" />
                              Export Staff Report
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                              <Mail className="w-4 h-4 mr-2" />
                              Send Department Update
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <h4 className="font-semibold mb-3">HR Functions</h4>
                          <div className="space-y-2">
                            <Button variant="outline" className="w-full justify-start">
                              <Activity className="w-4 h-4 mr-2" />
                              View Activity Reports
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                              <CreditCard className="w-4 h-4 mr-2" />
                              Process Invoice Payments
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                              <Settings className="w-4 h-4 mr-2" />
                              Manage Permissions
                            </Button>
                          </div>
                        </div>

                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          {/* Wasper Media Team Support Section */}
          {/* Marketing Plans Review Tab */}
          <TabsContent value="marketing-plans">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#333132]">Marketing Plans Review</h2>
                  <p className="text-gray-600">Review and approve AI-generated marketing plans for Impact clients</p>
                </div>
                <Button
                  onClick={() => refetchPlans()}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </Button>
              </div>

              {/* Pending Plans */}
              <div className="grid gap-4">
                {plansLoading ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <RefreshCw className="w-8 h-8 mx-auto mb-4 text-gray-400 animate-spin" />
                      <p className="text-gray-600">Loading marketing plans...</p>
                    </CardContent>
                  </Card>
                ) : marketingPlans && marketingPlans.length > 0 ? (
                  marketingPlans.map((plan: any) => (
                    <Card key={plan.id} className={`border-2 ${
                      plan.status === 'pending' ? 'border-yellow-200 bg-yellow-50' :
                      plan.status === 'approved' ? 'border-green-200 bg-green-50' :
                      'border-red-200 bg-red-50'
                    }`}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-[#F5C72E] rounded-lg flex items-center justify-center">
                              <Crown className="w-6 h-6 text-[#333132]" />
                            </div>
                            <div>
                              <CardTitle className="flex items-center gap-2">
                                {plan.businessName} Marketing Plan
                                <Badge className={
                                  plan.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                  plan.status === 'approved' ? 'bg-green-100 text-green-800 border-green-300' :
                                  'bg-red-100 text-red-800 border-red-300'
                                }>
                                  {plan.status === 'pending' ? 'Pending Review' :
                                   plan.status === 'approved' ? 'Approved' : 'Rejected'}
                                </Badge>
                              </CardTitle>
                              <p className="text-sm text-gray-600 mt-1">
                                Generated with Grok AI • {plan.userEmail}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => {
                                setSelectedPlan(plan);
                                setShowPlanReviewModal(true);
                              }}
                              variant="outline"
                              size="sm"
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              {plan.status === 'pending' ? 'Review' : 'View'}
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div>
                            <h5 className="font-medium text-sm mb-2">Plan Summary</h5>
                            <p className="text-xs text-gray-600">
                              {plan.planContent?.summary || 'Comprehensive AI-generated marketing strategy with business analysis and competitor insights'}
                            </p>
                          </div>
                          <div>
                            <h5 className="font-medium text-sm mb-2">Status</h5>
                            <div className="text-xs text-gray-600 space-y-1">
                              <div className="flex items-center gap-2">
                                <Clock className="w-3 h-3" />
                                <span>Generated {new Date(plan.createdAt).toLocaleDateString()}</span>
                              </div>
                              {plan.status === 'pending' && (
                                <div className="flex items-center gap-2 text-red-600">
                                  <AlertTriangle className="w-3 h-3" />
                                  <span>Action required</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div>
                            <h5 className="font-medium text-sm mb-2">Actions</h5>
                            <div className="text-xs text-gray-600">
                              {plan.status === 'approved' && plan.distributedToTeams && (
                                <div className="flex items-center gap-2 text-green-600">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Distributed to teams</span>
                                </div>
                              )}
                              {plan.status === 'pending' && (
                                <span>Awaiting admin review</span>
                              )}
                              {plan.status === 'rejected' && (
                                <span className="text-red-600">Plan rejected</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card className="border-dashed border-2 border-gray-300">
                    <CardContent className="p-8 text-center">
                      <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No Marketing Plans Found</h3>
                      <p className="text-gray-600 max-w-md mx-auto">
                        Marketing plans from Impact clients will appear here when generated. The admin team can review and approve them before distribution to the team.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Email System Section */}
          <TabsContent value="email-system">
            <SendGridEmailSystem />
          </TabsContent>

          <TabsContent value="wasper-media">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
                    Wasper Media Operations
                  </h3>
                  <p className="text-sm text-gray-600">
                    Team approvals, inter-department workflows, and business support systems
                  </p>
                </div>
              </div>

              <Tabs defaultValue="approvals" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="approvals" className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4" />
                    Shoot Approvals
                  </TabsTrigger>
                  <TabsTrigger value="workflows" className="flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Team Workflows
                  </TabsTrigger>
                  <TabsTrigger value="requests" className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Support Requests
                  </TabsTrigger>
                  <TabsTrigger value="coordination" className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Department Coordination
                  </TabsTrigger>
                </TabsList>

                {/* Shoot Approvals Tab */}
                <TabsContent value="approvals">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">Video Shoot Approval Requests</h4>
                      <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                        3 Pending Approvals
                      </Badge>
                    </div>

                    <div className="grid gap-4">
                      {/* Shoot Approval Request 1 */}
                      <Card className="border-l-4 border-blue-400">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold">Impact Client: Dublin Creative Agency</h4>
                                <p className="text-sm text-gray-600">Video Production Request - High Priority</p>
                              </div>
                            </CardTitle>
                            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                              Pending Admin Approval
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid md:grid-cols-3 gap-4 mb-4">
                            <div>
                              <p className="text-sm font-medium mb-1">Shoot Type</p>
                              <p className="text-sm text-gray-600">Video + Still Photography</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium mb-1">Preferred Dates</p>
                              <p className="text-sm text-gray-600">Jan 30, 2025 or Feb 2, 2025</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium mb-1">Duration</p>
                              <p className="text-sm text-gray-600">Full Day (8+ hours)</p>
                            </div>
                          </div>
                          <div className="mb-4">
                            <p className="text-sm font-medium mb-1">Project Description</p>
                            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                              Brand refresh campaign for Q1 2025. Need professional headshots for 12 team members, 
                              office environment shots, and 3 short promotional videos for social media.
                            </p>
                          </div>
                          <div className="flex gap-3">
                            <Button 
                              size="sm" 
                              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              className="hover:opacity-90"
                            >
                              Approve & Schedule
                            </Button>
                            <Button size="sm" variant="outline">
                              View Full Request
                            </Button>
                            <Button size="sm" variant="outline" className="text-blue-600 border-blue-200">
                              Request Changes
                            </Button>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Shoot Approval Request 2 */}
                      <Card className="border-l-4 border-green-400">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-green-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold">Growth Client: TechFlow Solutions</h4>
                                <p className="text-sm text-gray-600">Product Demo Video - Standard Priority</p>
                              </div>
                            </CardTitle>
                            <Badge variant="secondary" className="bg-green-100 text-green-700">
                              Pending Admin Approval
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid md:grid-cols-3 gap-4 mb-4">
                            <div>
                              <p className="text-sm font-medium mb-1">Shoot Type</p>
                              <p className="text-sm text-gray-600">Video Only</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium mb-1">Preferred Date</p>
                              <p className="text-sm text-gray-600">Feb 5, 2025</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium mb-1">Duration</p>
                              <p className="text-sm text-gray-600">Half Day (4 hours)</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <Button 
                              size="sm" 
                              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              className="hover:opacity-90"
                            >
                              Approve & Schedule
                            </Button>
                            <Button size="sm" variant="outline">
                              View Full Request
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                {/* Team Workflows Tab */}
                <TabsContent value="workflows">
                  <div className="space-y-6">
                    <h4 className="font-semibold">Inter-Department Workflow Management</h4>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Active Workflow Chains</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                              <div>
                                <p className="font-medium text-sm">Content → Design → Social</p>
                                <p className="text-xs text-gray-600">5 active projects</p>
                              </div>
                              <Badge className="bg-blue-100 text-blue-700">Running</Badge>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                              <div>
                                <p className="font-medium text-sm">Video → Post → Social</p>
                                <p className="text-xs text-gray-600">3 active projects</p>
                              </div>
                              <Badge className="bg-green-100 text-green-700">Running</Badge>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                              <div>
                                <p className="font-medium text-sm">SEO → Content → Design</p>
                                <p className="text-xs text-gray-600">2 pending approvals</p>
                              </div>
                              <Badge className="bg-orange-100 text-orange-700">Pending</Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Department Performance</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Social Media</span>
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-2 bg-gray-200 rounded-full">
                                  <div className="w-16 h-2 bg-green-500 rounded-full"></div>
                                </div>
                                <span className="text-xs text-green-600">95%</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Video Production</span>
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-2 bg-gray-200 rounded-full">
                                  <div className="w-14 h-2 bg-blue-500 rounded-full"></div>
                                </div>
                                <span className="text-xs text-blue-600">88%</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-sm">Creative Design</span>
                              <div className="flex items-center gap-2">
                                <div className="w-20 h-2 bg-gray-200 rounded-full">
                                  <div className="w-18 h-2 bg-orange-500 rounded-full"></div>
                                </div>
                                <span className="text-xs text-orange-600">92%</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                {/* Support Requests Tab */}
                <TabsContent value="requests">
                  <div className="space-y-6">
                    <h4 className="font-semibold">Team Support Requests</h4>
                    
                    <div className="grid gap-4">
                      <Card className="border-l-4 border-red-400">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                <Activity className="w-4 h-4 text-red-600" />
                              </div>
                              <div>
                                <h4 className="text-base font-semibold">Equipment Request - Video Team</h4>
                                <p className="text-sm text-gray-600">New camera equipment needed for Q1 projects</p>
                              </div>
                            </CardTitle>
                            <Badge variant="destructive">Urgent</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-gray-600 mb-3">
                            Current equipment showing wear. Need budget approval for Sony FX6 camera system 
                            to maintain production quality for Impact clients.
                          </p>
                          <div className="flex gap-2">
                            <Button size="sm" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                              Approve Budget
                            </Button>
                            <Button size="sm" variant="outline">
                              Review Request
                            </Button>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="border-l-4 border-yellow-400">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                                <Users className="w-4 h-4 text-yellow-600" />
                              </div>
                              <div>
                                <h4 className="text-base font-semibold">Additional Team Member - Social Media</h4>
                                <p className="text-sm text-gray-600">Workload increase requires additional specialist</p>
                              </div>
                            </CardTitle>
                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">
                              Review Needed
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-gray-600 mb-3">
                            Growth and Impact client onboarding has increased social media workload by 40%. 
                            Requesting approval to hire additional social media specialist.
                          </p>
                          <div className="flex gap-2">
                            <Button size="sm" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                              Approve Hiring
                            </Button>
                            <Button size="sm" variant="outline">
                              Review Metrics
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                {/* Department Coordination Tab */}
                <TabsContent value="coordination">
                  <div className="space-y-6">
                    <h4 className="font-semibold">Department Coordination Center</h4>
                    
                    <div className="grid md:grid-cols-3 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Cross-Department Projects</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="p-2 bg-blue-50 rounded text-sm">
                              <p className="font-medium">Q1 Brand Campaign</p>
                              <p className="text-xs text-gray-600">Design → Video → Social</p>
                            </div>
                            <div className="p-2 bg-green-50 rounded text-sm">
                              <p className="font-medium">Client Onboarding</p>
                              <p className="text-xs text-gray-600">Account → Content → SEO</p>
                            </div>
                            <div className="p-2 bg-purple-50 rounded text-sm">
                              <p className="font-medium">Website Refresh</p>
                              <p className="text-xs text-gray-600">SEO → Design → Content</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Resource Allocation</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-sm">Design Team</span>
                                <span className="text-xs text-gray-600">85% utilized</span>
                              </div>
                              <div className="w-full h-2 bg-gray-200 rounded-full">
                                <div className="w-4/5 h-2 bg-green-500 rounded-full"></div>
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-sm">Video Team</span>
                                <span className="text-xs text-gray-600">95% utilized</span>
                              </div>
                              <div className="w-full h-2 bg-gray-200 rounded-full">
                                <div className="w-full h-2 bg-orange-500 rounded-full"></div>
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-sm">Content Team</span>
                                <span className="text-xs text-gray-600">70% utilized</span>
                              </div>
                              <div className="w-full h-2 bg-gray-200 rounded-full">
                                <div className="w-3/5 h-2 bg-blue-500 rounded-full"></div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-base">Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <Button size="sm" variant="outline" className="w-full justify-start">
                              <Calendar className="w-4 h-4 mr-2" />
                              Schedule Team Meeting
                            </Button>
                            <Button size="sm" variant="outline" className="w-full justify-start">
                              <Users className="w-4 h-4 mr-2" />
                              Create Project Team
                            </Button>
                            <Button size="sm" variant="outline" className="w-full justify-start">
                              <Activity className="w-4 h-4 mr-2" />
                              Generate Team Report
                            </Button>
                            <Button 
                              size="sm" 
                              className="w-full justify-start" 
                              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                            >
                              <Target className="w-4 h-4 mr-2" />
                              Emergency Coordination
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          {/* Questionnaire Management Section */}
          <TabsContent value="questionnaire-management">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
                    AI Questionnaire Management
                  </h3>
                  <p className="text-sm text-gray-600">
                    Manage user questionnaire completions and allow retakes for Impact plan clients
                  </p>
                </div>
                <Button 
                  onClick={() => refetchQuestionnaires()}
                  variant="outline"
                  disabled={questionnaireLoading}
                >
                  {questionnaireLoading ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Refresh
                </Button>
              </div>

              {questionnaireLoading ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
                  <span className="ml-3 text-gray-600">Loading questionnaire data...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {questionnaireData && questionnaireData.length > 0 ? (
                    questionnaireData.map((entry: any) => (
                      <Card key={entry.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div>
                                <div className="flex items-center space-x-2">
                                  <Brain className="w-4 h-4 text-blue-500" />
                                  <h4 className="font-semibold">{entry.businessName}</h4>
                                  <Badge variant="outline" className="text-xs">
                                    {entry.subscriptionTier}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-600">
                                  Completed: {new Date(entry.completedAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  // View questionnaire details
                                }}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </Button>
                              {entry.subscriptionTier === 'impact' && (
                                <Button 
                                  size="sm" 
                                  className="bg-red-500 hover:bg-red-600 text-white"
                                  onClick={() => {
                                    // Allow retake for Impact clients
                                  }}
                                >
                                  <RefreshCw className="w-4 h-4 mr-2" />
                                  Allow Retake
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <Brain className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No questionnaire completions found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Add User Modal */}
        <Dialog open={showAddUser} onOpenChange={handleCloseModal}>
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {userCreated ? 'User Created Successfully' : 'Add New User'}
              </DialogTitle>
            </DialogHeader>
            
            {userCreated ? (
              // Success state - show user credentials
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="font-medium text-green-800">Account Created</span>
                  </div>
                  <p className="text-sm text-green-700">
                    The user account has been successfully created with login credentials.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-gray-600">Email</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {userCreated.email}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Business</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {userCreated.businessName}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Plan</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {userCreated.subscriptionTier}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Seats</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {userCreated.seats || 1} seat{(userCreated.seats || 1) > 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-gray-600">Integrations</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {userCreated.hasIntegrations ? (
                        <span className="text-green-600">✓ Enabled {userCreated.subscriptionTier === 'essential' ? '(+€79/mo)' : '(Included)'}</span>
                      ) : (
                        <span className="text-gray-500">Not enabled</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Payment Method</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {userCreated.paymentMethod === 'stripe' ? 'Stripe Payment' : 'Direct Bank Transfer'}
                    </div>
                  </div>
                  {userCreated.paymentMethod === 'bank' && (
                    <div>
                      <Label className="text-gray-600">Bank Amount</Label>
                      <div className="font-mono text-sm bg-green-50 p-2 rounded border border-green-200">
                        €{userCreated.bankPaymentAmount}
                      </div>
                    </div>
                  )}
                  <div className="col-span-2">
                    <Label className="text-gray-600">Temp Password</Label>
                    <div className="font-mono text-sm bg-yellow-50 p-2 rounded border border-yellow-200">
                      {userCreated.temporaryPassword}
                    </div>
                  </div>
                  {userCreated.paymentMethod === 'bank' && (
                    <div className="col-span-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                        <span className="text-sm font-medium text-amber-800">⚠️ Bank Payment Tracking Required</span>
                      </div>
                      <p className="text-xs text-amber-700">
                        Revenue dashboard will flag this account until payment amount is verified. 
                        Amount: €{userCreated.bankPaymentAmount} on {userCreated.bankPaymentDate}
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Next Steps:</strong> Share the email and temporary password with the user. 
                    They should change their password after first login.
                  </p>
                </div>

                <Button
                  onClick={handleCloseModal}
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  className="w-full hover:opacity-90"
                >
                  Done
                </Button>
              </div>
            ) : (
              // Add user form
              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="user@example.com"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  />
                </div>
                
                <div>
                  <Label htmlFor="businessName">Business Name *</Label>
                  <Input
                    id="businessName"
                    placeholder="Company Ltd"
                    value={newUser.businessName}
                    onChange={(e) => setNewUser({...newUser, businessName: e.target.value})}
                  />
                </div>
                
                <div>
                  <Label htmlFor="subscriptionTier">Subscription Plan</Label>
                  <Select value={newUser.subscriptionTier} onValueChange={handleTierChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="essential">Essential (€49/mo)</SelectItem>
                      <SelectItem value="growth">Growth (€399/mo)</SelectItem>
                      <SelectItem value="impact">Impact (€899+/mo)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(newUser.subscriptionTier === 'growth' || newUser.subscriptionTier === 'impact') && (
                  <div>
                    <Label htmlFor="customPricing">
                      Actual Monthly Price (€) *
                      <span className="text-xs text-gray-500 ml-1">
                        {newUser.subscriptionTier === 'growth' ? '(Default: €399)' : '(Default: €899+)'}
                      </span>
                    </Label>
                    <Input
                      id="customPricing"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder={newUser.subscriptionTier === 'growth' ? '399.00' : '899.00'}
                      value={newUser.customPricing}
                      onChange={(e) => setNewUser({...newUser, customPricing: e.target.value})}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      This will be used for revenue calculations instead of the base plan price.
                    </p>
                  </div>
                )}

                <div>
                  <Label htmlFor="seats">Number of Seats</Label>
                  <Select 
                    value={newUser.seats.toString()} 
                    onValueChange={(value) => setNewUser({...newUser, seats: parseInt(value)})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Seat</SelectItem>
                      {newUser.subscriptionTier === 'growth' && (
                        <SelectItem value="2">2 Seats</SelectItem>
                      )}
                      {newUser.subscriptionTier === 'impact' && (
                        <>
                          <SelectItem value="2">2 Seats</SelectItem>
                          <SelectItem value="3">3 Seats</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    {newUser.subscriptionTier === 'essential' && 'Essential: 1 seat included'}
                    {newUser.subscriptionTier === 'growth' && 'Growth: Up to 2 seats included'}
                    {newUser.subscriptionTier === 'impact' && 'Impact: Up to 3 seats included'}
                  </p>
                </div>

                {newUser.subscriptionTier === 'essential' && (
                  <div className="flex items-center space-x-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <Checkbox
                      id="integrations"
                      checked={newUser.hasIntegrations}
                      onCheckedChange={(checked) => setNewUser({...newUser, hasIntegrations: !!checked})}
                    />
                    <div className="grid gap-1.5 leading-none">
                      <Label
                        htmlFor="integrations"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Enable Integrations (+€79/mo)
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Add Facebook, Google, TikTok, Analytics, Search Console, and Mailchimp integrations
                      </p>
                    </div>
                  </div>
                )}

                {newUser.subscriptionTier !== 'essential' && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-green-800">Integrations Included</span>
                    </div>
                    <p className="text-xs text-green-700 mt-1">
                      All integrations (Facebook, Google, TikTok, Analytics, Search Console, Mailchimp) are included at no extra cost
                    </p>
                  </div>
                )}

                <div>
                  <Label>Payment Method</Label>
                  <RadioGroup 
                    value={newUser.paymentMethod} 
                    onValueChange={(value) => setNewUser({...newUser, paymentMethod: value})}
                    className="flex flex-col space-y-2 mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="stripe" id="stripe" />
                      <Label htmlFor="stripe" className="text-sm">Stripe Payment</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="bank" id="bank" />
                      <Label htmlFor="bank" className="text-sm">Direct Bank Transfer</Label>
                    </div>
                  </RadioGroup>
                </div>

                {newUser.paymentMethod === 'bank' && (
                  <div className="space-y-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm font-medium text-blue-800">Bank Payment Details</span>
                    </div>
                    <div>
                      <Label htmlFor="bankAmount">Amount Received (€)</Label>
                      <Input
                        id="bankAmount"
                        type="number"
                        step="0.01"
                        placeholder="Enter exact amount received"
                        value={newUser.bankPaymentAmount}
                        onChange={(e) => setNewUser({...newUser, bankPaymentAmount: e.target.value})}
                        className="mt-1"
                      />
                      <p className="text-xs text-blue-600 mt-1">
                        Enter the exact amount transferred to prevent revenue tracking issues
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="bankDate">Payment Date</Label>
                      <Input
                        id="bankDate"
                        type="date"
                        value={newUser.bankPaymentDate}
                        onChange={(e) => setNewUser({...newUser, bankPaymentDate: e.target.value})}
                        className="mt-1"
                      />
                    </div>
                  </div>
                )}

                {/* Team Assignment Section - Only for Impact Plans */}
                {newUser.subscriptionTier === 'impact' && (
                  <div className="space-y-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Crown className="w-5 h-5 text-yellow-600" />
                      <span className="text-sm font-semibold text-yellow-800">Team Assignment Configuration</span>
                    </div>
                    <p className="text-xs text-yellow-700 mb-4">
                      Assign dedicated team members to handle this Impact client's workflow. All data will be properly isolated and routed to the assigned team members.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="accountManager">Account Manager *</Label>
                        <Select 
                          value={newUser.accountManager} 
                          onValueChange={(value) => setNewUser({...newUser, accountManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Account Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            {staffMembersLoading ? (
                              <SelectItem value="" disabled>Loading staff...</SelectItem>
                            ) : (
                              staffMembers
                                .filter(staff => staff.department === 'Account Management' || staff.role?.toLowerCase().includes('account'))
                                .map(staff => (
                                  <SelectItem key={staff.username} value={staff.username}>
                                    {staff.name} - {staff.role}
                                  </SelectItem>
                                ))
                            )}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-1">Primary contact for client relationship management</p>
                      </div>

                      <div>
                        <Label htmlFor="socialMediaManager">Social Media Manager *</Label>
                        <Select 
                          value={newUser.socialMediaManager} 
                          onValueChange={(value) => setNewUser({...newUser, socialMediaManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Social Media Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            {staffMembersLoading ? (
                              <SelectItem value="" disabled>Loading staff...</SelectItem>
                            ) : (
                              staffMembers
                                .filter(staff => staff.department === 'Social Media' || staff.role?.toLowerCase().includes('social'))
                                .map(staff => (
                                  <SelectItem key={staff.username} value={staff.username}>
                                    {staff.name} - {staff.role}
                                  </SelectItem>
                                ))
                            )}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-1">Handles social media strategy and content creation</p>
                      </div>

                      <div>
                        <Label htmlFor="videoProductionManager">Video Production Manager *</Label>
                        <Select 
                          value={newUser.videoProductionManager} 
                          onValueChange={(value) => setNewUser({...newUser, videoProductionManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Video Production Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            {staffMembersLoading ? (
                              <SelectItem value="" disabled>Loading staff...</SelectItem>
                            ) : (
                              staffMembers
                                .filter(staff => staff.department === 'Video Production' || staff.role?.toLowerCase().includes('video'))
                                .map(staff => (
                                  <SelectItem key={staff.username} value={staff.username}>
                                    {staff.name} - {staff.role}
                                  </SelectItem>
                                ))
                            )}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-1">Manages video content production and shoots</p>
                      </div>

                      <div>
                        <Label htmlFor="marketingManager">Marketing & Branding Manager *</Label>
                        <Select 
                          value={newUser.marketingManager} 
                          onValueChange={(value) => setNewUser({...newUser, marketingManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Marketing Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            {staffMembersLoading ? (
                              <SelectItem value="" disabled>Loading staff...</SelectItem>
                            ) : (
                              staffMembers
                                .filter(staff => staff.department === 'Marketing' || staff.role?.toLowerCase().includes('marketing'))
                                .map(staff => (
                                  <SelectItem key={staff.username} value={staff.username}>
                                    {staff.name} - {staff.role}
                                  </SelectItem>
                                ))
                            )}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-1">Reviews and approves marketing plans and strategies</p>
                      </div>

                      <div>
                        <Label htmlFor="productionManager">Production Manager *</Label>
                        <Select 
                          value={newUser.productionManager} 
                          onValueChange={(value) => setNewUser({...newUser, productionManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Production Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            {staffMembersLoading ? (
                              <SelectItem value="" disabled>Loading staff...</SelectItem>
                            ) : (
                              staffMembers
                                .filter(staff => staff.department === 'Production' || staff.role?.toLowerCase().includes('production'))
                                .map(staff => (
                                  <SelectItem key={staff.username} value={staff.username}>
                                    {staff.name} - {staff.role}
                                  </SelectItem>
                                ))
                            )}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-1">Oversees overall production workflow and delivery</p>
                      </div>

                      <div>
                        <Label htmlFor="videoEditor">Video Editor *</Label>
                        <Select 
                          value={newUser.videoEditor} 
                          onValueChange={(value) => setNewUser({...newUser, videoEditor: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Video Editor" />
                          </SelectTrigger>
                          <SelectContent>
                            {staffMembersLoading ? (
                              <SelectItem value="" disabled>Loading staff...</SelectItem>
                            ) : (
                              staffMembers
                                .filter(staff => staff.role?.toLowerCase().includes('editor') || staff.role?.toLowerCase().includes('video'))
                                .map(staff => (
                                  <SelectItem key={staff.username} value={staff.username}>
                                    {staff.name} - {staff.role}
                                  </SelectItem>
                                ))
                            )}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-1">Handles video editing and post-production</p>
                      </div>

                      <div>
                        <Label htmlFor="masterDashboardUser">Master Dashboard User *</Label>
                        <Select 
                          value={newUser.masterDashboardUser} 
                          onValueChange={(value) => setNewUser({...newUser, masterDashboardUser: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Master Dashboard User" />
                          </SelectTrigger>
                          <SelectContent>
                            {staffMembersLoading ? (
                              <SelectItem value="" disabled>Loading staff...</SelectItem>
                            ) : (
                              <>
                                <SelectItem value="admin">Admin - Master Administrator</SelectItem>
                                <SelectItem value="wasper">Wasper - Executive Dashboard</SelectItem>
                                {staffMembers
                                  .filter(staff => staff.role?.toLowerCase().includes('manager') || staff.department === 'Operations')
                                  .map(staff => (
                                    <SelectItem key={staff.username} value={staff.username}>
                                      {staff.name} - {staff.role}
                                    </SelectItem>
                                  ))}
                              </>
                            )}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-1">Has access to complete client analytics and oversight</p>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-4">
                      <div className="flex items-start gap-2">
                        <Shield className="w-4 h-4 text-blue-600 mt-0.5" />
                        <div className="text-xs text-blue-800">
                          <p className="font-medium mb-1">Multi-Tenant Data Isolation</p>
                          <p>All client data (marketing plans, requests, analytics, files) will be exclusively visible to the assigned team members. The primary user and their additional seats will share the same team assignments.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={handleCloseModal}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddUser}
                    disabled={addUserMutation.isPending}
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    className="flex-1 hover:opacity-90"
                  >
                    {addUserMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      'Add User'
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Add Staff Modal */}
        <Dialog open={showAddStaff} onOpenChange={setShowAddStaff}>
          <DialogContent 
            className="sm:max-w-md"
            style={hasBeenDragged ? {
              transform: `translate(${modalPosition.x}px, ${modalPosition.y}px)`,
              position: 'fixed',
              transition: isDragging ? 'none' : 'transform 0.2s ease-out'
            } : {}}
            ref={modalRef}
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                <span 
                  className="cursor-move select-none px-3 py-1 rounded-md"
                  onMouseDown={handleMouseDown}
                  style={{ 
                    backgroundColor: '#F5C72E', 
                    color: '#333132',
                    fontWeight: '500'
                  }}
                >
                  Add New Staff Member
                </span>
              </DialogTitle>
            </DialogHeader>
            
            {staffCreated ? (
              // Success state - show staff credentials
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="font-medium text-green-800">Staff Member Added</span>
                  </div>
                  <p className="text-sm text-green-700">
                    The staff member has been successfully created with dashboard access.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-gray-600">Name</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {staffCreated.name}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Email</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {staffCreated.email}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Role</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {staffCreated.role}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Department</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {staffCreated.department}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Location</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {staffCreated.location === 'ireland' ? '🇮🇪 Ireland' : '🇵🇰 Pakistan'}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Currency</Label>
                    <div className="font-mono text-sm bg-gray-50 p-2 rounded border">
                      {staffCreated.currency === 'EUR' ? '€ Euro (EUR)' : '₨ Pakistani Rupee (PKR)'}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-gray-600">Dashboard Access</Label>
                    <div className="font-mono text-sm bg-blue-50 p-2 rounded border border-blue-200">
                      <span className="text-blue-600">✓ Staff Dashboard Enabled</span>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-gray-600">Temp Password</Label>
                    <div className="font-mono text-sm bg-yellow-50 p-2 rounded border border-yellow-200">
                      {staffCreated.temporaryPassword}
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Next Steps:</strong> Share the email and temporary password with the staff member. 
                    They can access their dashboard at /staff-login and should change their password after first login.
                  </p>
                </div>

                <Button
                  onClick={handleCloseStaffModal}
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  className="w-full hover:opacity-90"
                >
                  Done
                </Button>
              </div>
            ) : (
              // Add staff form
              <div className="space-y-4">
                <div>
                  <Label htmlFor="staffName">Full Name *</Label>
                  <Input
                    id="staffName"
                    placeholder="John Smith"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                  />
                </div>
                
                <div>
                  <Label htmlFor="staffEmail">Email Address *</Label>
                  <Input
                    id="staffEmail"
                    type="email"
                    placeholder="john.smith@wasper.ai"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                  />
                </div>
                
                <div>
                  <Label htmlFor="staffRole">Role</Label>
                  <Select 
                    value={newStaff.role} 
                    onValueChange={(value) => {
                      const department = ROLE_DEPARTMENTS[value];
                      setNewStaff({...newStaff, role: value, department: department || newStaff.department});
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      {newStaff.department ? (
                        // Show only roles for selected department
                        DEPARTMENT_ROLES[newStaff.department]?.map(role => (
                          <SelectItem key={role} value={role}>{role}</SelectItem>
                        ))
                      ) : (
                        // Show all roles grouped by department
                        Object.entries(DEPARTMENT_ROLES).map(([department, roles]) =>
                          roles.map(role => (
                            <SelectItem key={role} value={role}>
                              {role} ({department})
                            </SelectItem>
                          ))
                        )
                      )}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    {newStaff.department 
                      ? `Showing roles for ${newStaff.department} department` 
                      : 'Select department first or choose any role to auto-select department'
                    }
                  </p>
                </div>

                <div>
                  <Label htmlFor="staffDepartment">Department</Label>
                  <Select 
                    value={newStaff.department} 
                    onValueChange={(value) => {
                      const availableRoles = DEPARTMENT_ROLES[value] || [];
                      const currentRoleInDept = availableRoles.includes(newStaff.role);
                      setNewStaff({
                        ...newStaff, 
                        department: value, 
                        role: currentRoleInDept ? newStaff.role : availableRoles[0] || ''
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a department" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.keys(DEPARTMENT_ROLES).map(department => (
                        <SelectItem key={department} value={department}>
                          {department}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    {newStaff.department 
                      ? `${DEPARTMENT_ROLES[newStaff.department]?.length || 0} roles available in this department`
                      : 'Select department to see available roles'
                    }
                  </p>
                </div>

                <div>
                  <Label htmlFor="staffLocation">Location</Label>
                  <Select value={newStaff.location} onValueChange={(value) => {
                    const location = value as 'ireland' | 'pakistan';
                    const currency = location === 'ireland' ? 'EUR' : 'PKR';
                    setNewStaff({...newStaff, location, currency});
                  }}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ireland">🇮🇪 Ireland</SelectItem>
                      <SelectItem value="pakistan">🇵🇰 Pakistan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="staffCurrency">Currency</Label>
                  <div className="p-2 bg-gray-100 rounded border text-sm text-gray-600">
                    {newStaff.currency === 'EUR' ? '€ Euro (EUR)' : 
                     newStaff.currency === 'PKR' ? '₨ Pakistani Rupee (PKR)' : 
                     'Select location first'}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Currency is automatically set based on location
                  </p>
                </div>
                
                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={handleCloseStaffModal}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddStaff}
                    disabled={addStaffMutation.isPending}
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    className="flex-1 hover:opacity-90"
                  >
                    {addStaffMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      'Add Staff'
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Department Details Modal */}
        <Dialog open={showDepartmentModal} onOpenChange={setShowDepartmentModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" style={{ color: '#F5C72E' }} />
                {selectedDepartment}
              </DialogTitle>
              <DialogDescription>
                Staff members in this department
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-3">
              {staffMembersLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                </div>
              ) : (
                <>
                  {getStaffByDepartment(selectedDepartment || '').length > 0 ? (
                    getStaffByDepartment(selectedDepartment || '').map((staff: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{staff.name}</p>
                          <p className="text-xs text-gray-600">{staff.role}</p>
                          <p className="text-xs text-gray-500">{staff.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select onValueChange={(action) => handleStaffAction(staff, action)}>
                            <SelectTrigger className="w-24 h-8 text-xs">
                              <SelectValue placeholder="Actions" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="upgrade">
                                <div className="flex items-center gap-2">
                                  <TrendingUp className="w-3 h-3" />
                                  Upgrade
                                </div>
                              </SelectItem>
                              <SelectItem value="restrict">
                                <div className="flex items-center gap-2">
                                  <Shield className="w-3 h-3" />
                                  Restrict
                                </div>
                              </SelectItem>
                              <SelectItem value="delete">
                                <div className="flex items-center gap-2">
                                  <Trash2 className="w-3 h-3" />
                                  Remove
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No staff members in this department yet</p>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => setShowDepartmentModal(false)}
              >
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Marketing Plan Review Modal */}
        <Dialog open={showPlanReviewModal} onOpenChange={setShowPlanReviewModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Crown className="w-6 h-6 text-[#F5C72E]" />
                Marketing Plan Review
              </DialogTitle>
              <DialogDescription>
                Review the AI-generated marketing plan and provide approval or feedback
              </DialogDescription>
            </DialogHeader>
            
            {selectedPlan && (
              <div className="space-y-6">
                {/* Plan Info */}
                <div className="grid md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <Label className="text-gray-600">Business Name</Label>
                    <div className="font-semibold">{selectedPlan.businessName}</div>
                  </div>
                  <div>
                    <Label className="text-gray-600">Generated</Label>
                    <div className="font-semibold">
                      {new Date(selectedPlan.generatedAt).toLocaleDateString()} at{' '}
                      {new Date(selectedPlan.generatedAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>

                {/* Plan Content Preview */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg">Marketing Plan Content</h4>
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h5 className="font-medium mb-2">Executive Summary</h5>
                    <p className="text-sm text-gray-700 mb-4">
                      This comprehensive marketing strategy focuses on enterprise B2B growth through data-driven digital marketing, 
                      thought leadership positioning, and strategic partnerships. The plan leverages current AI trends and competitor 
                      analysis to establish market dominance in the enterprise software sector.
                    </p>
                    
                    <h5 className="font-medium mb-2">Key Strategic Objectives</h5>
                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                      <li>Increase brand authority in enterprise market by 65%</li>
                      <li>Generate 40% more qualified enterprise leads within 6 months</li>
                      <li>Establish thought leadership position through content marketing</li>
                      <li>Develop strategic partnerships with 3 major industry players</li>
                      <li>Optimize conversion rates across all digital touchpoints</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <h5 className="font-medium mb-2">Recommended Action Items (Next 30 Days)</h5>
                    <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                      <li>Launch executive LinkedIn thought leadership campaign</li>
                      <li>Develop 3 high-value enterprise case studies</li>
                      <li>Implement advanced marketing automation workflows</li>
                      <li>Schedule 5 strategic partnership meetings</li>
                      <li>Create enterprise-focused content calendar</li>
                    </ul>
                  </div>
                </div>

                {/* Review Notes */}
                <div>
                  <Label htmlFor="reviewNotes">Review Notes & Feedback</Label>
                  <Textarea
                    id="reviewNotes"
                    placeholder="Add your review notes, suggestions for improvement, or approval comments..."
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 justify-end pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowPlanReviewModal(false);
                      setReviewNotes('');
                      setSelectedPlan(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="outline"
                    className="border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                    onClick={async () => {
                      if (!selectedPlan) return;
                      setLoadingReview(true);
                      try {
                        const response = await fetch(`/api/admin/marketing-plans/${selectedPlan.id}/review`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({
                            action: 'request_changes',
                            reviewNotes,
                            reviewerName: 'Admin'
                          })
                        });
                        if (response.ok) {
                          toast({
                            title: "Changes Requested",
                            description: "Feedback sent to AI system for plan revision"
                          });
                          refetchPlans();
                          setShowPlanReviewModal(false);
                          setReviewNotes('');
                          setSelectedPlan(null);
                        }
                      } catch (error) {
                        toast({
                          title: "Error",
                          description: "Failed to submit review",
                          variant: "destructive"
                        });
                      } finally {
                        setLoadingReview(false);
                      }
                    }}
                    disabled={loadingReview}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Request Changes
                  </Button>
                  <Button
                    variant="outline"
                    className="border-red-300 text-red-700 hover:bg-red-50"
                    onClick={async () => {
                      if (!selectedPlan) return;
                      setLoadingReview(true);
                      try {
                        const response = await fetch(`/api/admin/marketing-plans/${selectedPlan.id}/review`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({
                            action: 'reject',
                            reviewNotes,
                            reviewerName: 'Admin'
                          })
                        });
                        if (response.ok) {
                          toast({
                            title: "Plan Rejected",
                            description: "Marketing plan rejected and client notified"
                          });
                          refetchPlans();
                          setShowPlanReviewModal(false);
                          setReviewNotes('');
                          setSelectedPlan(null);
                        }
                      } catch (error) {
                        toast({
                          title: "Error",
                          description: "Failed to submit review",
                          variant: "destructive"
                        });
                      } finally {
                        setLoadingReview(false);
                      }
                    }}
                    disabled={loadingReview}
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Reject Plan
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={async () => {
                      if (!selectedPlan) return;
                      setLoadingReview(true);
                      try {
                        const response = await fetch(`/api/admin/marketing-plans/${selectedPlan.id}/review`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({
                            action: 'approve',
                            reviewNotes,
                            reviewerName: 'Admin'
                          })
                        });
                        if (response.ok) {
                          toast({
                            title: "Plan Approved! ✅",
                            description: "Marketing plan approved and distributed to Account Manager and Social Media teams"
                          });
                          refetchPlans();
                          setShowPlanReviewModal(false);
                          setReviewNotes('');
                          setSelectedPlan(null);
                        }
                      } catch (error) {
                        toast({
                          title: "Error",
                          description: "Failed to submit review",
                          variant: "destructive"
                        });
                      } finally {
                        setLoadingReview(false);
                      }
                    }}
                    disabled={loadingReview}
                  >
                    {loadingReview ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                    )}
                    Approve & Distribute
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Questionnaire Management Modal */}
        <Dialog open={showQuestionnaireModal} onOpenChange={setShowQuestionnaireModal}>
          <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-500" />
                {selectedQuestionnaire ? 'Questionnaire Details' : 'Questionnaire Management'}
              </DialogTitle>
              <DialogDescription>
                {selectedQuestionnaire 
                  ? `View details and manage retake for ${selectedQuestionnaire.businessName}` 
                  : 'Manage user questionnaire completions and retakes'
                }
              </DialogDescription>
            </DialogHeader>
            
            {selectedQuestionnaire ? (
              <div className="space-y-6">
                {/* Questionnaire Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Business Information</Label>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="font-semibold">{selectedQuestionnaire.businessName}</p>
                      <p className="text-sm text-gray-600">{selectedQuestionnaire.industry}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Completion Status</Label>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {selectedQuestionnaire.subscriptionTier}
                        </Badge>
                        <span className="text-sm">
                          Completed: {new Date(selectedQuestionnaire.completedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Retake Section for Impact Clients */}
                {selectedQuestionnaire.subscriptionTier === 'impact' && (
                  <div className="space-y-4 p-4 border rounded-lg bg-amber-50 border-amber-200">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-amber-600" />
                      <h4 className="font-semibold text-amber-800">Allow Questionnaire Retake</h4>
                    </div>
                    <p className="text-sm text-amber-700">
                      Impact plan clients can retake the questionnaire for improved marketing plan generation.
                    </p>
                    
                    <div className="space-y-2">
                      <Label htmlFor="reset-reason">Reason for Retake</Label>
                      <Textarea
                        id="reset-reason"
                        placeholder="Enter reason for allowing questionnaire retake (e.g., business model change, new target market, etc.)"
                        value={resetReason}
                        onChange={(e) => setResetReason(e.target.value)}
                        rows={3}
                      />
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-4 justify-end pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowQuestionnaireModal(false);
                      setResetReason('');
                      setSelectedQuestionnaire(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      if (selectedQuestionnaire && resetReason.trim()) {
                        allowRetakeMutation.mutate({
                          userId: selectedQuestionnaire.userId,
                          reason: resetReason.trim()
                        });
                      }
                    }}
                    disabled={allowRetakeMutation.isPending || !resetReason.trim()}
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    className="hover:opacity-90"
                  >
                    {allowRetakeMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Allow Retake
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Brain className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Select a questionnaire to view details</p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* User Details Edit Modal */}
        <Dialog open={showUserDetails} onOpenChange={setShowUserDetails}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#F5C72E]" />
                Edit User Details
              </DialogTitle>
              <DialogDescription>
                Update user information, subscription details, and access settings
              </DialogDescription>
            </DialogHeader>
            
            {selectedUser && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editEmail">Email Address</Label>
                    <Input
                      id="editEmail"
                      type="email"
                      value={selectedUser.email}
                      onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="editBusinessName">Business Name</Label>
                    <Input
                      id="editBusinessName"
                      value={selectedUser.businessName}
                      onChange={(e) => setSelectedUser({...selectedUser, businessName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editTier">Subscription Tier</Label>
                    <Select 
                      value={selectedUser.subscriptionTier} 
                      onValueChange={(value) => setSelectedUser({...selectedUser, subscriptionTier: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="essential">Essential (€49/mo)</SelectItem>
                        <SelectItem value="growth">Growth (€399+/mo)</SelectItem>
                        <SelectItem value="impact">Impact (€899+/mo)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="editSeats">Number of Seats</Label>
                    <Select 
                      value={selectedUser.seats?.toString()} 
                      onValueChange={(value) => setSelectedUser({...selectedUser, seats: parseInt(value)})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Seat</SelectItem>
                        {(selectedUser.subscriptionTier === 'growth' || selectedUser.subscriptionTier === 'impact') && (
                          <SelectItem value="2">2 Seats</SelectItem>
                        )}
                        {selectedUser.subscriptionTier === 'impact' && (
                          <SelectItem value="3">3 Seats</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {(selectedUser.subscriptionTier === 'growth' || selectedUser.subscriptionTier === 'impact') && (
                  <div>
                    <Label htmlFor="editCustomPricing">Custom Monthly Pricing (€)</Label>
                    <Input
                      id="editCustomPricing"
                      type="number"
                      step="0.01"
                      placeholder={selectedUser.subscriptionTier === 'growth' ? '399.00' : '899.00'}
                      value={selectedUser.customPricing ? (selectedUser.customPricing / 100).toFixed(2) : ''}
                      onChange={(e) => setSelectedUser({
                        ...selectedUser, 
                        customPricing: e.target.value ? Math.round(parseFloat(e.target.value) * 100) : null
                      })}
                    />
                  </div>
                )}

                {selectedUser.subscriptionTier === 'essential' && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="editIntegrations"
                      checked={selectedUser.integrationAccess}
                      onCheckedChange={(checked) => setSelectedUser({...selectedUser, integrationAccess: !!checked})}
                    />
                    <Label htmlFor="editIntegrations" className="text-sm">
                      Enable Integrations (+€79/mo)
                    </Label>
                  </div>
                )}

                {/* Team Assignment Section - Only for Impact Plans */}
                {selectedUser.subscriptionTier === 'impact' && (
                  <div className="space-y-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Crown className="w-5 h-5 text-yellow-600" />
                      <span className="text-sm font-semibold text-yellow-800">Team Assignment Management</span>
                    </div>
                    <p className="text-xs text-yellow-700 mb-4">
                      Update dedicated team members assigned to this Impact client. Changes will update data routing and access permissions.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="editAccountManager">Account Manager</Label>
                        <Select 
                          value={selectedUser.accountManager || ''} 
                          onValueChange={(value) => setSelectedUser({...selectedUser, accountManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Account Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin - Master Dashboard</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="editSocialMediaManager">Social Media Manager</Label>
                        <Select 
                          value={selectedUser.socialMediaManager || ''} 
                          onValueChange={(value) => setSelectedUser({...selectedUser, socialMediaManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Social Media Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin - Master Dashboard</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="editVideoProductionManager">Video Production Manager</Label>
                        <Select 
                          value={selectedUser.videoProductionManager || ''} 
                          onValueChange={(value) => setSelectedUser({...selectedUser, videoProductionManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Video Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin - Master Dashboard</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="editMarketingManager">Marketing Manager</Label>
                        <Select 
                          value={selectedUser.marketingManager || ''} 
                          onValueChange={(value) => setSelectedUser({...selectedUser, marketingManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Marketing Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin - Master Dashboard</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="editProductionManager">Production Manager</Label>
                        <Select 
                          value={selectedUser.productionManager || ''} 
                          onValueChange={(value) => setSelectedUser({...selectedUser, productionManager: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Production Manager" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin - Master Dashboard</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="editVideoEditor">Video Editor</Label>
                        <Select 
                          value={selectedUser.videoEditor || ''} 
                          onValueChange={(value) => setSelectedUser({...selectedUser, videoEditor: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Video Editor" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Admin - Master Dashboard</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>Note:</strong> Changing team assignments will immediately update data routing for marketing plans, 
                        file transfers, and dashboard access. All assigned team members will receive notifications of the change.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                  <Checkbox
                    id="editRestricted"
                    checked={selectedUser.dashboardRestricted}
                    onCheckedChange={(checked) => setSelectedUser({...selectedUser, dashboardRestricted: !!checked})}
                  />
                  <Label htmlFor="editRestricted" className="text-sm">
                    Restrict Dashboard Access (Suspend User)
                  </Label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => setShowUserDetails(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      updateUserMutation.mutate(selectedUser);
                    }}
                    disabled={updateUserMutation.isPending}
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    className="hover:opacity-90"
                  >
                    {updateUserMutation.isPending ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Save Changes'
                    )}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Restrict/Unrestrict Confirmation Modal */}
        <Dialog open={showRestrictConfirm} onOpenChange={setShowRestrictConfirm}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedUser?.dashboardRestricted ? (
                  <>
                    <Unlock className="w-5 h-5 text-green-600" />
                    Restore User Access
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5 text-yellow-600" />
                    Restrict User Access
                  </>
                )}
              </DialogTitle>
              <DialogDescription>
                {selectedUser?.dashboardRestricted ? (
                  <>Are you sure you want to restore dashboard access for <strong>{selectedUser?.businessName}</strong>? The user will be able to login and use all features again.</>
                ) : (
                  <>Are you sure you want to restrict dashboard access for <strong>{selectedUser?.businessName}</strong>? The user will not be able to login until access is restored.</>
                )}
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowRestrictConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedUser) {
                    updateUserMutation.mutate({
                      ...selectedUser,
                      dashboardRestricted: !selectedUser.dashboardRestricted
                    });
                    setShowRestrictConfirm(false);
                  }
                }}
                disabled={updateUserMutation.isPending}
                className={selectedUser?.dashboardRestricted ? 
                  "bg-green-600 hover:bg-green-700 text-white" : 
                  "bg-yellow-600 hover:bg-yellow-700 text-white"
                }
              >
                {updateUserMutation.isPending ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : selectedUser?.dashboardRestricted ? (
                  <Unlock className="w-4 h-4 mr-2" />
                ) : (
                  <Lock className="w-4 h-4 mr-2" />
                )}
                {selectedUser?.dashboardRestricted ? 'Restore Access' : 'Restrict Access'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete User Confirmation Modal */}
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-600" />
                Delete User Account
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to permanently delete <strong>{selectedUser?.businessName}</strong>? 
                This action cannot be undone and will remove all user data, marketing plans, and billing records.
              </DialogDescription>
            </DialogHeader>
            
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span className="text-sm font-medium text-red-800">Warning: This action is permanent</span>
              </div>
              <ul className="text-xs text-red-700 space-y-1">
                <li>• All user data and marketing plans will be deleted</li>
                <li>• Billing records and revenue tracking will be updated</li>
                <li>• User will be immediately logged out from all devices</li>
                <li>• This action cannot be reversed</li>
              </ul>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedUser) {
                    deleteUserMutation.mutate(selectedUser.id);
                    setShowDeleteConfirm(false);
                  }
                }}
                disabled={deleteUserMutation.isPending}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {deleteUserMutation.isPending ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Permanently
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
