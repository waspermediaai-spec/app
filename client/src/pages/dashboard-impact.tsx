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
  Video as VideoIcon,
  Save,
  Edit2,
  Trash2,
  Database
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
    location: 'Ireland',
    targetAudience: '',
    contentGoals: ''
  });
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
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
      // For Impact demo, always create/use demo user directly
      await createDemoUser();
      
      // Set demo user profile immediately (no auth required)
      const profile = {
        id: 4, // Impact demo user ID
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
        fetchWeeklyTasks(4), // Use correct user ID
        fetchNotes(),
        fetchEmailHistory()
      ]);
    } catch (error) {
      console.error('Error checking user status:', error);
      // Even if there are errors, set the demo profile
      const fallbackProfile = {
        id: 4,
        email: 'impact@wasper.ai',
        name: 'Impact Demo User',
        businessName: 'Impact Enterprise Ltd',
        businessType: 'Technology',
        subscriptionTier: 'impact',
        createdAt: new Date().toISOString()
      };
      setUserProfile(fallbackProfile);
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

  // Strategy download functions
  const downloadStrategy = (strategy: any, format: string) => {
    const content = format === 'txt' ? 
      `ENTERPRISE MARKETING STRATEGY\n\n${strategy.title}\n\n${JSON.stringify(strategy, null, 2)}` :
      JSON.stringify(strategy, null, 2);
    
    const blob = new Blob([content], { type: format === 'txt' ? 'text/plain' : 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Enterprise_Strategy_${new Date().getMonth() + 1}_${new Date().getFullYear()}.${format}`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const downloadCalendar = (calendar: any) => {
    const csvContent = "Date,Platform,Content,Description,Hashtags\n" +
      calendar.calendar?.map((day: any) => 
        `"${day.date}","${day.platform}","${day.content}","${day.description}","${day.hashtags || ''}"`
      ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Enterprise_Content_Calendar_${new Date().getMonth() + 1}_${new Date().getFullYear()}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  // Generate monthly strategy
  const generateMonthlyStrategy = async (includeCompetitor = false) => {
    try {
      setLoadingStrategy(true);
      const response = await fetch('/api/strategy/monthly', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: 3, // Impact demo user ID
          includeCompetitorAnalysis: includeCompetitor,
          competitorData: includeCompetitor ? competitorAnalysis : null
        }),
      });

      if (response.ok) {
        const strategy = await response.json();
        setMonthlyStrategy(strategy);
        toast({
          title: 'Enterprise Strategy Generated!',
          description: `Created comprehensive ${strategy.month} marketing plan with ${strategy.weeklyBreakdown.length} weeks.`,
        });
      } else {
        toast({
          title: 'Generation Failed',
          description: 'Failed to generate enterprise strategy. Please try again.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error generating monthly strategy:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate strategy. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoadingStrategy(false);
    }
  };

  // Generate content calendar with detailed inputs
  const generateContentCalendar = async () => {
    try {
      setLoadingCalendar(true);
      const response = await fetch('/api/strategy/content-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: 3, // Impact demo user ID
          businessName: calendarInputs.companyName || userProfile?.businessName || 'Impact Enterprise Ltd',
          businessType: calendarInputs.industry || userProfile?.businessType || 'Technology',
          location: calendarInputs.location,
          targetAudience: calendarInputs.targetAudience,
          contentGoals: calendarInputs.contentGoals,
          goals: userProfile?.goals,
          competitorAnalysis: competitorAnalysis
        }),
      });

      if (response.ok) {
        const calendar = await response.json();
        setContentCalendar(calendar);
        setShowCalendarForm(false);
        toast({
          title: 'Enterprise Calendar Generated!',
          description: `Created 30-day content calendar with ${calendar.calendar.length} content ideas tailored to ${calendarInputs.location || 'your market'}.`,
        });
      } else {
        toast({
          title: 'Generation Failed',
          description: 'Failed to generate content calendar. Please try again.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error generating content calendar:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate calendar. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoadingCalendar(false);
    }
  };

  // Handle task completion
  const handleTaskCompletion = async (taskId: number, completed: boolean) => {
    try {
      await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taskId,
          completed,
          userId: getUserId() // Impact demo user ID
        }),
      });

      // Update local state
      setCurrentWeekTasks(tasks => 
        tasks.map(task => 
          task.id === taskId ? { ...task, completed } : task
        )
      );

      if (completed) {
        setCompletedTasks(prev => [...prev.filter(id => id !== taskId), taskId]);
      } else {
        setCompletedTasks(prev => prev.filter(id => id !== taskId));
      }

    } catch (error) {
      console.error('Error updating task completion:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update task status. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Fetch weekly tasks
  const fetchWeeklyTasks = async (userId: number) => {
    try {
      const response = await fetch(`/api/weekly-tasks/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setWeeklyTasksData(data);
        setCurrentWeekTasks(data.tasks || []);
        setCompletedTasks(data.tasks?.filter((task: any) => task.completed).map((task: any) => task.id) || []);
      }
      setLoadingTasks(false);
    } catch (error) {
      console.error('Error fetching weekly tasks:', error);
      setLoadingTasks(false);
    }
  };



  // Handle competitor analysis
  const handleCompetitorAnalysis = async () => {
    if (!analysisInputs.businessType || !analysisInputs.location) {
      toast({
        title: "Missing Information",
        description: "Please fill in your business type and location to proceed.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoadingAnalysis(true);
      const response = await fetch('/api/competitor-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessType: analysisInputs.businessType,
          location: analysisInputs.location,
          specificCompetitors: analysisInputs.specificCompetitors,
          userId: getUserId() // Impact demo user ID
        }),
      });

      if (response.ok) {
        const analysis = await response.json();
        setCompetitorAnalysis(analysis);
        toast({
          title: "Enterprise Analysis Complete!",
          description: `Found ${analysis.competitors.length} key competitors with strategic insights.`,
        });
      } else {
        toast({
          title: "Analysis Failed",
          description: "Failed to analyze competitors. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error analyzing competitors:', error);
      toast({
        title: "Analysis Error",
        description: "Failed to complete analysis. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingAnalysis(false);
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

  // Get user ID for API calls
  const getUserId = () => {
    if (userProfile?.id) return userProfile.id;
    return 4; // Impact demo user ID
  };

  // Save note function
  const saveNote = async () => {
    if (!noteTitle.trim() || !noteContent.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide both title and content for your note.",
        variant: "destructive",
      });
      return;
    }

    try {
      const noteData = {
        title: noteTitle.trim(),
        content: noteContent.trim(),
        userId: getUserId()
      };

      const response = await fetch('/api/notes', {
        method: editingNoteId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingNoteId ? { ...noteData, id: editingNoteId } : noteData),
      });

      if (response.ok) {
        const savedNote = await response.json();
        
        if (editingNoteId) {
          setNotes(notes.map(note => note.id === editingNoteId ? savedNote : note));
          toast({
            title: "Document Updated",
            description: "Your enterprise document has been successfully updated.",
          });
        } else {
          setNotes([...notes, savedNote]);
          toast({
            title: "Document Saved",
            description: "Your enterprise document has been saved successfully.",
          });
        }

        // Clear form
        setNoteTitle('');
        setNoteContent('');
        setEditingNoteId(null);
        
      } else {
        throw new Error('Failed to save note');
      }
    } catch (error) {
      console.error('Error saving note:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save your document. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Load note for editing
  const loadNote = (noteId: number) => {
    const note = notes.find(n => n.id === noteId);
    if (note) {
      setNoteTitle(note.title);
      setNoteContent(note.content);
      setEditingNoteId(noteId);
    }
  };

  // Delete note
  const deleteNote = async (noteId: number) => {
    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setNotes(notes.filter(note => note.id !== noteId));
        toast({
          title: "Document Deleted",
          description: "Your enterprise document has been deleted.",
        });
        
        // Clear form if editing this note
        if (editingNoteId === noteId) {
          setNoteTitle('');
          setNoteContent('');
          setEditingNoteId(null);
        }
      } else {
        throw new Error('Failed to delete note');
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      toast({
        title: "Delete Failed",
        description: "Failed to delete the document. Please try again.",
        variant: "destructive",
      });
    }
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

          <TabsContent value="plans" className="space-y-6 mt-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Enterprise Marketing Strategy Hub
                </h2>
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Premium Strategy Framework
                </Badge>
              </div>

              {/* Enhanced Competitor Analysis Prompt for Impact users */}
              {showCompetitorPrompt && !monthlyStrategy && (
                <Card className="border-2" style={{ borderColor: '#F5C72E' }}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Crown className="w-5 h-5" style={{ color: '#F5C72E' }} />
                      Enterprise Competitive Intelligence
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-gray-700">
                        Your Impact plan includes advanced global competitor analysis with market intelligence, 
                        industry benchmarking, and multi-regional competitive insights for enterprise-level strategic advantage.
                      </p>
                      
                      <div className="flex items-center gap-4">
                        <Button 
                          onClick={() => {
                            setActiveTab('competitor');
                            setShowCompetitorPrompt(false);
                          }}
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        >
                          <Search className="w-4 h-4 mr-2" />
                          Launch Global Market Intelligence
                        </Button>
                        
                        <Button 
                          variant="outline"
                          onClick={() => generateMonthlyStrategy(false)}
                          disabled={loadingStrategy}
                        >
                          Generate Enterprise Strategy
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Enhanced Monthly Strategy Section for Impact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Rocket className="w-5 h-5" />
                    Enterprise Marketing Strategy
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!monthlyStrategy ? (
                    <div className="space-y-4">
                      <p className="text-gray-600">
                        Generate comprehensive enterprise-level marketing strategies with multi-market analysis, 
                        advanced attribution modeling, and dedicated account management frameworks.
                      </p>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <Button 
                          onClick={() => generateMonthlyStrategy(false)}
                          disabled={loadingStrategy}
                          className="h-20 flex flex-col items-center justify-center"
                          variant="outline"
                        >
                          {loadingStrategy ? (
                            <>
                              <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full mb-2" />
                              Generating Enterprise Strategy...
                            </>
                          ) : (
                            <>
                              <Rocket className="w-6 h-6 mb-2" />
                              <span className="text-sm font-medium">Enterprise Strategy</span>
                              <span className="text-xs text-gray-500">Multi-market framework</span>
                            </>
                          )}
                        </Button>
                        
                        <Button 
                          onClick={() => generateMonthlyStrategy(true)}
                          disabled={loadingStrategy || !competitorAnalysis}
                          className="h-20 flex flex-col items-center justify-center"
                          style={{ backgroundColor: competitorAnalysis ? '#F5C72E' : undefined, color: competitorAnalysis ? '#333132' : undefined }}
                        >
                          {loadingStrategy ? (
                            <>
                              <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full mb-2" />
                              Generating Intelligence-Enhanced Strategy...
                            </>
                          ) : (
                            <>
                              <Crown className="w-6 h-6 mb-2" />
                              <span className="text-sm font-medium">Intelligence-Enhanced</span>
                              <span className="text-xs text-gray-500">
                                {competitorAnalysis ? 'Ready with competitor data' : 'Complete competitor analysis first'}
                              </span>
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold">{monthlyStrategy.title || 'Enterprise Marketing Strategy'}</h3>
                          <p className="text-sm text-gray-600">
                            Generated for {userProfile?.businessName || 'Impact Enterprise Ltd'} • {monthlyStrategy.month} Strategy
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => downloadStrategy(monthlyStrategy, 'txt')}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setMonthlyStrategy(null)}
                          >
                            New Strategy
                          </Button>
                        </div>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium mb-2">Strategic Focus Areas</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          {monthlyStrategy.focusAreas?.map((area: string, index: number) => (
                            <div key={index} className="flex items-start gap-2">
                              <Target className="w-4 h-4 mt-0.5 text-wasper-gold flex-shrink-0" />
                              <span className="text-sm">{area}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="font-medium">Weekly Execution Plan</h4>
                        {monthlyStrategy.weeklyBreakdown?.map((week: any, index: number) => (
                          <Card key={index} className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h5 className="font-medium">{week.week}</h5>
                              <Badge variant="outline">{week.focus}</Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{week.description}</p>
                            <ul className="space-y-1">
                              {week.tasks?.map((task: string, taskIndex: number) => (
                                <li key={taskIndex} className="text-sm flex items-start gap-2">
                                  <CheckCircle2 className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                                  {task}
                                </li>
                              ))}
                            </ul>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Enhanced Content Calendar */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Enterprise Content Calendar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!contentCalendar ? (
                    <div className="space-y-4">
                      <p className="text-gray-600">
                        Generate a comprehensive 30-day content calendar with enterprise-level multi-platform coordination 
                        and global market considerations.
                      </p>
                      
                      <Button 
                        onClick={() => setShowCalendarForm(true)}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        Generate Enterprise Content Calendar
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold">{contentCalendar.title}</h3>
                          <p className="text-sm text-gray-600">30-day enterprise content strategy</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => downloadCalendar(contentCalendar)}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Export CSV
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setContentCalendar(null)}
                          >
                            New Calendar
                          </Button>
                        </div>
                      </div>

                      <div className="grid gap-3 max-h-96 overflow-y-auto">
                        {contentCalendar.calendar?.map((day: any, index: number) => (
                          <Card key={index} className="p-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <Badge variant="outline" className="text-xs">{day.date}</Badge>
                                  <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }} className="text-xs">
                                    {day.platform}
                                  </Badge>
                                </div>
                                <h4 className="font-medium text-sm mb-1">{day.content}</h4>
                                <p className="text-xs text-gray-600">{day.description}</p>
                                {day.hashtags && (
                                  <p className="text-xs text-blue-600 mt-1">{day.hashtags}</p>
                                )}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="competitor" className="space-y-6 mt-8">
            {!competitorAnalysis ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                    Enterprise Market Intelligence
                  </h2>
                  <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                    Global Competitive Analysis
                  </Badge>
                </div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Global Competitive Landscape Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-lg border border-amber-200">
                      <h3 className="font-semibold mb-2 text-amber-800 flex items-center gap-2">
                        <Crown className="w-4 h-4" />
                        Enterprise Intelligence Framework
                      </h3>
                      <ul className="text-sm text-amber-700 space-y-1">
                        <li>• Advanced AI analysis with global market intelligence</li>
                        <li>• Multi-regional competitive landscape mapping</li>
                        <li>• Enterprise-level strategic positioning insights</li>
                        <li>• Industry benchmarking and performance analytics</li>
                        <li>• Custom market opportunity identification</li>
                      </ul>
                      <div className="mt-3 p-3 bg-amber-100 rounded text-xs text-amber-800">
                        <strong>Impact Plan Exclusive:</strong> Enhanced AI analysis with enterprise market intelligence
                      </div>
                    </div>
                    
                    <div className="grid gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Your Industry/Business Type</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Enterprise Software, Global Consulting, Multi-location Retail"
                          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-wasper-gold"
                          value={analysisInputs.businessType}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, businessType: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Primary Market Location</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Dublin, Ireland (Global Operations)"
                          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-wasper-gold"
                          value={analysisInputs.location}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, location: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Key Competitors & Market Players</label>
                        <input 
                          type="text" 
                          placeholder="e.g., enterprise-competitor1.com, major-player2.com, industry-leader3.com"
                          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-wasper-gold"
                          value={analysisInputs.specificCompetitors}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, specificCompetitors: e.target.value }))}
                        />
                      </div>
                    </div>
                    
                    <Button 
                      style={{ backgroundColor: '#F5C72E', color: '#333132' }} 
                      className="w-full h-12 text-lg font-semibold"
                      onClick={handleCompetitorAnalysis}
                      disabled={loadingAnalysis}
                    >
                      {loadingAnalysis ? (
                        <>
                          <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full mr-2" />
                          Conducting Enterprise Market Analysis...
                        </>
                      ) : (
                        <>
                          <Crown className="w-5 h-5 mr-2" />
                          Launch Global Intelligence Analysis
                        </>
                      )}
                    </Button>
                    
                    <div className="text-sm text-gray-500 text-center">
                      {loadingAnalysis ? 'AI is conducting comprehensive enterprise market analysis...' : 'Enterprise analysis includes advanced market intelligence and competitive positioning'}
                    </div>
                  </div>
                </CardContent>
              </Card>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                    Enterprise Market Intelligence Results
                  </h2>
                  <Button 
                    variant="outline" 
                    onClick={() => setCompetitorAnalysis(null)}
                  >
                    New Analysis
                  </Button>
                </div>

                {/* Enhanced Market Overview for Impact */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="w-5 h-5" />
                      Global Market Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">{competitorAnalysis.marketOverview.marketSize}</p>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          Global Market Trends
                        </h4>
                        <ul className="space-y-1">
                          {competitorAnalysis.marketOverview.keyTrends.map((trend: string, index: number) => (
                            <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 bg-wasper-gold rounded-full mt-2 flex-shrink-0"></span>
                              {trend}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Target className="w-4 h-4" />
                          Enterprise Opportunities
                        </h4>
                        <ul className="space-y-1">
                          {competitorAnalysis.marketOverview.opportunities.map((opp: string, index: number) => (
                            <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                              {opp}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Enhanced Competitors Analysis */}
                <div className="grid gap-6">
                  {competitorAnalysis.competitors.map((competitor: any, index: number) => (
                    <Card key={index} className="border-l-4 border-l-wasper-gold">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="w-5 h-5" />
                          {competitor.name}
                        </CardTitle>
                        <CardDescription>{competitor.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div>
                            <h5 className="font-medium text-sm mb-2">Enterprise Strengths</h5>
                            <ul className="space-y-1">
                              {competitor.strengths?.map((strength: string, sIndex: number) => (
                                <li key={sIndex} className="text-xs text-gray-600 flex items-start gap-1">
                                  <CheckCircle2 className="w-3 h-3 mt-0.5 text-green-500 flex-shrink-0" />
                                  {strength}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-sm mb-2">Market Weaknesses</h5>
                            <ul className="space-y-1">
                              {competitor.weaknesses?.map((weakness: string, wIndex: number) => (
                                <li key={wIndex} className="text-xs text-gray-600 flex items-start gap-1">
                                  <Target className="w-3 h-3 mt-0.5 text-red-500 flex-shrink-0" />
                                  {weakness}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-sm mb-2">Strategic Opportunities</h5>
                            <ul className="space-y-1">
                              {competitor.opportunities?.map((opp: string, oIndex: number) => (
                                <li key={oIndex} className="text-xs text-gray-600 flex items-start gap-1">
                                  <Zap className="w-3 h-3 mt-0.5 text-wasper-gold flex-shrink-0" />
                                  {opp}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Enterprise Strategic Recommendations */}
                <Card className="bg-gradient-to-r from-yellow-50 to-amber-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Crown className="w-5 h-5 text-wasper-gold" />
                      Enterprise Strategic Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {competitorAnalysis.recommendations?.map((rec: string, index: number) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg border">
                          <div className="w-6 h-6 rounded-full bg-wasper-gold flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-wasper-dark">{index + 1}</span>
                          </div>
                          <p className="text-sm text-gray-700">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="checklist" className="space-y-6 mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                Enterprise Marketing Execution
              </h2>
              <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Executive Performance Dashboard
              </Badge>
            </div>
            
            {/* Progress Overview */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Tasks Completed</p>
                    <p className="text-3xl font-bold" style={{ color: '#333132' }}>
                      {completedTasks.length}
                    </p>
                  </div>
                  <CheckCircle2 className="w-10 h-10" style={{ color: '#F5C72E' }} />
                </div>
              </Card>
              
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Tasks</p>
                    <p className="text-3xl font-bold" style={{ color: '#333132' }}>
                      {currentWeekTasks.length}
                    </p>
                  </div>
                  <Target className="w-10 h-10" style={{ color: '#F5C72E' }} />
                </div>
              </Card>
              
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Success Rate</p>
                    <p className="text-3xl font-bold" style={{ color: '#333132' }}>
                      {currentWeekTasks.length > 0 ? Math.round((completedTasks.length / currentWeekTasks.length) * 100) : 0}%
                    </p>
                  </div>
                  <TrendingUp className="w-10 h-10" style={{ color: '#F5C72E' }} />
                </div>
              </Card>
            </div>

            {loadingTasks ? (
              <Card className="p-8 text-center">
                <div className="animate-spin w-8 h-8 border-4 border-wasper-gold border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-gray-600">Generating enterprise marketing execution plan...</p>
                <p className="text-sm text-gray-500 mt-2">Our AI is creating strategic tasks for global market operations.</p>
              </Card>
            ) : weeklyTasksData && currentWeekTasks.length > 0 ? (
              <div className="space-y-6">
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold">{weeklyTasksData.title || `Week ${weeklyTasksData.currentWeek}: Enterprise Strategy`}</h3>
                    <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                      Week {weeklyTasksData.currentWeek} - {weeklyTasksData.businessName || 'Impact Enterprise Ltd'}
                    </Badge>
                  </div>
                  <p className="text-gray-600 mb-4">{weeklyTasksData.description || 'Strategic enterprise marketing tasks with global impact focus'}</p>
                  
                  <div className="space-y-4">
                    {currentWeekTasks.map((task: any, index: number) => (
                      <div key={index} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-gray-50">
                        <button
                          onClick={() => handleTaskCompletion(task.id, !task.completed)}
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-1 ${
                            task.completed 
                              ? 'bg-wasper-gold border-wasper-gold' 
                              : 'border-gray-300 hover:border-wasper-gold'
                          }`}
                        >
                          {task.completed && (
                            <CheckCircle2 className="w-4 h-4 text-wasper-dark" />
                          )}
                        </button>
                        
                        <div className="flex-1">
                          <h4 className={`font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                            {task.title}
                          </h4>
                          <p className={`text-sm mt-1 ${task.completed ? 'line-through text-gray-400' : 'text-gray-600'}`}>
                            {task.description}
                          </p>
                          {task.category && (
                            <Badge variant="outline" className="mt-2 text-xs">
                              {task.category}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Crown className="w-4 h-4 text-wasper-gold" />
                          <span className="text-xs text-gray-500">Enterprise</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Performance Insights */}
                <Card className="p-6 bg-gradient-to-r from-yellow-50 to-amber-50">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-wasper-gold" />
                    Enterprise Performance Insights
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-700 mb-2">Strategic Focus Areas:</p>
                      <ul className="text-xs text-gray-600 space-y-1">
                        <li>• Multi-market campaign coordination</li>
                        <li>• Advanced attribution modeling</li>
                        <li>• Executive-level reporting systems</li>
                        <li>• Global brand consistency management</li>
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm text-gray-700 mb-2">Success Metrics:</p>
                      <ul className="text-xs text-gray-600 space-y-1">
                        <li>• Cross-platform engagement rates</li>
                        <li>• Enterprise lead generation volume</li>
                        <li>• Brand authority measurement</li>
                        <li>• ROI optimization tracking</li>
                      </ul>
                    </div>
                  </div>
                </Card>
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Crown className="w-16 h-16 mx-auto mb-4" style={{ color: '#F5C72E' }} />
                <p className="text-gray-600 mb-4">No enterprise tasks available</p>
                <p className="text-sm text-gray-500">
                  Complete your strategic onboarding to get AI-generated enterprise marketing execution plans.
                </p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="notes" className="space-y-6 mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                Enterprise Knowledge Base
              </h2>
              <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Secure & Collaborative
              </Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Note Editor */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <StickyNote className="w-5 h-5" />
                    Enterprise Documentation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Document Title</label>
                      <input
                        type="text"
                        placeholder="Strategic document title"
                        value={noteTitle}
                        onChange={(e) => setNoteTitle(e.target.value)}
                        className="w-full p-3 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold placeholder:text-gray-400"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Content</label>
                      <Textarea
                        placeholder="Strategic insights, meeting notes, campaign ideas..."
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        className="min-h-[250px] text-sm p-3 placeholder:text-gray-400 focus:ring-2 focus:ring-wasper-gold focus:border-wasper-gold"
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button 
                        onClick={saveNote}
                        className="flex-1 bg-wasper-gold hover:bg-yellow-600 text-wasper-dark font-semibold"
                        disabled={!noteTitle.trim() || !noteContent.trim()}
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Save Document
                      </Button>
                      <Button 
                        onClick={() => {
                          setNoteTitle('');
                          setNoteContent('');
                          setEditingNoteId(null);
                        }}
                        variant="outline"
                        className="border-gray-300 hover:border-wasper-gold"
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Saved Notes List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-wasper-gold" />
                    Enterprise Documents ({notes.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {notes.length === 0 ? (
                      <div className="text-center py-8">
                        <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                        <p className="text-gray-500">No documents yet</p>
                        <p className="text-xs text-gray-400">Create strategic documents for your enterprise campaigns</p>
                      </div>
                    ) : (
                      notes.map((note) => (
                        <div
                          key={note.id}
                          className="p-4 border border-gray-200 rounded-lg hover:border-wasper-gold hover:bg-gray-50 transition-all"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold text-sm text-wasper-dark flex items-center gap-2">
                              <Shield className="w-3 h-3 text-wasper-gold" />
                              {note.title}
                            </h4>
                            <div className="flex gap-1">
                              <Button
                                onClick={() => loadNote(note.id)}
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0"
                              >
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              <Button
                                onClick={() => deleteNote(note.id)}
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 mb-3 line-clamp-3">
                            {note.content.substring(0, 150)}{note.content.length > 150 ? '...' : ''}
                          </p>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <div className="flex items-center gap-4">
                              <span>Created: {new Date(note.createdAt).toLocaleDateString()}</span>
                              {note.updatedAt !== note.createdAt && (
                                <span>Updated: {new Date(note.updatedAt).toLocaleDateString()}</span>
                              )}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              Enterprise
                            </Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Enterprise Features */}
            <Card className="bg-gradient-to-r from-yellow-50 to-amber-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-wasper-gold" />
                  Enterprise Knowledge Management Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4">
                    <Shield className="w-8 h-8 mx-auto mb-2 text-wasper-gold" />
                    <h4 className="font-semibold text-sm mb-1">Security & Compliance</h4>
                    <p className="text-xs text-gray-600">End-to-end encryption with audit trails</p>
                  </div>
                  <div className="text-center p-4">
                    <Users className="w-8 h-8 mx-auto mb-2 text-wasper-gold" />
                    <h4 className="font-semibold text-sm mb-1">Team Collaboration</h4>
                    <p className="text-xs text-gray-600">Multi-user access with role permissions</p>
                  </div>
                  <div className="text-center p-4">
                    <Database className="w-8 h-8 mx-auto mb-2 text-wasper-gold" />
                    <h4 className="font-semibold text-sm mb-1">Advanced Organization</h4>
                    <p className="text-xs text-gray-600">Tagging, search, and categorization</p>
                  </div>
                </div>
              </CardContent>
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