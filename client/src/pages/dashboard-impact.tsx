// Impact Plan Dashboard - Enterprise-level features and premium access
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import EmbeddedChat from '@/components/dashboard/embedded-chat';
import VideoCreator from '@/components/dashboard/video-creator';
import { useToast } from '@/hooks/use-toast';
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
  Crown,
  Award,
  Rocket,
  Shield,
  Globe,
  Phone,
  Video as VideoIcon
} from 'lucide-react';

import humanCentricImg from "@assets/Screenshot 2025-07-21 at 20.58.04_1753127893014.png";
import growthMarketingImg from "@assets/Screenshot 2025-07-21 at 20.59.09_1753127953218.png";
import creativeThatSellsImg from "@assets/Screenshot 2025-07-21 at 21.00.02_1753128006134.png";
import hustleBrandVoiceImg from "@assets/Screenshot 2025-07-21 at 21.00.44_1753128047992.png";
import hamzaFirdousImg from "@assets/Screenshot 2025-07-18 at 16.40.28_1752853232218.png";

// Available time slots for strategy calls
const availableSlots = [
  { date: '2025-01-27', time: '09:00', available: true },
  { date: '2025-01-27', time: '10:30', available: true },
  { date: '2025-01-27', time: '14:00', available: false },
  { date: '2025-01-28', time: '09:00', available: true },
  { date: '2025-01-28', time: '11:00', available: true },
  { date: '2025-01-28', time: '15:30', available: true },
  { date: '2025-01-29', time: '10:00', available: true },
  { date: '2025-01-29', time: '13:00', available: false },
  { date: '2025-01-29', time: '16:00', available: true }
];

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IE', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

// Impact Plan specific features
const ImpactDashboard = () => {
  const [activeTab, setActiveTab] = useState('ai-chat');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [currentWeekTasks, setCurrentWeekTasks] = useState<any[]>([]);
  const [completedTasks, setCompletedTasks] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [emailHistory, setEmailHistory] = useState<any[]>([]);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showStrategyModal, setShowStrategyModal] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<string>("human-centric-strategy");
  const [strategyBooking, setStrategyBooking] = useState({
    selectedSlot: null as {date: string, time: string} | null,
    platform: '',
    notes: '',
    name: '',
    email: ''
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
      // Create demo Impact user
      await createDemoUser();
      
      // Fetch user profile
      const profile = {
        id: 3,
        email: 'impact@wasper.ai',
        name: 'Impact Demo User',
        businessName: 'Impact Enterprise Ltd',
        businessType: 'Technology',
        subscriptionTier: 'impact',
        createdAt: new Date().toISOString()
      };
      setUserProfile(profile);
      
      // Fetch data for dashboard
      await Promise.all([
        fetchWeeklyTasks(3),
        fetchNotes(),
        fetchEmailHistory()
      ]);
    } catch (error) {
      console.error('Error checking user status:', error);
    }
  };

  // Handle strategy call booking
  const handleStrategyBooking = async () => {
    if (!strategyBooking.selectedSlot || !strategyBooking.platform || !strategyBooking.name || !strategyBooking.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields and select a time slot.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch('/api/strategy-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slot: strategyBooking.selectedSlot,
          platform: strategyBooking.platform,
          notes: strategyBooking.notes,
          customer: {
            name: strategyBooking.name,
            email: strategyBooking.email
          },
          plan: 'impact'
        }),
      });

      if (response.ok) {
        toast({
          title: "Strategy Call Booked!",
          description: `Your 30-minute strategy call is scheduled for ${formatDate(strategyBooking.selectedSlot.date)} at ${strategyBooking.selectedSlot.time}.`,
        });
        setShowStrategyModal(false);
        setStrategyBooking({
          selectedSlot: null,
          platform: '',
          notes: '',
          name: '',
          email: ''
        });
      } else {
        throw new Error('Booking failed');
      }
    } catch (error) {
      toast({
        title: "Booking Failed",
        description: "Unable to book strategy call. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Create demo Impact user
  const createDemoUser = async () => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          supabaseId: 'impact-demo-user-99999',
          email: 'impact@wasper.ai',
          name: 'Impact Demo User',
          businessName: 'Impact Enterprise Ltd',
          businessType: 'Technology',
          goals: {
            primaryGoal: 'Enterprise-scale marketing automation',
            targetAudience: 'Enterprise clients',
            currentChallenges: ['Multi-market campaigns', 'Advanced attribution modeling', 'Executive reporting']
          }
        }),
      });

      if (response.ok) {
        const userData = await response.json();
        console.log('Impact demo user created/updated:', userData);
        
        // Pre-populate analysis inputs with user data
        setAnalysisInputs({
          businessType: userData.businessType || 'Technology',
          location: 'Dublin, Ireland',
          specificCompetitors: ''
        });
      }
    } catch (error) {
      console.error('Error creating Impact demo user:', error);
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
          description: completed ? 'Excellent progress on your Impact plan!' : 'Task status updated.',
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
    return 3; // Impact demo user ID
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

  // Fetch email history
  const fetchEmailHistory = async () => {
    try {
      // Mock email history for Impact plan
      setEmailHistory([
        {
          id: 1,
          subject: 'Welcome to Impact Plan - Enterprise Access',
          from: 'enterprise@wasper.ai',
          date: new Date().toISOString(),
          content: 'Welcome to your Impact plan with enterprise-level features and dedicated support!'
        }
      ]);
    } catch (error) {
      console.error('Error fetching email history:', error);
    }
  };

  // Handle logout
  const handleLogout = () => {
    window.location.href = '/';
  };

  // Calculate completion stats
  const totalTasks = currentWeekTasks.length;
  const completedTasksCount = currentWeekTasks.filter(task => task.completed).length;
  const completionPercentage = totalTasks > 0 ? (completedTasksCount / totalTasks) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Premium Header */}
      <div className="bg-white shadow-lg border-b-2" style={{ borderColor: '#F5C72E' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Crown className="w-8 h-8" style={{ color: '#F5C72E' }} />
                <div className="ml-3">
                  <h1 className="text-2xl font-bold text-gray-900">Impact Enterprise Dashboard</h1>
                  <p className="text-sm text-gray-600">
                    {userProfile?.businessName || 'Impact Enterprise Ltd'} - Enterprise Marketing Intelligence
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="px-3 py-1" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                <Crown className="w-3 h-3 mr-1" />
                Impact Plan - Enterprise
              </Badge>
              <Button 
                size="sm"
                onClick={() => setShowContactForm(true)}
                style={{ backgroundColor: '#333132', color: '#F5C72E' }}
                className="hover:opacity-90"
              >
                <Shield className="w-4 h-4 mr-2" />
                Dedicated Support
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowContactForm(true)}
                style={{ borderColor: '#F5C72E', color: '#333132' }}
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

      {/* Premium Stats Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 border-2 bg-gradient-to-r from-yellow-50 to-amber-50" style={{ borderColor: '#F5C72E' }}>
            <div className="flex items-center">
              <Award className="w-8 h-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Enterprise Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{completedTasksCount}/{totalTasks}</p>
                <p className="text-xs text-yellow-600 font-medium">Impact Tier Optimization</p>
              </div>
            </div>
          </Card>

          <Card 
            className="p-6 cursor-pointer hover:shadow-lg transition-all border-2 bg-gradient-to-r from-blue-50 to-indigo-50" 
            style={{ borderColor: '#F5C72E40' }}
            onClick={() => setShowCalendarModal(true)}
          >
            <div className="flex items-center">
              <Globe className="w-8 h-8" style={{ color: '#F5C72E' }} />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Global Campaigns</p>
                <p className="text-2xl font-bold text-gray-900">
                  Week {weeklyTasksData?.currentWeek || 1}
                </p>
                <p className="text-xs text-blue-600 font-medium mt-1">
                  Multi-Market Intelligence
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2 bg-gradient-to-r from-green-50 to-emerald-50" style={{ borderColor: '#F5C72E40' }}>
            <div className="flex items-center">
              <Rocket className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Revenue Attribution</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(completionPercentage * 3.2)}%</p>
                <p className="text-xs text-green-600 font-medium">Enterprise Analytics</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2 bg-gradient-to-r from-purple-50 to-violet-50" style={{ borderColor: '#F5C72E40' }}>
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Enterprise SLA</p>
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
                <p className="text-xs text-purple-600 font-medium">Days Remaining</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Enterprise Features Badge */}
        <div className="mb-6 p-6 rounded-xl shadow-sm" style={{ 
          background: 'linear-gradient(135deg, #F5C72E10 0%, #F5C72E20 100%)', 
          border: '2px solid #F5C72E40' 
        }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Crown className="w-8 h-8" style={{ color: '#F5C72E' }} />
              <div>
                <h3 className="text-xl font-bold text-gray-900">Impact Plan - Enterprise Features Active</h3>
                <p className="text-gray-600">Dedicated support, custom integrations, white-label options, and enterprise SLA</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Dedicated Support
              </Badge>
              <Badge style={{ backgroundColor: '#333132', color: '#F5C72E' }}>
                Enterprise SLA
              </Badge>
            </div>
          </div>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-9 gap-1 bg-white shadow-sm" style={{ borderColor: '#F5C72E20' }}>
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

          <TabsContent value="ai-chat" className="space-y-6 mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Wasper AI Chat */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                      <User className="w-4 h-4" style={{ color: '#333132' }} />
                    </div>
                    Wasper AI Marketing Assistant
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">
                    Get personalized marketing advice for {userProfile?.businessName || 'your business'}.
                  </p>
                  
                  {/* Avatar Selection - Exact Homepage Match */}
                  <div className="mb-4">
                    <p className="text-sm font-medium mb-2">Choose your marketing expert:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
                      <Card
                        onClick={() => setSelectedPersona('human-centric-strategy')}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                          selectedPersona === 'human-centric-strategy' 
                            ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <CardContent className="p-3 text-center">
                          <Avatar className="w-10 h-10 mx-auto mb-2">
                            <AvatarImage src={humanCentricImg} alt="Ethical Marketing" />
                            <AvatarFallback>EM</AvatarFallback>
                          </Avatar>
                          <p className="text-xs font-medium text-gray-700">Ethical Marketing</p>
                        </CardContent>
                      </Card>

                      <Card
                        onClick={() => setSelectedPersona('growth-marketing')}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                          selectedPersona === 'growth-marketing' 
                            ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <CardContent className="p-3 text-center">
                          <Avatar className="w-10 h-10 mx-auto mb-2">
                            <AvatarImage src={growthMarketingImg} alt="Digital Marketing" />
                            <AvatarFallback>DM</AvatarFallback>
                          </Avatar>
                          <p className="text-xs font-medium text-gray-700">Digital Marketing</p>
                        </CardContent>
                      </Card>

                      <Card
                        onClick={() => setSelectedPersona('creative-that-sells')}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                          selectedPersona === 'creative-that-sells' 
                            ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <CardContent className="p-3 text-center">
                          <Avatar className="w-10 h-10 mx-auto mb-2">
                            <AvatarImage src={creativeThatSellsImg} alt="Advertising" />
                            <AvatarFallback>AD</AvatarFallback>
                          </Avatar>
                          <p className="text-xs font-medium text-gray-700">Advertising</p>
                        </CardContent>
                      </Card>

                      <Card
                        onClick={() => setSelectedPersona('hustle-brand-voice')}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                          selectedPersona === 'hustle-brand-voice' 
                            ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <CardContent className="p-3 text-center">
                          <Avatar className="w-10 h-10 mx-auto mb-2">
                            <AvatarImage src={hustleBrandVoiceImg} alt="Social Media" />
                            <AvatarFallback>SM</AvatarFallback>
                          </Avatar>
                          <p className="text-xs font-medium text-gray-700">Social Media</p>
                        </CardContent>
                      </Card>

                      <Card
                        onClick={() => setSelectedPersona('hamza-firdous')}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                          selectedPersona === 'hamza-firdous' 
                            ? 'ring-2 ring-wasper-gold bg-wasper-gold/5' 
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <CardContent className="p-3 text-center">
                          <Avatar className="w-10 h-10 mx-auto mb-2">
                            <AvatarImage src={hamzaFirdousImg} alt="Hamza Firdous" />
                            <AvatarFallback>HF</AvatarFallback>
                          </Avatar>
                          <p className="text-xs font-medium text-gray-700">Hamza Firdous</p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Strategy Call Button */}
                  <div className="mb-4">
                    <Button 
                      onClick={() => setShowStrategyModal(true)}
                      className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark font-semibold"
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Book 30-Minute Strategy Call
                    </Button>
                  </div>

                  <EmbeddedChat selectedPersona={selectedPersona} />
                </CardContent>
              </Card>

              {/* Wasper Picture to Video Creator - ClingAI Integration */}
              <Card className="lg:col-span-1">
                <CardHeader className="">
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-r from-wasper-gold to-yellow-500">
                      <VideoIcon className="w-4 h-4 text-wasper-dark" />
                    </div>
                    Wasper Picture to Video Creator
                  </CardTitle>
                  <CardDescription>
                    Transform your images into engaging videos with AI
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <VideoCreator />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="plans" className="mt-6">
            <Card className="p-8 shadow-lg">
              <div className="text-center py-16">
                <Rocket className="w-20 h-20 mx-auto mb-6" style={{ color: '#F5C72E' }} />
                <h3 className="text-3xl font-bold mb-4">Enterprise Strategy Framework</h3>
                <p className="text-gray-600 text-lg mb-8">Custom enterprise marketing strategies with multi-market analysis and dedicated account management</p>
                <Badge className="px-4 py-2" style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Custom Enterprise Solutions
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="competitor" className="mt-6">
            <Card className="p-8 shadow-lg">
              <div className="text-center py-16">
                <Globe className="w-20 h-20 mx-auto mb-6" style={{ color: '#F5C72E' }} />
                <h3 className="text-3xl font-bold mb-4">Global Market Intelligence</h3>
                <p className="text-gray-600 text-lg mb-8">Enterprise-grade competitive intelligence with global market analysis and industry benchmarking</p>
                <Badge className="px-4 py-2" style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Global Intelligence Network
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="checklist" className="mt-6">
            <Card className="p-8 shadow-lg">
              <div className="text-center py-16">
                <Award className="w-20 h-20 mx-auto mb-6" style={{ color: '#F5C72E' }} />
                <h3 className="text-3xl font-bold mb-4">Enterprise Task Management</h3>
                <p className="text-gray-600 text-lg mb-8">Advanced project management with team collaboration, custom workflows, and executive reporting</p>
                <Badge className="px-4 py-2" style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Enterprise Workflow Engine
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="notes" className="mt-6">
            <Card className="p-8 shadow-lg">
              <div className="text-center py-16">
                <Shield className="w-20 h-20 mx-auto mb-6" style={{ color: '#F5C72E' }} />
                <h3 className="text-3xl font-bold mb-4">Enterprise Knowledge Base</h3>
                <p className="text-gray-600 text-lg mb-8">Secure, collaborative knowledge management with advanced permissions and audit trails</p>
                <Badge className="px-4 py-2" style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Enterprise Security & Compliance
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <Card className="p-8 shadow-lg">
              <div className="text-center py-16">
                <BarChart3 className="w-20 h-20 mx-auto mb-6" style={{ color: '#F5C72E' }} />
                <h3 className="text-3xl font-bold mb-4">Enterprise Analytics Suite</h3>
                <p className="text-gray-600 text-lg mb-8">Advanced attribution modeling, executive dashboards, and custom reporting with white-label options</p>
                <Badge className="px-4 py-2" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Full Analytics Suite Included
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="resources" className="mt-6">
            <Card className="p-8 shadow-lg">
              <div className="text-center py-16">
                <BookOpen className="w-20 h-20 mx-auto mb-6" style={{ color: '#F5C72E' }} />
                <h3 className="text-3xl font-bold mb-4">Enterprise Resource Library</h3>
                <p className="text-gray-600 text-lg mb-8">Complete template library, custom integrations, API access, and white-label solutions</p>
                <Badge className="px-4 py-2" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Complete Enterprise Access
                </Badge>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="billing" className="mt-6">
            <Card className="p-8 shadow-lg">
              <div className="text-center py-16">
                <CreditCard className="w-20 h-20 mx-auto mb-6" style={{ color: '#F5C72E' }} />
                <h3 className="text-3xl font-bold mb-4">Enterprise Billing</h3>
                <p className="text-gray-600 text-lg mb-8">€899+/month + VAT - Custom pricing available for enterprise requirements</p>
                <div className="flex justify-center space-x-4">
                  <Badge className="px-4 py-2" style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                    Enterprise Contract
                  </Badge>
                  <Badge className="px-4 py-2" style={{ backgroundColor: '#333132', color: '#F5C72E' }}>
                    Custom Pricing Available
                  </Badge>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="emails" className="mt-6">
            <Card className="p-8 shadow-lg">
              <div className="text-center py-16">
                <Mail className="w-20 h-20 mx-auto mb-6" style={{ color: '#F5C72E' }} />
                <h3 className="text-3xl font-bold mb-4">Enterprise Communication</h3>
                <p className="text-gray-600 text-lg mb-8">Advanced email automation, dedicated account management, and priority support channels</p>
                <Badge className="px-4 py-2" style={{ backgroundColor: '#F5C72E20', color: '#333132' }}>
                  Enterprise Support Tier
                </Badge>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Strategy Call Booking Modal */}
        <Dialog open={showStrategyModal} onOpenChange={setShowStrategyModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-wasper-gold" />
                Book Your 30-Minute Strategy Call
              </DialogTitle>
            </DialogHeader>
            
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Calendar Selection */}
              <div>
                <h3 className="font-medium text-wasper-dark mb-3">Available Time Slots</h3>
                <div className="space-y-4">
                  {availableSlots.reduce((acc, slot) => {
                    const date = slot.date;
                    if (!acc[date]) acc[date] = [];
                    acc[date].push(slot);
                    return acc;
                  }, {} as Record<string, typeof availableSlots>)}
                  {Object.entries(availableSlots.reduce((acc, slot) => {
                    const date = slot.date;
                    if (!acc[date]) acc[date] = [];
                    acc[date].push(slot);
                    return acc;
                  }, {} as Record<string, typeof availableSlots>)).map(([date, slots]) => (
                    <div key={date} className="space-y-2">
                      <h4 className="font-medium text-wasper-dark">{formatDate(date)}</h4>
                      <div className="grid grid-cols-3 gap-2">
                        {slots.map((slot) => (
                          <Button
                            key={`${slot.date}-${slot.time}`}
                            variant={strategyBooking.selectedSlot?.date === slot.date && strategyBooking.selectedSlot?.time === slot.time ? "default" : "outline"}
                            disabled={!slot.available}
                            onClick={() => setStrategyBooking(prev => ({
                              ...prev,
                              selectedSlot: {date: slot.date, time: slot.time}
                            }))}
                            className={`text-sm ${
                              strategyBooking.selectedSlot?.date === slot.date && strategyBooking.selectedSlot?.time === slot.time 
                                ? "bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark" 
                                : ""
                            }`}
                          >
                            {slot.time}
                            {!slot.available && <Badge variant="secondary" className="ml-1 text-xs">Booked</Badge>}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Booking Details */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="strategy-name" className="text-wasper-dark">Your Name *</Label>
                  <Input
                    id="strategy-name"
                    value={strategyBooking.name}
                    onChange={(e) => setStrategyBooking(prev => ({...prev, name: e.target.value}))}
                    placeholder="Full name"
                    className="focus:ring-wasper-gold"
                  />
                </div>

                <div>
                  <Label htmlFor="strategy-email" className="text-wasper-dark">Email Address *</Label>
                  <Input
                    id="strategy-email"
                    type="email"
                    value={strategyBooking.email}
                    onChange={(e) => setStrategyBooking(prev => ({...prev, email: e.target.value}))}
                    placeholder="your@email.com"
                    className="focus:ring-wasper-gold"
                  />
                </div>

                <div>
                  <Label htmlFor="strategy-platform" className="text-wasper-dark">Meeting Platform *</Label>
                  <Select
                    value={strategyBooking.platform}
                    onValueChange={(value) => setStrategyBooking(prev => ({...prev, platform: value}))}
                  >
                    <SelectTrigger className="focus:ring-wasper-gold">
                      <SelectValue placeholder="Choose your preferred platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="zoom">
                        <div className="flex items-center gap-2">
                          <VideoIcon className="w-4 h-4" />
                          Zoom
                        </div>
                      </SelectItem>
                      <SelectItem value="google-meet">
                        <div className="flex items-center gap-2">
                          <VideoIcon className="w-4 h-4" />
                          Google Meet
                        </div>
                      </SelectItem>
                      <SelectItem value="phone">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          Phone Call
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="strategy-notes" className="text-wasper-dark">Notes (Optional)</Label>
                  <Textarea
                    id="strategy-notes"
                    value={strategyBooking.notes}
                    onChange={(e) => setStrategyBooking(prev => ({...prev, notes: e.target.value}))}
                    placeholder="Tell us about your marketing goals and challenges..."
                    rows={3}
                    className="focus:ring-wasper-gold"
                  />
                </div>

                {strategyBooking.selectedSlot && (
                  <div className="bg-wasper-gold/10 border border-wasper-gold/30 rounded-md p-3">
                    <p className="text-sm font-medium text-wasper-dark">Selected Time Slot:</p>
                    <p className="text-sm text-wasper-dark/80">
                      {formatDate(strategyBooking.selectedSlot.date)} at {strategyBooking.selectedSlot.time}
                    </p>
                  </div>
                )}

                <Button 
                  onClick={handleStrategyBooking}
                  disabled={!strategyBooking.selectedSlot || !strategyBooking.platform || !strategyBooking.name || !strategyBooking.email}
                  className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark"
                >
                  Confirm Strategy Call
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ImpactDashboard;