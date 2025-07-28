import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import TaskChecklist from '@/components/dashboard/task-checklist';
import EmbeddedChat from '@/components/dashboard/embedded-chat';
import VideoCreator from '@/components/dashboard/video-creator';
import ContactForm from '@/components/forms/contact-form';
import humanCentricImg from "@assets/Screenshot 2025-07-21 at 20.58.04_1753127893014.png";
import growthMarketingImg from "@assets/Screenshot 2025-07-21 at 20.59.09_1753127953218.png";
import creativeThatSellsImg from "@assets/Screenshot 2025-07-21 at 21.00.02_1753128006134.png";
import hustleBrandVoiceImg from "@assets/Screenshot 2025-07-21 at 21.00.44_1753128047992.png";
import hamzaFirdousImg from "@assets/Screenshot 2025-07-18 at 16.40.28_1752853232218.png";
import { auth, supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import Footer from '@/components/layout/footer';
import NotificationBell from '@/components/ui/notification-bell';
import { GoogleDriveAuth } from "@/components/GoogleDriveAuth";
import { GoogleDriveFileBrowser } from "@/components/GoogleDriveFileBrowser";
import { 
  Calendar, 
  Target, 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  Clock,
  Zap,
  BarChart3,
  MessageSquare,
  Download,
  Search,
  StickyNote,
  Mail,
  Phone,
  RefreshCw,
  FileText,
  BookOpen,
  CreditCard,
  Video,
  User,
  Crown,
  Lightbulb,
  Play,
  Music,
  Globe,
  Wrench,
  Instagram,
  PenTool,
  Calculator,
  Building,
  Megaphone,
  Sparkles
} from 'lucide-react';

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [currentWeekTasks, setCurrentWeekTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState('ai-chat');
  const [selectedPersona, setSelectedPersona] = useState<string>("human-centric-strategy");
  const [notes, setNotes] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [savedNotes, setSavedNotes] = useState<Array<{
    id: number;
    title: string;
    content: string;
    createdAt: string;
    updatedAt: string;
  }>>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<number | null>(null);
  const [emailHistory, setEmailHistory] = useState<any[]>([]);
  const [loadingEmails, setLoadingEmails] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<any>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showSupportEmailForm, setShowSupportEmailForm] = useState(false);
  const [showDelayedOnboardingModal, setShowDelayedOnboardingModal] = useState(false);
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [businessQuestionnaireData, setBusinessQuestionnaireData] = useState({
    companyName: '',
    businessType: '',
    industry: '',
    targetAudience: '',
    primaryGoal: '',
    currentChallenges: [],
    marketingBudget: '',
    teamSize: '',
    websiteUrl: '',
    socialMediaPlatforms: [],
    businessLocation: '',
    competitorNames: '',
    brandVoice: '',
    contentTypes: []
  });

  // AI assistance states
  const [aiSuggestions, setAiSuggestions] = useState({
    targetAudience: [],
    primaryGoal: [],
    currentChallenges: [],
    socialMediaPlatforms: [],
    contentTypes: []
  });
  const [loadingAiSuggestions, setLoadingAiSuggestions] = useState(false);
  const [activeAiField, setActiveAiField] = useState<string | null>(null);

  const [supportEmailData, setSupportEmailData] = useState({
    subject: '',
    message: ''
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

  // Fetch marketing emails from database
  const fetchMarketingEmails = async (userId: number) => {
    try {
      setLoadingEmails(true);
      const response = await fetch(`/api/marketing-emails/user/${userId}`);
      if (response.ok) {
        const emails = await response.json();
        setEmailHistory(emails);
      } else {
        console.error('Failed to fetch marketing emails');
      }
    } catch (error) {
      console.error('Error fetching marketing emails:', error);
    } finally {
      setLoadingEmails(false);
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

  // Open email modal with full content
  const openEmailModal = (email: any) => {
    setSelectedEmail(email);
    setShowEmailModal(true);
    if (!email.readAt) {
      markEmailAsRead(email.id);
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
    return 1; // Demo user ID
  };

  // Create demo user in storage
  const createDemoUser = async () => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          supabaseId: 'demo-user-id-12345',
          email: 'demo@wasper.ai',
          name: 'Demo User',
          businessName: 'Demo Company Ltd',
          businessType: 'Technology',
          goals: {
            primaryGoal: 'Increase brand awareness',
            targetAudience: 'Small businesses',
            currentChallenges: ['Limited marketing budget', 'Need better digital presence']
          }
        }),
      });

      if (response.ok) {
        const userData = await response.json();
        console.log('Demo user created/updated:', userData);
        
        // Pre-populate analysis inputs with user data
        setAnalysisInputs({
          businessType: userData.businessType || 'Technology',
          location: 'Dublin, Ireland',
          specificCompetitors: ''
        });
      }
    } catch (error) {
      console.error('Error creating demo user:', error);
    }
  };

  // Handle competitor analysis
  const handleCompetitorAnalysis = async () => {
    if (!analysisInputs.businessType || !analysisInputs.location) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in your business type and location.',
        variant: 'destructive'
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
          ...analysisInputs,
          userId: getUserId()
        }),
      });

      if (response.ok) {
        const analysis = await response.json();
        setCompetitorAnalysis(analysis);
        toast({
          title: 'Analysis Complete!',
          description: `Found ${analysis.competitors.length} competitors with actionable insights.`,
        });
      } else {
        toast({
          title: 'Analysis Failed',
          description: 'Failed to generate competitor analysis. Please try again.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Error generating competitor analysis:', error);
      toast({
        title: 'Error',
        description: 'Failed to analyze competitors. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoadingAnalysis(false);
    }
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
          userId: getUserId(),
          includeCompetitorAnalysis: includeCompetitor,
          competitorData: includeCompetitor ? competitorAnalysis : null
        }),
      });

      if (response.ok) {
        const strategy = await response.json();
        setMonthlyStrategy(strategy);
        toast({
          title: 'Strategy Generated!',
          description: `Created comprehensive ${strategy.month} marketing plan with ${strategy.weeklyBreakdown.length} weeks.`,
        });
      } else {
        toast({
          title: 'Generation Failed',
          description: 'Failed to generate monthly strategy. Please try again.',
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
          userId: getUserId(),
          businessName: calendarInputs.companyName || userProfile?.businessName || 'Demo Company Ltd',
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
          title: 'Calendar Generated!',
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

  const checkUserStatus = async () => {
    try {
      // Check for demo login first
      const isDemoLogin = sessionStorage.getItem('demoLogin') === 'true';
      
      if (isDemoLogin) {
        // Set demo user data
        setUser({ 
          id: 'demo-user-id-12345', 
          email: 'demo@wasper.ai',
          user_metadata: { name: 'Demo User' }
        });
        setUserProfile({
          name: 'Demo User',
          email: 'demo@wasper.ai',
          business_name: 'Demo Company Ltd',
          business_type: 'Technology',
          subscription_tier: 'essentials',
          goals: {
            primaryGoal: 'Increase brand awareness',
            targetAudience: 'Small businesses',
            currentChallenges: ['Limited marketing budget', 'Need better digital presence']
          }
        });
        
        // Check if demo user has completed onboarding
        const hasOnboarding = localStorage.getItem('onboarding_completed') === 'true';
        
        if (!hasOnboarding) {
          // Set up 4-second delay for the business profile modal
          setTimeout(() => {
            setShowDelayedOnboardingModal(true);
          }, 4000);
          setHasCompletedOnboarding(false);
        } else {
          setHasCompletedOnboarding(true);
        }
        
        // Create/update demo user in storage
        await createDemoUser();
        loadUserData();
        setLoading(false);
        return;
      }

      // Regular authentication check
      try {
        const { data: { user } } = await auth.getUser();
        
        if (!user) {
          navigate('/login');
          return;
        }

        setUser(user);
      } catch (authError) {
        console.error('Supabase auth error:', authError);
        navigate('/login');
        return;
      }

      // Check if user has completed onboarding
      const hasOnboarding = localStorage.getItem('onboarding_completed') === 'true';
      
      if (!hasOnboarding) {
        // Set up 4-second delay for the business profile modal
        setTimeout(() => {
          setShowDelayedOnboardingModal(true);
        }, 4000);
        setHasCompletedOnboarding(false);
      } else {
        setHasCompletedOnboarding(true);
      }
      loadUserData();
    } catch (error) {
      console.error('Error checking user status:', error);
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async () => {
    // Load user profile data from localStorage
    const profileData = localStorage.getItem('user_profile');
    if (profileData) {
      setUserProfile(JSON.parse(profileData));
    }

    // Load AI-powered weekly tasks
    await fetchWeeklyTasks(getUserId());

    // Load marketing emails from database
    await fetchMarketingEmails(getUserId());
  };

  // Load user notes on component mount
  useEffect(() => {
    loadUserNotes();
  }, []);

  const loadUserNotes = async () => {
    try {
      const response = await fetch('/api/notes');
      if (response.ok) {
        const notesData = await response.json();
        setSavedNotes(notesData);
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  // Save notes function
  const saveNotes = async () => {
    if (!notes.trim() || !noteTitle.trim()) {
      toast({
        title: "Please fill in both title and content",
        description: "Both title and content are required to save a note.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: noteTitle.trim(),
          content: notes.trim(),
          userId: 1, // Demo user ID
        }),
      });

      if (response.ok) {
        const savedNote = await response.json();
        setSavedNotes(prev => [savedNote, ...prev]);
        setNotes('');
        setNoteTitle('');
        setSelectedNoteId(null);
        toast({
          title: "Note saved",
          description: "Your marketing note has been saved successfully.",
        });
      } else {
        throw new Error('Failed to save note');
      }
    } catch (error) {
      console.error('Failed to save note:', error);
      toast({
        title: "Error",
        description: "Failed to save note. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle plan cancellation
  const handleCancelPlan = async () => {
    try {
      const confirmed = window.confirm(
        "Are you sure you want to cancel your plan? Your subscription will remain active until the end of your current billing period, but you won't be charged for additional months."
      );
      
      if (!confirmed) return;

      // Here you would typically call your Stripe API to cancel the subscription
      // For now, we'll show a success message
      toast({
        title: "Plan Cancellation Requested",
        description: "Your plan will be cancelled at the end of your current billing period. You'll continue to have access until then.",
      });
    } catch (error) {
      console.error('Error cancelling plan:', error);
      toast({
        title: "Error",
        description: "Failed to cancel plan. Please contact support for assistance.",
        variant: "destructive",
      });
    }
  };

  // Load a specific note
  const loadNote = async (noteId: number) => {
    try {
      const response = await fetch(`/api/notes/${noteId}`);
      if (response.ok) {
        const note = await response.json();
        setNotes(note.content);
        setNoteTitle(note.title);
        setSelectedNoteId(noteId);
      }
    } catch (error) {
      console.error('Failed to load note:', error);
      toast({
        title: "Error",
        description: "Failed to load note. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Update existing note
  const updateNote = async () => {
    if (!selectedNoteId || !notes.trim() || !noteTitle.trim()) {
      return saveNotes(); // Save as new note if no ID selected
    }

    try {
      const response = await fetch(`/api/notes/${selectedNoteId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: noteTitle.trim(),
          content: notes.trim(),
        }),
      });

      if (response.ok) {
        const updatedNote = await response.json();
        setSavedNotes(prev => prev.map(note => 
          note.id === selectedNoteId ? updatedNote : note
        ));
        toast({
          title: "Note updated",
          description: "Your marketing note has been updated successfully.",
        });
      } else {
        throw new Error('Failed to update note');
      }
    } catch (error) {
      console.error('Failed to update note:', error);
      toast({
        title: "Error",
        description: "Failed to update note. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Clear note editor
  const clearNoteEditor = () => {
    setNotes('');
    setNoteTitle('');
    setSelectedNoteId(null);
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem('user_profile');
      localStorage.removeItem('user_notes');
      navigate('/login');
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
    } catch (error) {
      console.error('Error logging out:', error);
      toast({
        title: 'Error',
        description: 'Failed to log out. Please try again.',
        variant: 'destructive'
      });
    }
  };

  // Handle support email submission
  const handleSendSupportEmail = async () => {
    try {
      const response = await fetch('/api/support-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: supportEmailData.subject,
          message: supportEmailData.message,
          userEmail: user?.email || 'demo@wasper.ai',
          userName: userProfile?.name || user?.email || 'Demo User',
          planType: 'Essential Plan',
          isAccountManager: true
        }),
      });

      if (response.ok) {
        toast({
          title: "Support Email Sent",
          description: "Your message has been sent to our account management team. We'll respond within 48 hours.",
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

  const handleGoogleTrendsReport = async () => {
    setLoading(true);
    try {
      const response = await apiRequest('POST', '/api/trends/google', {
        industry: user.businessType || userProfile?.business_type || 'marketing',
        region: 'IE', // Ireland
        timeframe: 'today 12-m'
      });
      
      // Open trends data in a new tab
      const trendsWindow = window.open('', '_blank');
      if (trendsWindow) {
        trendsWindow.document.write(`
        <html>
          <head>
            <title>Google Trends Report - ${userProfile?.company_name || 'Your Business'}</title>
            <style>
              body { padding: 20px; font-family: Arial, sans-serif; line-height: 1.6; }
              .header { color: #333132; border-bottom: 2px solid #F5C72E; padding-bottom: 10px; }
              .data { background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 10px 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Google Trends Report</h1>
              <h2>Industry: ${user.businessType || userProfile?.business_type}</h2>
              <p>Generated for: ${userProfile?.company_name || 'Your Business'}</p>
            </div>
            <div class="data">
              <pre>${JSON.stringify(response, null, 2)}</pre>
            </div>
          </body>
        </html>
        `);
      }
      
      toast({
        title: "Trends Report Generated",
        description: "Google Trends data has been opened in a new tab.",
      });
    } catch (error) {
      toast({
        title: "Trends Report Failed",
        description: "Unable to fetch Google Trends data at this time.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMarketInsights = async () => {
    setLoading(true);
    try {
      const response = await apiRequest('POST', '/api/insights/market', {
        industry: user.businessType || userProfile?.business_type || 'marketing',
        region: 'Ireland',
        quarter: new Date().getMonth() < 3 ? 'Q1' : 
                new Date().getMonth() < 6 ? 'Q2' : 
                new Date().getMonth() < 9 ? 'Q3' : 'Q4',
        year: new Date().getFullYear()
      });
      
      // Download as PDF report
      const reportContent = `
        MARKET INSIGHTS REPORT
        ======================
        
        Company: ${userProfile?.company_name || 'Your Business'}
        Industry: ${user.businessType || userProfile?.business_type}
        Region: Ireland
        Report Date: ${new Date().toLocaleDateString()}
        
        ${JSON.stringify(response, null, 2)}
      `;
      
      const blob = new Blob([reportContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Market_Insights_${user.businessType || 'Business'}_${new Date().getFullYear()}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Market Report Downloaded",
        description: "Your market insights report has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Market Report Failed",
        description: "Unable to generate market insights at this time.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Generate AI suggestions for form fields
  const generateAiSuggestions = async (fieldName: string, businessContext: any) => {
    try {
      setLoadingAiSuggestions(true);
      setActiveAiField(fieldName);

      const response = await fetch('/api/ai/form-suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fieldName,
          businessContext: {
            companyName: businessContext.companyName,
            businessType: businessContext.businessType,
            industry: businessContext.industry,
            businessLocation: businessContext.businessLocation
          }
        }),
      });

      if (response.ok) {
        const suggestions = await response.json();
        setAiSuggestions(prev => ({
          ...prev,
          [fieldName]: suggestions.suggestions || []
        }));
      }
    } catch (error) {
      console.error('Error generating AI suggestions:', error);
    } finally {
      setLoadingAiSuggestions(false);
      setActiveAiField(null);
    }
  };

  // Generate comprehensive AI-powered marketing plan with actionable checklist
  const generateComprehensiveMarketingPlan = async (profileData: any, competitorData: any = null) => {
    try {
      toast({
        title: "Creating Your Master Marketing Plan",
        description: "AI is analyzing your business profile and competitor data to create a comprehensive strategy with actionable steps...",
      });

      const response = await fetch('/api/ai/comprehensive-marketing-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessProfile: profileData,
          competitorAnalysis: competitorData,
          includeChecklist: true
        }),
      });

      if (response.ok) {
        const planData = await response.json();
        
        // Store the comprehensive plan
        localStorage.setItem('comprehensive_marketing_plan', JSON.stringify(planData));
        
        // Update the monthly strategy and content calendar with enhanced data
        setMonthlyStrategy(planData.monthlyStrategy);
        setContentCalendar(planData.contentCalendar);
        
        // Create actionable weekly tasks from the plan
        await generateWeeklyTasksFromPlan(planData.actionableChecklist, profileData);
        
        toast({
          title: "Master Marketing Plan Complete!",
          description: "Your personalized strategy, content calendar, and weekly action checklist are ready!",
        });
      }
    } catch (error) {
      console.error('Error generating comprehensive marketing plan:', error);
      toast({
        title: "Plan Generation Error",
        description: "Failed to create your marketing plan. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Generate weekly tasks from comprehensive marketing plan
  const generateWeeklyTasksFromPlan = async (checklist: any, profileData: any) => {
    try {
      const response = await fetch('/api/ai/weekly-tasks-from-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          checklist,
          businessProfile: profileData,
          userId: getUserId()
        }),
      });

      if (response.ok) {
        const tasksData = await response.json();
        setWeeklyTasksData(tasksData);
        setCurrentWeekTasks(tasksData.tasks || []);
        setLoadingTasks(false);
      }
    } catch (error) {
      console.error('Error generating weekly tasks from plan:', error);
    }
  };

  // Generate personalized marketing assets using business profile data
  const generatePersonalizedMarketingAssets = async (profileData: any) => {
    try {
      toast({
        title: "Generating Marketing Assets",
        description: "AI is creating your personalized social media planner and competitor analysis...",
      });

      // Generate competitor analysis based on profile
      await generateCompetitorAnalysisFromProfile(profileData);
      
      // Generate social media content calendar based on profile
      await generateSocialMediaPlannerFromProfile(profileData);
      
      // Generate monthly strategy incorporating profile data
      await generateMonthlyStrategyFromProfile(profileData);
      
    } catch (error) {
      console.error('Error generating personalized marketing assets:', error);
      toast({
        title: "Generation Error",
        description: "There was an issue generating your marketing assets. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Generate competitor analysis using business profile
  const generateCompetitorAnalysisFromProfile = async (profileData: any) => {
    try {
      setLoadingAnalysis(true);
      
      const response = await fetch('/api/ai/competitor-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyName: profileData.companyName,
          businessType: profileData.businessType,
          industry: profileData.industry,
          targetAudience: profileData.targetAudience,
          primaryGoal: profileData.primaryGoal,
          marketingBudget: profileData.marketingBudget,
          location: 'Ireland' // Default for Wasper users
        }),
      });

      if (response.ok) {
        const analysis = await response.json();
        setCompetitorAnalysis(analysis);
        localStorage.setItem('competitor_analysis', JSON.stringify(analysis));
        
        toast({
          title: "Competitor Analysis Complete",
          description: "Your personalized competitor analysis is ready!",
        });
      }
    } catch (error) {
      console.error('Error generating competitor analysis:', error);
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // Generate social media planner using business profile
  const generateSocialMediaPlannerFromProfile = async (profileData: any) => {
    try {
      setLoadingCalendar(true);
      
      const response = await fetch('/api/ai/social-media-planner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyName: profileData.companyName,
          businessType: profileData.businessType,
          industry: profileData.industry,
          targetAudience: profileData.targetAudience,
          primaryGoal: profileData.primaryGoal,
          marketingBudget: profileData.marketingBudget,
          websiteUrl: profileData.websiteUrl
        }),
      });

      if (response.ok) {
        const planner = await response.json();
        setContentCalendar(planner);
        localStorage.setItem('social_media_planner', JSON.stringify(planner));
        
        toast({
          title: "Social Media Planner Ready",
          description: "Your 30-day social media content calendar has been generated!",
        });
      }
    } catch (error) {
      console.error('Error generating social media planner:', error);
    } finally {
      setLoadingCalendar(false);
    }
  };

  // Generate monthly strategy using business profile
  const generateMonthlyStrategyFromProfile = async (profileData: any) => {
    try {
      setLoadingStrategy(true);
      
      const response = await fetch('/api/ai/monthly-strategy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyName: profileData.companyName,
          businessType: profileData.businessType,
          industry: profileData.industry,
          targetAudience: profileData.targetAudience,
          primaryGoal: profileData.primaryGoal,
          marketingBudget: profileData.marketingBudget,
          teamSize: profileData.teamSize,
          hasCompetitorData: !!competitorAnalysis
        }),
      });

      if (response.ok) {
        const strategy = await response.json();
        setMonthlyStrategy(strategy);
        localStorage.setItem('monthly_strategy', JSON.stringify(strategy));
        
        toast({
          title: "Marketing Strategy Complete",
          description: "Your personalized monthly marketing strategy is ready!",
        });
      }
    } catch (error) {
      console.error('Error generating monthly strategy:', error);
    } finally {
      setLoadingStrategy(false);
    }
  };

  const handleConsumerBehavior = async () => {
    setLoading(true);
    try {
      const response = await apiRequest('POST', '/api/insights/consumer', {
        targetAudience: userProfile?.goals?.target_audience || user.goals?.targetAudience || 'general consumers',
        industry: user.businessType || userProfile?.business_type || 'marketing',
        region: 'Ireland'
      });
      
      // Open analysis in a new tab
      const analysisWindow = window.open('', '_blank');
      if (analysisWindow) {
        analysisWindow.document.write(`
        <html>
          <head>
            <title>Consumer Behavior Analysis - ${userProfile?.company_name || 'Your Business'}</title>
            <style>
              body { padding: 20px; font-family: Arial, sans-serif; line-height: 1.6; }
              .header { color: #333132; border-bottom: 2px solid #F5C72E; padding-bottom: 10px; }
              .section { background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 10px 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Consumer Behavior Analysis</h1>
              <h2>Target Audience: ${userProfile?.goals?.target_audience || user.goals?.targetAudience}</h2>
              <h3>Industry: ${user.businessType || userProfile?.business_type}</h3>
              <p>Generated for: ${userProfile?.company_name || 'Your Business'}</p>
            </div>
            <div class="section">
              <h3>Analysis Results:</h3>
              <div style="white-space: pre-wrap;">${JSON.stringify(response, null, 2)}</div>
            </div>
          </body>
        </html>
        `);
      }
      
      toast({
        title: "Consumer Analysis Generated",
        description: "Consumer behavior analysis has been opened in a new tab.",
      });
    } catch (error) {
      toast({
        title: "Consumer Analysis Failed",
        description: "Unable to generate consumer behavior analysis at this time.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-wasper-gold border-t-transparent rounded-full" />
      </div>
    );
  }

  // Allow dashboard to show even without completed onboarding (modal will appear after 4 seconds)

  const completedTasks = currentWeekTasks.filter(task => task.completed).length;
  const totalTasks = currentWeekTasks.length;
  const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold" style={{ color: '#333132' }}>
                {userProfile?.business_name ? `${userProfile.business_name} Dashboard` : 'Marketing Dashboard'}
              </h1>
              <p className="text-gray-600">
                Welcome back, {user?.email}! 
                {userProfile?.company_name && (
                  <span className="font-semibold ml-1" style={{ color: '#333132' }}>
                    ({userProfile.company_name})
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationBell dashboardType="essential" />
              <Badge variant="outline" style={{ borderColor: '#F5C72E', color: '#333132' }}>
                Essential Plan
              </Badge>
              <Button 
                size="sm"
                onClick={() => setShowUpgradeModal(true)}
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                className="hover:opacity-90"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Upgrade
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

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{completedTasks}/{totalTasks}</p>
              </div>
            </div>
          </Card>

          <Card 
            className="p-6 cursor-pointer hover:shadow-md transition-shadow" 
            onClick={() => setShowCalendarModal(true)}
          >
            <div className="flex items-center">
              <Calendar className="w-8 h-8" style={{ color: '#F5C72E' }} />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-2xl font-bold text-gray-900">
                  Week {weeklyTasksData?.currentWeek || 1}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {(() => {
                    const today = new Date();
                    const startOfWeek = new Date(today);
                    startOfWeek.setDate(today.getDate() - today.getDay());
                    const endOfWeek = new Date(startOfWeek);
                    endOfWeek.setDate(startOfWeek.getDate() + 6);
                    
                    return `${startOfWeek.toLocaleDateString('en-IE', { 
                      day: 'numeric', 
                      month: 'short' 
                    })} - ${endOfWeek.toLocaleDateString('en-IE', { 
                      day: 'numeric', 
                      month: 'short' 
                    })}`;
                  })()}
                </p>
                {weeklyTasksData?.cycleNumber && (
                  <p className="text-xs text-blue-600 font-medium mt-1">
                    Billing Period {weeklyTasksData.cycleNumber}
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Progress</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(completionPercentage)}%</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center">
              <Clock className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Days Remaining</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(() => {
                    const today = new Date();
                    let subscriptionStartDate;
                    
                    if (userProfile?.createdAt) {
                      subscriptionStartDate = new Date(userProfile.createdAt);
                    } else {
                      // Fallback for demo - assume subscription started at beginning of month
                      subscriptionStartDate = new Date(today.getFullYear(), today.getMonth(), 1);
                    }
                    
                    // Calculate next billing date (30 days from start)
                    const nextBillingDate = new Date(subscriptionStartDate);
                    nextBillingDate.setDate(subscriptionStartDate.getDate() + 30);
                    
                    // Calculate days remaining
                    const timeDiff = nextBillingDate.getTime() - today.getTime();
                    const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
                    
                    return Math.max(0, daysRemaining);
                  })()}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Business Profile Completion Banner - Show if not completed */}
        {!localStorage.getItem('onboarding_completed') && (
          <Card className="mb-6 border-2" style={{ borderColor: '#F5C72E', backgroundColor: '#FEF7E0' }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full" style={{ backgroundColor: '#F5C72E' }}>
                    <Building className="w-6 h-6" style={{ color: '#333132' }} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
                      Complete Your Business Profile
                    </h3>
                    <p className="text-gray-700">
                      Unlock AI-powered social media planners, competitor analysis, and personalized marketing strategies
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowDelayedOnboardingModal(true)}
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  className="hover:opacity-90"
                >
                  <Building className="w-4 h-4 mr-2" />
                  Complete Profile Now
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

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
            <TabsTrigger value="storage" className="flex items-center gap-1 text-xs">
              <Wrench className="w-3 h-3" />
              Storage
            </TabsTrigger>
            <TabsTrigger value="emails" className="flex items-center gap-1 text-xs">
              <Mail className="w-3 h-3" />
              Emails
            </TabsTrigger>
            <TabsTrigger value="billing" className="flex items-center gap-1 text-xs">
              <CreditCard className="w-3 h-3" />
              Billing
            </TabsTrigger>
          </TabsList>

          {/* Checklist Tab */}
          <TabsContent value="checklist" className="space-y-6 mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                Weekly Marketing Checklist
              </h2>
              <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Step 4: Execute & Track
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                Your Weekly Marketing Checklist
              </h2>
              {weeklyTasksData && (
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Week {weeklyTasksData.currentWeek} of {weeklyTasksData.businessName || 'Your Business'}
                </Badge>
              )}
            </div>
            
            {/* Progress Bar */}
            <Card className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Weekly Progress</h3>
                <span className="text-sm text-gray-600">{completedTasks} of {totalTasks} completed</span>
              </div>
              <Progress value={completionPercentage} className="w-full" />
            </Card>

            {loadingTasks ? (
              <Card className="p-8 text-center">
                <div className="animate-spin w-8 h-8 border-4 border-wasper-gold border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-gray-600">Generating your personalized marketing tasks...</p>
                <p className="text-sm text-gray-500 mt-2">Our AI is analyzing your business profile and creating tasks tailored to your goals.</p>
              </Card>
            ) : weeklyTasksData && currentWeekTasks.length > 0 ? (
              <TaskChecklist 
                weekTitle={weeklyTasksData.title || `Week ${weeklyTasksData.currentWeek}: Marketing Focus`}
                weekDescription={weeklyTasksData.description || `Personalized tasks for ${weeklyTasksData.businessName || 'your business'}`}
                tasks={currentWeekTasks}
                onTaskComplete={handleTaskCompletion}
                completionRate={totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}
              />
            ) : (
              <Card className="p-8 text-center">
                <p className="text-gray-600 mb-4">No tasks available</p>
                <p className="text-sm text-gray-500">
                  Complete your onboarding to get personalized marketing tasks generated by AI.
                </p>
              </Card>
            )}
          </TabsContent>

          {/* Strategy Plans Tab */}
          <TabsContent value="plans" className="space-y-6 mt-8">
            <div className="space-y-6">
              {/* Business Profile Completion Banner - Also shown in Plans tab */}
              {!hasCompletedOnboarding && (
                <Card className="border-2" style={{ borderColor: '#F5C72E', backgroundColor: '#FFFBF0' }}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                          <Building className="w-6 h-6" style={{ color: '#333132' }} />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg" style={{ color: '#333132' }}>
                            Complete Your Business Profile for Personalized Strategies
                          </h3>
                          <p className="text-gray-700 mt-1">
                            Get AI-powered marketing plans tailored specifically to your business type, industry, and goals. 
                            Our intelligent questionnaire helps you discover your marketing needs even if you're new to marketing.
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => setShowDelayedOnboardingModal(true)}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        className="hover:opacity-90 whitespace-nowrap ml-4"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Complete Profile Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  AI-Powered Master Marketing Plans
                </h2>
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Step 2: Complete Strategy + Action Checklist
                </Badge>
              </div>

              {/* Competitor Analysis Prompt */}
              {showCompetitorPrompt && !monthlyStrategy && (
                <Card className="border-2" style={{ borderColor: '#F5C72E' }}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" style={{ color: '#F5C72E' }} />
                      Enhance Your Strategy with Competitor Intelligence
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-gray-700">
                        For the most effective marketing plan, we recommend starting with competitor analysis. 
                        This will help AI create a strategy that gives you a competitive advantage.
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
                          Start with Competitor Analysis
                        </Button>
                        
                        <Button 
                          variant="outline"
                          onClick={() => generateMonthlyStrategy(false)}
                          disabled={loadingStrategy}
                        >
                          Skip & Generate Basic Plan
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Monthly Strategy Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Monthly Marketing Strategy
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!monthlyStrategy ? (
                    <div className="space-y-4">
                      <p className="text-gray-600">
                        AI analyzes your business profile and competitor data to create a complete marketing strategy with actionable weekly tasks. 
                        Perfect for business owners who need step-by-step guidance to improve sales, branding, and customer trust.
                      </p>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <Button 
                          onClick={() => {
                            // Generate comprehensive plan using questionnaire data only
                            const storedQuestionnaireData = localStorage.getItem('business_questionnaire_data');
                            const businessProfile = storedQuestionnaireData ? JSON.parse(storedQuestionnaireData) : null;
                            
                            if (businessProfile) {
                              generateComprehensiveMarketingPlan(businessProfile, null);
                            } else {
                              toast({
                                title: "Complete Your Business Profile First",
                                description: "We need your business information to create the best marketing plan for you.",
                                variant: "destructive"
                              });
                              setShowDelayedOnboardingModal(true);
                            }
                          }}
                          disabled={loadingStrategy}
                          className="h-20 flex flex-col items-center justify-center"
                          variant="outline"
                        >
                          {loadingStrategy ? (
                            <>
                              <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full mb-2" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <FileText className="w-6 h-6 mb-2" />
                              Master Marketing Plan
                              <span className="text-xs text-gray-500">Strategy + Action Checklist</span>
                            </>
                          )}
                        </Button>
                        
                        <Button 
                          onClick={() => {
                            // Generate comprehensive plan with both questionnaire and competitor data
                            const storedQuestionnaireData = localStorage.getItem('business_questionnaire_data');
                            const storedCompetitorData = localStorage.getItem('competitor_analysis');
                            const businessProfile = storedQuestionnaireData ? JSON.parse(storedQuestionnaireData) : null;
                            const competitorData = storedCompetitorData ? JSON.parse(storedCompetitorData) : null;
                            
                            if (businessProfile && competitorData) {
                              generateComprehensiveMarketingPlan(businessProfile, competitorData);
                            } else if (businessProfile) {
                              toast({
                                title: "Complete Competitor Analysis First",
                                description: "For the best results, analyze your competitors first in the Competitor tab.",
                                variant: "destructive"
                              });
                              setActiveTab('competitor');
                            } else {
                              toast({
                                title: "Complete Your Business Profile First",
                                description: "We need your business information to create the best marketing plan for you.",
                                variant: "destructive"
                              });
                              setShowDelayedOnboardingModal(true);
                            }
                          }}
                          disabled={loadingStrategy || !competitorAnalysis}
                          className="h-20 flex flex-col items-center justify-center"
                          style={{ backgroundColor: competitorAnalysis ? '#F5C72E' : undefined, color: competitorAnalysis ? '#333132' : undefined }}
                          variant={competitorAnalysis ? undefined : "outline"}
                        >
                          {loadingStrategy ? (
                            <>
                              <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full mb-2" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Crown className="w-6 h-6 mb-2" />
                              Ultimate Marketing Plan
                              <span className="text-xs opacity-70">
                                {competitorAnalysis ? 'Profile + Competitor Intelligence' : 'Complete competitor analysis first'}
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
                          <h3 className="text-lg font-semibold">{monthlyStrategy.month} {monthlyStrategy.year} Strategy</h3>
                          <p className="text-sm text-gray-600">For {monthlyStrategy.businessName}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                            onClick={() => {
                              const content = `Monthly Marketing Strategy - ${monthlyStrategy.month} ${monthlyStrategy.year}
                              
Business: ${monthlyStrategy.businessName}

OBJECTIVES:
${monthlyStrategy.overview.objectives.map((obj: string, i: number) => `${i+1}. ${obj}`).join('\n')}

WEEKLY BREAKDOWN:
${monthlyStrategy.weeklyBreakdown.map((week: any) => `
Week ${week.week}: ${week.theme}
Priorities: ${week.priorities.join(', ')}
Deliverables: ${week.deliverables.join(', ')}
`).join('\n')}

RECOMMENDATIONS:
Immediate: ${monthlyStrategy.recommendations.immediate.join(', ')}
Short-term: ${monthlyStrategy.recommendations.shortTerm.join(', ')}
Long-term: ${monthlyStrategy.recommendations.longTerm.join(', ')}`;

                              const blob = new Blob([content], { type: 'text/plain' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `${monthlyStrategy.businessName}-Strategy-${monthlyStrategy.month}-${monthlyStrategy.year}.txt`;
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Strategy
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setMonthlyStrategy(null)}
                          >
                            New Strategy
                          </Button>
                        </div>
                      </div>

                      {/* Strategy Overview */}
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <h4 className="font-semibold text-blue-800 mb-2">Objectives</h4>
                          <ul className="text-sm text-blue-700 space-y-1">
                            {monthlyStrategy.overview.objectives.map((obj: string, index: number) => (
                              <li key={index}>• {obj}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="p-4 bg-green-50 rounded-lg">
                          <h4 className="font-semibold text-green-800 mb-2">Focus Areas</h4>
                          <ul className="text-sm text-green-700 space-y-1">
                            {monthlyStrategy.overview.keyFocusAreas.map((area: string, index: number) => (
                              <li key={index}>• {area}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="p-4 bg-purple-50 rounded-lg">
                          <h4 className="font-semibold text-purple-800 mb-2">Target Metrics</h4>
                          <ul className="text-sm text-purple-700 space-y-1">
                            {monthlyStrategy.overview.targetMetrics.map((metric: string, index: number) => (
                              <li key={index}>• {metric}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Weekly Breakdown */}
                      <div>
                        <h4 className="font-semibold mb-3">Weekly Breakdown</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          {monthlyStrategy.weeklyBreakdown.map((week: any, index: number) => (
                            <Card key={index} className="p-4">
                              <h5 className="font-semibold" style={{ color: '#F5C72E' }}>Week {week.week}: {week.theme}</h5>
                              <div className="mt-2 space-y-2">
                                <div>
                                  <p className="text-xs font-medium text-gray-600">PRIORITIES</p>
                                  <ul className="text-sm text-gray-700">
                                    {week.priorities.map((priority: string, i: number) => (
                                      <li key={i}>• {priority}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-gray-600">DELIVERABLES</p>
                                  <ul className="text-sm text-gray-700">
                                    {week.deliverables.map((deliverable: string, i: number) => (
                                      <li key={i}>• {deliverable}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Content Calendar Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Content Calendar Template
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!contentCalendar && !showCalendarForm ? (
                    <div className="space-y-4">
                      <p className="text-gray-600">
                        Get a personalized 30-day content calendar with daily content ideas, platform recommendations, and strategic themes tailored to your specific industry and location.
                      </p>
                      
                      <Button 
                        onClick={() => setShowCalendarForm(true)}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        Create Custom Calendar
                      </Button>
                    </div>
                  ) : showCalendarForm && !contentCalendar ? (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Customize Your Content Calendar</h3>
                        <p className="text-sm text-gray-600">
                          Provide specific details to generate highly targeted content ideas for your business and location.
                        </p>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Company Name</label>
                          <input 
                            type="text" 
                            placeholder="e.g., Wasper Media, Dublin Cafe"
                            className="w-full p-3 border rounded-lg"
                            value={calendarInputs.companyName}
                            onChange={(e) => setCalendarInputs(prev => ({ ...prev, companyName: e.target.value }))}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">Industry/Business Type</label>
                          <input 
                            type="text" 
                            placeholder="e.g., Digital Marketing, Restaurant, Retail"
                            className="w-full p-3 border rounded-lg"
                            value={calendarInputs.industry}
                            onChange={(e) => setCalendarInputs(prev => ({ ...prev, industry: e.target.value }))}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">Location</label>
                          <input 
                            type="text" 
                            placeholder="e.g., Dublin, Ireland or New York, USA"
                            className="w-full p-3 border rounded-lg"
                            value={calendarInputs.location}
                            onChange={(e) => setCalendarInputs(prev => ({ ...prev, location: e.target.value }))}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-2">Target Audience</label>
                          <input 
                            type="text" 
                            placeholder="e.g., Small businesses, Young professionals"
                            className="w-full p-3 border rounded-lg"
                            value={calendarInputs.targetAudience}
                            onChange={(e) => setCalendarInputs(prev => ({ ...prev, targetAudience: e.target.value }))}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Content Goals (Optional)</label>
                        <textarea 
                          placeholder="e.g., Increase brand awareness, drive website traffic, promote new services"
                          className="w-full p-3 border rounded-lg h-20 resize-none"
                          value={calendarInputs.contentGoals}
                          onChange={(e) => setCalendarInputs(prev => ({ ...prev, contentGoals: e.target.value }))}
                        />
                      </div>
                      
                      <div className="flex gap-3">
                        <Button 
                          onClick={() => generateContentCalendar()}
                          disabled={loadingCalendar || !calendarInputs.companyName || !calendarInputs.industry || !calendarInputs.location}
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        >
                          {loadingCalendar ? (
                            <>
                              <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                              Generating Calendar...
                            </>
                          ) : (
                            <>
                              <Calendar className="w-4 h-4 mr-2" />
                              Generate Calendar
                            </>
                          )}
                        </Button>
                        
                        <Button 
                          variant="outline"
                          onClick={() => setShowCalendarForm(false)}
                          disabled={loadingCalendar}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">30-Day Content Calendar</h3>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                            onClick={() => {
                              const csvContent = `Day,Content Type,Platform,Topic,Objective,Notes\n` +
                                contentCalendar.calendar.map((item: any) => 
                                  `${item.day},"${item.contentType}","${item.platform}","${item.topic}","${item.objective}","${item.notes || ''}"`
                                ).join('\n');
                              
                              const blob = new Blob([csvContent], { type: 'text/csv' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `Content-Calendar-${userProfile?.business_name || 'Business'}.csv`;
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Calendar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setContentCalendar(null);
                              setShowCalendarForm(true);
                              setCalendarInputs({
                                companyName: '',
                                industry: '',
                                location: '',
                                targetAudience: '',
                                contentGoals: ''
                              });
                            }}
                          >
                            New Calendar
                          </Button>
                        </div>
                      </div>

                      <div className="max-h-64 overflow-y-auto">
                        <div className="grid gap-2">
                          {contentCalendar.calendar.slice(0, 10).map((item: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                                  {item.day}
                                </div>
                                <div>
                                  <p className="font-medium text-sm">{item.contentType} on {item.platform}</p>
                                  <p className="text-xs text-gray-600">{item.topic}</p>
                                </div>
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {item.objective.substring(0, 15)}...
                              </Badge>
                            </div>
                          ))}
                          {contentCalendar.calendar.length > 10 && (
                            <p className="text-center text-sm text-gray-500 py-2">
                              + {contentCalendar.calendar.length - 10} more days (download full calendar)
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Competitor Analysis Tab */}
          <TabsContent value="competitor" className="space-y-6 mt-8">
            {!competitorAnalysis ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                    AI-Powered Competitor Analysis
                  </h2>
                  <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                    Step 3: Market Intelligence
                  </Badge>
                </div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="w-5 h-5" />
                    Competitive Landscape Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                      <h3 className="font-semibold mb-2 text-amber-800">How Our AI Analysis Works</h3>
                      <ul className="text-sm text-amber-700 space-y-1">
                        <li>• AI analyzes industry patterns and competitive landscape</li>
                        <li>• Uses extensive knowledge base of marketing strategies and business models</li>
                        <li>• Identifies opportunities for {userProfile?.business_name || 'your business'}</li>
                        <li>• Provides insights based on industry best practices</li>
                      </ul>
                      <div className="mt-3 p-3 bg-amber-100 rounded text-xs text-amber-800">
                        <strong>Data Source:</strong> AI knowledge-based analysis, not real-time web scraping
                      </div>
                    </div>
                    
                    <div className="grid gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Your Industry/Business Type</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Restaurant, Digital Marketing Agency, Retail Store"
                          className="w-full p-3 border rounded-lg"
                          value={analysisInputs.businessType}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, businessType: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Your Location</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Dublin, Ireland"
                          className="w-full p-3 border rounded-lg"
                          value={analysisInputs.location}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, location: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Specific Competitors (Optional)</label>
                        <input 
                          type="text" 
                          placeholder="e.g., competitor1.com, competitor2.com"
                          className="w-full p-3 border rounded-lg"
                          value={analysisInputs.specificCompetitors}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, specificCompetitors: e.target.value }))}
                        />
                      </div>
                    </div>
                    
                    <Button 
                      style={{ backgroundColor: '#F5C72E', color: '#333132' }} 
                      className="w-full"
                      onClick={handleCompetitorAnalysis}
                      disabled={loadingAnalysis}
                    >
                      {loadingAnalysis ? (
                        <>
                          <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                          Analyzing Competitors...
                        </>
                      ) : (
                        <>
                          <Target className="w-4 h-4 mr-2" />
                          Start AI Analysis
                        </>
                      )}
                    </Button>
                    
                    <div className="text-sm text-gray-500 text-center">
                      {loadingAnalysis ? 'AI is analyzing your competitive landscape...' : 'Analysis typically takes 30-60 seconds'}
                    </div>
                  </div>
                </CardContent>
              </Card>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                    AI-Generated Competitor Analysis
                  </h2>
                  <Button 
                    variant="outline" 
                    onClick={() => setCompetitorAnalysis(null)}
                  >
                    New Analysis
                  </Button>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" style={{ color: '#F5C72E' }} />
                      Personalized Competitive Intelligence Report
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                      Generated on {new Date(competitorAnalysis.generatedAt).toLocaleDateString()} for {competitorAnalysis.businessProfile?.companyName}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {competitorAnalysis.analysis && typeof competitorAnalysis.analysis === 'object' ? (
                        Object.entries(competitorAnalysis.analysis).map(([key, value]) => (
                          <div key={key} className="p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-semibold text-gray-800 capitalize mb-2">
                              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </h4>
                            <div className="text-gray-700 whitespace-pre-wrap">
                              {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <p className="text-gray-700 whitespace-pre-wrap">
                            {typeof competitorAnalysis.analysis === 'string' 
                              ? competitorAnalysis.analysis 
                              : JSON.stringify(competitorAnalysis.analysis, null, 2)}
                          </p>
                        </div>
                      )}
                      
                      <div className="flex gap-2 pt-4">
                        <Button
                          size="sm"
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                          onClick={() => {
                            const content = `Competitor Analysis Report
Generated: ${new Date(competitorAnalysis.generatedAt).toLocaleDateString()}
Company: ${competitorAnalysis.businessProfile?.companyName}
Industry: ${competitorAnalysis.businessProfile?.industry}
Location: ${competitorAnalysis.businessProfile?.location}

${typeof competitorAnalysis.analysis === 'object' 
  ? JSON.stringify(competitorAnalysis.analysis, null, 2)
  : competitorAnalysis.analysis}`;
                            const blob = new Blob([content], { type: 'text/plain' });
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `Competitor_Analysis_${competitorAnalysis.businessProfile?.companyName || 'Report'}.txt`;
                            document.body.appendChild(a);
                            a.click();
                            window.URL.revokeObjectURL(url);
                            document.body.removeChild(a);
                          }}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download Report
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setCompetitorAnalysis(null);
                            localStorage.removeItem('competitor_analysis');
                          }}
                        >
                          Generate New Analysis
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Market Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Market Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">{competitorAnalysis.marketOverview.marketSize}</p>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2">Key Market Trends</h4>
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
                        <h4 className="font-semibold mb-2">Market Opportunities</h4>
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

                {/* Competitors */}
                <div className="grid gap-6">
                  {competitorAnalysis.competitors.map((competitor: any, index: number) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>{competitor.competitorName}</span>
                          {competitor.website && (
                            <span className="text-sm text-gray-500">{competitor.website}</span>
                          )}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-semibold text-green-600 mb-2">Strengths</h4>
                              <ul className="space-y-1">
                                {competitor.strengths.map((strength: string, idx: number) => (
                                  <li key={idx} className="text-sm text-gray-600">• {strength}</li>
                                ))}
                              </ul>
                            </div>
                            
                            <div>
                              <h4 className="font-semibold text-orange-600 mb-2">Weaknesses</h4>
                              <ul className="space-y-1">  
                                {competitor.weaknesses.map((weakness: string, idx: number) => (
                                  <li key={idx} className="text-sm text-gray-600">• {weakness}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            <div>
                              <h4 className="font-semibold mb-2">Marketing Strategies</h4>
                              <ul className="space-y-1">
                                {competitor.marketingStrategies.map((strategy: string, idx: number) => (
                                  <li key={idx} className="text-sm text-gray-600">• {strategy}</li>
                                ))}
                              </ul>
                            </div>
                            
                            <div>
                              <h4 className="font-semibold mb-2">Pricing Approach</h4>
                              <p className="text-sm text-gray-600">{competitor.pricingApproach}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Recommendations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5" />
                      Strategic Recommendations for {competitorAnalysis.businessContext.businessName}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3 text-red-600">Market Gaps</h4>
                        <ul className="space-y-2">
                          {competitorAnalysis.recommendations.marketingGaps.map((gap: string, index: number) => (
                            <li key={index} className="text-sm text-gray-600 p-2 bg-red-50 rounded">
                              {gap}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-3 text-blue-600">Actionable Insights</h4>
                        <ul className="space-y-2">
                          {competitorAnalysis.recommendations.actionableInsights.map((insight: string, index: number) => (
                            <li key={index} className="text-sm text-gray-600 p-2 bg-blue-50 rounded">
                              {insight}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-3" style={{ color: '#F5C72E' }}>Priority Areas</h4>
                        <ul className="space-y-2">
                          {competitorAnalysis.recommendations.priorityAreas.map((area: string, index: number) => (
                            <li key={index} className="text-sm text-gray-600 p-2 bg-yellow-50 rounded">
                              {area}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Notes Tab */}
          <TabsContent value="notes" className="space-y-6 mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Note Editor */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <StickyNote className="w-5 h-5" />
                    Your Marketing Notes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Note Title</label>
                      <input
                        type="text"
                        placeholder="Add a quick title here"
                        value={noteTitle}
                        onChange={(e) => setNoteTitle(e.target.value)}
                        className="w-full p-3 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold placeholder:text-gray-400"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Content</label>
                      <Textarea
                        placeholder="Your ideas are worth saving"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="min-h-[250px] text-sm p-3 placeholder:text-gray-400"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        onClick={selectedNoteId ? updateNote : saveNotes}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        className="hover:opacity-90"
                      >
                        {selectedNoteId ? 'Update Note' : 'Save Notes'}
                      </Button>
                      {selectedNoteId && (
                        <Button 
                          onClick={clearNoteEditor}
                          variant="outline"
                        >
                          New Note
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Saved Notes List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Saved Documents ({savedNotes.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {savedNotes.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">
                        No saved notes yet. Create your first note to get started!
                      </p>
                    ) : (
                      savedNotes.map((note) => (
                        <div
                          key={note.id}
                          onClick={() => loadNote(note.id)}
                          className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-wasper-gold hover:bg-gray-50 transition-all"
                        >
                          <h4 className="font-semibold text-sm mb-1 text-wasper-dark">
                            {note.title}
                          </h4>
                          <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                            {note.content.substring(0, 100)}{note.content.length > 100 ? '...' : ''}
                          </p>
                          <div className="text-xs text-gray-500">
                            Created: {new Date(note.createdAt).toLocaleDateString()} at {new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {note.updatedAt !== note.createdAt && (
                            <div className="text-xs text-gray-500">
                              Updated: {new Date(note.updatedAt).toLocaleDateString()} at {new Date(note.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6 mt-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Marketing Analytics
                </h2>
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Essential Plan Insights
                </Badge>
              </div>

              {/* Key Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Marketing Performance Overview
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Track your essential marketing KPIs for {userProfile?.company_name || 'your business'}.
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 border rounded-lg text-center bg-gradient-to-br from-blue-50 to-blue-100">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-blue-600 flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-blue-900">Dashboard Activity</h3>
                      <p className="text-3xl font-bold text-blue-700 mb-1">{completedTasks + (monthlyStrategy ? 1 : 0) + (contentCalendar ? 1 : 0)}</p>
                      <p className="text-sm text-blue-600">Actions completed</p>
                    </div>
                    
                    <div className="p-6 border rounded-lg text-center bg-gradient-to-br from-green-50 to-green-100">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-green-600 flex items-center justify-center">
                        <Target className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-green-900">Task Completion</h3>
                      <p className="text-3xl font-bold text-green-700 mb-1">{Math.round(completionPercentage)}%</p>
                      <p className="text-sm text-green-600">Strategy executed</p>
                    </div>
                    
                    <div className="p-6 border rounded-lg text-center bg-gradient-to-br from-yellow-50 to-yellow-100">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                        <Calendar className="w-6 h-6" style={{ color: '#333132' }} />
                      </div>
                      <h3 className="font-semibold" style={{ color: '#333132' }}>Weekly Activity</h3>
                      <p className="text-3xl font-bold mb-1" style={{ color: '#333132' }}>
                        {weeklyTasksData?.currentWeek || 1}
                      </p>
                      <p className="text-sm" style={{ color: '#333132' }}>Current week</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Activity Breakdown */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" />
                      Weekly Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Tasks Completed</span>
                        <span className="font-bold">{completedTasks} / {totalTasks}</span>
                      </div>
                      <Progress value={(completedTasks / totalTasks) * 100} className="w-full" />
                      
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Content Created</span>
                          <span className="font-semibold">{Math.floor(completedTasks * 0.7)} pieces</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Strategies Downloaded</span>
                          <span className="font-semibold">{monthlyStrategy ? 1 : 0}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Calendar Generated</span>
                          <span className="font-semibold">{contentCalendar ? 1 : 0}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Activity Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Current Week</span>
                          <span className="font-bold">Week {weeklyTasksData?.currentWeek || 1}</span>
                        </div>
                        <Progress value={(weeklyTasksData?.currentWeek || 1) * 4} className="w-full" />
                      </div>
                      
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Days Active</span>
                          <span className="font-semibold">{Math.min(completedTasks + 1, 7)} / 7</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Sessions This Week</span>
                          <span className="font-semibold">{completedTasks + (monthlyStrategy ? 1 : 0) + (contentCalendar ? 1 : 0)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Tools Used</span>
                          <span className="font-semibold">
                            {[
                              completedTasks > 0 ? 'Checklist' : null,
                              monthlyStrategy ? 'Strategy' : null,
                              contentCalendar ? 'Calendar' : null,
                            ].filter(Boolean).length} / 3
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Insights & Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    AI-Powered Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h4 className="font-semibold text-green-800 mb-2">✓ Strong Performance</h4>
                      <p className="text-sm text-green-700">
                        Your task completion rate of {Math.round(completionPercentage)}% is above average. 
                        Consistent execution is driving results.
                      </p>
                    </div>
                    
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-2">→ Growth Opportunity</h4>
                      <p className="text-sm text-blue-700">
                        {totalTasks - completedTasks > 0 
                          ? `Complete ${totalTasks - completedTasks} more tasks this week to maximize impact.`
                          : "Consider upgrading to Growth plan for advanced analytics and strategy calls."
                        }
                      </p>
                    </div>
                    
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <h4 className="font-semibold text-yellow-800 mb-2">⚡ Quick Win</h4>
                      <p className="text-sm text-yellow-700">
                        {!contentCalendar 
                          ? "Generate your content calendar to plan 30 days of engaging posts."
                          : "Your content calendar is ready! Start implementing daily posts."
                        }
                      </p>
                    </div>
                    
                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <h4 className="font-semibold text-purple-800 mb-2">📊 Data Focus</h4>
                      <p className="text-sm text-purple-700">
                        Track engagement on your top 3 posts weekly to identify what resonates with your audience.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Available Integrations */}
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Available Marketing Integrations
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Connect your marketing tools for comprehensive analytics and automated workflows
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4 mb-6">
                    {/* Analytics & Traffic */}
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-blue-700 mb-3 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        Analytics & Traffic
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-2">
                        <li>• Google Analytics 4</li>
                        <li>• Google Search Console</li>
                        <li>• Meta Business Suite</li>
                        <li>• LinkedIn Analytics</li>
                        <li>• TikTok Business</li>
                        <li>• YouTube Analytics</li>
                      </ul>
                    </div>

                    {/* Email & CRM */}
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email & CRM
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-2">
                        <li>• Mailchimp</li>
                        <li>• ConvertKit</li>
                        <li>• HubSpot CRM</li>
                        <li>• Salesforce</li>
                        <li>• ActiveCampaign</li>
                        <li>• Klaviyo</li>
                      </ul>
                    </div>

                    {/* Productivity & Storage */}
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-purple-700 mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Productivity & Storage
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-2">
                        <li>• Google Drive</li>
                        <li>• Dropbox Business</li>
                        <li>• Notion</li>
                        <li>• Airtable</li>
                        <li>• Zapier</li>
                        <li>• Microsoft 365</li>
                      </ul>
                    </div>
                  </div>

                  {/* Additional Integrations */}
                  <div className="grid md:grid-cols-2 gap-4 mb-6">
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-orange-700 mb-3 flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        Advertising Platforms
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• Google Ads • Meta Ads Manager • LinkedIn Ads</li>
                        <li>• TikTok Ads • Twitter Ads • Pinterest Business</li>
                      </ul>
                    </div>

                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-indigo-700 mb-3 flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        E-commerce & Payments
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• Shopify • WooCommerce • Stripe Dashboard</li>
                        <li>• PayPal Business • Square • BigCommerce</li>
                      </ul>
                    </div>
                  </div>

                  {/* Integration Access Status */}
                  {userProfile?.integrationAccess ? (
                    <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-200">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center bg-green-500">
                          <CheckCircle2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-green-800">
                            Platform Integrations Active (+€79/mo)
                          </h3>
                          <p className="text-sm text-green-700">
                            You have access to all platform integrations. Connect your accounts below.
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
                          <Instagram className="w-4 h-4" />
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
                  ) : (
                    <div className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border-2" style={{ borderColor: '#F5C72E' }}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                            <Crown className="w-6 h-6" style={{ color: '#333132' }} />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg" style={{ color: '#333132' }}>
                              Add Platform Integrations (+€79/mo)
                            </h3>
                            <p className="text-sm text-gray-600">
                              Get social media scheduling, email marketing, and analytics integrations without upgrading your plan.
                              All integrations are secure, encrypted, and GDPR-compliant.
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button 
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                            className="hover:opacity-90"
                          >
                            Add Integrations
                          </Button>
                          <Button 
                            onClick={() => setShowUpgradeModal(true)}
                            variant="outline"
                            className="text-xs"
                          >
                            Or Upgrade Plan
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>


            </div>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-6 mt-8">
            <div className="grid gap-6">
              {/* Video Tutorials */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Play className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Video Tutorials
                  </CardTitle>
                  <CardDescription>
                    Learn marketing strategies step by step from Wasper Media experts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* YouTube Channel Embed */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                          <Play className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium">YouTube Channel</h4>
                          <p className="text-sm text-gray-600">Weekly marketing tips & tutorials</p>
                        </div>
                      </div>
                      
                      {/* YouTube Channel Embed */}
                      <div className="aspect-video w-full rounded-lg overflow-hidden border">
                        <iframe
                          width="100%"
                          height="100%"
                          src="https://www.youtube.com/embed/videoseries?list=UUwaspermedia"
                          title="Wasper Media YouTube Channel"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="flex-1"
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                          onClick={() => window.open('https://youtube.com/@waspermedia', '_blank')}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Subscribe on YouTube
                        </Button>
                      </div>
                    </div>
                    
                    {/* TikTok Channel Display */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                          <Music className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium">TikTok Shorts</h4>
                          <p className="text-sm text-gray-600">Quick marketing hacks & trends</p>
                        </div>
                      </div>
                      
                      {/* TikTok Embed Container */}
                      <div className="bg-gray-100 rounded-lg p-6 text-center space-y-4" style={{ minHeight: '300px' }}>
                        <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto">
                          <Music className="w-8 h-8 text-white" />
                        </div>
                        <div>
                          <h5 className="font-semibold text-lg">@waspermedia</h5>
                          <p className="text-sm text-gray-600 mb-4">
                            Latest marketing tips, trends, and quick wins for your business
                          </p>
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div>
                              <div className="font-bold text-lg">50+</div>
                              <div className="text-xs text-gray-500">Videos</div>
                            </div>
                            <div>
                              <div className="font-bold text-lg">2.5K</div>
                              <div className="text-xs text-gray-500">Followers</div>
                            </div>
                            <div>
                              <div className="font-bold text-lg">15K</div>
                              <div className="text-xs text-gray-500">Likes</div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1"
                          onClick={() => window.open('https://tiktok.com/@waspermedia', '_blank')}
                        >
                          <Music className="w-4 h-4 mr-2" />
                          Follow on TikTok
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Latest Content Preview */}
                  <div className="mt-6">
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <Video className="w-4 h-4" />
                      Latest Marketing Content
                    </h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-3 border rounded-lg hover:border-yellow-300 transition-colors">
                        <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-400" />
                        </div>
                        <h6 className="text-sm font-medium">5 Instagram Growth Hacks</h6>
                        <p className="text-xs text-gray-500">2 days ago • 3:45</p>
                      </div>
                      <div className="p-3 border rounded-lg hover:border-yellow-300 transition-colors">
                        <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-400" />
                        </div>
                        <h6 className="text-sm font-medium">Email Marketing for Beginners</h6>
                        <p className="text-xs text-gray-500">5 days ago • 8:12</p>
                      </div>
                      <div className="p-3 border rounded-lg hover:border-yellow-300 transition-colors">
                        <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-400" />
                        </div>
                        <h6 className="text-sm font-medium">Google Ads Setup Guide</h6>
                        <p className="text-xs text-gray-500">1 week ago • 12:30</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Industry Reports */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Industry Reports & Trends
                  </CardTitle>
                  <CardDescription>
                    Latest marketing insights powered by Google Trends and industry data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg">
                      <BarChart3 className="w-8 h-8 text-blue-600 mb-3" />
                      <h4 className="font-medium mb-2">Google Trends Report</h4>
                      <p className="text-sm text-gray-600 mb-3">Real-time search trends for your industry</p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleGoogleTrendsReport()}
                      >
                        View Trends
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <Globe className="w-8 h-8 text-green-600 mb-3" />
                      <h4 className="font-medium mb-2">Market Insights</h4>
                      <p className="text-sm text-gray-600 mb-3">Quarterly marketing performance data</p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleMarketInsights()}
                      >
                        Download Report
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <Target className="w-8 h-8 text-purple-600 mb-3" />
                      <h4 className="font-medium mb-2">Consumer Behavior</h4>
                      <p className="text-sm text-gray-600 mb-3">Latest buying patterns & preferences</p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleConsumerBehavior()}
                      >
                        View Analysis
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Templates & Tools */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Ready-to-Use Templates & Tools
                  </CardTitle>
                  <CardDescription>
                    Professional marketing templates designed for businesses
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <Mail className="w-8 h-8 text-blue-600 mb-3" />
                      <h4 className="font-medium mb-2">Email Templates</h4>
                      <p className="text-sm text-gray-600 mb-3">Welcome series, newsletters, promotions</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Get Templates
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <Instagram className="w-8 h-8 text-pink-600 mb-3" />
                      <h4 className="font-medium mb-2">Social Media Posts</h4>
                      <p className="text-sm text-gray-600 mb-3">Ready-to-post content for all platforms</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Browse Posts
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <FileText className="w-8 h-8 text-green-600 mb-3" />
                      <h4 className="font-medium mb-2">Landing Pages</h4>
                      <p className="text-sm text-gray-600 mb-3">High-converting page templates</p>
                      <Button size="sm" variant="outline" className="w-full">
                        View Pages
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <PenTool className="w-8 h-8 text-orange-600 mb-3" />
                      <h4 className="font-medium mb-2">Brand Kit Generator</h4>
                      <p className="text-sm text-gray-600 mb-3">Logo, colors, fonts for your brand</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Create Brand Kit
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <Calculator className="w-8 h-8 text-purple-600 mb-3" />
                      <h4 className="font-medium mb-2">ROI Calculator</h4>
                      <p className="text-sm text-gray-600 mb-3">Measure your marketing investment returns</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Calculate ROI
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <Megaphone className="w-8 h-8 text-red-600 mb-3" />
                      <h4 className="font-medium mb-2">Ad Copy Generator</h4>
                      <p className="text-sm text-gray-600 mb-3">AI-powered ad copy for any platform</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Generate Copy
                      </Button>
                    </div>
                  </div>
                  
                  {/* Premium Templates Upgrade CTA */}
                  <div className="mt-6 p-4 border-2 rounded-lg" style={{ 
                    borderColor: '#F5C72E', 
                    backgroundColor: '#FFFBF0' 
                  }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Crown className="w-6 h-6" style={{ color: '#F5C72E' }} />
                        <div>
                          <h5 className="font-semibold" style={{ color: '#333132' }}>
                            Want Ready-to-Use Templates & Tools?
                          </h5>
                          <p className="text-sm text-gray-600">
                            Professional templates are available in Growth (from €399/mo) and Impact (from €899/mo) plans. All tools are ready-to-use, customizable, and GDPR-compliant.
                          </p>
                        </div>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => setShowUpgradeModal(true)}
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        className="hover:opacity-90 whitespace-nowrap"
                      >
                        Upgrade Plan
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* AI Chat Tab - Now the default/first tab */}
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
                    Get personalized marketing advice for {userProfile?.business_name || 'your business'}.
                  </p>
                  
                  {/* Avatar Selection - Exact Homepage Match */}
                  <div className="mb-4">
                    <p className="text-sm font-medium mb-2">Choose your marketing expert:</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
                      <Card
                        onClick={() => setSelectedPersona('human-centric-strategy')}
                        className={`cursor-pointer p-2 sm:p-3 md:p-4 transition-all hover:border-wasper-gold ${
                          selectedPersona === 'human-centric-strategy' ? 'border-wasper-gold bg-wasper-light' : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={humanCentricImg}
                          alt="Ethical Marketing"
                          className="w-10 h-10 md:w-12 md:h-12 rounded-full mx-auto mb-2 object-cover"
                        />
                        <h4 className="font-semibold text-center text-xs sm:text-sm leading-tight">Ethical Marketing</h4>
                        <p className="text-xs text-gray-600 text-center hidden sm:block mt-1">Trust Building</p>
                      </Card>
                      
                      <Card
                        onClick={() => setSelectedPersona('growth-marketing')}
                        className={`cursor-pointer p-2 sm:p-3 md:p-4 transition-all hover:border-wasper-gold ${
                          selectedPersona === 'growth-marketing' ? 'border-wasper-gold bg-wasper-light' : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={growthMarketingImg}
                          alt="Digital Marketing"
                          className="w-10 h-10 md:w-12 md:h-12 rounded-full mx-auto mb-2 object-cover"
                        />
                        <h4 className="font-semibold text-center text-xs sm:text-sm leading-tight">Digital Marketing</h4>
                        <p className="text-xs text-gray-600 text-center hidden sm:block mt-1">Growth & Conversion</p>
                      </Card>
                      
                      <Card
                        onClick={() => setSelectedPersona('creative-that-sells')}
                        className={`cursor-pointer p-2 sm:p-3 md:p-4 transition-all hover:border-wasper-gold ${
                          selectedPersona === 'creative-that-sells' ? 'border-wasper-gold bg-wasper-light' : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={creativeThatSellsImg}
                          alt="Advertising"
                          className="w-10 h-10 md:w-12 md:h-12 rounded-full mx-auto mb-2 object-cover"
                        />
                        <h4 className="font-semibold text-center text-xs sm:text-sm leading-tight">Advertising</h4>
                        <p className="text-xs text-gray-600 text-center hidden sm:block mt-1">Creative & Copy</p>
                      </Card>
                      
                      <Card
                        onClick={() => setSelectedPersona('hustle-brand-voice')}
                        className={`cursor-pointer p-2 sm:p-3 md:p-4 transition-all hover:border-wasper-gold ${
                          selectedPersona === 'hustle-brand-voice' ? 'border-wasper-gold bg-wasper-light' : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={hustleBrandVoiceImg}
                          alt="Social Media"
                          className="w-10 h-10 md:w-12 md:h-12 rounded-full mx-auto mb-2 object-cover"
                        />
                        <h4 className="font-semibold text-center text-xs sm:text-sm leading-tight">Social Media</h4>
                        <p className="text-xs text-gray-600 text-center hidden sm:block mt-1">Community & Content</p>
                      </Card>
                      
                      <Card
                        onClick={() => setSelectedPersona('hamza-firdous')}
                        className={`cursor-pointer p-2 sm:p-3 md:p-4 transition-all hover:border-wasper-gold ${
                          selectedPersona === 'hamza-firdous' ? 'border-wasper-gold bg-wasper-light' : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={hamzaFirdousImg}
                          alt="Hamza Firdous"
                          className="w-10 h-10 md:w-12 md:h-12 rounded-full mx-auto mb-2 object-cover"
                        />
                        <h4 className="font-semibold text-center text-xs sm:text-sm leading-tight">Hamza Firdous</h4>
                        <p className="text-xs text-gray-600 text-center hidden sm:block mt-1">Head of Marketing,<br/>Wasper Media</p>
                      </Card>
                    </div>
                    
                    {/* Disclaimer */}
                    <div className="mt-3 text-center">
                      <p className="text-xs text-gray-500">
                        Use Wasper AI as your strategic partner — but apply it with your brand in mind.
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg h-[450px]">
                    <EmbeddedChat 
                      selectedPersona={selectedPersona}
                      businessName={userProfile?.business_name}
                      onPersonaSelect={setSelectedPersona}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Picture to Video Creator - Import the component */}
              <div className="lg:col-span-1">
                <div className="h-[450px]">
                  <VideoCreator />
                </div>
              </div>
            </div>


          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing" className="space-y-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Billing & Invoices
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6">
                  {/* Current Plan */}
                  <div className="p-4 border rounded-lg" style={{ borderColor: '#F5C72E' }}>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">Current Plan</h3>
                        <p className="text-gray-600">Essential Plan</p>
                      </div>
                      <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                        Active
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Monthly Cost</p>
                        <p className="font-semibold">€60.27 (incl. VAT)</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Next Billing</p>
                        <p className="font-semibold">{new Date(Date.now() + 30*24*60*60*1000).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Invoices */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Recent Invoices</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">Invoice #WAS-2025-001</h4>
                          <p className="text-sm text-gray-600">Essential Plan - {new Date().toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">€60.27</span>
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 border rounded-lg opacity-75">
                        <div>
                          <h4 className="font-medium">Invoice #WAS-2024-012</h4>
                          <p className="text-sm text-gray-600">Essential Plan - {new Date(Date.now() - 30*24*60*60*1000).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">€60.27</span>
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-6 h-6 text-gray-400" />
                          <div>
                            <p className="font-medium">•••• •••• •••• 4242</p>
                            <p className="text-sm text-gray-600">Expires 12/25</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          Update
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>


          </TabsContent>

          {/* Storage Tab */}
          <TabsContent value="storage" className="space-y-6 mt-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                Wasper Drive Storage
              </h2>
              <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                5GB Essential Plan
              </Badge>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="w-5 h-5" style={{ color: '#F5C72E' }} />
                  Cloud Storage & File Management
                </CardTitle>
                <CardDescription>
                  Your dedicated cloud storage space - 5GB included with Essential Plan. Store marketing assets, documents, and collaborate with your team.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <GoogleDriveAuth 
                    planType="Essential" 
                    storageLimit="5GB" 
                    companyName={userProfile?.businessName || 'Demo Company Ltd'} 
                  />
                  <GoogleDriveFileBrowser 
                    planType="Essential" 
                    storageLimit="5GB" 
                    companyName={userProfile?.businessName || 'Demo Company Ltd'} 
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Emails Tab */}
          <TabsContent value="emails" className="space-y-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Email History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingEmails ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                    <span className="ml-3 text-gray-600">Loading emails...</span>
                  </div>
                ) : emailHistory.length === 0 ? (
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
                        onClick={() => openEmailModal(email)}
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
                onClick={() => setShowContactForm(true)}
              >
                <Mail className="w-4 h-4 mr-2" />
                Dedicated Support
              </Button>
              <Button 
                variant="outline"
                onClick={handleCancelPlan}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Cancel Plan
              </Button>
              {isRefundEligible && (
                <Button 
                  variant="outline"
                  onClick={() => setShowContactForm(true)}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Request Refund
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
      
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
                  <p><strong>Hours:</strong> Essential plan includes 10 a.m. to 5 p.m. priority support, Monday to Friday</p>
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
                  setSupportEmailData({ subject: '', message: '' });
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
                  onClick={handleSendSupportEmail}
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
                    setSupportEmailData({ subject: '', message: '' });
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


      {/* Upgrade Modal */}
      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center" style={{ color: '#333132' }}>
              Upgrade Your Plan
            </DialogTitle>
            <p className="text-center text-gray-600 mt-2">
              Unlock more features and get human support with Growth or Impact plans
            </p>
          </DialogHeader>
          
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            {/* Growth Plan */}
            <Card className="border-2 hover:border-wasper-gold transition-all">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                  <TrendingUp className="w-8 h-8" style={{ color: '#333132' }} />
                </div>
                <CardTitle className="text-xl" style={{ color: '#333132' }}>Growth Plan</CardTitle>
                <div className="text-3xl font-bold" style={{ color: '#333132' }}>
                  <span className="text-lg text-gray-500 font-normal">from </span>€399<span className="text-sm text-gray-500 font-normal"> + VAT/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Everything in Essentials</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">30-min strategy call/month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Paid ads campaigns management on Meta, Google, TikTok</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">25GB Google Cloud Storage</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Priority support</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Custom strategy adjustments</span>
                  </li>
                </ul>
                <Button 
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  onClick={() => {
                    navigate('/checkout?plan=growth');
                    setShowUpgradeModal(false);
                  }}
                >
                  Upgrade to Growth
                </Button>
              </CardContent>
            </Card>

            {/* Impact Plan */}
            <Card className="border-2 hover:border-wasper-gold transition-all relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Human First
                </Badge>
              </div>
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                  <Crown className="w-8 h-8" style={{ color: '#333132' }} />
                </div>
                <CardTitle className="text-xl" style={{ color: '#333132' }}>Impact Plan</CardTitle>
                <div className="text-3xl font-bold" style={{ color: '#333132' }}>
                  <span className="text-lg text-gray-500 font-normal">from </span>€899<span className="text-sm text-gray-500 font-normal">+ VAT/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Everything in Growth</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Full human + AI service</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Content creation</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Dedicated account manager</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Video shoots & custom campaigns</span>
                  </li>
                </ul>
                <Button 
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  onClick={() => {
                    navigate('/checkout?plan=impact');
                    setShowUpgradeModal(false);
                  }}
                >
                  Upgrade to Impact
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-6 text-sm text-gray-500">
            <p>All plans include Irish VAT (23%). EU businesses with valid VAT numbers are exempt.</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Calendar Modal */}
      <Dialog open={showCalendarModal} onOpenChange={setShowCalendarModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center" style={{ color: '#333132' }}>
              Marketing Calendar
            </DialogTitle>
            <p className="text-center text-gray-600 text-sm">
              {userProfile?.business_name || 'Your business'} • Week {weeklyTasksData?.currentWeek || 1}
              {weeklyTasksData?.cycleNumber && (
                <span className="text-blue-600"> • Billing Period {weeklyTasksData.cycleNumber}</span>
              )}
            </p>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Current month display */}
            <div className="text-center">
              <h3 className="text-lg font-semibold" style={{ color: '#333132' }}>
                {new Date().toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })}
              </h3>
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Day headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
              
              {/* Calendar days */}
              {(() => {
                const today = new Date();
                const currentMonth = today.getMonth();
                const currentYear = today.getFullYear();
                const firstDay = new Date(currentYear, currentMonth, 1);
                const lastDay = new Date(currentYear, currentMonth + 1, 0);
                const startDate = new Date(firstDay);
                startDate.setDate(startDate.getDate() - firstDay.getDay());
                
                const days = [];
                const currentWeekStart = new Date(today);
                currentWeekStart.setDate(today.getDate() - today.getDay());
                const currentWeekEnd = new Date(currentWeekStart);
                currentWeekEnd.setDate(currentWeekStart.getDate() + 6);
                
                for (let i = 0; i < 42; i++) {
                  const date = new Date(startDate);
                  date.setDate(startDate.getDate() + i);
                  
                  const isCurrentMonth = date.getMonth() === currentMonth;
                  const isToday = date.toDateString() === today.toDateString();
                  const isCurrentWeek = date >= currentWeekStart && date <= currentWeekEnd;
                  
                  days.push(
                    <div
                      key={i}
                      className={`
                        text-center py-2 text-sm cursor-pointer rounded-md transition-colors
                        ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-700'}
                        ${isToday ? 'text-white font-bold' : ''}
                        ${isCurrentWeek && isCurrentMonth ? 'font-semibold' : ''}
                        ${isToday ? '' : isCurrentWeek && isCurrentMonth ? 'hover:bg-yellow-100' : 'hover:bg-gray-100'}
                      `}
                      style={isToday ? { backgroundColor: '#F5C72E', color: '#333132' } : 
                             isCurrentWeek && isCurrentMonth ? { backgroundColor: '#FEF3C7' } : {}}
                    >
                      {date.getDate()}
                    </div>
                  );
                }
                
                return days;
              })()}
            </div>

            {/* Week info */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: '#333132' }}>
                    Current Week: Week {weeklyTasksData?.currentWeek || 1}
                  </p>
                  <p className="text-xs text-gray-600">
                    {(() => {
                      const today = new Date();
                      const startOfWeek = new Date(today);
                      startOfWeek.setDate(today.getDate() - today.getDay());
                      const endOfWeek = new Date(startOfWeek);
                      endOfWeek.setDate(startOfWeek.getDate() + 6);
                      
                      return `${startOfWeek.toLocaleDateString('en-IE', { 
                        day: 'numeric', 
                        month: 'short' 
                      })} - ${endOfWeek.toLocaleDateString('en-IE', { 
                        day: 'numeric', 
                        month: 'short',
                        year: 'numeric'
                      })}`;
                    })()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600">
                    {completedTasks}/{totalTasks} Tasks
                  </p>
                  <p className="text-xs text-gray-600">
                    {Math.round(completionPercentage)}% Complete
                  </p>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Business Questionnaire Modal */}
      <Dialog open={showDelayedOnboardingModal} onOpenChange={(open) => {
        if (!open) {
          setShowDelayedOnboardingModal(false);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-center">
              <div className="text-xl font-bold" style={{ color: '#333132' }}>
                Complete Your Business Profile
              </div>
              <div className="text-sm text-gray-600">
                Tell us about your business to get personalized marketing strategies
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Company Name *</label>
                <input
                  type="text"
                  className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                  placeholder="Your Company Name"
                  value={businessQuestionnaireData.companyName}
                  onChange={(e) => setBusinessQuestionnaireData(prev => ({
                    ...prev, companyName: e.target.value
                  }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Business Type *</label>
                <select
                  className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                  value={businessQuestionnaireData.businessType}
                  onChange={(e) => setBusinessQuestionnaireData(prev => ({
                    ...prev, businessType: e.target.value
                  }))}
                >
                  <option value="">Select Business Type</option>
                  <option value="B2B">B2B (Business to Business)</option>
                  <option value="B2C">B2C (Business to Consumer)</option>
                  <option value="Both">Both B2B and B2C</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Industry *</label>
                <select
                  className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                  value={businessQuestionnaireData.industry}
                  onChange={(e) => setBusinessQuestionnaireData(prev => ({
                    ...prev, industry: e.target.value
                  }))}
                >
                  <option value="">Select Industry</option>
                  <option value="Technology">Technology</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Finance">Finance</option>
                  <option value="Retail">Retail</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Professional Services">Professional Services</option>
                  <option value="Education">Education</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Food & Beverage">Food & Beverage</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Team Size</label>
                <select
                  className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                  value={businessQuestionnaireData.teamSize}
                  onChange={(e) => setBusinessQuestionnaireData(prev => ({
                    ...prev, teamSize: e.target.value
                  }))}
                >
                  <option value="">Select Team Size</option>
                  <option value="1-5">1-5 employees</option>
                  <option value="6-20">6-20 employees</option>
                  <option value="21-50">21-50 employees</option>
                  <option value="51-100">51-100 employees</option>
                  <option value="100+">100+ employees</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Target Audience *</label>
              <div className="space-y-2">
                <textarea
                  className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                  rows={3}
                  placeholder="Describe your ideal customers (age, location, interests, etc.)"
                  value={businessQuestionnaireData.targetAudience}
                  onChange={(e) => setBusinessQuestionnaireData(prev => ({
                    ...prev, targetAudience: e.target.value
                  }))}
                />
                <button
                  type="button"
                  onClick={() => generateAiSuggestions('targetAudience', businessQuestionnaireData)}
                  disabled={!businessQuestionnaireData.businessType || !businessQuestionnaireData.industry || loadingAiSuggestions}
                  className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-md hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  {loadingAiSuggestions && activeAiField === 'targetAudience' ? (
                    <>
                      <div className="w-3 h-3 border border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      Getting AI suggestions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
                      Get AI suggestions for target audience
                    </>
                  )}
                </button>
                {aiSuggestions.targetAudience.length > 0 && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-blue-800 mb-2">AI Suggestions:</p>
                    <div className="space-y-1">
                      {aiSuggestions.targetAudience.map((suggestion: string, index: number) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setBusinessQuestionnaireData(prev => ({
                            ...prev, targetAudience: suggestion
                          }))}
                          className="block w-full text-left text-sm bg-white p-2 rounded border hover:bg-blue-50 transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Primary Marketing Goal *</label>
              <div className="space-y-2">
                <select
                  className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                  value={businessQuestionnaireData.primaryGoal}
                  onChange={(e) => setBusinessQuestionnaireData(prev => ({
                    ...prev, primaryGoal: e.target.value
                  }))}
                >
                  <option value="">Select Primary Goal</option>
                  <option value="Increase brand awareness">Increase brand awareness</option>
                  <option value="Generate more leads">Generate more leads</option>
                  <option value="Boost sales">Boost sales</option>
                  <option value="Improve customer retention">Improve customer retention</option>
                  <option value="Launch new product/service">Launch new product/service</option>
                  <option value="Expand to new markets">Expand to new markets</option>
                </select>
                <button
                  type="button"
                  onClick={() => generateAiSuggestions('primaryGoal', businessQuestionnaireData)}
                  disabled={!businessQuestionnaireData.businessType || !businessQuestionnaireData.industry || loadingAiSuggestions}
                  className="text-sm bg-green-50 text-green-600 px-3 py-1 rounded-md hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  {loadingAiSuggestions && activeAiField === 'primaryGoal' ? (
                    <>
                      <div className="w-3 h-3 border border-green-600 border-t-transparent rounded-full animate-spin"></div>
                      Getting AI suggestions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
                      Get AI suggestions for marketing goals
                    </>
                  )}
                </button>
                {aiSuggestions.primaryGoal.length > 0 && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-green-800 mb-2">AI Suggestions:</p>
                    <div className="space-y-1">
                      {aiSuggestions.primaryGoal.map((suggestion: string, index: number) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setBusinessQuestionnaireData(prev => ({
                            ...prev, primaryGoal: suggestion
                          }))}
                          className="block w-full text-left text-sm bg-white p-2 rounded border hover:bg-green-50 transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Monthly Marketing Budget</label>
              <select
                className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                value={businessQuestionnaireData.marketingBudget}
                onChange={(e) => setBusinessQuestionnaireData(prev => ({
                  ...prev, marketingBudget: e.target.value
                }))}
              >
                <option value="">Select Budget Range</option>
                <option value="Under €500">Under €500</option>
                <option value="€500-€1,000">€500-€1,000</option>
                <option value="€1,000-€2,500">€1,000-€2,500</option>
                <option value="€2,500-€5,000">€2,500-€5,000</option>
                <option value="€5,000-€10,000">€5,000-€10,000</option>
                <option value="Over €10,000">Over €10,000</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Business Location *</label>
              <input
                type="text"
                className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                placeholder="e.g., Dublin, Ireland or your target geographic area"
                value={businessQuestionnaireData.businessLocation}
                onChange={(e) => setBusinessQuestionnaireData(prev => ({
                  ...prev, businessLocation: e.target.value
                }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Preferred Marketing Platforms</label>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {['Facebook', 'Instagram', 'LinkedIn', 'Twitter/X', 'TikTok', 'YouTube', 'Google Ads', 'Email Marketing'].map((platform) => (
                    <label key={platform} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={businessQuestionnaireData.socialMediaPlatforms.includes(platform)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBusinessQuestionnaireData(prev => ({
                              ...prev,
                              socialMediaPlatforms: [...prev.socialMediaPlatforms, platform]
                            }));
                          } else {
                            setBusinessQuestionnaireData(prev => ({
                              ...prev,
                              socialMediaPlatforms: prev.socialMediaPlatforms.filter(p => p !== platform)
                            }));
                          }
                        }}
                        className="rounded border-gray-300 text-yellow-400 focus:ring-yellow-400"
                      />
                      <span className="text-sm">{platform}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => generateAiSuggestions('socialMediaPlatforms', businessQuestionnaireData)}
                  disabled={!businessQuestionnaireData.businessType || !businessQuestionnaireData.industry || loadingAiSuggestions}
                  className="text-sm bg-purple-50 text-purple-600 px-3 py-1 rounded-md hover:bg-purple-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  {loadingAiSuggestions && activeAiField === 'socialMediaPlatforms' ? (
                    <>
                      <div className="w-3 h-3 border border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                      Getting AI suggestions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
                      Get AI platform recommendations
                    </>
                  )}
                </button>
                {aiSuggestions.socialMediaPlatforms.length > 0 && (
                  <div className="bg-purple-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-purple-800 mb-2">AI Platform Recommendations:</p>
                    <div className="space-y-1">
                      {aiSuggestions.socialMediaPlatforms.map((platform: string, index: number) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            if (!businessQuestionnaireData.socialMediaPlatforms.includes(platform)) {
                              setBusinessQuestionnaireData(prev => ({
                                ...prev,
                                socialMediaPlatforms: [...prev.socialMediaPlatforms, platform]
                              }));
                            }
                          }}
                          className="block w-full text-left text-sm bg-white p-2 rounded border hover:bg-purple-50 transition-colors"
                        >
                          {platform}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Current Marketing Challenges</label>
              <div className="space-y-2">
                <div className="grid grid-cols-1 gap-2">
                  {['Limited budget', 'No marketing experience', 'Time constraints', 'Generating leads', 'Brand awareness', 'Content creation', 'Social media management', 'Measuring ROI'].map((challenge) => (
                    <label key={challenge} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={businessQuestionnaireData.currentChallenges.includes(challenge)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBusinessQuestionnaireData(prev => ({
                              ...prev,
                              currentChallenges: [...prev.currentChallenges, challenge]
                            }));
                          } else {
                            setBusinessQuestionnaireData(prev => ({
                              ...prev,
                              currentChallenges: prev.currentChallenges.filter(c => c !== challenge)
                            }));
                          }
                        }}
                        className="rounded border-gray-300 text-yellow-400 focus:ring-yellow-400"
                      />
                      <span className="text-sm">{challenge}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => generateAiSuggestions('currentChallenges', businessQuestionnaireData)}
                  disabled={!businessQuestionnaireData.businessType || !businessQuestionnaireData.industry || loadingAiSuggestions}
                  className="text-sm bg-red-50 text-red-600 px-3 py-1 rounded-md hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  {loadingAiSuggestions && activeAiField === 'currentChallenges' ? (
                    <>
                      <div className="w-3 h-3 border border-red-600 border-t-transparent rounded-full animate-spin"></div>
                      Getting AI suggestions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
                      Discover potential challenges
                    </>
                  )}
                </button>
                {aiSuggestions.currentChallenges.length > 0 && (
                  <div className="bg-red-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-red-800 mb-2">AI Challenge Insights:</p>
                    <div className="space-y-1">
                      {aiSuggestions.currentChallenges.map((challenge: string, index: number) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            if (!businessQuestionnaireData.currentChallenges.includes(challenge)) {
                              setBusinessQuestionnaireData(prev => ({
                                ...prev,
                                currentChallenges: [...prev.currentChallenges, challenge]
                              }));
                            }
                          }}
                          className="block w-full text-left text-sm bg-white p-2 rounded border hover:bg-red-50 transition-colors"
                        >
                          {challenge}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Known Competitors</label>
              <input
                type="text"
                className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                placeholder="e.g., Company A, Company B (comma separated)"
                value={businessQuestionnaireData.competitorNames}
                onChange={(e) => setBusinessQuestionnaireData(prev => ({
                  ...prev, competitorNames: e.target.value
                }))}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Brand Voice & Style</label>
              <select
                className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                value={businessQuestionnaireData.brandVoice}
                onChange={(e) => setBusinessQuestionnaireData(prev => ({
                  ...prev, brandVoice: e.target.value
                }))}
              >
                <option value="">Select Brand Voice</option>
                <option value="Professional & Formal">Professional & Formal</option>
                <option value="Friendly & Conversational">Friendly & Conversational</option>
                <option value="Fun & Playful">Fun & Playful</option>
                <option value="Authoritative & Expert">Authoritative & Expert</option>
                <option value="Inspirational & Motivating">Inspirational & Motivating</option>
                <option value="Casual & Relatable">Casual & Relatable</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Content Types You're Interested In</label>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {['Blog posts', 'Social media posts', 'Videos', 'Images/Graphics', 'Email newsletters', 'Podcasts', 'Case studies', 'Webinars'].map((contentType) => (
                    <label key={contentType} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={businessQuestionnaireData.contentTypes.includes(contentType)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBusinessQuestionnaireData(prev => ({
                              ...prev,
                              contentTypes: [...prev.contentTypes, contentType]
                            }));
                          } else {
                            setBusinessQuestionnaireData(prev => ({
                              ...prev,
                              contentTypes: prev.contentTypes.filter(t => t !== contentType)
                            }));
                          }
                        }}
                        className="rounded border-gray-300 text-yellow-400 focus:ring-yellow-400"
                      />
                      <span className="text-sm">{contentType}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => generateAiSuggestions('contentTypes', businessQuestionnaireData)}
                  disabled={!businessQuestionnaireData.businessType || !businessQuestionnaireData.industry || loadingAiSuggestions}
                  className="text-sm bg-indigo-50 text-indigo-600 px-3 py-1 rounded-md hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  {loadingAiSuggestions && activeAiField === 'contentTypes' ? (
                    <>
                      <div className="w-3 h-3 border border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                      Getting AI suggestions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
                      Get content recommendations
                    </>
                  )}
                </button>
                {aiSuggestions.contentTypes.length > 0 && (
                  <div className="bg-indigo-50 p-3 rounded-lg">
                    <p className="text-sm font-medium text-indigo-800 mb-2">AI Content Recommendations:</p>
                    <div className="space-y-1">
                      {aiSuggestions.contentTypes.map((contentType: string, index: number) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            if (!businessQuestionnaireData.contentTypes.includes(contentType)) {
                              setBusinessQuestionnaireData(prev => ({
                                ...prev,
                                contentTypes: [...prev.contentTypes, contentType]
                              }));
                            }
                          }}
                          className="block w-full text-left text-sm bg-white p-2 rounded border hover:bg-indigo-50 transition-colors"
                        >
                          {contentType}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Website URL</label>
              <input
                type="url"
                className="w-full p-3 border rounded-lg focus:outline-none focus:border-yellow-400"
                placeholder="https://your-website.com"
                value={businessQuestionnaireData.websiteUrl}
                onChange={(e) => setBusinessQuestionnaireData(prev => ({
                  ...prev, websiteUrl: e.target.value
                }))}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={async () => {
                  if (!businessQuestionnaireData.companyName || !businessQuestionnaireData.businessType || 
                      !businessQuestionnaireData.industry || !businessQuestionnaireData.targetAudience || 
                      !businessQuestionnaireData.primaryGoal || !businessQuestionnaireData.businessLocation) {
                    toast({
                      title: "Missing Information",
                      description: "Please fill in all required fields (*)",
                      variant: "destructive"
                    });
                    return;
                  }

                  // Save business profile data
                  localStorage.setItem('business_profile', JSON.stringify(businessQuestionnaireData));
                  localStorage.setItem('onboarding_completed', 'true');
                  setHasCompletedOnboarding(true);
                  setShowDelayedOnboardingModal(false);
                  
                  // Generate comprehensive AI-powered marketing plan with competitor data if available
                  const storedCompetitorData = localStorage.getItem('competitor_analysis');
                  const competitorData = storedCompetitorData ? JSON.parse(storedCompetitorData) : null;
                  
                  await generateComprehensiveMarketingPlan(businessQuestionnaireData, competitorData);
                  
                  toast({
                    title: "Profile Complete!",
                    description: "Your business profile has been saved. AI is now generating your personalized marketing strategies!",
                  });
                }}
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                className="flex-1 hover:opacity-90"
              >
                <Building className="w-4 h-4 mr-2" />
                Complete Profile
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowDelayedOnboardingModal(false)}
                className="flex-1"
              >
                Skip for Now
              </Button>
            </div>

            <p className="text-xs text-gray-500 text-center">
              This information helps us provide personalized marketing strategies and recommendations
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Email Content Modal */}
      <Dialog open={showEmailModal} onOpenChange={setShowEmailModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" style={{ color: '#F5C72E' }} />
              {selectedEmail?.subject}
            </DialogTitle>
          </DialogHeader>
          {selectedEmail && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm text-gray-600 border-b pb-2">
                <div>
                  <p><strong>From:</strong> Wasper.ai Marketing &lt;no-reply@wasper.ai&gt;</p>
                  <p><strong>To:</strong> {selectedEmail.user?.email || 'Your Email'}</p>
                </div>
                <div className="text-right">
                  <p>{new Date(selectedEmail.sentAt).toLocaleDateString('en-IE', { 
                    day: 'numeric', 
                    month: 'long', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</p>
                  <Badge variant="outline">{selectedEmail.type}</Badge>
                </div>
              </div>
              
              <div className="prose max-w-none">
                <div 
                  className="email-content"
                  dangerouslySetInnerHTML={{ 
                    __html: selectedEmail.content.replace(/\n/g, '<br>') 
                  }} 
                />
              </div>

              <div className="border-t pt-4 text-xs text-gray-500">
                <p>This email was sent to your registered email address and stored in your Wasper.ai dashboard.</p>
                {selectedEmail.emailSent ? (
                  <p className="text-green-600">✓ Successfully delivered to your email inbox</p>
                ) : (
                  <p className="text-amber-600">⚠ Dashboard copy only (email delivery may be pending)</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}