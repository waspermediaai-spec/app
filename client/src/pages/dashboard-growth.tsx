// Growth Plan Dashboard - Enhanced features beyond Essential
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import NotificationBell from '@/components/ui/notification-bell';
import { GoogleDriveAuth } from "@/components/GoogleDriveAuth";
import { GoogleDriveFileBrowser } from "@/components/GoogleDriveFileBrowser";
import { 
  MessageSquare, 
  FileText, 
  Search, 
  CheckCircle2, 
  StickyNote, 
  BarChart3, 
  BookOpen, 
  CreditCard, 
  Mail,
  TrendingUp,
  Users,
  User,
  Calendar,
  Clock,
  Star,
  Zap,
  Target,
  Briefcase,
  Phone,
  Globe,
  UserPlus,
  UserCheck,
  Shield,
  Crown,
  AlertTriangle,
  Send,
  Settings,
  Save
} from 'lucide-react';

// Growth Plan specific features
const GrowthDashboard = () => {
  const [activeTab, setActiveTab] = useState('ai-chat');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [currentWeekTasks, setCurrentWeekTasks] = useState<any[]>([]);
  const [completedTasks, setCompletedTasks] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [emailHistory, setEmailHistory] = useState<any[]>([]);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showSupportEmailForm, setShowSupportEmailForm] = useState(false);
  const [showDedicatedSupport, setShowDedicatedSupport] = useState(false);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [teamPermissions, setTeamPermissions] = useState({
    billingAccess: false,
    cancellationAccess: false,
    accountSettingsAccess: false,
    emailHistoryAccess: true,
    analyticsAccess: true
  });
  const [supportEmailData, setSupportEmailData] = useState({
    subject: '',
    message: '',
    isDedicatedSupport: false
  });
  const [competitorAnalysis, setCompetitorAnalysis] = useState<any>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysisInputs, setAnalysisInputs] = useState({
    businessType: '',
    location: '',
    specificCompetitors: ''
  });
  const [monthlyStrategy, setMonthlyStrategy] = useState<any>(null);
  const [contentCalendar, setContentCalendar] = useState<any>(null);
  const [loadingStrategy, setLoadingStrategy] = useState(false);
  const [loadingCalendar, setLoadingCalendar] = useState(false);
  const [showCompetitorPrompt, setShowCompetitorPrompt] = useState(true);
  const [showCalendarForm, setShowCalendarForm] = useState(false);
  const [calendarInputs, setCalendarInputs] = useState({
    companyName: '',
    industry: '',
    location: '',
    targetAudience: '',
    contentGoals: ''
  });
  const { toast } = useToast();

  // Calculate if user is eligible for refund (within 3 months)
  const isRefundEligible = userProfile?.createdAt 
    ? new Date().getTime() - new Date(userProfile.createdAt).getTime() < (3 * 30 * 24 * 60 * 60 * 1000)
    : true; // Show refund button for demo user/new users

  // AI-powered weekly tasks state
  const [weeklyTasksData, setWeeklyTasksData] = useState<any>(null);
  const [loadingTasks, setLoadingTasks] = useState(true);

  useEffect(() => {
    checkUserStatus();
  }, []);

  // Check user authentication status
  const checkUserStatus = async () => {
    try {
      // Create demo Growth user
      await createDemoUser();
      
      // Fetch user profile
      const profile = {
        id: 2,
        email: 'growth@wasper.ai',
        name: 'Growth Demo User',
        businessName: 'Growth Tech Solutions',
        businessType: 'Technology',
        subscriptionTier: 'growth',
        createdAt: new Date().toISOString()
      };
      setUserProfile(profile);
      
      // Fetch data for dashboard
      await Promise.all([
        fetchWeeklyTasks(2),
        fetchNotes(),
        fetchEmailHistory()
      ]);
    } catch (error) {
      console.error('Error checking user status:', error);
    }
  };

  // Create demo Growth user
  const createDemoUser = async () => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          supabaseId: 'growth-demo-user-67890',
          email: 'growth@wasper.ai',
          name: 'Growth Demo User',
          businessName: 'Growth Tech Solutions',
          businessType: 'Technology',
          goals: {
            primaryGoal: 'Scale marketing operations',
            targetAudience: 'Mid-market businesses',
            currentChallenges: ['Complex multi-channel campaigns', 'Advanced analytics needs', 'Team collaboration']
          }
        }),
      });

      if (response.ok) {
        const userData = await response.json();
        console.log('Growth demo user created/updated:', userData);
        
        // Pre-populate analysis inputs with user data
        setAnalysisInputs({
          businessType: userData.businessType || 'Technology',
          location: 'Dublin, Ireland',
          specificCompetitors: ''
        });
      }
    } catch (error) {
      console.error('Error creating Growth demo user:', error);
    }
  };

  // Fetch AI-powered weekly tasks
  const fetchWeeklyTasks = async (userId: number) => {
    try {
      setLoadingTasks(true);
      const response = await fetch(`/api/weekly-tasks/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setWeeklyTasksData(data);
        setCurrentWeekTasks(data.tasks || []);
      } else {
        console.error('Failed to fetch weekly tasks');
        toast({
          title: 'Error',
          description: 'Failed to load weekly tasks',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error fetching weekly tasks:', error);
    } finally {
      setLoadingTasks(false);
    }
  };

  // Handle task completion
  const handleTaskCompletion = async (taskId: string, completed: boolean, notes?: string) => {
    if (!weeklyTasksData) return;

    try {
      const response = await fetch(`/api/weekly-tasks/${getUserId()}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taskId,
          completed,
          notes,
          weekNumber: weeklyTasksData.weekNumber
        }),
      });

      if (response.ok) {
        const updatedData = await response.json();
        setWeeklyTasksData(updatedData);
        setCurrentWeekTasks(updatedData.tasks || []);
        
        toast({
          title: completed ? 'Task Completed!' : 'Task Updated',
          description: completed ? 'Great job! Keep up the progress.' : 'Task status updated.',
        });
      } else {
        toast({
          title: 'Error',
          description: 'Failed to update task completion',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error updating task completion:', error);
      toast({
        title: 'Error',
        description: 'Failed to update task completion',
        variant: 'destructive'
      });
    }
  };

  // Get user ID for API calls
  const getUserId = () => {
    if (userProfile?.id) return userProfile.id;
    return 2; // Growth demo user ID
  };

  // Fetch notes
  const fetchNotes = async () => {
    try {
      const response = await fetch('/api/notes');
      if (response.ok) {
        const data = await response.json();
        setNotes(data.filter((note: any) => note.userId === getUserId()));
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  // Fetch marketing emails from database
  const fetchEmailHistory = async () => {
    try {
      const userId = getUserId();
      const response = await fetch(`/api/marketing-emails/user/${userId}`);
      if (response.ok) {
        const emails = await response.json();
        setEmailHistory(emails);
      } else {
        console.error('Failed to fetch marketing emails');
      }
    } catch (error) {
      console.error('Error fetching marketing emails:', error);
    }
  };

  // Mark marketing email as read
  const markEmailAsRead = async (marketingEmailId: number) => {
    try {
      const userId = getUserId();
      await fetch('/api/marketing-emails/mark-read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          marketingEmailId
        }),
      });
      
      // Update local state
      setEmailHistory(prev => 
        prev.map(email => 
          email.id === marketingEmailId 
            ? { ...email, readAt: new Date().toISOString() }
            : email
        )
      );
    } catch (error) {
      console.error('Error marking email as read:', error);
    }
  };

  // Handle logout
  const handleLogout = () => {
    window.location.href = '/';
  };

  // Handle support email submission
  const handleSendSupportEmail = async (isDedicatedSupport = false) => {
    try {
      const response = await fetch('/api/support-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: supportEmailData.subject,
          message: supportEmailData.message,
          userEmail: userProfile?.email || 'growth@wasper.ai',
          userName: userProfile?.name || 'Growth Demo User',
          planType: 'Growth Plan',
          isAccountManager: !isDedicatedSupport
        }),
      });

      if (response.ok) {
        toast({
          title: "Support Email Sent",
          description: `Your message has been sent to our ${isDedicatedSupport ? 'support' : 'account management'} team. We'll respond within 24 hours.`,
        });
        setSupportEmailData({ subject: '', message: '' });
        setShowSupportEmailForm(false);
      } else {
        throw new Error('Failed to send support email');
      }
    } catch (error) {
      toast({
        title: "Email Failed",
        description: "Unable to send support email. Please try again or contact us directly.",
        variant: "destructive",
      });
    }
  };

  // Calculate completion stats
  const totalTasks = currentWeekTasks.length;
  const completedTasksCount = currentWeekTasks.filter(task => task.completed).length;
  const completionPercentage = totalTasks > 0 ? (completedTasksCount / totalTasks) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Zap className="w-8 h-8" style={{ color: '#F5C72E' }} />
                <div className="ml-3">
                  <h1 className="text-2xl font-bold text-gray-900">Growth Marketing Dashboard</h1>
                  <p className="text-sm text-gray-600">
                    {userProfile?.businessName || 'Growth Tech Solutions'} - Advanced Marketing Intelligence
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationBell dashboardType="growth" />
              <Badge variant="outline" style={{ borderColor: '#F5C72E', color: '#333132', backgroundColor: '#F5C72E20' }}>
                <Star className="w-3 h-3 mr-1" />
                Growth Plan
              </Badge>
              <Button 
                size="sm"
                onClick={() => setShowUpgradeModal(true)}
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                className="hover:opacity-90"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Upgrade to Impact
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowContactForm(true)}
              >
                <Users className="w-4 h-4 mr-2" />
                Account Manager
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview - Enhanced for Growth */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 border-2" style={{ borderColor: '#F5C72E20' }}>
            <div className="flex items-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{completedTasksCount}/{totalTasks}</p>
                <p className="text-xs text-green-600 font-medium">Growth Tier Analytics</p>
              </div>
            </div>
          </Card>

          <Card 
            className="p-6 cursor-pointer hover:shadow-md transition-shadow border-2" 
            style={{ borderColor: '#F5C72E20' }}
            onClick={() => setShowCalendarModal(true)}
          >
            <div className="flex items-center">
              <Calendar className="w-8 h-8" style={{ color: '#F5C72E' }} />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-2xl font-bold text-gray-900">
                  Week {weeklyTasksData?.currentWeek || 1}
                </p>
                <p className="text-xs text-blue-600 font-medium mt-1">
                  Advanced Campaign Tracking
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2" style={{ borderColor: '#F5C72E20' }}>
            <div className="flex items-center">
              <Target className="w-8 h-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">ROI Tracking</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(completionPercentage * 2.3)}%</p>
                <p className="text-xs text-purple-600 font-medium">Multi-Channel Analytics</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2" style={{ borderColor: '#F5C72E20' }}>
            <div className="flex items-center">
              <Briefcase className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Team Collaboration</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(() => {
                    const today = new Date();
                    let subscriptionStartDate;
                    
                    if (userProfile?.createdAt) {
                      subscriptionStartDate = new Date(userProfile.createdAt);
                    } else {
                      subscriptionStartDate = new Date(today.getFullYear(), today.getMonth(), 1);
                    }
                    
                    const nextBillingDate = new Date(subscriptionStartDate);
                    nextBillingDate.setDate(subscriptionStartDate.getDate() + 30);
                    
                    const timeDiff = nextBillingDate.getTime() - today.getTime();
                    const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
                    
                    return Math.max(0, daysRemaining);
                  })()}
                </p>
                <p className="text-xs text-blue-600 font-medium">Days Remaining</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Enhanced Growth Features Badge */}
        <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: '#F5C72E10', border: '1px solid #F5C72E40' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Star className="w-6 h-6" style={{ color: '#F5C72E' }} />
              <div>
                <h3 className="font-semibold text-gray-900">Growth Plan Features Active</h3>
                <p className="text-sm text-gray-600">Advanced analytics, team collaboration, and premium templates included</p>
              </div>
            </div>
            <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              Premium Tier
            </Badge>
          </div>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-10 gap-1">
            <TabsTrigger value="ai-chat" className="flex items-center gap-1 text-xs">
              <MessageSquare className="w-3 h-3" />
              Wasper AI
            </TabsTrigger>
            <TabsTrigger value="plans" className="flex items-center gap-1 text-xs">
              <FileText className="w-3 h-3" />
              Plans
            </TabsTrigger>
            <TabsTrigger value="competitor" className="flex items-center gap-1 text-xs">
              <Search className="w-3 h-3" />
              Competitor
            </TabsTrigger>
            <TabsTrigger value="checklist" className="flex items-center gap-1 text-xs">
              <CheckCircle2 className="w-3 h-3" />
              Checklist
            </TabsTrigger>
            <TabsTrigger value="team" className="flex items-center gap-1 text-xs">
              <Users className="w-3 h-3" />
              Team
            </TabsTrigger>
            <TabsTrigger value="notes" className="flex items-center gap-1 text-xs">
              <StickyNote className="w-3 h-3" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-1 text-xs">
              <BarChart3 className="w-3 h-3" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="resources" className="flex items-center gap-1 text-xs">
              <BookOpen className="w-3 h-3" />
              Resources
            </TabsTrigger>
            <TabsTrigger value="billing" className="flex items-center gap-1 text-xs">
              <CreditCard className="w-3 h-3" />
              Billing
            </TabsTrigger>
            <TabsTrigger value="emails" className="flex items-center gap-1 text-xs">
              <Mail className="w-3 h-3" />
              Emails
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ai-chat" className="mt-6">
            <Card className="p-6">
              <div className="text-center py-12">
                <Zap className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                <h3 className="text-2xl font-bold mb-4">Growth Plan AI Chat</h3>
                <p className="text-gray-600 mb-6">Enhanced AI marketing consultation with advanced personas and deeper insights</p>
                <Badge style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Advanced AI Features Available
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="plans" className="mt-6">
            <Card className="p-6">
              <div className="text-center py-12">
                <Target className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                <h3 className="text-2xl font-bold mb-4">Advanced Strategy Plans</h3>
                <p className="text-gray-600 mb-6">Multi-channel marketing strategies with ROI tracking and team collaboration features</p>
                <Badge style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Growth Tier Strategies
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="competitor" className="mt-6">
            <Card className="p-6">
              <div className="text-center py-12">
                <Search className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                <h3 className="text-2xl font-bold mb-4">Enhanced Competitor Analysis</h3>
                <p className="text-gray-600 mb-6">Deep market intelligence with industry benchmarking and competitive positioning</p>
                <Badge style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Advanced Market Intelligence
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" style={{ color: '#F5C72E' }} />
                  Team Management
                  <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                    Growth Plan: 2 Seats
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Current Team Status */}
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-blue-900">Team Status</h4>
                      <Badge variant="outline" style={{ borderColor: '#F5C72E', color: '#F5C72E' }}>
                        {teamMembers.length + 1}/2 seats used
                      </Badge>
                    </div>
                    <p className="text-sm text-blue-800">
                      Your Growth plan includes 2 team seats. Each team member gets full dashboard access with their own login credentials.
                    </p>
                  </div>

                  {/* Main Account */}
                  <div className="space-y-3">
                    <h4 className="font-medium">Team Members</h4>
                    
                    <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-green-900">{userProfile?.name || 'Main Account'}</p>
                          <p className="text-sm text-green-700">{userProfile?.email || 'growth@wasper.ai'}</p>
                          <Badge variant="outline" className="mt-1 text-xs" style={{ borderColor: '#10B981', color: '#10B981' }}>
                            Main Account Owner
                          </Badge>
                        </div>
                      </div>
                      <Badge style={{ backgroundColor: '#10B981', color: 'white' }}>
                        Active
                      </Badge>
                    </div>

                    {/* Additional Seat */}
                    {teamMembers.length === 0 ? (
                      <div className="flex items-center justify-between p-4 border-2 border-dashed border-gray-300 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-gray-400" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-600">Team Member Seat</p>
                            <p className="text-sm text-gray-500">Available for invitation</p>
                          </div>
                        </div>
                        <Button 
                          onClick={() => setShowInviteModal(true)}
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        >
                          <Mail className="w-4 h-4 mr-2" />
                          Invite Team Member
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-blue-900">{teamMembers[0]?.name}</p>
                            <p className="text-sm text-blue-700">{teamMembers[0]?.email}</p>
                            <Badge variant="outline" className="mt-1 text-xs" style={{ borderColor: '#3B82F6', color: '#3B82F6' }}>
                              Team Member
                            </Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Badge style={{ backgroundColor: '#10B981', color: 'white' }}>
                            Active
                          </Badge>
                          <Button variant="outline" size="sm">
                            Remove
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Team Features */}
                  <div className="p-4 bg-gray-50 border rounded-lg">
                    <h5 className="font-medium text-gray-900 mb-3">Team Member Benefits</h5>
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Full dashboard access
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Individual login credentials
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Shared company data
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        Collaborative workspace
                      </div>
                    </div>
                  </div>

                  {/* Team Permissions Section */}
                  <div className="border-t pt-6">
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <Settings className="w-4 h-4" style={{ color: '#F5C72E' }} />
                      Team Access Permissions
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Control what your team member can access in your company account
                    </p>
                    
                    <div className="space-y-4">
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                          <AlertTriangle className="w-4 h-4 text-yellow-600" />
                          <span className="text-sm font-medium text-yellow-800">Critical Account Access</span>
                        </div>
                        <div className="space-y-3">
                          <label className="flex items-start space-x-3">
                            <input
                              type="checkbox"
                              checked={teamPermissions.billingAccess}
                              onChange={(e) => setTeamPermissions({...teamPermissions, billingAccess: e.target.checked})}
                              className="rounded border-gray-300 mt-0.5"
                            />
                            <div>
                              <div className="text-sm font-medium text-gray-700">Billing & Payment Access</div>
                              <div className="text-xs text-gray-500">View invoices, payment methods, billing history, and subscription details</div>
                            </div>
                          </label>
                          
                          <label className="flex items-start space-x-3">
                            <input
                              type="checkbox"
                              checked={teamPermissions.cancellationAccess}
                              onChange={(e) => setTeamPermissions({...teamPermissions, cancellationAccess: e.target.checked})}
                              className="rounded border-gray-300 mt-0.5"
                            />
                            <div>
                              <div className="text-sm font-medium text-gray-700">Account Cancellation Rights</div>
                              <div className="text-xs text-gray-500">Cancel subscription, request refunds, and modify plan settings</div>
                            </div>
                          </label>
                          
                          <label className="flex items-start space-x-3">
                            <input
                              type="checkbox"
                              checked={teamPermissions.accountSettingsAccess}
                              onChange={(e) => setTeamPermissions({...teamPermissions, accountSettingsAccess: e.target.checked})}
                              className="rounded border-gray-300 mt-0.5"
                            />
                            <div>
                              <div className="text-sm font-medium text-gray-700">Company Profile Management</div>
                              <div className="text-xs text-gray-500">Edit business name, contact information, and critical account details</div>
                            </div>
                          </label>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle2 className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-800">Standard Access (Always Enabled)</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-3 h-3 text-blue-600" />
                            <span className="text-xs text-blue-700">AI Marketing Tools & Consultation</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-3 h-3 text-blue-600" />
                            <span className="text-xs text-blue-700">Email History & Communication Center</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-3 h-3 text-blue-600" />
                            <span className="text-xs text-blue-700">Analytics & Performance Reports</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-3 h-3 text-blue-600" />
                            <span className="text-xs text-blue-700">Strategy Plans & Marketing Resources</span>
                          </div>
                        </div>
                      </div>
                      
                      <Button 
                        className="w-full" 
                        size="sm"
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        onClick={() => {
                          toast({ 
                            title: "Team permissions updated successfully", 
                            description: "Changes will apply to all team members immediately",
                            style: { backgroundColor: '#F5C72E', color: '#333132' }
                          });
                        }}
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Save Permission Settings
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="checklist" className="mt-6">
            <Card className="p-6">
              <div className="text-center py-12">
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                <h3 className="text-2xl font-bold mb-4">Advanced Task Management</h3>
                <p className="text-gray-600 mb-6">Team collaboration features with advanced progress tracking and reporting</p>
                <Badge style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Team Collaboration Tools
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="notes" className="mt-6">
            <Card className="p-6">
              <div className="text-center py-12">
                <StickyNote className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                <h3 className="text-2xl font-bold mb-4">Collaborative Notes</h3>
                <p className="text-gray-600 mb-6">Shared team notes with version control and advanced organization features</p>
                <Badge style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Team Sharing Available
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Platform Integrations & Analytics
                </h2>
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Included in Growth Plan
                </Badge>
              </div>

              {/* Platform Integrations - Included */}
              <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center bg-green-500">
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-green-800">
                      Platform Integrations Active (Included)
                    </h3>
                    <p className="text-sm text-green-700">
                      All marketing platform integrations are included in your Growth Plan at no additional cost.
                    </p>
                  </div>
                </div>
                
                {/* Integration Connect Buttons */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <Button variant="outline" className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Connect Meta
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    Connect Google
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Connect Mailchimp
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Connect Instagram
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Connect LinkedIn
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Connect Analytics
                  </Button>
                </div>
              </div>

              <Card className="p-6">
                <div className="text-center py-12">
                  <BarChart3 className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                  <h3 className="text-2xl font-bold mb-4">Advanced Analytics Suite</h3>
                  <p className="text-gray-600 mb-6">Multi-channel ROI tracking, conversion analytics, and custom reporting dashboards</p>
                  <Badge style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                    Premium Analytics Included
                  </Badge>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="resources" className="mt-6">
            <div className="space-y-6">
              <Card className="p-6">
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                  <h3 className="text-2xl font-bold mb-4">Premium Templates & Tools</h3>
                  <p className="text-gray-600 mb-6">Access to advanced marketing templates, automation tools, and industry resources</p>
                  <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                    Full Template Library Access
                  </Badge>
                </div>
              </Card>

              {/* Wasper Drive Storage Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Wasper Drive Storage
                  </CardTitle>
                  <CardContent>
                    <p className="text-gray-600 mb-6">Your dedicated cloud storage space - 25GB included with Growth Plan</p>
                  </CardContent>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <GoogleDriveAuth 
                      planType="Growth" 
                      storageLimit="25GB" 
                      companyName={userProfile?.businessName || 'Growth Tech Solutions'} 
                    />
                    <GoogleDriveFileBrowser 
                      planType="Growth" 
                      storageLimit="25GB" 
                      companyName={userProfile?.businessName || 'Growth Tech Solutions'} 
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="billing" className="mt-6">
            <Card className="p-6">
              <div className="text-center py-12">
                <CreditCard className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                <h3 className="text-2xl font-bold mb-4">Growth Plan Billing</h3>
                <p className="text-gray-600 mb-6">€399/month + VAT - Advanced marketing intelligence and team collaboration</p>
                <Badge style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Premium Subscription Active
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="emails" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Email History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {emailHistory.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No marketing emails yet.</p>
                    <p className="text-sm">You'll receive updates and tips here.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {emailHistory.map((email) => (
                      <div 
                        key={email.id} 
                        className={`flex items-start justify-between p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${!email.readAt ? 'border-blue-200 bg-blue-50/50' : 'border-gray-200'}`}
                        onClick={() => !email.readAt && markEmailAsRead(email.id)}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-medium ${!email.readAt ? 'text-blue-700' : 'text-gray-900'}`}>
                              {email.subject}
                            </h3>
                            {!email.readAt && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full" />
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {new Date(email.sentAt).toLocaleDateString('en-IE', { 
                              day: 'numeric', 
                              month: 'short', 
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                          {email.emailSent ? (
                            <p className="text-xs text-green-600 mt-1">✓ Sent to your email</p>
                          ) : (
                            <p className="text-xs text-amber-600 mt-1">⚠ Dashboard only</p>
                          )}
                        </div>
                        <Badge variant={!email.readAt ? "default" : "outline"} className="ml-4">
                          {email.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Support & Contact Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5" />
              Need Help?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Button 
                variant="outline"
                onClick={() => setShowDedicatedSupport(true)}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Dedicated Support
              </Button>
              <Button 
                variant="outline"
                onClick={() => {
                  // Since Growth dashboard doesn't have billing modal, we'll show a simple message
                  toast({
                    title: "Billing Information",
                    description: "Growth Plan: €399/month + VAT. Contact support for billing inquiries.",
                  });
                }}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Billing
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Dedicated Support Modal */}
      {showDedicatedSupport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Contact Wasper AI</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowDedicatedSupport(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Growth Plan Priority Support Available</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <p><strong>Email:</strong> support@waspermedia.ie</p>
                  <p><strong>Phone:</strong> 019109326</p>
                  <p><strong>Phone:</strong> 0870955863 (emergency)</p>
                  <p><strong>Hours:</strong> Growth plan includes standard support hours, Monday to Friday</p>
                  <p className="text-xs text-gray-500 mt-2">Priority response for Growth tier</p>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button
                  onClick={() => {
                    setShowDedicatedSupport(false);
                    setShowSupportEmailForm(true);
                    setSupportEmailData(prev => ({ ...prev, isDedicatedSupport: true }));
                  }}
                  className="flex-1"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  Contact Support
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowDedicatedSupport(false)}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Manager Support Modal */}
      {showContactForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Contact Sidra</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowContactForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Account Manager Available</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <p><strong>Contact Sidra</strong></p>
                  <p><strong>Email:</strong> sidra@waspermedia.ie</p>
                  <p><strong>Hours:</strong> Growth plan includes 10 a.m. to 5 p.m. priority support, Monday to Friday</p>
                  <p className="text-xs text-gray-500 mt-2">Dedicated account management</p>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button
                  onClick={() => setShowSupportEmailForm(true)}
                  className="flex-1"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  Send Support Email
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowContactForm(false)}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Support Email Form Modal */}
      {showSupportEmailForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Send Support Email</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setShowSupportEmailForm(false);
                  setSupportEmailData({ subject: '', message: '', isDedicatedSupport: false });
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={supportEmailData.subject}
                  onChange={(e) => setSupportEmailData(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Brief description of your issue"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  value={supportEmailData.message}
                  onChange={(e) => setSupportEmailData(prev => ({ ...prev, message: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Please describe your issue in detail..."
                />
              </div>
              
              <div className="flex space-x-2">
                <Button
                  onClick={() => handleSendSupportEmail(supportEmailData.isDedicatedSupport)}
                  className="flex-1"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  disabled={!supportEmailData.subject || !supportEmailData.message}
                >
                  Send Email
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowSupportEmailForm(false);
                    setSupportEmailData({ subject: '', message: '', isDedicatedSupport: false });
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Team Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Invite Team Member</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteEmail('');
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Growth Plan Team Seat</span>
                </div>
                <p className="text-xs text-blue-700">
                  Your team member will receive login credentials and full dashboard access
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Team Member Email
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Enter email address"
                />
              </div>
              
              <div className="flex space-x-2">
                <Button
                  onClick={async () => {
                    if (!inviteEmail) {
                      toast({ title: "Please enter an email address", variant: "destructive" });
                      return;
                    }
                    
                    try {
                      const response = await fetch('/api/team/invite', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          email: inviteEmail,
                          planType: 'growth',
                          companyName: userProfile?.businessName || 'Your Company'
                        })
                      });
                      
                      if (response.ok) {
                        toast({ 
                          title: "Invitation Sent!", 
                          description: "Team member will receive login credentials via email",
                          style: { backgroundColor: '#10B981', color: 'white' }
                        });
                        setShowInviteModal(false);
                        setInviteEmail('');
                        // Add to team members list (mock for now)
                        setTeamMembers([{ name: 'Invited User', email: inviteEmail, status: 'pending' }]);
                      } else {
                        throw new Error('Failed to send invitation');
                      }
                    } catch (error) {
                      toast({
                        title: "Invitation Failed",
                        description: "Please try again or contact support",
                        variant: "destructive"
                      });
                    }
                  }}
                  className="flex-1"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  disabled={!inviteEmail}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Send Invitation
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowInviteModal(false);
                    setInviteEmail('');
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GrowthDashboard;