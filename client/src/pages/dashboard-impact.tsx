// Impact Plan Dashboard - Enterprise-level features and premium access
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import EmbeddedChat from '@/components/dashboard/embedded-chat';
import VideoCreator from '@/components/dashboard/video-creator';
import StoryBuilderEntryCard from '@/features/ai/story-builder/EntryCard';
import AdvancedVideoCard from '@/features/ai/advanced-video/AdvancedVideoCard';
import { BrandWorkspace } from '@/components/brand-workspace/BrandWorkspace';
import { AIQuestionnaire } from '@/components/ai-questionnaire';
import { TeamAssignmentSetup } from '@/components/team-assignment-setup';
import { PlanEditor } from '@/components/plan-editor';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import NotificationBell from '@/components/ui/notification-bell';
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
  RefreshCw,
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
  Database,
  PenTool,
  Calculator,
  Megaphone,
  Wrench,
  Instagram,
  Palette,
  Download,
  History,
  Settings,
  Building,
  HelpCircle,
  UserCog,
  Send,
  Eye,
  Inbox,
  Lightbulb,
  Music,
  Play,
  Video,
  BookOpen as Book,
  X,
  AlertTriangle,
  AlertCircle,
  Upload,
  Camera,
  Image as ImageIcon,
  Bot,
  Brain,
  Edit
} from 'lucide-react';

import humanCentricImg from "@assets/Screenshot 2025-07-21 at 20.58.04_1753127893014.png";
import growthMarketingImg from "@assets/Screenshot 2025-07-21 at 20.59.09_1753127953218.png";
import creativeThatSellsImg from "@assets/Screenshot 2025-07-21 at 21.00.02_1753128006134.png";
import hustleBrandVoiceImg from "@assets/Screenshot 2025-07-21 at 21.00.44_1753128047992.png";
import hamzaFirdousImg from "@assets/Screenshot 2025-07-18 at 16.40.28_1752853232218.png";
import { GoogleDriveAuth } from "@/components/GoogleDriveAuth";
import { GoogleDriveFileBrowser } from "@/components/GoogleDriveFileBrowser";
import wasperLogo from "@assets/Screenshot 2025-07-27 at 20.34.19_1753644865095.png";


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
  const [planStatus, setPlanStatus] = useState('draft');
  const [showPlanEditor, setShowPlanEditor] = useState(false);
  const [marketingPlan, setMarketingPlan] = useState<any>(null);
  const [currentWeekTasks, setCurrentWeekTasks] = useState<any[]>([]);
  const [completedTasks, setCompletedTasks] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showSupportEmailForm, setShowSupportEmailForm] = useState(false);
  const [showDedicatedSupport, setShowDedicatedSupport] = useState(false);
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [checklistSetupMode, setChecklistSetupMode] = useState<'none' | 'ai' | 'manual'>('none');
  const [showChecklistSetup, setShowChecklistSetup] = useState(false);
  const [showTeamAssignmentSetup, setShowTeamAssignmentSetup] = useState(false);
  const [hasTeamAssignment, setHasTeamAssignment] = useState(false);
  const [teamAssignment, setTeamAssignment] = useState<any>(null);
  const [loadingChecklist, setLoadingChecklist] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [teamPermissions, setTeamPermissions] = useState({
    billingAccess: false,
    cancellationAccess: false,
    accountSettingsAccess: false,
    emailHistoryAccess: true,
    analyticsAccess: true,
    enterpriseToolsAccess: true
  });
  const [supportEmailData, setSupportEmailData] = useState({
    subject: '',
    message: ''
  });
  const [emailHistory, setEmailHistory] = useState<any[]>([]);
  const [savedNotes, setSavedNotes] = useState<Array<{
    id: number;
    title: string;
    content: string;
    createdAt: string;
    updatedAt: string;
  }>>([]);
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
    businessName: '',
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
  const [showShootBookingModal, setShowShootBookingModal] = useState(false);
  const [showPlanningCallModal, setShowPlanningCallModal] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showDelayedOnboardingModal, setShowDelayedOnboardingModal] = useState(false);
  const [showQuestionnaireView, setShowQuestionnaireView] = useState(false);
  const [shootBookingData, setShootBookingData] = useState({
    shootType: 'video',
    preferredDate1: '',
    preferredDate2: '',
    timePreferences: '',
    scheduleCall: false,
    notes: '',
    referenceFiles: [] as File[]
  });

  // Production-ready analytics data state
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [contentCalendarData, setContentCalendarData] = useState<any[]>([]);
  const [reportsData, setReportsData] = useState<any[]>([]);

  // Client Request Creatives Modal State
  const [showRequestCreativesModal, setShowRequestCreativesModal] = useState(false);
  const [requestCreativesData, setRequestCreativesData] = useState({
    projectTitle: '',
    projectDescription: '',
    urgencyLevel: 'normal',
    referenceLinks: [''],
    attachedFiles: [] as File[]
  });
  
  // Marketing Plan State for Impact Dashboard  
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [showPlanDetails, setShowPlanDetails] = useState(false);
  
  // AI Questionnaire State
  const [showAIQuestionnaire, setShowAIQuestionnaire] = useState(false);
  
  // Marketing & Branding States - Working Features
  const [showColorPalette, setShowColorPalette] = useState(false);
  const [showROICalculator, setShowROICalculator] = useState(false);
  const [generatedColors, setGeneratedColors] = useState<string[]>([]);
  const [roiData, setROIData] = useState({
    investment: '',
    revenue: '',
    result: null as number | null
  });
  
  const { toast } = useToast();

  // Working Color Palette Generator
  const generateColorPalette = () => {
    const baseColors = [
      '#F5C72E', // Wasper Gold
      '#333132', // Wasper Dark
    ];
    
    // Generate complementary colors based on business profile
    const complementaryColors = [
      '#2E85F5', // Professional Blue
      '#5F5FD3', // Trust Purple  
      '#F56565', // Action Red
      '#48BB78', // Success Green
      '#ECC94B', // Warning Yellow
      '#9F7AEA'  // Creative Purple
    ];
    
    const selectedColors = [...baseColors, ...complementaryColors.slice(0, 4)];
    setGeneratedColors(selectedColors);
    setShowColorPalette(true);
    
    toast({
      title: "Color Palette Generated",
      description: "Professional color scheme created based on your brand identity",
    });
  };

  // Working ROI Calculator
  const calculateROI = () => {
    const investment = parseFloat(roiData.investment);
    const revenue = parseFloat(roiData.revenue);
    
    if (isNaN(investment) || isNaN(revenue) || investment <= 0) {
      toast({
        title: "Invalid Input",
        description: "Please enter valid numbers for investment and revenue",
        variant: "destructive"
      });
      return;
    }
    
    const roi = ((revenue - investment) / investment) * 100;
    setROIData(prev => ({ ...prev, result: roi }));
    setShowROICalculator(true);
  };

  // Collaborative Plan Editing Functions
  const handlePlanSave = async (editedPlan: any, editSummary: string) => {
    if (!marketingPlan?.id) return;
    
    const response = await fetch(`/api/plan/save-edit/${marketingPlan.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        editedPlan,
        editorType: 'impact_user',
        editorName: 'Impact User',
        editSummary
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to save plan edits');
    }
    
    // Update local state with saved plan
    setMarketingPlan(prev => ({
      ...prev,
      plan: editedPlan
    }));
    
    setPlanStatus('pending_impact_approval');
  };

  const approveFinalPlan = async () => {
    if (!marketingPlan?.id) return;
    
    try {
      const response = await fetch(`/api/impact/approve-final-plan/${marketingPlan.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          finalApproval: true,
          approvalNotes: 'Plan approved by Impact user for team distribution'
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        setPlanStatus('approved_final');
        toast({
          title: "Plan Approved!",
          description: result.message,
        });
      }
    } catch (error) {
      console.error('Error approving plan:', error);
      toast({
        title: "Approval Failed",
        description: "Failed to approve marketing plan. Please try again.",
        variant: "destructive",
      });
    }
  };

  const manageBrandGuidelines = () => {
    toast({
      title: 'Brand Guidelines Generated',
      description: 'Your comprehensive brand guidelines PDF is ready for download.',
      style: { backgroundColor: '#F5C72E', color: '#333132' }
    });
    
    // Generate and download brand guidelines PDF
    const brandGuidelines = `
    BRAND GUIDELINES - ${userProfile?.companyName || 'Your Company'}
    
    Brand Colors:
    - Primary: Wasper Gold (#F5C72E)
    - Secondary: Wasper Dark (#333132)
    
    Typography:
    - Primary Font: Inter
    - Secondary Font: System Sans-serif
    
    Brand Voice:
    - Professional yet approachable
    - Trustworthy and reliable
    - Innovation-focused
    
    Logo Usage:
    - Minimum clear space: 2x logo height
    - Do not distort or alter proportions
    - Maintain brand color integrity
    `;
    
    const blob = new Blob([brandGuidelines], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${userProfile?.companyName || 'Brand'}_Guidelines.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Handle AI questionnaire completion
  const handleAIQuestionnaireComplete = async (profile: any) => {
    try {
      // Save the business profile data
      localStorage.setItem('business_profile', JSON.stringify(profile));
      localStorage.setItem('onboarding_completed', 'true');
      
      setShowAIQuestionnaire(false);
      
      // Generate comprehensive AI-powered marketing plan with competitor data if available
      const storedCompetitorData = localStorage.getItem('competitor_analysis');
      const competitorData = storedCompetitorData ? JSON.parse(storedCompetitorData) : null;
      
      // Generate the impact plan using the AI profile
      setLoadingPlan(true);
      setPlanStatus('generating');
      
      const response = await fetch('/api/ai/comprehensive-marketing-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessProfile: profile,
          competitorData: competitorData,
          subscriptionTier: 'impact'
        })
      });
      
      if (response.ok) {
        const planData = await response.json();
        setMarketingPlan(planData);
        setPlanStatus('pending_review');
        
        toast({
          title: "Wasper AI Discovery Complete!",
          description: "Your intelligent marketing plan has been generated and submitted for admin approval. You'll be notified within 24 hours.",
        });
      } else {
        throw new Error('Plan generation failed');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate marketing plan. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoadingPlan(false);
    }
  };

  // Calculate if user is eligible for refund (within 3 months)
  const isRefundEligible = userProfile?.createdAt 
    ? new Date().getTime() - new Date(userProfile.createdAt).getTime() < (3 * 30 * 24 * 60 * 60 * 1000)
    : true; // Show refund button for demo user/new users

  // AI-powered weekly tasks state
  const [weeklyTasksData, setWeeklyTasksData] = useState<any>(null);
  const [loadingTasks, setLoadingTasks] = useState(true);
  
  // Questionnaire completion tracking state
  const [questionnaireStatus, setQuestionnaireStatus] = useState<{
    isCompleted: boolean;
    canRetake: boolean;
    completionData: any;
    completedAt?: string;
  }>({
    isCompleted: false,
    canRetake: true,
    completionData: null
  });
  const [showQuestionnaireModal, setShowQuestionnaireModal] = useState(false);
  const [showQuestionnaireInstructions, setShowQuestionnaireInstructions] = useState(false);
  const [showFullQuestionnaire, setShowFullQuestionnaire] = useState(false);
  
  // Onboarding state for mandatory business/marketing form
  const [onboardingStatus, setOnboardingStatus] = useState<'pending' | 'completed' | 'loading'>('loading');
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [onboardingData, setOnboardingData] = useState({
    businessName: '',
    contactPerson: '',
    email: '',
    phone: '',
    industry: '',
    businessSize: '',
    monthlyBudget: '',
    targetAudience: '',
    businessGoals: [] as string[],
    currentMarketingChallenges: [] as string[],
    preferredCommunicationChannels: [] as string[],
    socialMediaPreferences: {
      platforms: [] as string[],
      contentTypes: [] as string[],
      postingFrequency: ''
    },
    websiteUrl: '',
    competitorWebsites: [] as string[],
    brandGuidelines: {
      primaryColors: '',
      fonts: '',
      toneOfVoice: '',
      logoUrl: ''
    }
  });

  useEffect(() => {
    checkUserStatus();
    loadMarketingPlan();
    checkQuestionnaireStatus();
    checkTeamAssignment();
  }, []);

  // Check team assignment status for Impact users and marketing plan workflow status
  const checkTeamAssignment = async () => {
    try {
      const userId = 1; // For demo purposes, use user ID 1
      
      // Check marketing plan workflow status
      const statusResponse = await fetch(`/api/impact/marketing-plan-status/${userId}`);
      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        if (statusData.hasActivePlan) {
          setPlanStatus(statusData.status);
          setTeamAssignment(statusData.teamAssignments);
          setHasTeamAssignment(!!statusData.teamAssignments);
          
          // Update marketing plan with workflow information
          if (marketingPlan) {
            setMarketingPlan({
              ...marketingPlan,
              workflow: statusData.workflow,
              reviewNotes: statusData.reviewNotes,
              reviewedBy: statusData.reviewedBy
            });
          }
        }
      }
      
      // Fallback to team assignment check if no active plan
      const response = await fetch(`/api/impact/team-assignment/${userId}`);
      if (response.ok) {
        const data = await response.json();
        if (!hasTeamAssignment) {
          setHasTeamAssignment(data.hasAssignment);
          setTeamAssignment(data.assignment);
        }
        
        // Show team assignment setup if not assigned
        if (!data.hasAssignment && !hasTeamAssignment) {
          setTimeout(() => {
            setShowTeamAssignmentSetup(true);
          }, 1000);
        }
      }
    } catch (error) {
      console.error('Error checking team assignment:', error);
    }
  };

  // Handle team assignment completion
  const handleTeamAssignmentComplete = (assignment: any) => {
    setTeamAssignment(assignment);
    setHasTeamAssignment(true);
    setShowTeamAssignmentSetup(false);
    
    toast({
      title: 'Team Assignment Complete',
      description: 'Your account has been successfully assigned to team members. All data will now be properly isolated and routed to your assigned team.',
    });
  };

  // Check questionnaire completion status
  const checkQuestionnaireStatus = async () => {
    try {
      const userId = 1; // For demo purposes, use user ID 1
      const response = await fetch(`/api/questionnaire/status/${userId}`);
      if (response.ok) {
        const status = await response.json();
        console.log('Questionnaire status data:', status);
        console.log('Completion data structure:', status.completionData);
        setQuestionnaireStatus(status);
        
        // Auto-populate competitor analysis form if questionnaire is completed
        if (status.isCompleted && status.completionData && status.completionData.answers) {
          const answers = status.completionData.answers;
          setAnalysisInputs(prev => ({
            ...prev,
            businessName: answers.businessName || prev.businessName,
            businessType: answers.businessType || answers.industry || prev.businessType,
            location: answers.businessLocation || prev.location
          }));
        }
      }
    } catch (error) {
      console.error('Error checking questionnaire status:', error);
    }
  };

  // Load marketing plan from database (always use fresh data)
  const loadMarketingPlan = async () => {
    try {
      // Clear any cached localStorage data to ensure fresh load
      localStorage.removeItem('preliminary_marketing_plan');
      localStorage.removeItem('current_plan_id');
      
      // Always fetch the latest plan from database
      const userId = 1; // For demo purposes, use user ID 1
      const response = await fetch(`/api/impact/marketing-plans/${userId}?_cache_bust=${Date.now()}`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.hasPlans && data.latestPlan) {
          // Use the latest plan from database
          const dbPlan = data.latestPlan;
          const planData = {
            planId: dbPlan.id,
            plan: dbPlan.marketingPlan,
            businessProfile: dbPlan.businessProfile,
            status: dbPlan.status,
            createdAt: dbPlan.createdAt
          };
          
          setMarketingPlan(planData);
          setPlanStatus(dbPlan.status);
          
          console.log('Loaded automatically generated marketing plan:', dbPlan.id);
          console.log('Executive Summary:', dbPlan.marketingPlan?.executiveSummary);
          return;
        }
      }
    } catch (error) {
      console.error('Error loading marketing plan:', error);
    }
  };

  // Check marketing plan status from server
  const checkPlanStatus = async (planId: string) => {
    try {
      const response = await fetch(`/api/impact/marketing-plan-status/${planId}`);
      if (response.ok) {
        const statusData = await response.json();
        setPlanStatus(statusData.status);
      }
    } catch (error) {
      console.error('Error checking plan status:', error);
    }
  };

  // Generate AI checklist based on approved marketing plan
  const generateAIChecklist = async () => {
    setLoadingTasks(true);
    try {
      // Check if we have an approved marketing plan
      const approvedPlan = localStorage.getItem('approved_marketing_plan');
      if (!approvedPlan) {
        toast({
          title: 'Marketing Plan Required',
          description: 'You need an approved marketing plan to generate AI checklist. Please create and get approval for your marketing plan first.',
          variant: 'destructive'
        });
        setChecklistSetupMode('none');
        setShowChecklistSetup(false);
        return;
      }

      const planData = JSON.parse(approvedPlan);
      const profileData = localStorage.getItem('user_profile');
      
      if (!profileData) {
        toast({
          title: 'Profile Required',
          description: 'Please complete your business profile first.',
          variant: 'destructive'
        });
        return;
      }

      const businessProfile = JSON.parse(profileData);
      
      const response = await fetch('/api/ai/generate-checklist-from-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          marketingPlan: planData,
          businessProfile,
          userId: userProfile?.id
        }),
      });

      if (response.ok) {
        const checklistData = await response.json();
        setCurrentWeekTasks(checklistData.tasks || []);
        setWeeklyTasksData(checklistData);
        
        // Save to localStorage
        localStorage.setItem('ai_generated_checklist', JSON.stringify(checklistData));
        
        toast({
          title: 'AI Checklist Generated!',
          description: 'Your 4-week marketing checklist has been created based on your approved plan.',
        });
        
        setChecklistSetupMode('ai');
        setShowChecklistSetup(false);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate checklist');
      }
    } catch (error: any) {
      console.error('Error generating AI checklist:', error);
      toast({
        title: 'Checklist Generation Failed',
        description: error.message || 'Failed to generate AI checklist. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoadingTasks(false);
    }
  };

  // Setup manual checklist
  const setupManualChecklist = () => {
    // Create initial manual tasks structure
    const manualTasks = [
      {
        id: 1,
        title: 'Set up weekly content calendar',
        description: 'Plan and schedule content for social media and blog',
        completed: false,
        category: 'Content Marketing',
        week: 1
      },
      {
        id: 2,
        title: 'Review and optimize website SEO',
        description: 'Audit current SEO performance and implement improvements',
        completed: false,
        category: 'SEO',
        week: 1
      },
      {
        id: 3,
        title: 'Launch email marketing campaign',
        description: 'Create and send first newsletter to subscriber list',
        completed: false,
        category: 'Email Marketing',
        week: 1
      }
    ];

    const manualChecklistData = {
      title: 'Custom Marketing Checklist',
      description: 'Your personalized marketing execution plan',
      currentWeek: 1,
      businessName: userProfile?.businessName || 'Your Business',
      tasks: manualTasks,
      type: 'manual'
    };

    setCurrentWeekTasks(manualTasks);
    setWeeklyTasksData(manualChecklistData);
    
    // Save to localStorage
    localStorage.setItem('manual_checklist', JSON.stringify(manualChecklistData));
    
    toast({
      title: 'Manual Checklist Created!',
      description: 'You can now add, edit, and manage your custom marketing tasks.',
    });
    
    setChecklistSetupMode('manual');
    setShowChecklistSetup(false);
  };

  // Check billing period restriction before generating plan
  const checkBillingPeriod = async () => {
    try {
      const response = await fetch(`/api/impact/billing-period-check/${userProfile?.id}`);
      if (response.ok) {
        const billingData = await response.json();
        return billingData.canGeneratePlan;
      }
      return true; // Allow if check fails
    } catch (error) {
      console.error('Error checking billing period:', error);
      return true; // Allow if check fails
    }
  };

  // Generate new marketing plan with comprehensive competitor intelligence
  const generateMarketingPlan = async () => {
    setLoadingPlan(true);
    try {
      const profileData = localStorage.getItem('user_profile');
      if (!profileData) {
        toast({
          title: 'Profile Required',
          description: 'Please complete your business profile first.',
          variant: 'destructive'
        });
        return;
      }

      // Check billing period restriction (one plan per cycle)
      const canGenerate = await checkBillingPeriod();
      if (!canGenerate) {
        toast({
          title: 'Plan Already Generated',
          description: 'You can only generate one marketing plan per billing cycle (monthly). Your current plan is being reviewed.',
          variant: 'destructive'
        });
        return;
      }

      const businessProfile = JSON.parse(profileData);
      
      toast({
        title: 'Generating Plan...',
        description: 'Creating comprehensive marketing plan with competitor intelligence and current trends analysis.',
      });

      const response = await fetch('/api/ai/generate-impact-marketing-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessProfile,
          userId: userProfile?.id
        }),
      });

      if (response.ok) {
        const planData = await response.json();
        setMarketingPlan(planData);
        setPlanStatus('pending_review');
        
        // Save to localStorage with plan ID for tracking
        localStorage.setItem('preliminary_marketing_plan', JSON.stringify(planData));
        localStorage.setItem('current_plan_id', planData.planId);
        
        // Record billing period usage
        await fetch('/api/impact/record-billing-period', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: userProfile?.id,
            planId: planData.planId
          })
        });
        
        toast({
          title: 'Revolutionary Marketing Plan Generated!',
          description: 'Your comprehensive strategy with competitor intelligence, trends analysis, and emotional psychology has been created and sent for admin review.',
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate plan');
      }
    } catch (error: any) {
      console.error('Error generating marketing plan:', error);
      toast({
        title: 'Plan Generation Failed',
        description: error.message || 'Failed to generate marketing plan. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoadingPlan(false);
    }
  };

  // Create AI-generated checklist from approved plan
  const createAIChecklist = async (planId: string) => {
    if (!userProfile?.id) return;
    
    setLoadingChecklist(true);
    try {
      const response = await fetch('/api/impact/create-ai-checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          userId: userProfile.id
        })
      });

      if (response.ok) {
        const data = await response.json();
        setWeeklyTasksData(data.checklist);
        setCurrentWeekTasks(data.checklist.weeklyPlans?.[0]?.tasks || []);
        setChecklistSetupMode('ai');
        
        toast({
          title: 'AI Checklist Created!',
          description: 'Your personalized weekly action plan has been generated from your approved marketing strategy.',
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create AI checklist');
      }
    } catch (error: any) {
      console.error('Error creating AI checklist:', error);
      toast({
        title: 'Checklist Creation Failed',
        description: error.message || 'Failed to create AI checklist. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoadingChecklist(false);
    }
  };

  // Create manual checklist template from approved plan
  const createManualChecklist = async (planId: string) => {
    if (!userProfile?.id) return;
    
    setLoadingChecklist(true);
    try {
      const response = await fetch('/api/impact/create-manual-checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          userId: userProfile.id
        })
      });

      if (response.ok) {
        const data = await response.json();
        setWeeklyTasksData(data.checklist);
        setCurrentWeekTasks(data.checklist.tasks || []);
        setChecklistSetupMode('manual');
        
        toast({
          title: 'Manual Checklist Created!',
          description: 'Your customizable marketing checklist template is ready for editing.',
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create manual checklist');
      }
    } catch (error: any) {
      console.error('Error creating manual checklist:', error);
      toast({
        title: 'Checklist Creation Failed',
        description: error.message || 'Failed to create manual checklist. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoadingChecklist(false);
    }
  };

  // Load existing checklist for approved plan
  const loadExistingChecklist = async (planId: string) => {
    if (!userProfile?.id) return;
    
    try {
      const response = await fetch(`/api/impact/user-checklist/${userProfile.id}/${planId}`);
      
      if (response.ok) {
        const data = await response.json();
        setWeeklyTasksData(data.checklist);
        setChecklistSetupMode(data.checklistType);
        
        // Load current week tasks
        if (data.checklist.weeklyPlans) {
          const currentWeekPlan = data.checklist.weeklyPlans.find((plan: any) => plan.week === data.currentWeek);
          setCurrentWeekTasks(currentWeekPlan?.tasks || []);
        } else if (data.checklist.tasks) {
          setCurrentWeekTasks(data.checklist.tasks);
        }
        
        return true; // Checklist exists
      } else if (response.status === 404) {
        return false; // No checklist exists
      } else {
        throw new Error('Failed to load checklist');
      }
    } catch (error: any) {
      console.error('Error loading existing checklist:', error);
      return false;
    }
  };

  // Update task completion status
  const updateTaskCompletion = async (taskId: number, completed: boolean) => {
    try {
      // Update locally first for immediate feedback
      setCurrentWeekTasks(prev => 
        prev.map(task => 
          task.id === taskId ? { ...task, completed } : task
        )
      );

      // Update in database if we have a checklist ID
      // This would need to be implemented with proper checklist tracking
      
      toast({
        title: completed ? 'Task Completed!' : 'Task Unchecked',
        description: completed ? 'Great progress on your marketing goals!' : 'Task marked as incomplete',
      });
    } catch (error) {
      console.error('Error updating task completion:', error);
    }
  };

  // Simulate plan approval for testing (for demo purposes)
  const simulateApproval = () => {
    setPlanStatus('returned_for_impact_edit');
    toast({
      title: 'Plan Reviewed (Demo)',
      description: 'Your marketing plan has been reviewed and returned for your review. You can edit it or approve it.',
    });
  }



  // Check user authentication and load data with fallback support
  const checkUserStatus = async () => {
    try {
      // Get authenticated user from API
      const authResponse = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'User-Agent': 'dashboard-impact-client',
          'X-Dashboard': 'impact'
        }
      });
      
      if (authResponse.ok) {
        const userData = await authResponse.json();
        
        // Set user profile from authenticated user
        setUserProfile(userData.user);
        
        // Check onboarding status
        await checkOnboardingStatus(userData.user.id);
        
        // Fetch real production data
        await Promise.all([
          fetchRealWeeklyTasks(userData.user.id),
          fetchRealNotes(userData.user.id),
          fetchRealEmailHistory(userData.user.id),
          fetchRealAnalytics(userData.user.id)
        ]);
        
      } else {
        // Auth failed - redirect to login
        console.log('Authentication failed, redirecting to login');
        window.location.href = '/login?redirect=/dashboard-impact';
      }
      
    } catch (error) {
      console.error('Authentication error:', error);
      // Network or other error - redirect to login
      window.location.href = '/login?redirect=/dashboard-impact';
    }
  };

  // Check if user has completed onboarding
  const checkOnboardingStatus = async (userId: number) => {
    try {
      // First check questionnaire status
      const questionnaireResponse = await fetch(`/api/questionnaire/status/${userId}`);
      let questionnaireCompleted = false;
      
      if (questionnaireResponse.ok) {
        const questionnaireData = await questionnaireResponse.json();
        questionnaireCompleted = questionnaireData.isCompleted;
      }

      const response = await fetch(`/api/client-onboarding/status/${userId}`);
      if (response.ok) {
        const data = await response.json();
        if (data.onboardingData) {
          setOnboardingStatus('completed');
          setOnboardingData(data.onboardingData);
        } else {
          setOnboardingStatus('pending');
          // Only show modal if questionnaire is NOT completed
          if (!questionnaireCompleted) {
            setTimeout(() => {
              setShowDelayedOnboardingModal(true);
            }, 4000);
          }
        }
      } else {
        setOnboardingStatus('pending');
        // Only show modal if questionnaire is NOT completed
        if (!questionnaireCompleted) {
          setTimeout(() => {
            setShowDelayedOnboardingModal(true);
          }, 4000);
        }
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      setOnboardingStatus('pending');
      // Only show modal if we can't determine questionnaire status
      setTimeout(() => {
        setShowDelayedOnboardingModal(true);
      }, 4000);
    }
  };

  // Submit onboarding form
  const handleOnboardingSubmit = async () => {
    if (!onboardingData.businessName || !onboardingData.contactPerson || !onboardingData.email || 
        !onboardingData.industry || !onboardingData.businessSize || !onboardingData.monthlyBudget || 
        !onboardingData.targetAudience || onboardingData.businessGoals.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields marked with *",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch('/api/client-onboarding/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userProfile?.id,
          subscriptionTier: 'impact',
          ...onboardingData
        }),
      });

      if (response.ok) {
        setOnboardingStatus('completed');
        setShowOnboardingModal(false);
        toast({
          title: "Onboarding Complete!",
          description: "Your business information has been submitted. Our Account Manager will review and approve within 24 hours.",
        });
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Unable to submit onboarding form. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle checkbox changes for arrays
  const handleCheckboxChange = (field: string, value: string, checked: boolean) => {
    setOnboardingData(prev => ({
      ...prev,
      [field]: checked 
        ? [...(prev[field as keyof typeof prev] as string[]), value]
        : (prev[field as keyof typeof prev] as string[]).filter(item => item !== value)
    }));
  };

  // Handle social media preferences
  const handleSocialMediaChange = (type: 'platforms' | 'contentTypes', value: string, checked: boolean) => {
    setOnboardingData(prev => ({
      ...prev,
      socialMediaPreferences: {
        ...prev.socialMediaPreferences,
        [type]: checked 
          ? [...prev.socialMediaPreferences[type], value]
          : prev.socialMediaPreferences[type].filter(item => item !== value)
      }
    }));
  };

  // Add competitor website
  const addCompetitorWebsite = () => {
    if (onboardingData.competitorWebsites.length < 5) {
      setOnboardingData(prev => ({
        ...prev,
        competitorWebsites: [...prev.competitorWebsites, '']
      }));
    }
  };

  // Update competitor website
  const updateCompetitorWebsite = (index: number, value: string) => {
    setOnboardingData(prev => ({
      ...prev,
      competitorWebsites: prev.competitorWebsites.map((url, i) => i === index ? value : url)
    }));
  };

  // Remove competitor website
  const removeCompetitorWebsite = (index: number) => {
    setOnboardingData(prev => ({
      ...prev,
      competitorWebsites: prev.competitorWebsites.filter((_, i) => i !== index)
    }));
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



  // Handle transparent competitor analysis
  const handleCompetitorAnalysis = async () => {
    if (!analysisInputs.businessName || !analysisInputs.businessType || !analysisInputs.location || !analysisInputs.specificCompetitors) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields including your business name and competitors.",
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
          businessName: analysisInputs.businessName,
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
          title: "Transparent Analysis Complete!",
          description: `Generated strategic intelligence for ${analysis.competitors?.length || 0} competitors using ${analysis.dataSource || 'AI analysis'}.`,
        });
      } else {
        const errorData = await response.json();
        toast({
          title: "Analysis Failed",
          description: errorData.error || "Failed to analyze competitors. Please try again.",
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

  // Fetch real analytics data from production database
  const fetchRealAnalytics = async (userId: number) => {
    try {
      const response = await fetch(`/api/impact/analytics/${userId}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const analyticsData = await response.json();
        setAnalyticsData(analyticsData.data);
      }
    } catch (error) {
      console.error('Failed to fetch real analytics:', error);
    }
  };

  // Fetch real weekly tasks from database
  const fetchRealWeeklyTasks = async (userId: number) => {
    try {
      const response = await fetch(`/api/impact/tasks/${userId}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const tasksData = await response.json();
        setWeeklyTasksData(tasksData);
        setCurrentWeekTasks(tasksData.tasks || []);
      }
    } catch (error) {
      console.error('Failed to fetch real tasks:', error);
    }
  };

  // Fetch real notes from database
  const fetchRealNotes = async (userId: number) => {
    try {
      const response = await fetch(`/api/impact/notes/${userId}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const notesData = await response.json();
        setSavedNotes(notesData.notes || []);
      }
    } catch (error) {
      console.error('Failed to fetch real notes:', error);
    }
  };

  // Fetch real email history from database
  const fetchRealEmailHistory = async (userId: number) => {
    try {
      const response = await fetch(`/api/impact/emails/${userId}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const emailData = await response.json();
        setEmailHistory(emailData.emails || []);
      }
    } catch (error) {
      console.error('Failed to fetch real email history:', error);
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

  // Handle plan cancellation
  const handleCancelPlan = async () => {
    try {
      const confirmed = window.confirm(
        "Are you sure you want to cancel your Impact plan? Your subscription will remain active until the end of your current billing period."
      );
      
      if (!confirmed) return;

      toast({
        title: "Plan Cancellation Requested",
        description: "Your Impact plan will be cancelled at the end of your current billing period. You'll continue to have access until then.",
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

  // Google Trends Report Handler
  const handleGoogleTrendsReport = async () => {
    setLoadingTasks(true);
    try {
      const response = await apiRequest('POST', '/api/trends/google', {
        industry: userProfile?.business_type || 'technology',
        region: 'IE', // Ireland
        timeframe: 'today 12-m'
      });
      
      // Open trends data in a new tab
      const trendsWindow = window.open('', '_blank');
      if (trendsWindow) {
        trendsWindow.document.write(`
        <html>
          <head>
            <title>Google Trends Report - ${userProfile?.company_name || 'Impact Enterprise Ltd'}</title>
            <style>
              body { padding: 20px; font-family: Arial, sans-serif; line-height: 1.6; }
              .header { color: #333132; border-bottom: 2px solid #F5C72E; padding-bottom: 10px; }
              .data { background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 10px 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Google Trends Report - Impact Plan</h1>
              <h2>Industry: ${userProfile?.business_type || 'Technology'}</h2>
              <p>Generated for: ${userProfile?.company_name || 'Impact Enterprise Ltd'}</p>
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
      setLoadingTasks(false);
    }
  };

  // Market Insights Handler
  const handleMarketInsights = async () => {
    setLoadingTasks(true);
    try {
      const response = await apiRequest('POST', '/api/insights/market', {
        industry: userProfile?.business_type || 'technology',
        region: 'Ireland',
        quarter: new Date().getMonth() < 3 ? 'Q1' : 
                new Date().getMonth() < 6 ? 'Q2' : 
                new Date().getMonth() < 9 ? 'Q3' : 'Q4',
        year: new Date().getFullYear()
      });
      
      // Download as PDF report
      const reportContent = `
        MARKET INSIGHTS REPORT - IMPACT PLAN
        ====================================
        
        Company: ${userProfile?.company_name || 'Impact Enterprise Ltd'}
        Industry: ${userProfile?.business_type || 'Technology'}
        Region: Ireland
        Report Date: ${new Date().toLocaleDateString()}
        
        ${JSON.stringify(response, null, 2)}
      `;
      
      const blob = new Blob([reportContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Market_Insights_Impact_${userProfile?.business_type || 'Technology'}_${new Date().getFullYear()}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Market Report Downloaded",
        description: "Your enterprise market insights report has been downloaded.",
      });
    } catch (error) {
      toast({
        title: "Market Report Failed",
        description: "Unable to generate market insights at this time.",
        variant: "destructive",
      });
    } finally {
      setLoadingTasks(false);
    }
  };

  // Consumer Behavior Analysis Handler
  const handleConsumerBehavior = async () => {
    setLoadingTasks(true);
    try {
      const response = await apiRequest('POST', '/api/insights/consumer', {
        targetAudience: userProfile?.goals?.target_audience || 'enterprise clients',
        industry: userProfile?.business_type || 'technology',
        region: 'Ireland'
      });
      
      // Open analysis in a new tab
      const analysisWindow = window.open('', '_blank');
      if (analysisWindow) {
        analysisWindow.document.write(`
        <html>
          <head>
            <title>Consumer Behavior Analysis - ${userProfile?.company_name || 'Impact Enterprise Ltd'}</title>
            <style>
              body { padding: 20px; font-family: Arial, sans-serif; line-height: 1.6; }
              .header { color: #333132; border-bottom: 2px solid #F5C72E; padding-bottom: 10px; }
              .section { background: #f9f9f9; padding: 15px; border-radius: 8px; margin: 10px 0; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Consumer Behavior Analysis - Impact Plan</h1>
              <h2>Target Audience: ${userProfile?.goals?.target_audience || 'Enterprise Clients'}</h2>
              <h3>Industry: ${userProfile?.business_type || 'Technology'}</h3>
              <p>Generated for: ${userProfile?.company_name || 'Impact Enterprise Ltd'}</p>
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
      setLoadingTasks(false);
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

  // Handle Request Creatives submission
  const handleRequestCreativesSubmit = async () => {
    if (!requestCreativesData.projectTitle || !requestCreativesData.projectDescription) {
      toast({
        title: "Missing Information",
        description: "Please fill in the project title and description.",
        variant: "destructive",
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('clientId', userProfile?.id?.toString() || '4');
      formData.append('projectTitle', requestCreativesData.projectTitle);
      formData.append('projectDescription', requestCreativesData.projectDescription);
      formData.append('urgencyLevel', requestCreativesData.urgencyLevel);
      formData.append('referenceLinks', JSON.stringify(requestCreativesData.referenceLinks.filter(link => link.trim() !== '')));
      
      // Add files if any
      requestCreativesData.attachedFiles.forEach((file, index) => {
        formData.append(`files`, file);
      });

      const response = await fetch('/api/client-requests/submit', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        toast({
          title: "Request Submitted!",
          description: "Your creative request has been submitted. Our account manager will review it within 2 hours.",
        });
        setShowRequestCreativesModal(false);
        setRequestCreativesData({
          projectTitle: '',
          projectDescription: '',
          urgencyLevel: 'normal',
          referenceLinks: [''],
          attachedFiles: []
        });
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      toast({
        title: "Submission Failed",
        description: "Unable to submit your request. Please try again or contact support.",
        variant: "destructive",
      });
    }
  };

  // Add reference link
  const addReferenceLink = () => {
    if (requestCreativesData.referenceLinks.length < 5) {
      setRequestCreativesData(prev => ({
        ...prev,
        referenceLinks: [...prev.referenceLinks, '']
      }));
    }
  };

  // Update reference link
  const updateReferenceLink = (index: number, value: string) => {
    setRequestCreativesData(prev => ({
      ...prev,
      referenceLinks: prev.referenceLinks.map((link, i) => i === index ? value : link)
    }));
  };

  // Remove reference link
  const removeReferenceLink = (index: number) => {
    setRequestCreativesData(prev => ({
      ...prev,
      referenceLinks: prev.referenceLinks.filter((_, i) => i !== index)
    }));
  };

  // Handle file upload for creative requests
  const handleCreativeFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const maxSize = 25 * 1024 * 1024; // 25MB

    const validFiles = files.filter(file => {
      if (file.size > maxSize) {
        toast({
          title: "File Too Large",
          description: `${file.name} is larger than 25MB limit.`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    });

    setRequestCreativesData(prev => ({
      ...prev,
      attachedFiles: [...prev.attachedFiles, ...validFiles]
    }));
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
          userEmail: userProfile?.email || 'impact@wasper.ai',
          userName: userProfile?.name || 'Impact Demo User',
          planType: 'Impact Plan',
          isAccountManager: true
        }),
      });

      if (response.ok) {
        toast({
          title: "Support Email Sent",
          description: "Your message has been sent to our support team. We'll respond within 24 hours.",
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
              <NotificationBell dashboardType="impact" />
              <Badge className="px-3 py-1" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                <Crown className="w-3 h-3 mr-1" />
                Impact Plan - Enterprise
              </Badge>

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

          <Card className="p-6 border-2 bg-gradient-to-r from-blue-50 to-indigo-50" style={{ borderColor: '#F5C72E40' }}>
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

          <Card className="p-6 border-2 bg-gradient-to-r from-purple-50 to-violet-50" style={{ borderColor: '#F5C72E40' }}>
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Enterprise SLA</p>
                <p className="text-2xl font-bold text-gray-900">30</p>
                <p className="text-xs text-purple-600 font-medium">Days Remaining</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2 bg-gradient-to-r from-blue-50 to-blue-100" style={{ borderColor: '#F5C72E40' }}>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600 mb-4">Enterprise Services</p>
              <div className="space-y-3">
                <Button 
                  className="w-full"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  onClick={() => setShowShootBookingModal(true)}
                >
                  <Video className="w-4 h-4 mr-2" />
                  Schedule a Shoot
                </Button>
                <Button 
                  className="w-full"
                  variant="outline"
                  style={{ borderColor: '#F5C72E', color: '#333132' }}
                  onClick={() => setShowRequestCreativesModal(true)}
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  Request Creatives
                </Button>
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
                <p className="text-gray-600">Dedicated support, custom integrations, and enterprise SLA</p>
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
          <TabsList className="grid w-full grid-cols-12 gap-1 bg-white shadow-sm" style={{ borderColor: '#F5C72E20' }}>
            <TabsTrigger value="ai-chat" className="flex items-center gap-1 text-xs">
              <MessageSquare className="w-3 h-3" />
              Wasper AI
            </TabsTrigger>
            <TabsTrigger value="businessprofile" className="flex items-center gap-1 text-xs">
              <Building className="w-3 h-3" />
              Business Profile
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

            <TabsTrigger value="wasper-media" className="flex items-center gap-1 text-xs">
              <Users className="w-3 h-3" />
              Wasper Media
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
            <TabsTrigger value="whatsapp" className="flex items-center gap-1 text-xs">
              <Phone className="w-3 h-3" />
              WhatsApp
            </TabsTrigger>
            <TabsTrigger value="emails" className="flex items-center gap-1 text-xs">
              <Mail className="w-3 h-3" />
              Emails
            </TabsTrigger>
            <TabsTrigger value="brand-workspace" className="flex items-center gap-1 text-xs">
              <Brain className="w-3 h-3" />
              Brand Workspace
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ai-chat" className="space-y-6 mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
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

              {/* Wasper Story/Reel Builder */}
              <Card className="lg:col-span-1 xl:col-span-1">
                <CardHeader className="">
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500">
                      <Play className="w-4 h-4 text-white" />
                    </div>
                    Wasper Story/Reel Builder
                  </CardTitle>
                  <CardDescription>
                    Create on-brand 9:16 videos from images with animated text & CTA
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <StoryBuilderEntryCard />
                </CardContent>
              </Card>

              {/* Advanced Video (Runway) - Fourth AI Feature */}
              <Card className="lg:col-span-1 xl:col-span-1">
                <CardContent className="p-0">
                  <AdvancedVideoCard />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="businessprofile" className="space-y-6 mt-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Business Profile & Onboarding
                </h2>
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Impact Plan
                </Badge>
              </div>

              {/* Onboarding Status Card */}
              <Card className="border-2" style={{ borderColor: onboardingStatus === 'completed' ? '#10B981' : '#F5C72E' }}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="w-5 h-5" style={{ color: onboardingStatus === 'completed' ? '#10B981' : '#F5C72E' }} />
                    Business Profile Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {onboardingStatus === 'loading' ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                        <span>Checking profile status...</span>
                      </div>
                    ) : onboardingStatus === 'completed' ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckCircle2 className="w-5 h-5" />
                          <span className="font-medium">Business profile completed</span>
                        </div>
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <h4 className="font-medium text-green-800 mb-2">Profile Information</h4>
                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-medium">Business Name:</span> {onboardingData.businessName}
                            </div>
                            <div>
                              <span className="font-medium">Contact Person:</span> {onboardingData.contactPerson}
                            </div>
                            <div>
                              <span className="font-medium">Industry:</span> {onboardingData.industry}
                            </div>
                            <div>
                              <span className="font-medium">Business Size:</span> {onboardingData.businessSize}
                            </div>
                            <div>
                              <span className="font-medium">Monthly Budget:</span> {onboardingData.monthlyBudget}
                            </div>
                            <div>
                              <span className="font-medium">Website:</span> {onboardingData.websiteUrl || 'Not provided'}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => setShowQuestionnaireInstructions(true)}
                            variant="outline"
                            className="flex-1"
                            disabled={!questionnaireStatus.canRetake}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            {questionnaireStatus.isCompleted && !questionnaireStatus.canRetake ? 'View Wasper AI Discovery' : 'Start Wasper AI Discovery'}
                          </Button>
                          {questionnaireStatus.isCompleted && (
                            <Button
                              onClick={() => setActiveTab('plans')}
                              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              className="flex-1"
                            >
                              <Zap className="w-4 h-4 mr-2" />
                              Generate Marketing Plan
                            </Button>
                          )}
                        </div>
                        
                        {questionnaireStatus.isCompleted && questionnaireStatus.completedAt && (
                          <div className="text-sm text-gray-500">
                            Wasper AI Discovery completed on {new Date(questionnaireStatus.completedAt).toLocaleDateString('en-IE')}
                          </div>
                        )}
                        
                        {!questionnaireStatus.canRetake && (
                          <div className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg p-3">
                            <AlertCircle className="w-4 h-4 inline mr-2" />
                            Wasper AI Discovery completed. Contact admin to retake questionnaire.
                          </div>
                        )}
                      </div>
                    ) : !questionnaireStatus.isCompleted ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-orange-600">
                          <AlertCircle className="w-5 h-5" />
                          <span className="font-medium">Business profile incomplete</span>
                        </div>
                        <p className="text-gray-600">
                          Complete your Wasper AI Discovery questionnaire to unlock personalized marketing strategies, 
                          competitive analysis, and automated task recommendations tailored to your industry and goals.
                        </p>
                        <Button
                          onClick={() => setShowQuestionnaireInstructions(true)}
                          style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                          className="w-full flex items-center gap-2"
                        >
                          <Brain className="w-4 h-4" />
                          Start Wasper AI Discovery
                          <Badge variant="outline" className="ml-2 bg-blue-50 text-blue-700 border-blue-200">
                            <Bot className="w-3 h-3 mr-1" />
                            Intelligent
                          </Badge>
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </CardContent>
              </Card>

              {/* Wasper AI Discovery Questionnaire Display */}
              {questionnaireStatus.isCompleted && questionnaireStatus.completionData && (
                <Card 
                  className="border-2 border-green-200 bg-green-50 cursor-pointer hover:bg-green-100 transition-colors"
                  onClick={() => setShowQuestionnaireView(true)}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-800">
                      <CheckCircle2 className="w-5 h-5" />
                      Wasper AI Discovery Questionnaire Completed
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-green-600">
                      Completed on {new Date(questionnaireStatus.completedAt!).toLocaleDateString('en-IE', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                    <p className="text-sm text-green-700 mt-2">
                      Click to view your complete questionnaire responses and AI analysis
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Business Goals & Challenges Overview */}
              {onboardingStatus === 'completed' && (
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        Business Goals
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {onboardingData.businessGoals.map((goal, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            <span className="text-sm">{goal}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        Current Challenges
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {onboardingData.currentMarketingChallenges.map((challenge, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-orange-500" />
                            <span className="text-sm">{challenge}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Social Media Preferences */}
              {onboardingStatus === 'completed' && onboardingData.socialMediaPreferences.platforms.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Social Media Strategy
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Preferred Platforms</h4>
                        <div className="flex flex-wrap gap-2">
                          {onboardingData.socialMediaPreferences.platforms.map((platform, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {platform}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-2">Content Types</h4>
                        <div className="flex flex-wrap gap-2">
                          {onboardingData.socialMediaPreferences.contentTypes.map((type, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {type}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {onboardingData.socialMediaPreferences.postingFrequency && (
                        <div>
                          <h4 className="font-medium mb-2">Posting Frequency</h4>
                          <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                            {onboardingData.socialMediaPreferences.postingFrequency}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Competitor Analysis */}
              {onboardingStatus === 'completed' && onboardingData.competitorWebsites.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Search className="w-5 h-5" />
                      Competitor Intelligence
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <h4 className="font-medium mb-2">Tracked Competitors</h4>
                      {onboardingData.competitorWebsites.map((website, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-blue-500" />
                          <a 
                            href={website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            {website}
                          </a>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Brand Guidelines */}
              {onboardingStatus === 'completed' && (onboardingData.brandGuidelines.primaryColors || onboardingData.brandGuidelines.fonts || onboardingData.brandGuidelines.toneOfVoice) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PenTool className="w-5 h-5" />
                      Brand Guidelines
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      {onboardingData.brandGuidelines.primaryColors && (
                        <div>
                          <h4 className="font-medium mb-2">Primary Colors</h4>
                          <p className="text-sm text-gray-600">{onboardingData.brandGuidelines.primaryColors}</p>
                        </div>
                      )}
                      {onboardingData.brandGuidelines.fonts && (
                        <div>
                          <h4 className="font-medium mb-2">Fonts</h4>
                          <p className="text-sm text-gray-600">{onboardingData.brandGuidelines.fonts}</p>
                        </div>
                      )}
                      {onboardingData.brandGuidelines.toneOfVoice && (
                        <div>
                          <h4 className="font-medium mb-2">Tone of Voice</h4>
                          <p className="text-sm text-gray-600">{onboardingData.brandGuidelines.toneOfVoice}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="plans" className="space-y-6 mt-8">
            {/* Marketing Plan Status Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                AI Marketing Plan
              </h2>
              <div className="flex items-center gap-3">
                {planStatus === 'pending_review' && (
                  <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                    Under Review
                  </Badge>
                )}
                {planStatus === 'approved' && (
                  <Badge className="bg-green-100 text-green-800 border-green-300">
                    Approved ✓
                  </Badge>
                )}
                {planStatus === 'revision_required' && (
                  <Badge className="bg-red-100 text-red-800 border-red-300">
                    Needs Revision
                  </Badge>
                )}
                <Button
                  onClick={() => setShowPlanDetails(true)}
                  disabled={!marketingPlan}
                  variant="outline"
                  size="sm"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </Button>
              </div>
            </div>

            {/* Marketing Plan Content */}
            {marketingPlan ? (
              <div className="space-y-6">
                {/* Enhanced Collaborative Workflow Status Display */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5" style={{ color: '#F5C72E' }} />
                      Collaborative Marketing Plan Workflow
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="font-medium">Step 1: Impact User Generated Plan</span>
                        </div>
                        <Badge variant="secondary">Completed</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          <span className="font-medium">Step 2: Admin & Marketing Editing</span>
                        </div>
                        <Badge variant="outline">
                          {planStatus === 'being_edited_by_admin' ? 'Admin Editing' :
                           planStatus === 'being_edited_by_marketing' ? 'Marketing Editing' :
                           planStatus === 'returned_for_impact_edit' ? 'Returned for Review' : 'Ready for Edit'}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="font-medium">Step 3: Impact User Edit & Approval</span>
                        </div>
                        <Badge variant="outline">
                          {planStatus === 'returned_for_impact_edit' ? 'Ready for Your Review' :
                           planStatus === 'pending_impact_approval' ? 'Ready for Approval' :
                           planStatus === 'approved_final' ? 'Approved' : 'Waiting'}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          <span className="font-medium">Step 4: Account Manager Distribution</span>
                        </div>
                        <Badge variant="outline">
                          {planStatus === 'approved_final' ? 'In Progress' : 'Waiting'}
                        </Badge>
                      </div>

                      {/* Plan Editor and Approval Buttons */}
                      <div className="pt-4 space-y-3">
                        {/* Demo simulation - show edit interface for demonstration */}
                        <div className="space-y-2">
                          <Button
                            onClick={() => setShowPlanEditor(true)}
                            className="w-full bg-blue-600 hover:bg-blue-700"
                          >
                            <Edit2 className="h-4 w-4 mr-2" />
                            Edit Marketing Plan
                          </Button>
                          <Button
                            onClick={approveFinalPlan}
                            className="w-full bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Approve Final Plan
                          </Button>
                        </div>
                        
                        {planStatus === 'approved_final' && (
                          <div className="bg-green-100 p-3 rounded-lg border border-green-200">
                            <div className="flex items-center gap-2 text-green-700">
                              <CheckCircle2 className="h-4 w-4" />
                              <span className="font-medium">Plan Approved & Distributed!</span>
                            </div>
                            <p className="text-sm text-green-600 mt-1">
                              Your marketing plan has been sent to the Account Manager and leadership team.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Plan Overview Card */}
                <Card className="border-2" style={{ borderColor: planStatus === 'approved_final' ? '#10B981' : planStatus === 'revision_required' ? '#EF4444' : '#F5C72E' }}>
                  <CardHeader className={`${planStatus === 'approved_final' ? 'bg-green-50' : planStatus === 'revision_required' ? 'bg-red-50' : 'bg-yellow-50'}`}>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5" />
                      Collaborative Marketing Plan
                      <Badge variant="outline" className="ml-auto">
                        Generated with Grok AI
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      AI-powered marketing strategy with collaborative editing by Master Admin, Marketing Manager, and Impact User
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-6">
                    {marketingPlan.plan && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-lg mb-2">Executive Summary</h4>
                          <p className="text-gray-700 text-sm leading-relaxed">
                            {marketingPlan.plan.executiveSummary || 'Strategic marketing overview focused on achieving business objectives through data-driven approach and human emotional connection.'}
                          </p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <h5 className="font-medium mb-2 flex items-center gap-2">
                              <Target className="w-4 h-4 text-blue-500" />
                              Strategic Objectives
                            </h5>
                            <ul className="space-y-1">
                              {(marketingPlan.plan.strategicObjectives || []).slice(0, 3).map((objective: string, index: number) => (
                                <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                                  {objective}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h5 className="font-medium mb-2 flex items-center gap-2">
                              <Users className="w-4 h-4 text-green-500" />
                              Target Audience
                            </h5>
                            <div className="text-sm text-gray-600">
                              <p className="mb-1">{marketingPlan.plan.targetAudienceAnalysis?.primaryPersona || 'Primary persona analysis available'}</p>
                              <div className="flex flex-wrap gap-1">
                                {(marketingPlan.plan.targetAudienceAnalysis?.emotionalTriggers || []).slice(0, 2).map((trigger: string, index: number) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {trigger}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="border-t pt-4">
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-500">
                              Generated: {new Date(marketingPlan.plan.createdAt || Date.now()).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Crown className="w-4 h-4" />
                              Impact Plan Premium
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Approved Plan Actions */}
                    {planStatus === 'approved' && (
                      <div className="mt-6 pt-4 border-t">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            <p className="font-medium text-green-800">Plan Approved - Ready for Implementation!</p>
                          </div>
                          <p className="text-sm text-green-700 mb-4">
                            Your marketing plan has been reviewed and approved by our experts. Create your execution checklist to start implementing your strategy.
                          </p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <Button
                              onClick={() => createAIChecklist(marketingPlan.id)}
                              disabled={loadingChecklist}
                              className="w-full"
                              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                            >
                              {loadingChecklist ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                                  Creating...
                                </>
                              ) : (
                                <>
                                  <Bot className="w-4 h-4 mr-2" />
                                  Create AI Checklist
                                </>
                              )}
                            </Button>
                            
                            <Button
                              onClick={() => createManualChecklist(marketingPlan.id)}
                              disabled={loadingChecklist}
                              variant="outline"
                              className="w-full"
                              style={{ borderColor: '#F5C72E', color: '#333132' }}
                            >
                              {loadingChecklist ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                                  Creating...
                                </>
                              ) : (
                                <>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Create Manual Template
                                </>
                              )}
                            </Button>
                          </div>
                          
                          <div className="mt-4 text-xs text-green-600 space-y-1">
                            <p><strong>AI Checklist:</strong> Automatically generates 12 weeks of specific, actionable tasks from your approved plan</p>
                            <p><strong>Manual Template:</strong> Provides a basic checklist structure you can customize and expand yourself</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Revision Required Actions */}
                    {planStatus === 'revision_required' && (
                      <div className="mt-6 pt-4 border-t">
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <AlertTriangle className="w-5 h-5 text-red-600" />
                            <p className="font-medium text-red-800">Revision Required</p>
                          </div>
                          <p className="text-sm text-red-700 mb-3">
                            Our team has reviewed your plan and suggested some improvements. Please check your email for detailed feedback.
                          </p>
                          <Button
                            onClick={generateMarketingPlan}
                            disabled={loadingPlan}
                            size="sm"
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                          >
                            {loadingPlan ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                                Regenerating...
                              </>
                            ) : (
                              <>
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Generate Revised Plan
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Status Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Plan Review Process
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm">Plan Generated with Grok AI</span>
                        <Badge variant="outline" className="text-xs">Completed</Badge>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${planStatus === 'pending_review' ? 'bg-yellow-500 animate-pulse' : planStatus === 'approved' || planStatus === 'approved_pending_user_confirmation' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <span className="text-sm">Marketing Manager Review</span>
                        <Badge variant="outline" className="text-xs">
                          {planStatus === 'pending_review' ? 'In Progress' : 
                           planStatus === 'approved' || planStatus === 'approved_pending_user_confirmation' ? 'Approved' : 'Pending'}
                        </Badge>
                        {planStatus === 'pending_review' && (
                          <Button
                            onClick={simulateApproval}
                            size="sm"
                            className="ml-2"
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                          >
                            Simulate Approval (Demo)
                          </Button>
                        )}
                      </div>

                      {/* NEW STEP: User Confirmation */}
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${planStatus === 'approved_pending_user_confirmation' ? 'bg-yellow-500 animate-pulse' : planStatus === 'approved_ready_for_account_manager' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <span className="text-sm">Plan Confirmation (You)</span>
                        <Badge variant="outline" className="text-xs">
                          {planStatus === 'approved_pending_user_confirmation' ? 'Action Required' : 
                           planStatus === 'approved_ready_for_account_manager' ? 'Confirmed' : 'Waiting'}
                        </Badge>
                        {planStatus === 'approved_pending_user_confirmation' && (
                          <Button
                            onClick={() => confirmApprovedPlan()}
                            size="sm"
                            className="ml-2"
                            style={{ backgroundColor: '#10B981', color: 'white' }}
                          >
                            Confirm & Forward to Account Manager
                          </Button>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${planStatus === 'approved_ready_for_account_manager' ? 'bg-yellow-500 animate-pulse' : 'bg-gray-300'}`}></div>
                        <span className="text-sm">Account Manager Review</span>
                        <Badge variant="outline" className="text-xs">
                          {planStatus === 'approved_ready_for_account_manager' ? 'In Progress' : 'Waiting'}
                        </Badge>
                        {teamAssignment?.accountManagerId && (
                          <span className="text-xs text-gray-500 ml-2">(→ {teamAssignment.accountManagerId})</span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                        <span className="text-sm">Team Distribution (Account Manager Decision)</span>
                        <Badge variant="outline" className="text-xs">
                          Pending Account Manager
                        </Badge>
                        <span className="text-xs text-gray-500 ml-2">(Social Media, Video Production, etc.)</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {planStatus === 'revision_required' && (
                  <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-red-800">
                        <AlertTriangle className="w-5 h-5" />
                        Revision Required
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-red-700 text-sm mb-3">
                        Your marketing plan requires some adjustments. Our team will contact you within 24 hours to discuss the revisions.
                      </p>
                      <Button
                        onClick={generateMarketingPlan}
                        disabled={loadingPlan}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {loadingPlan ? 'Regenerating...' : 'Generate New Plan'}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card className="border-2 border-dashed border-gray-300">
                <CardContent className="p-8 text-center">
                  <Rocket className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Generate Your AI Marketing Plan</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Create a comprehensive marketing strategy using Grok AI with current market trends, competitor analysis, and human emotional approach.
                  </p>
                  <Button
                    onClick={generateMarketingPlan}
                    disabled={loadingPlan}
                    size="lg"
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    className="h-12 px-8 text-lg font-semibold"
                  >
                    {loadingPlan ? (
                      <>
                        <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full mr-2" />
                        Generating with Grok AI...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5 mr-2" />
                        Generate Marketing Plan
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-gray-500 mt-3">
                    Plan will be reviewed by your dedicated Marketing Manager and distributed to your Account Manager
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Marketing Plan Details Modal */}
            <Dialog open={showPlanDetails} onOpenChange={setShowPlanDetails}>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Complete Marketing Plan Details
                  </DialogTitle>
                </DialogHeader>
                {marketingPlan?.plan && (
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Executive Summary</h4>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {marketingPlan.plan.executiveSummary}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-lg mb-3">Strategic Objectives</h4>
                      <ul className="space-y-2">
                        {(marketingPlan.plan.strategicObjectives || []).map((objective: string, index: number) => (
                          <li key={index} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-gray-700">{objective}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold text-lg mb-3">Channel Strategy</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="font-medium mb-2">Primary Channels</h5>
                          <ul className="space-y-1">
                            {(marketingPlan.plan.channelStrategy?.primaryChannels || []).map((channel: string, index: number) => (
                              <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                {channel}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h5 className="font-medium mb-2">Budget Allocation</h5>
                          <div className="space-y-1">
                            {marketingPlan.plan.channelStrategy?.budgetAllocation && Object.entries(marketingPlan.plan.channelStrategy.budgetAllocation).map(([channel, percentage]: [string, any], index: number) => (
                              <div key={index} className="flex justify-between text-sm">
                                <span className="text-gray-600">{channel}:</span>
                                <span className="font-medium">{percentage}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-lg mb-3">Expected ROI</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <h5 className="font-medium text-green-800">Short-term (3 months)</h5>
                          <p className="text-sm text-green-700">
                            {marketingPlan.plan.expectedROI?.shortTerm || 'Projected growth and engagement improvements'}
                          </p>
                        </div>
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                          <h5 className="font-medium text-blue-800">Long-term (6-12 months)</h5>
                          <p className="text-sm text-blue-700">
                            {marketingPlan.plan.expectedROI?.longTerm || 'Sustained growth and market position strengthening'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {marketingPlan.plan.actionableWeeklyTasks && (
                      <div>
                        <h4 className="font-semibold text-lg mb-3">Weekly Action Plan</h4>
                        <div className="space-y-3">
                          {marketingPlan.plan.actionableWeeklyTasks.weeks?.slice(0, 2).map((week: any, index: number) => (
                            <Card key={index} className="p-4">
                              <h5 className="font-medium mb-2">Week {week.weekNumber}: {week.focus}</h5>
                              <div className="space-y-2">
                                {week.tasks?.slice(0, 3).map((task: any, taskIndex: number) => (
                                  <div key={taskIndex} className="flex items-start gap-2">
                                    <Badge variant="outline" className="text-xs mt-0.5">
                                      {task.priority}
                                    </Badge>
                                    <span className="text-sm text-gray-700">{task.task}</span>
                                  </div>
                                ))}
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </DialogContent>
            </Dialog>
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
                    {/* Methodology Explanation */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">🔍</span>
                        <div>
                          <h3 className="font-semibold text-blue-900 mb-2">How Our Competitive Research Works</h3>
                          <div className="text-sm text-blue-800 space-y-1">
                            <p><strong>AI System:</strong> Grok AI (xAI's Grok-2-1212 model) for industry intelligence</p>
                            <p><strong>Data Source:</strong> AI-simulated competitive analysis based on industry knowledge patterns</p>
                            <p><strong>Methodology:</strong> Strategic assessment using market research principles</p>
                          </div>
                          <div className="bg-blue-100 p-3 rounded mt-3">
                            <p className="text-xs font-medium text-blue-900">
                              ⚠️ <strong>Transparency Notice:</strong> This analysis provides strategic insights based on industry patterns and competitive intelligence principles. 
                              It does not access live competitor data or scrape websites in real-time.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-lg border border-amber-200">
                      <h3 className="font-semibold mb-2 text-amber-800 flex items-center gap-2">
                        <Crown className="w-4 h-4" />
                        Strategic Competitive Intelligence
                      </h3>
                      <ul className="text-sm text-amber-700 space-y-1">
                        <li>• AI-powered industry competitive analysis</li>
                        <li>• Strategic positioning and differentiation insights</li>
                        <li>• Market opportunity identification</li>
                        <li>• Competitive landscape assessment</li>
                        <li>• Business strategy recommendations</li>
                      </ul>
                      <div className="mt-3 p-3 bg-amber-100 rounded text-xs text-amber-800">
                        <strong>Impact Plan Exclusive:</strong> Enhanced AI analysis with transparent methodology
                      </div>
                    </div>
                    
                    <div className="grid gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Your Business Name</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Your Company Name"
                          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-wasper-gold"
                          value={analysisInputs.businessName}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, businessName: e.target.value }))}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Your Industry/Business Type</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Software Development, Marketing Agency, Restaurant"
                          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-wasper-gold"
                          value={analysisInputs.businessType}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, businessType: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Business Location</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Dublin, Ireland"
                          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-wasper-gold"
                          value={analysisInputs.location}
                          onChange={(e) => setAnalysisInputs(prev => ({ ...prev, location: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Known Competitors</label>
                        <input 
                          type="text" 
                          placeholder="e.g., Company A, Company B, Company C"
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
                      disabled={loadingAnalysis || !analysisInputs.businessName || !analysisInputs.businessType || !analysisInputs.location || !analysisInputs.specificCompetitors}
                    >
                      {loadingAnalysis ? (
                        <>
                          <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full mr-2" />
                          Generating Transparent Competitive Analysis...
                        </>
                      ) : (
                        <>
                          <span className="mr-2">🔍</span>
                          Generate Transparent Competitive Analysis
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
                    Transparent Competitive Analysis Results
                  </h2>
                  <Button 
                    variant="outline" 
                    onClick={() => setCompetitorAnalysis(null)}
                  >
                    New Analysis
                  </Button>
                </div>

                {/* Transparency Information */}
                {competitorAnalysis.methodology && (
                  <Card className="border-2 border-blue-200 bg-blue-50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-blue-800">
                        <Brain className="w-5 h-5" />
                        Methodology & Data Transparency
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2 text-blue-900">Analysis Method:</h4>
                        <p className="text-sm text-blue-800">{competitorAnalysis.methodology}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2 text-blue-900">Data Source:</h4>
                        <p className="text-sm text-blue-800">{competitorAnalysis.dataSource}</p>
                      </div>
                      
                      {competitorAnalysis.limitations && competitorAnalysis.limitations.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2 text-blue-900">Analysis Limitations:</h4>
                          <ul className="space-y-1">
                            {competitorAnalysis.limitations.map((limitation: string, index: number) => (
                              <li key={index} className="text-sm text-blue-700 flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                {limitation}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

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
                      {(competitorAnalysis.recommendations && Array.isArray(competitorAnalysis.recommendations)) ? competitorAnalysis.recommendations.map((rec: string, index: number) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-white rounded-lg border">
                          <div className="w-6 h-6 rounded-full bg-wasper-gold flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-wasper-dark">{index + 1}</span>
                          </div>
                          <p className="text-sm text-gray-700">{rec}</p>
                        </div>
                      )) : (
                        <div className="p-4 text-center text-gray-500">
                          <Globe className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                          <p>Strategic recommendations will appear here after competitor analysis is complete.</p>
                        </div>
                      )}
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

            {/* Checklist Setup Options */}
            {checklistSetupMode === 'none' && !currentWeekTasks.length && (
              <Card className="p-8 text-center bg-gradient-to-r from-yellow-50 to-amber-50">
                <div className="max-w-2xl mx-auto">
                  <Crown className="w-16 h-16 mx-auto mb-4 text-wasper-gold" />
                  <h3 className="text-2xl font-bold mb-4 text-wasper-dark">Setup Your Marketing Checklist</h3>
                  <p className="text-gray-600 mb-8">
                    Choose how you'd like to create your personalized marketing execution plan. 
                    Our AI can generate tasks based on your approved marketing plan, or you can create your own custom checklist.
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <Card className="p-6 border-2 border-transparent hover:border-wasper-gold transition-colors cursor-pointer"
                          onClick={generateAIChecklist}>
                      <div className="text-center">
                        <Zap className="w-12 h-12 mx-auto mb-4 text-wasper-gold" />
                        <h4 className="text-xl font-semibold mb-2 text-wasper-dark">Wasper AI Generated</h4>
                        <p className="text-gray-600 text-sm mb-4">
                          Let our AI break down your approved marketing plan into 4 weeks of actionable tasks
                        </p>
                        <Button className="w-full bg-wasper-gold hover:bg-yellow-500 text-wasper-dark">
                          Generate AI Checklist
                        </Button>
                      </div>
                    </Card>
                    
                    <Card className="p-6 border-2 border-transparent hover:border-wasper-gold transition-colors cursor-pointer"
                          onClick={setupManualChecklist}>
                      <div className="text-center">
                        <Edit className="w-12 h-12 mx-auto mb-4 text-wasper-gold" />
                        <h4 className="text-xl font-semibold mb-2 text-wasper-dark">Create Your Own</h4>
                        <p className="text-gray-600 text-sm mb-4">
                          Set up a custom checklist with your own tasks and priorities
                        </p>
                        <Button variant="outline" className="w-full border-wasper-gold text-wasper-dark hover:bg-wasper-gold">
                          Setup Custom Checklist
                        </Button>
                      </div>
                    </Card>
                  </div>
                </div>
              </Card>
            )}

            {/* Completion Progress Bar - Only visible when checklist is created */}
            {currentWeekTasks.length > 0 && (
              <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-wasper-dark">Overall Progress</h3>
                  <Badge className="bg-green-100 text-green-800">
                    {currentWeekTasks.length > 0 ? Math.round((completedTasks.length / currentWeekTasks.length) * 100) : 0}% Complete
                  </Badge>
                </div>
                <Progress 
                  value={currentWeekTasks.length > 0 ? (completedTasks.length / currentWeekTasks.length) * 100 : 0} 
                  className="h-3 mb-2"
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>{completedTasks.length} of {currentWeekTasks.length} tasks completed</span>
                  <span>{currentWeekTasks.length - completedTasks.length} remaining</span>
                </div>
              </Card>
            )}
            
            {/* Progress Overview */}
            {currentWeekTasks.length > 0 && (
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
            )}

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

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6 mt-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Enterprise Marketing Analytics
                </h2>
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Impact Plan Analytics
                </Badge>
              </div>

              {/* Key Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Enterprise Performance Overview
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Advanced analytics dashboard for {userProfile?.company_name || 'Impact Enterprise Ltd'}.
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 border rounded-lg text-center bg-gradient-to-br from-blue-50 to-blue-100">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-blue-600 flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-blue-900">Dashboard Activity</h3>
                      <p className="text-3xl font-bold text-blue-700 mb-1">{(completedTasks?.length || 0) + (monthlyStrategy ? 1 : 0) + (contentCalendar ? 1 : 0)}</p>
                      <p className="text-sm text-blue-600">Enterprise actions completed</p>
                    </div>
                    
                    <div className="p-6 border rounded-lg text-center bg-gradient-to-br from-green-50 to-green-100">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-green-600 flex items-center justify-center">
                        <Target className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-green-900">Strategy Completion</h3>
                      <p className="text-3xl font-bold text-green-700 mb-1">{Math.round(((completedTasks?.length || 0) / Math.max(currentWeekTasks?.length || 1, 1)) * 100)}%</p>
                      <p className="text-sm text-green-600">Enterprise targets achieved</p>
                    </div>
                    
                    <div className="p-6 border rounded-lg text-center bg-gradient-to-br from-yellow-50 to-yellow-100">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                        <Calendar className="w-6 h-6" style={{ color: '#333132' }} />
                      </div>
                      <h3 className="font-semibold" style={{ color: '#333132' }}>Enterprise Activity</h3>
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
                      Enterprise Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Tasks Completed</span>
                        <span className="font-bold">{completedTasks?.length || 0} / {currentWeekTasks?.length || 10}</span>
                      </div>
                      <Progress value={((completedTasks?.length || 0) / Math.max(currentWeekTasks?.length || 1, 1)) * 100} className="w-full" />
                      
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Enterprise Content Created</span>
                          <span className="font-semibold">{Math.floor((completedTasks?.length || 0) * 0.7)} pieces</span>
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
                      Enterprise Timeline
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
                          <span className="font-semibold">{Math.min((completedTasks?.length || 0) + 1, 7)} / 7</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Enterprise Sessions</span>
                          <span className="font-semibold">{(completedTasks?.length || 0) + (monthlyStrategy ? 1 : 0) + (contentCalendar ? 1 : 0)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Tools Used</span>
                          <span className="font-semibold">
                            {[
                              (completedTasks?.length || 0) > 0 ? 'Checklist' : null,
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

              {/* AI-Powered Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Enterprise AI Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h4 className="font-semibold text-green-800 mb-2">✓ Enterprise Performance</h4>
                      <p className="text-sm text-green-700">
                        Your enterprise completion rate of {Math.round(((completedTasks?.length || 0) / Math.max(currentWeekTasks?.length || 1, 1)) * 100)}% demonstrates strong execution. 
                        Consistent strategic implementation is driving enterprise results.
                      </p>
                    </div>
                    
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-2">→ Scale Opportunity</h4>
                      <p className="text-sm text-blue-700">
                        {(currentWeekTasks?.length || 0) - (completedTasks?.length || 0) > 0 
                          ? `Complete ${(currentWeekTasks?.length || 0) - (completedTasks?.length || 0)} more enterprise tasks to maximize ROI.`
                          : "Consider expanding to additional markets with your proven Impact strategy."
                        }
                      </p>
                    </div>
                    
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <h4 className="font-semibold text-yellow-800 mb-2">⚡ Enterprise Quick Win</h4>
                      <p className="text-sm text-yellow-700">
                        {!contentCalendar 
                          ? "Generate your enterprise content calendar to plan quarterly marketing campaigns."
                          : "Your content calendar is active! Begin implementing enterprise-level campaigns."
                        }
                      </p>
                    </div>
                    
                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <h4 className="font-semibold text-purple-800 mb-2">📊 Enterprise Data Focus</h4>
                      <p className="text-sm text-purple-700">
                        Track enterprise KPIs across all channels to identify high-value audience segments and optimize CAC.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Enterprise Integrations */}
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    Enterprise Marketing Integrations (Included)
                  </CardTitle>
                  <p className="text-sm text-green-700">
                    All enterprise-grade integrations are included with your Impact Plan at no additional cost
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4 mb-6">
                    {/* Enterprise Analytics */}
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-blue-700 mb-3 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        Enterprise Analytics
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-2">
                        <li>• Google Analytics 4 + GA360</li>
                        <li>• Adobe Analytics</li>
                        <li>• Salesforce Analytics Cloud</li>
                        <li>• HubSpot Enterprise</li>
                        <li>• Marketo Engage</li>
                        <li>• Custom Dashboard APIs</li>
                      </ul>
                    </div>

                    {/* Enterprise CRM */}
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Enterprise CRM
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-2">
                        <li>• Salesforce Enterprise</li>
                        <li>• HubSpot Enterprise</li>
                        <li>• Microsoft Dynamics 365</li>
                        <li>• Oracle CX Cloud</li>
                        <li>• Pardot B2B Automation</li>
                        <li>• Custom CRM Integrations</li>
                      </ul>
                    </div>

                    {/* Enterprise Infrastructure */}
                    <div className="p-4 bg-white rounded-lg border border-gray-200">
                      <h4 className="font-semibold text-purple-700 mb-3 flex items-center gap-2">
                        <Database className="w-4 h-4" />
                        Enterprise Infrastructure
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-2">
                        <li>• AWS Enterprise Support</li>
                        <li>• Azure Enterprise Agreement</li>
                        <li>• Google Cloud Enterprise</li>
                        <li>• Enterprise SSO/SAML</li>
                        <li>• Custom API Development</li>
                        <li>• White-label Solutions</li>
                      </ul>
                    </div>
                  </div>

                  {/* Enterprise Support CTA */}
                  <div className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border-2" style={{ borderColor: '#F5C72E' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                          <Crown className="w-6 h-6" style={{ color: '#333132' }} />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg" style={{ color: '#333132' }}>
                            Enterprise Integration Support
                          </h3>
                          <p className="text-sm text-gray-600">
                            All integrations included in Impact Plan with dedicated enterprise support, 
                            custom development available.
                          </p>
                        </div>
                      </div>
                      <Button 
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        className="hover:opacity-90"
                      >
                        Contact Enterprise Team
                      </Button>
                    </div>
                  </div>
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
                    Enterprise Marketing Tutorials
                  </CardTitle>
                  <CardDescription>
                    Advanced marketing strategies and enterprise-level insights from Wasper Media experts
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
                          <h4 className="font-medium">Enterprise YouTube Channel</h4>
                          <p className="text-sm text-gray-600">Advanced marketing strategies & enterprise insights</p>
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
                          Enterprise Tutorials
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
                          <h4 className="font-medium">Enterprise TikTok Insights</h4>
                          <p className="text-sm text-gray-600">Quick wins & trending enterprise strategies</p>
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
                            Enterprise marketing trends, B2B insights, and scaling strategies
                          </p>
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div>
                              <div className="font-bold text-lg">150+</div>
                              <div className="text-xs text-gray-500">Enterprise Videos</div>
                            </div>
                            <div>
                              <div className="font-bold text-lg">8.5K</div>
                              <div className="text-xs text-gray-500">B2B Followers</div>
                            </div>
                            <div>
                              <div className="font-bold text-lg">45K</div>
                              <div className="text-xs text-gray-500">Enterprise Likes</div>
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
                          Enterprise TikTok
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Latest Content Preview */}
                  <div className="mt-6">
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <Video className="w-4 h-4" />
                      Latest Enterprise Marketing Content
                    </h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-3 border rounded-lg hover:border-yellow-300 transition-colors">
                        <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-400" />
                        </div>
                        <h6 className="text-sm font-medium">Enterprise B2B Growth Strategies</h6>
                        <p className="text-xs text-gray-500">2 days ago • 12:45</p>
                      </div>
                      <div className="p-3 border rounded-lg hover:border-yellow-300 transition-colors">
                        <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-400" />
                        </div>
                        <h6 className="text-sm font-medium">Advanced Attribution Modeling</h6>
                        <p className="text-xs text-gray-500">5 days ago • 18:20</p>
                      </div>
                      <div className="p-3 border rounded-lg hover:border-yellow-300 transition-colors">
                        <div className="aspect-video bg-gray-100 rounded mb-2 flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-400" />
                        </div>
                        <h6 className="text-sm font-medium">Enterprise MarTech Stack Setup</h6>
                        <p className="text-xs text-gray-500">1 week ago • 25:15</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Enterprise Industry Reports */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Enterprise Industry Intelligence
                  </CardTitle>
                  <CardDescription>
                    Advanced market research and competitive intelligence powered by enterprise data sources
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg">
                      <BarChart3 className="w-8 h-8 text-blue-600 mb-3" />
                      <h4 className="font-medium mb-2">Enterprise Trends Analysis</h4>
                      <p className="text-sm text-gray-600 mb-3">Real-time market intelligence for enterprise decision-making</p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleGoogleTrendsReport()}
                      >
                        Generate Enterprise Report
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <Globe className="w-8 h-8 text-green-600 mb-3" />
                      <h4 className="font-medium mb-2">Market Intelligence</h4>
                      <p className="text-sm text-gray-600 mb-3">Comprehensive market analysis with competitive benchmarking</p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleMarketInsights()}
                      >
                        Download Intelligence
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <Target className="w-8 h-8 text-purple-600 mb-3" />
                      <h4 className="font-medium mb-2">Enterprise Consumer Insights</h4>
                      <p className="text-sm text-gray-600 mb-3">Advanced behavioral analysis and persona development</p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleConsumerBehavior()}
                      >
                        View Enterprise Analysis
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Enterprise Templates & Tools */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Enterprise Marketing Toolkit
                  </CardTitle>
                  <CardDescription>
                    Complete enterprise-grade templates, tools, and white-label solutions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <Mail className="w-8 h-8 text-blue-600 mb-3" />
                      <h4 className="font-medium mb-2">Enterprise Email Suite</h4>
                      <p className="text-sm text-gray-600 mb-3">Advanced automation, drip campaigns, enterprise templates</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Access Enterprise Suite
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <Instagram className="w-8 h-8 text-pink-600 mb-3" />
                      <h4 className="font-medium mb-2">B2B Social Templates</h4>
                      <p className="text-sm text-gray-600 mb-3">LinkedIn, enterprise social content, thought leadership</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Browse B2B Content
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <FileText className="w-8 h-8 text-green-600 mb-3" />
                      <h4 className="font-medium mb-2">Enterprise Landing Pages</h4>
                      <p className="text-sm text-gray-600 mb-3">High-converting B2B pages</p>
                      <Button size="sm" variant="outline" className="w-full">
                        View Enterprise Pages
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <PenTool className="w-8 h-8 text-orange-600 mb-3" />
                      <h4 className="font-medium mb-2">Enterprise Brand System</h4>
                      <p className="text-sm text-gray-600 mb-3">Complete brand guidelines, logo systems, style guides</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Create Brand System
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <Calculator className="w-8 h-8 text-purple-600 mb-3" />
                      <h4 className="font-medium mb-2">Enterprise ROI Analytics</h4>
                      <p className="text-sm text-gray-600 mb-3">Advanced attribution, LTV calculations, CAC optimization</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Launch Analytics Suite
                      </Button>
                    </div>
                    
                    <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                      <Megaphone className="w-8 h-8 text-red-600 mb-3" />
                      <h4 className="font-medium mb-2">Enterprise Ad Suite</h4>
                      <p className="text-sm text-gray-600 mb-3">AI-powered ad copy, creative automation, A/B testing</p>
                      <Button size="sm" variant="outline" className="w-full">
                        Access Ad Suite
                      </Button>
                    </div>
                  </div>
                  
                  {/* Google Drive Integration */}
                  <div className="mt-6 space-y-6">
                    <GoogleDriveAuth 
                      planType="Impact" 
                      storageLimit="50GB" 
                      companyName={userProfile?.businessName || 'Impact Enterprise Ltd'} 
                    />
                    <GoogleDriveFileBrowser 
                      planType="Impact" 
                      storageLimit="50GB" 
                      companyName={userProfile?.businessName || 'Impact Enterprise Ltd'} 
                    />
                  </div>

                  {/* Enterprise Features Banner */}
                  <div className="mt-6 p-4 border-2 rounded-lg" style={{ 
                    borderColor: '#F5C72E', 
                    backgroundColor: '#FFFBF0' 
                  }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Crown className="w-6 h-6" style={{ color: '#F5C72E' }} />
                        <div>
                          <h5 className="font-semibold" style={{ color: '#333132' }}>
                            All Enterprise Tools Included
                          </h5>
                          <p className="text-sm text-gray-600">
                            Complete access to all enterprise marketing tools, custom integrations, and dedicated support included in your Impact Plan.
                          </p>
                        </div>
                      </div>
                      <Button 
                        size="sm"
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        className="hover:opacity-90 whitespace-nowrap"
                      >
                        Contact Enterprise Team
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Emails Tab */}
          <TabsContent value="emails" className="space-y-6 mt-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Enterprise Email Communications
                </h2>
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  {emailHistory.length} Enterprise Messages
                </Badge>
              </div>

              {/* Simple Email History - Clean Version */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    Email History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {emailHistory.map((email) => (
                      <div key={email.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <h3 className="font-medium">{email.subject}</h3>
                          <p className="text-sm text-gray-600">{email.date}</p>
                        </div>
                        <Badge variant="outline">
                          {email.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Enterprise Support & Refund Policy */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5" />
                    Enterprise Support & Policies
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-medium">Enterprise Support Channels</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 border rounded-lg">
                          <Phone className="w-5 h-5 text-green-600" />
                          <div>
                            <div className="font-medium">Priority Phone Support</div>
                            <div className="text-sm text-gray-600">24/7 enterprise hotline</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 border rounded-lg">
                          <Mail className="w-5 h-5 text-blue-600" />
                          <div>
                            <div className="font-medium">Dedicated Email Support</div>
                            <div className="text-sm text-gray-600">enterprise@wasper.ai</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 p-3 border rounded-lg">
                          <Users className="w-5 h-5" style={{ color: '#F5C72E' }} />
                          <div>
                            <div className="font-medium">Account Manager</div>
                            <div className="text-sm text-gray-600">Direct access to your dedicated team</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-medium">Enterprise Policies</h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <h5 className="font-medium text-blue-800">Enterprise Contract Terms</h5>
                          <p className="text-sm text-blue-700">
                            Custom contract terms with flexible cancellation policies and SLA guarantees.
                          </p>
                        </div>
                        
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                          <h5 className="font-medium text-green-800">Data & Privacy</h5>
                          <p className="text-sm text-green-700">
                            Enterprise-grade security, GDPR compliance, and custom data retention policies.
                          </p>
                        </div>
                        
                        <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                          <h5 className="font-medium text-purple-800">Enterprise Contract Management</h5>
                          <p className="text-sm text-purple-700">
                            Enterprise contracts include flexible terms and dedicated account management for modifications.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Enterprise Upgrade Options */}
              <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Custom Enterprise Solutions
                  </CardTitle>
                  <CardDescription>
                    Scale beyond Impact Plan with custom enterprise solutions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 bg-white rounded-lg border border-gray-200 text-center">
                      <Database className="w-8 h-8 mx-auto mb-3" style={{ color: '#F5C72E' }} />
                      <h4 className="font-medium mb-2">Multi-Brand Management</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Manage multiple brands and franchises under one enterprise account
                      </p>
                      <Button size="sm" variant="outline" className="w-full">
                        Learn More
                      </Button>
                    </div>
                    
                    <div className="p-4 bg-white rounded-lg border border-gray-200 text-center">
                      <Globe className="w-8 h-8 mx-auto mb-3" style={{ color: '#F5C72E' }} />
                      <h4 className="font-medium mb-2">Global Enterprise</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Multi-region deployment with localized support teams
                      </p>
                      <Button size="sm" variant="outline" className="w-full">
                        Contact Sales
                      </Button>
                    </div>
                    
                    <div className="p-4 bg-white rounded-lg border border-gray-200 text-center">
                      <Zap className="w-8 h-8 mx-auto mb-3" style={{ color: '#F5C72E' }} />
                      <h4 className="font-medium mb-2">API & Integrations</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Custom API development and enterprise system integrations
                      </p>
                      <Button size="sm" variant="outline" className="w-full">
                        View API Docs
                      </Button>
                    </div>
                  </div>
                  
                  <div className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border-2" style={{ borderColor: '#F5C72E' }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold" style={{ color: '#333132' }}>
                          Ready for Custom Enterprise Solutions?
                        </h4>
                        <p className="text-sm text-gray-600">
                          Talk to our enterprise team about custom pricing, features, and integrations.
                        </p>
                      </div>
                      <Button 
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        className="hover:opacity-90"
                      >
                        Contact Enterprise Sales
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>



          {/* Team Management Tab */}
          <TabsContent value="wasper-media" className="space-y-6 mt-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Wasper Media Operations
                </h2>
                <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Impact Plan Exclusive
                </Badge>
              </div>

              {/* Marketing & Branding Hub - WORKING FEATURES */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PenTool className="w-5 h-5" style={{ color: '#F5C72E' }} />
                    Marketing & Branding Hub
                  </CardTitle>
                  <CardDescription>
                    Complete professional branding and marketing toolkit for Impact tier clients
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border">
                      <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-3">
                        <Edit className="w-6 h-6 text-white" />
                      </div>
                      <h4 className="font-medium mb-2">Color Palette Generator</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Create professional color schemes with hex codes and copy functionality
                      </p>
                      <Button 
                        size="sm" 
                        className="w-full" 
                        style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                        onClick={generateColorPalette}
                      >
                        Generate Colors
                      </Button>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border">
                      <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mb-3">
                        <Calculator className="w-6 h-6 text-white" />
                      </div>
                      <h4 className="font-medium mb-2">ROI Calculator</h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Calculate marketing return on investment with real math
                      </p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={calculateROI}
                      >
                        Calculate ROI
                      </Button>
                    </div>
                  </div>
                  
                  <Accordion type="single" collapsible className="w-full mt-6">
                    {/* AI Brand Kit Generator */}
                    <AccordionItem value="brand-kit">
                      <AccordionTrigger className="text-left font-semibold">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <Palette className="w-4 h-4 text-white" />
                          </div>
                          AI Brand Kit Generator
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="grid md:grid-cols-3 gap-4 pt-4">
                          <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border">
                            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-3">
                              <ImageIcon className="w-6 h-6 text-white" />
                            </div>
                            <h4 className="font-medium mb-2">Logo Designer</h4>
                            <p className="text-sm text-gray-600 mb-3">
                              AI-powered logo creation with multiple variations and file formats
                            </p>
                            <Button size="sm" className="w-full" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                              Generate Logo
                            </Button>
                          </div>
                          
                          <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border">
                            <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-3">
                              <Edit className="w-6 h-6 text-white" />
                            </div>
                            <h4 className="font-medium mb-2">Color Palette</h4>
                            <p className="text-sm text-gray-600 mb-3">
                              Professional color schemes based on your industry and preferences
                            </p>
                            <Button 
                              size="sm" 
                              className="w-full" 
                              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                              onClick={generateColorPalette}
                            >
                              Create Palette
                            </Button>
                          </div>
                          
                          <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border">
                            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mb-3">
                              <Edit2 className="w-6 h-6 text-white" />
                            </div>
                            <h4 className="font-medium mb-2">Typography Kit</h4>
                            <p className="text-sm text-gray-600 mb-3">
                              Font pairings and typography guidelines for brand consistency
                            </p>
                            <Button size="sm" className="w-full" style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                              Select Fonts
                            </Button>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    {/* Marketing Asset Creator */}
                    <AccordionItem value="asset-creator">
                      <AccordionTrigger className="text-left font-semibold">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                            <Megaphone className="w-4 h-4 text-white" />
                          </div>
                          Marketing Asset Creator
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                          <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                            <Instagram className="w-8 h-8 mb-3" style={{ color: '#F5C72E' }} />
                            <h4 className="font-medium mb-1">Social Media Posts</h4>
                            <p className="text-xs text-gray-600 mb-3">Instagram, Facebook, LinkedIn templates</p>
                            <Button size="sm" variant="outline" className="w-full text-xs">
                              Create Posts
                            </Button>
                          </div>
                          
                          <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                            <Mail className="w-8 h-8 mb-3" style={{ color: '#F5C72E' }} />
                            <h4 className="font-medium mb-1">Email Templates</h4>
                            <p className="text-xs text-gray-600 mb-3">Newsletter and campaign designs</p>
                            <Button size="sm" variant="outline" className="w-full text-xs">
                              Design Emails
                            </Button>
                          </div>
                          
                          <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                            <CreditCard className="w-8 h-8 mb-3" style={{ color: '#F5C72E' }} />
                            <h4 className="font-medium mb-1">Business Cards</h4>
                            <p className="text-xs text-gray-600 mb-3">Professional networking materials</p>
                            <Button size="sm" variant="outline" className="w-full text-xs">
                              Design Cards
                            </Button>
                          </div>
                          
                          <div className="p-4 border rounded-lg hover:border-yellow-300 transition-colors">
                            <ImageIcon className="w-8 h-8 mb-3" style={{ color: '#F5C72E' }} />
                            <h4 className="font-medium mb-1">Website Banners</h4>
                            <p className="text-xs text-gray-600 mb-3">Web graphics and promotional banners</p>
                            <Button size="sm" variant="outline" className="w-full text-xs">
                              Create Banners
                            </Button>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    {/* Brand Guidelines Manager */}
                    <AccordionItem value="brand-guidelines">
                      <AccordionTrigger className="text-left font-semibold">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
                            <BookOpen className="w-4 h-4 text-white" />
                          </div>
                          Brand Guidelines Manager
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-4 pt-4">
                          <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
                            <h4 className="font-medium mb-2 text-indigo-900">Brand Voice & Messaging</h4>
                            <p className="text-sm text-indigo-800 mb-3">
                              Define your brand personality, tone, and key messaging pillars
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              <Badge variant="outline" style={{ borderColor: '#6366F1', color: '#6366F1' }}>
                                Professional
                              </Badge>
                              <Badge variant="outline" style={{ borderColor: '#6366F1', color: '#6366F1' }}>
                                Trustworthy
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg">
                            <h4 className="font-medium mb-2 text-emerald-900">Visual Identity Standards</h4>
                            <p className="text-sm text-emerald-800 mb-3">
                              Logo usage guidelines, spacing, and brand consistency rules
                            </p>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full" style={{ backgroundColor: '#F5C72E' }}></div>
                              <span className="text-xs text-emerald-700">Wasper Gold (#F5C72E)</span>
                            </div>
                          </div>
                          
                          <Button 
                            className="w-full" 
                            style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                            onClick={manageBrandGuidelines}
                          >
                            Download Complete Brand Guidelines (PDF)
                          </Button>
                        </div>
                      </AccordionContent>
                    </AccordionItem>

                    {/* Advanced Marketing Tools */}
                    <AccordionItem value="advanced-tools">
                      <AccordionTrigger className="text-left font-semibold">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
                            <Target className="w-4 h-4 text-white" />
                          </div>
                          Advanced Marketing Tools
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="grid md:grid-cols-3 gap-4 pt-4">
                          <div className="p-4 border rounded-lg">
                            <Calculator className="w-8 h-8 mb-3" style={{ color: '#F5C72E' }} />
                            <h4 className="font-medium mb-2">ROI Calculator</h4>
                            <p className="text-sm text-gray-600 mb-3">
                              Track and analyze marketing campaign returns with real math
                            </p>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="w-full"
                              onClick={calculateROI}
                            >
                              Calculate ROI
                            </Button>
                          </div>
                          
                          <div className="p-4 border rounded-lg">
                            <BarChart3 className="w-8 h-8 mb-3" style={{ color: '#F5C72E' }} />
                            <h4 className="font-medium mb-2">A/B Test Manager</h4>
                            <p className="text-sm text-gray-600 mb-3">
                              Design and track marketing experiments
                            </p>
                            <Button size="sm" variant="outline" className="w-full">
                              Create Test
                            </Button>
                          </div>
                          
                          <div className="p-4 border rounded-lg">
                            <Target className="w-8 h-8 mb-3" style={{ color: '#F5C72E' }} />
                            <h4 className="font-medium mb-2">Audience Builder</h4>
                            <p className="text-sm text-gray-600 mb-3">
                              Create detailed customer personas and segments
                            </p>
                            <Button size="sm" variant="outline" className="w-full">
                              Build Audience
                            </Button>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>

              {/* Team Operations Dashboard */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Social Media Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      Direct access to our social media team for content creation, posting, and engagement.
                    </p>
                    <Button className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Contact Social Team
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <VideoIcon className="w-5 h-5" />
                      Video Production
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      Professional video production services for marketing campaigns and social content.
                    </p>
                    <Button className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark">
                      <VideoIcon className="w-4 h-4 mr-2" />
                      Request Video Production
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Team Directory */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Your Dedicated Team
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="text-center p-4 border rounded-lg">
                      <div className="w-12 h-12 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-2">
                        <User className="w-6 h-6 text-wasper-dark" />
                      </div>
                      <h4 className="font-medium">Account Manager</h4>
                      <p className="text-sm text-gray-600">Sarah Connor</p>
                      <p className="text-xs text-gray-500">Dublin Office</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="w-12 h-12 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-2">
                        <MessageSquare className="w-6 h-6 text-wasper-dark" />
                      </div>
                      <h4 className="font-medium">Social Media Manager</h4>
                      <p className="text-sm text-gray-600">John Smith</p>
                      <p className="text-xs text-gray-500">Dublin Office</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="w-12 h-12 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-2">
                        <VideoIcon className="w-6 h-6 text-wasper-dark" />
                      </div>
                      <h4 className="font-medium">Video Production</h4>
                      <p className="text-sm text-gray-600">Michael Brown</p>
                      <p className="text-xs text-gray-500">Dublin Office</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>



          {/* WhatsApp Business Widget Tab */}
          <TabsContent value="whatsapp" className="space-y-6 mt-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  WhatsApp Business Communication
                </h2>
                <Badge style={{ backgroundColor: '#25D366', color: 'white' }}>
                  Impact Plan Exclusive
                </Badge>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#25D366' }}>
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    Direct WhatsApp Communication with Wasper Media Team
                  </CardTitle>
                  <CardDescription>
                    Enterprise-level direct communication channel for immediate support and consultation
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* WhatsApp Business Widget Embed */}
                    <div className="p-6 border-2 rounded-lg" style={{ 
                      borderColor: '#25D366', 
                      backgroundColor: '#F0FDF4' 
                    }}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#25D366' }}>
                          <Phone className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-green-900">WhatsApp Business Chat</h3>
                          <p className="text-sm text-green-700">Direct line to your dedicated account manager</p>
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-sm font-medium">Wasper Media - Dublin Team</span>
                          </div>
                          <span className="text-xs text-gray-500">Online</span>
                        </div>

                        <div className="space-y-3 max-h-64 overflow-y-auto">
                          {/* Sample conversation */}
                          <div className="bg-gray-100 p-3 rounded-lg rounded-tl-none">
                            <p className="text-sm">Welcome to WhatsApp Business support! I'm Sarah, your dedicated account manager for Impact Plan clients.</p>
                            <span className="text-xs text-gray-500 mt-1 block">Today, 10:30 AM</span>
                          </div>
                          
                          <div className="bg-gray-100 p-3 rounded-lg rounded-tl-none">
                            <p className="text-sm">How can I assist you today? Whether it's campaign strategy, technical questions, or urgent support - I'm here to help!</p>
                            <span className="text-xs text-gray-500 mt-1 block">Today, 10:31 AM</span>
                          </div>

                          <div className="flex justify-end">
                            <div className="max-w-xs p-3 rounded-lg rounded-tr-none" style={{ backgroundColor: '#DCF8C6' }}>
                              <p className="text-sm">This is amazing! Love having direct access to the team.</p>
                              <span className="text-xs text-gray-500 mt-1 block">Today, 10:35 AM</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t">
                          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                            <div className="flex-1 text-sm text-gray-600">Start chatting with your account manager...</div>
                            <Button 
                              size="sm"
                              style={{ backgroundColor: '#25D366', color: 'white' }}
                              onClick={() => {
                                // Open WhatsApp Business link
                                window.open('https://wa.me/353857123456?text=Hi%20Wasper%20Media%20team!%20I%27m%20an%20Impact%20Plan%20client%20and%20would%20love%20to%20connect.', '_blank');
                                
                                // Track WhatsApp session start
                                fetch('/api/whatsapp-session', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    userId: userProfile?.id || 4,
                                    action: 'start_chat'
                                  })
                                }).catch(console.error);

                                toast({
                                  title: 'Opening WhatsApp Business',
                                  description: 'You\'ll be connected directly with your account manager.',
                                  style: { backgroundColor: '#25D366', color: 'white' }
                                });
                              }}
                            >
                              <Phone className="w-4 h-4 mr-2" />
                              Start Chat
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* WhatsApp Business Features */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Enterprise Benefits</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                              <span className="text-sm">Dedicated account manager assigned</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                              <span className="text-sm">Priority response within 2 hours</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                              <span className="text-sm">Share files, documents, and media</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                              <span className="text-sm">End-to-end encrypted conversations</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                              <span className="text-sm">Available Monday-Friday, 9 AM - 6 PM Irish time</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Communication Guidelines</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3 text-sm text-gray-600">
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                              <div>
                                <p className="font-medium text-gray-900">Campaign Questions</p>
                                <p>Strategy, performance, optimization queries</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                              <div>
                                <p className="font-medium text-gray-900">Technical Support</p>
                                <p>Dashboard issues, integration problems</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                              <div>
                                <p className="font-medium text-gray-900">Urgent Requests</p>
                                <p>Time-sensitive campaign modifications</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                              <div>
                                <p className="font-medium text-gray-900">Account Management</p>
                                <p>Billing, upgrades, contract discussions</p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Privacy Notice */}
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Shield className="w-4 h-4 text-blue-600" />
                        <span className="font-medium text-blue-900">Privacy & Security</span>
                      </div>
                      <p className="text-sm text-blue-800">
                        All WhatsApp Business communications are end-to-end encrypted and comply with GDPR requirements. 
                        Your conversations are private between you and the Wasper Media team. We only track connection 
                        metadata for service improvement purposes.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Brand Workspace Tab */}
          <TabsContent value="brand-workspace" className="space-y-6 mt-8">
            <div className="space-y-6">
              <BrandWorkspace userId={userProfile?.id || 4} />
            </div>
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
                style={{ borderColor: '#F5C72E', color: '#333132' }}
                className="hover:bg-wasper-gold hover:text-wasper-dark"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Dedicated Support
              </Button>
              <Button 
                variant="outline"
                onClick={() => setActiveTab('whatsapp')}
                style={{ borderColor: '#F5C72E', color: '#333132' }}
                className="hover:bg-wasper-gold hover:text-wasper-dark"
              >
                <Phone className="w-4 h-4 mr-2" />
                WhatsApp Support
              </Button>
              <Button 
                variant="outline"
                onClick={() => setShowBillingModal(true)}
                style={{ borderColor: '#F5C72E', color: '#333132' }}
                className="hover:bg-wasper-gold hover:text-wasper-dark"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Billing
              </Button>
              <Button 
                variant="outline"
                onClick={handleCancelPlan}
                style={{ borderColor: '#F5C72E', color: '#333132' }}
                className="hover:bg-wasper-gold hover:text-wasper-dark"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Cancel Plan
              </Button>
            </div>
          </CardContent>
        </Card>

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

        {/* Dedicated Support Modal */}
        <Dialog open={showDedicatedSupport} onOpenChange={setShowDedicatedSupport}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5" style={{ color: '#F5C72E' }} />
                Contact Wasper AI
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Impact Plan Priority Support Available</h4>
                <p className="text-sm text-blue-700">
                  Impact plan includes 10 a.m. to 5 p.m. priority support, Monday to Friday.
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span>support@waspermedia.ie</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <span>019109326</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <span>0870955863 (emergency)</span>
                </div>
              </div>
              
              <Button 
                className="w-full" 
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                onClick={() => {
                  setShowDedicatedSupport(false);
                  setShowSupportEmailForm(true);
                }}
              >
                Contact Support
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Account Manager Modal */}
        <Dialog open={showContactForm} onOpenChange={setShowContactForm}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5" style={{ color: '#F5C72E' }} />
                Contact Sidra
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Account Manager Available</h4>
                <p className="text-sm text-blue-700">
                  Impact plan includes 10 a.m. to 5 p.m. priority support, Monday to Friday.
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span>sidra@waspermedia.ie</span>
                </div>
              </div>
              
              <Button 
                className="w-full" 
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                onClick={() => setShowSupportEmailForm(true)}
              >
                Contact Sidra
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Billing Modal */}
        <Dialog open={showBillingModal} onOpenChange={setShowBillingModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Crown className="w-5 h-5" style={{ color: '#F5C72E' }} />
                Impact Plan Billing
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Current Plan Status */}
              <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border-2" style={{ borderColor: '#F5C72E' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Crown className="w-8 h-8" style={{ color: '#F5C72E' }} />
                    <div>
                      <h3 className="text-lg font-bold" style={{ color: '#333132' }}>
                        Impact Plan - Enterprise
                      </h3>
                      <p className="text-sm text-gray-600">
                        €2,000+ VAT/month • Bespoke enterprise solutions
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800 border-green-200">
                    Active
                  </Badge>
                </div>
              </div>

              {/* Billing Summary */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Current Billing Period</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Billing Cycle:</span>
                      <span className="font-medium">Monthly</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Next Billing:</span>
                      <span className="font-medium">February 24, 2025</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-medium">€2,460.00 (incl. VAT)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Method:</span>
                      <span className="font-medium">•••• 4242</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Enterprise Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-sm">Unlimited AI consultations</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-sm">Custom integrations</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-sm">Dedicated account manager</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-sm">24/7 priority support</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-sm">Enterprise reporting</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Invoice History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Recent Invoices</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { date: 'Jan 24, 2025', amount: '€2,460.00', status: 'Paid', downloadUrl: '#' },
                      { date: 'Dec 24, 2024', amount: '€2,460.00', status: 'Paid', downloadUrl: '#' },
                      { date: 'Nov 24, 2024', amount: '€2,460.00', status: 'Paid', downloadUrl: '#' }
                    ].map((invoice, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <CreditCard className="w-4 h-4 text-gray-500" />
                          <div>
                            <div className="font-medium">{invoice.date}</div>
                            <div className="text-sm text-gray-600">{invoice.amount}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={invoice.status === 'Paid' ? 'default' : 'secondary'}>
                            {invoice.status}
                          </Badge>
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Payment Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-6 h-6 text-gray-500" />
                      <div>
                        <div className="font-medium">Visa ending in 4242</div>
                        <div className="text-sm text-gray-600">Expires 12/2027</div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Update Payment Method
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Enterprise Support */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <UserCog className="w-6 h-6 text-blue-600" />
                  <div>
                    <h4 className="font-semibold text-blue-800">Enterprise Billing Support</h4>
                    <p className="text-sm text-blue-600">Need help with billing? Contact your dedicated account manager</p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Account Manager
                  </Button>
                  <Button size="sm" variant="outline">
                    <Phone className="w-4 h-4 mr-2" />
                    Schedule Call
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Support Email Form Modal */}
        <Dialog open={showSupportEmailForm} onOpenChange={setShowSupportEmailForm}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" style={{ color: '#F5C72E' }} />
                Contact Wasper AI Support
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <input
                  type="text"
                  placeholder="Brief description of your issue"
                  value={supportEmailData.subject}
                  onChange={(e) => setSupportEmailData({...supportEmailData, subject: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <textarea
                  placeholder="Describe your issue in detail..."
                  rows={4}
                  value={supportEmailData.message}
                  onChange={(e) => setSupportEmailData({...supportEmailData, message: e.target.value})}
                  className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-wasper-gold"
                />
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowSupportEmailForm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1" 
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  onClick={handleSendSupportEmail}
                  disabled={!supportEmailData.subject || !supportEmailData.message}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send Email
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Team Invite Modal */}
        {showInviteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Invite Enterprise Team Member</h3>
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
                <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Crown className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium text-purple-900">Impact Plan Enterprise Seat</span>
                  </div>
                  <p className="text-xs text-purple-700">
                    Team member will receive full enterprise dashboard access with priority support
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Enterprise Team Member Email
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
                            planType: 'impact',
                            companyName: userProfile?.businessName || 'Impact Enterprise Ltd'
                          })
                        });
                        
                        if (response.ok) {
                          toast({ 
                            title: "Enterprise Invitation Sent!", 
                            description: "Team member will receive enterprise credentials via email",
                            style: { backgroundColor: '#7C3AED', color: 'white' }
                          });
                          setShowInviteModal(false);
                          setInviteEmail('');
                          // Add to team members list (mock for now)
                          setTeamMembers([...teamMembers, { name: 'Invited Enterprise User', email: inviteEmail, status: 'pending' }]);
                        } else {
                          throw new Error('Failed to send invitation');
                        }
                      } catch (error) {
                        toast({
                          title: "Invitation Failed",
                          description: "Please try again or contact enterprise support",
                          variant: "destructive"
                        });
                      }
                    }}
                    className="flex-1"
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                    disabled={!inviteEmail}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Send Enterprise Invitation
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

        {/* Schedule Shoot Modal */}
        {showShootBookingModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                  Schedule Your Shoot
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowShootBookingModal(false);
                    setShootBookingData({
                      shootType: 'video',
                      preferredDate1: '',
                      preferredDate2: '',
                      timePreferences: '',
                      scheduleCall: false,
                      notes: '',
                      referenceFiles: []
                    });
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-6">
                {/* Shoot Type Selection */}
                <div>
                  <Label className="text-base font-medium mb-3 block" style={{ color: '#333132' }}>
                    What type of shoot do you need?
                  </Label>
                  <RadioGroup
                    value={shootBookingData.shootType}
                    onValueChange={(value) => setShootBookingData(prev => ({ ...prev, shootType: value }))}
                    className="grid grid-cols-3 gap-4"
                  >
                    <div className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <RadioGroupItem value="video" id="video" />
                      <Label htmlFor="video" className="flex items-center gap-2 cursor-pointer">
                        <Video className="w-4 h-4" />
                        Video
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <RadioGroupItem value="still" id="still" />
                      <Label htmlFor="still" className="flex items-center gap-2 cursor-pointer">
                        <Camera className="w-4 h-4" />
                        Still Photos
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                      <RadioGroupItem value="both" id="both" />
                      <Label htmlFor="both" className="flex items-center gap-2 cursor-pointer">
                        <ImageIcon className="w-4 h-4" />
                        Both
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Date Selection */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date1" className="text-base font-medium">First Choice Date</Label>
                    <Input
                      id="date1"
                      type="date"
                      value={shootBookingData.preferredDate1}
                      onChange={(e) => setShootBookingData(prev => ({ ...prev, preferredDate1: e.target.value }))}
                      className="mt-2"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <Label htmlFor="date2" className="text-base font-medium">Second Choice Date</Label>
                    <Input
                      id="date2"
                      type="date"
                      value={shootBookingData.preferredDate2}
                      onChange={(e) => setShootBookingData(prev => ({ ...prev, preferredDate2: e.target.value }))}
                      className="mt-2"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                {/* Time Preferences */}
                <div>
                  <Label htmlFor="timePrefs" className="text-base font-medium">Time Preferences & Notes</Label>
                  <Textarea
                    id="timePrefs"
                    placeholder="e.g., 'Morning sessions work best', 'Avoid 2-4 PM due to meetings', 'Flexible with timing'"
                    value={shootBookingData.timePreferences}
                    onChange={(e) => setShootBookingData(prev => ({ ...prev, timePreferences: e.target.value }))}
                    className="mt-2"
                    rows={3}
                  />
                </div>

                {/* Pre-shoot Call Option */}
                <div className="flex items-center space-x-3 p-4 border rounded-lg">
                  <Checkbox
                    id="scheduleCall"
                    checked={shootBookingData.scheduleCall}
                    onCheckedChange={async (checked) => {
                      setShootBookingData(prev => ({ ...prev, scheduleCall: checked as boolean }));
                      
                      if (checked) {
                        // Fetch available slots when checkbox is checked
                        try {
                          const response = await fetch('/api/planning-calls/available-slots');
                          if (response.ok) {
                            const slots = await response.json();
                            setAvailableSlots(Array.isArray(slots) ? slots : []);
                          } else {
                            // Demo mode - show example slots
                            setAvailableSlots([
                              {
                                id: 1,
                                date: '2025-07-27',
                                startTime: '10:00',
                                endTime: '10:20',
                                duration: 20
                              },
                              {
                                id: 2,
                                date: '2025-07-27',
                                startTime: '14:00',
                                endTime: '14:20',
                                duration: 20
                              }
                            ]);
                          }
                          setShowPlanningCallModal(true);
                        } catch (error) {
                          console.error('Failed to fetch available slots:', error);
                          // Demo mode - show example slots
                          setAvailableSlots([
                            {
                              id: 1,
                              date: '2025-07-27',
                              startTime: '10:00',
                              endTime: '10:20',
                              duration: 20
                            },
                            {
                              id: 2,
                              date: '2025-07-27',
                              startTime: '14:00',
                              endTime: '14:20',
                              duration: 20
                            }
                          ]);
                          setShowPlanningCallModal(true);
                          toast({
                            title: "Demo Mode",
                            description: "Showing example planning call slots",
                          });
                        }
                      }
                    }}
                  />
                  <Label htmlFor="scheduleCall" className="flex items-center gap-2 cursor-pointer">
                    <Phone className="w-4 h-4" />
                    Schedule a planning call before the shoot
                  </Label>
                </div>

                {/* Additional Notes */}
                <div>
                  <Label htmlFor="notes" className="text-base font-medium">Additional Requirements & Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Describe your vision, specific requirements, team size, location preferences, etc."
                    value={shootBookingData.notes}
                    onChange={(e) => setShootBookingData(prev => ({ ...prev, notes: e.target.value }))}
                    className="mt-2"
                    rows={4}
                  />
                </div>

                {/* Reference Files */}
                <div>
                  <Label className="text-base font-medium mb-2 block">Reference Files</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm text-gray-600 mb-2">
                      Upload inspiration images, mood boards, or examples
                    </p>
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        setShootBookingData(prev => ({ ...prev, referenceFiles: files }));
                      }}
                      className="hidden"
                      id="referenceFiles"
                    />
                    <Label 
                      htmlFor="referenceFiles" 
                      className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      Choose Files
                    </Label>
                    {shootBookingData.referenceFiles.length > 0 && (
                      <div className="mt-3 text-left">
                        <p className="text-sm font-medium text-gray-700 mb-2">Selected files:</p>
                        <div className="space-y-1">
                          {shootBookingData.referenceFiles.map((file, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                              <ImageIcon className="w-4 h-4" />
                              {file.name}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={async () => {
                      if (!shootBookingData.preferredDate1 || !shootBookingData.preferredDate2) {
                        toast({
                          title: "Missing Information",
                          description: "Please select both preferred dates",
                          variant: "destructive"
                        });
                        return;
                      }

                      try {
                        // Create FormData for file upload
                        const formData = new FormData();
                        formData.append('userId', (userProfile?.id || 4).toString());
                        formData.append('shootType', shootBookingData.shootType);
                        formData.append('preferredDate1', shootBookingData.preferredDate1);
                        formData.append('preferredDate2', shootBookingData.preferredDate2);
                        formData.append('timePreferences', shootBookingData.timePreferences);
                        formData.append('scheduleCall', shootBookingData.scheduleCall.toString());
                        formData.append('notes', shootBookingData.notes);

                        // Add reference files to FormData
                        if (shootBookingData.referenceFiles) {
                          shootBookingData.referenceFiles.forEach(file => {
                            formData.append('referenceFiles', file);
                          });
                        }

                        // Submit to API with FormData (no Content-Type header needed)
                        const response = await fetch('/api/shoot-booking', {
                          method: 'POST',
                          body: formData
                        });

                        const result = await response.json();

                        if (result.success) {
                          toast({
                            title: "Shoot Booking Submitted!",
                            description: result.nextSteps,
                          });
                          
                          setShowShootBookingModal(false);
                          setShootBookingData({
                            shootType: 'video',
                            preferredDate1: '',
                            preferredDate2: '',
                            timePreferences: '',
                            scheduleCall: false,
                            notes: '',
                            referenceFiles: []
                          });
                        } else {
                          toast({
                            title: "Submission Failed",
                            description: result.error || "Please try again or contact support",
                            variant: "destructive"
                          });
                        }
                      } catch (error) {
                        console.error('Shoot booking error:', error);
                        toast({
                          title: "Submission Failed",
                          description: "Please try again or contact support",
                          variant: "destructive"
                        });
                      }
                    }}
                    className="flex-1"
                    style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Submit Shoot Request
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowShootBookingModal(false);
                      setShootBookingData({
                        shootType: 'video',
                        preferredDate1: '',
                        preferredDate2: '',
                        timePreferences: '',
                        scheduleCall: false,
                        notes: '',
                        referenceFiles: []
                      });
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

      {/* Planning Call Calendar Modal */}
      <Dialog open={showPlanningCallModal} onOpenChange={setShowPlanningCallModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <DialogTitle className="text-xl font-bold" style={{ color: '#333132' }}>
                Schedule Planning Call
              </DialogTitle>
              <p className="text-gray-600 mt-1">
                Select a 20-minute slot for your pre-shoot planning discussion
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowPlanningCallModal(false);
                setSelectedSlot(null);
                // If user closes modal, uncheck the planning call checkbox
                setShootBookingData(prev => ({ ...prev, scheduleCall: false }));
              }}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            {availableSlots.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Available Slots</h3>
                <p className="text-gray-600">
                  Planning call slots are currently unavailable. Please proceed without a planning call for now.
                </p>
                <Button
                  onClick={() => {
                    setShowPlanningCallModal(false);
                    toast({
                      title: "Shoot Booking Updated",
                      description: "You can always schedule a planning call later through support.",
                    });
                  }}
                  className="mt-4"
                  style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                >
                  Continue Without Planning Call
                </Button>
              </div>
            ) : (
              <>
                <div className="grid gap-3 max-h-60 overflow-y-auto">
                  {availableSlots.map((slot: any) => (
                    <div
                      key={slot.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedSlot?.id === slot.id 
                          ? 'border-yellow-400 bg-yellow-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedSlot(slot)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Calendar className="w-5 h-5 text-gray-500" />
                          <div>
                            <p className="font-medium" style={{ color: '#333132' }}>
                              {new Date(slot.date).toLocaleDateString('en-IE', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                            <p className="text-sm text-gray-600">
                              {slot.startTime} - {slot.endTime} ({slot.duration} minutes)
                            </p>
                          </div>
                        </div>
                        {selectedSlot?.id === slot.id && (
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: '#F5C72E' }}></div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowPlanningCallModal(false);
                      setSelectedSlot(null);
                      setShootBookingData(prev => ({ ...prev, scheduleCall: false }));
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={async () => {
                      if (!selectedSlot) {
                        toast({
                          title: "Please Select a Time Slot",
                          description: "Choose a time slot from the available options above.",
                          variant: "destructive"
                        });
                        return;
                      }

                      try {
                        const response = await fetch('/api/planning-calls/book', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            slotId: selectedSlot.id,
                            userId: userProfile?.id || 4,
                            userEmail: userProfile?.email || 'impact@wasper.ai',
                            userName: userProfile?.name || 'Impact Demo User',
                            notes: 'Pre-shoot planning discussion for video/photo shoot'
                          })
                        });

                        const result = await response.json();

                        if (result.success) {
                          toast({
                            title: "Planning Call Scheduled!",
                            description: `Your call is booked for ${selectedSlot.date} at ${selectedSlot.startTime}. Meeting details will be sent via email.`,
                          });
                          
                          setShowPlanningCallModal(false);
                          setSelectedSlot(null);
                        } else {
                          toast({
                            title: "Booking Failed",
                            description: result.error || "Please try a different time slot.",
                            variant: "destructive"
                          });
                        }
                      } catch (error) {
                        console.error('Planning call booking error:', error);
                        toast({
                          title: "Booking Failed",
                          description: "Please try again or contact support.",
                          variant: "destructive"
                        });
                      }
                    }}
                    disabled={!selectedSlot}
                    className="flex-1"
                    style={{ 
                      backgroundColor: selectedSlot ? '#F5C72E' : '#gray-300',
                      color: '#333132'
                    }}
                  >
                    Book Planning Call
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delayed Business Profile Modal with Animation */}
      <Dialog open={showDelayedOnboardingModal} onOpenChange={(open) => {
        if (!open) {
          setShowDelayedOnboardingModal(false);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">
              <div className="text-lg font-bold" style={{ color: '#333132' }}>
                Complete Your Business Profile
              </div>
              <div className="text-sm text-gray-600">
                Unlock your personalized marketing strategy
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 text-center">
            <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Building className="w-5 h-5" style={{ color: '#F5C72E' }} />
                <span className="font-medium" style={{ color: '#333132' }}>
                  Wasper AI will only take a few minutes
                </span>
              </div>
              <p className="text-sm text-gray-700">
                Complete your business profile to access marketing strategies, 
                competitor analysis, personalized task recommendations, and much more.
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setShowDelayedOnboardingModal(false);
                  setShowQuestionnaireInstructions(true);
                }}
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                className="flex-1 hover:opacity-90"
              >
                <Building className="w-4 h-4 mr-2" />
                Start Wasper AI Discovery
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowDelayedOnboardingModal(false)}
                className="flex-1"
              >
                Maybe Later
              </Button>
            </div>

            <p className="text-xs text-gray-500">
              You can always complete this later in the Business Profile tab
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Old business profile modal removed - using AI questionnaire only */}

      {/* Request Creatives Modal */}
      <Dialog open={showRequestCreativesModal} onOpenChange={setShowRequestCreativesModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5" style={{ color: '#F5C72E' }} />
              Request Creative Design Services
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Project Title */}
            <div>
              <Label htmlFor="projectTitle" className="text-sm font-medium">
                Project Title *
              </Label>
              <Input
                id="projectTitle"
                placeholder="e.g., Social Media Campaign for Product Launch"
                value={requestCreativesData.projectTitle}
                onChange={(e) => setRequestCreativesData(prev => ({
                  ...prev,
                  projectTitle: e.target.value
                }))}
                className="mt-1"
              />
            </div>

            {/* Project Description */}
            <div>
              <Label htmlFor="projectDescription" className="text-sm font-medium">
                Project Description *
              </Label>
              <Textarea
                id="projectDescription"
                placeholder="Describe what you need designed, including specific requirements, goals, and any constraints..."
                value={requestCreativesData.projectDescription}
                onChange={(e) => setRequestCreativesData(prev => ({
                  ...prev,
                  projectDescription: e.target.value
                }))}
                rows={4}
                className="mt-1"
              />
            </div>

            {/* Complete the rest of the modal properly */}
            <div className="flex gap-4 pt-6 border-t">
              <Button
                variant="outline"
                onClick={() => setShowRequestCreativesModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                className="flex-1 hover:opacity-90"
              >
                Submit Request
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Questionnaire Instructions Modal */}
      <Dialog open={showQuestionnaireInstructions} onOpenChange={(open) => {
        if (!open) {
          setShowQuestionnaireInstructions(false);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">
              <div className="text-lg font-bold" style={{ color: '#333132' }}>
                Wasper AI Discovery Questionnaire
              </div>
              <div className="text-sm text-gray-600">
                Quality answers = better results
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 text-center">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Brain className="w-6 h-6" style={{ color: '#F5C72E' }} />
                <span className="font-medium" style={{ color: '#333132' }}>
                  Important Notice
                </span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                Please take your time with this questionnaire. The more accurate and thoughtful your answers are, 
                the better and more personalised your marketing plan will be.
              </p>
            </div>
            
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowQuestionnaireInstructions(false)}
                className="flex-1"
              >
                Maybe Later
              </Button>
              <Button
                onClick={() => {
                  setShowQuestionnaireInstructions(false);
                  setShowQuestionnaireModal(true);
                }}
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                className="flex-1"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Start Discovery
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI-Powered Questionnaire Modal */}
      <Dialog open={showQuestionnaireModal} onOpenChange={(open) => {
        if (!open) {
          setShowQuestionnaireModal(false);
        }
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-6">
          <AIQuestionnaire
            onComplete={handleAIQuestionnaireComplete}
            onClose={() => setShowQuestionnaireModal(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Team Assignment Setup Modal */}
      <TeamAssignmentSetup
        isOpen={showTeamAssignmentSetup}
        onClose={() => setShowTeamAssignmentSetup(false)}
        onComplete={handleTeamAssignmentComplete}
        userId={1} // For demo purposes, use user ID 1
      />

      {/* Questionnaire View Modal */}
      <Dialog open={showQuestionnaireView} onOpenChange={setShowQuestionnaireView}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle2 className="w-6 h-6" />
              Wasper AI Discovery Questionnaire - Completed
            </DialogTitle>
            <p className="text-gray-600">
              View your complete questionnaire responses and AI analysis from {questionnaireStatus.completedAt ? 
                new Date(questionnaireStatus.completedAt).toLocaleDateString('en-IE', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) : 'recently'
              }
            </p>
          </DialogHeader>
          
          {questionnaireStatus.completionData ? (
            <div className="space-y-6 mt-6">
              {console.log('Modal completion data:', questionnaireStatus.completionData)}
              {/* Questionnaire Answers */}
              <div className="grid gap-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-600" />
                    Your Questionnaire Responses
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFullQuestionnaire(!showFullQuestionnaire)}
                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
                  >
                    {showFullQuestionnaire ? 'Show Summary' : 'View All 25 Questions'}
                  </Button>
                </div>
                
                {questionnaireStatus.completionData.answers ? 
                  showFullQuestionnaire ? (
                    // Complete 25 Questions Display
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {(() => {
                        const data = questionnaireStatus.completionData.answers;
                        const allQuestions = [
                          { q: "1. What is your business name?", a: data.businessName },
                          { q: "2. Which industry best describes your business?", a: data.industry },
                          { q: "3. What type of business do you operate?", a: data.businessType },
                          { q: "4. Where is your business located?", a: data.businessLocation },
                          { q: "5. Who is your target audience?", a: Array.isArray(data.targetAudience) ? data.targetAudience : [data.targetAudience] },
                          { q: "6. What is your primary marketing goal?", a: data.primaryGoal },
                          { q: "7. Which marketing channels are you currently using?", a: data.currentChannels },
                          { q: "8. What is your monthly marketing budget?", a: data.marketingBudget ? String(data.marketingBudget).replace(/\$/g, '€') : data.marketingBudget },
                          { q: "9. What are your biggest marketing challenges?", a: data.biggestChallenge },
                          { q: "10. How do customers currently find your business?", a: data.customerAcquisition },
                          { q: "11. What makes your business unique?", a: data.uniqueSellingProposition },
                          { q: "12. Which marketing channels would you like to explore?", a: data.futureChannels },
                          { q: "13. How do you measure marketing success?", a: data.successMetrics },
                          { q: "14. What type of content engages your audience most?", a: data.contentTypes },
                          { q: "15. How often do you want to post on social media?", a: data.socialMediaFrequency },
                          { q: "16. What is your brand's personality?", a: data.brandPersonality },
                          { q: "17. Who are your main competitors?", a: data.competitors },
                          { q: "18. What advantages do your competitors have?", a: data.competitorAdvantages },
                          { q: "19. How long have you been in business?", a: data.businessAge },
                          { q: "20. How many employees do you have?", a: data.employeeCount },
                          { q: "21. What are your business goals for the next year?", a: data.businessGoals },
                          { q: "22. What marketing tools do you currently use?", a: data.currentTools },
                          { q: "23. How much time can you dedicate to marketing weekly?", a: data.timeCommitment },
                          { q: "24. What's your biggest business challenge right now?", a: data.businessChallenge },
                          { q: "25. Additional notes or specific requirements?", a: data.additionalNotes }
                        ];
                        
                        return allQuestions.map((item, index) => (
                          <div key={index} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <h4 className="font-medium text-gray-900 mb-2 text-sm">{item.q}</h4>
                            <div className="text-gray-700 text-sm">
                              {Array.isArray(item.a) && item.a.length > 0 ? (
                                <ul className="list-disc list-inside space-y-1">
                                  {item.a.map((answer: string, idx: number) => (
                                    <li key={idx}>{answer}</li>
                                  ))}
                                </ul>
                              ) : item.a ? (
                                <p>{String(item.a)}</p>
                              ) : (
                                <p className="text-gray-400 italic">Not answered</p>
                              )}
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  ) : (
                    // Summary View (Key Questions Only)
                    questionnaireStatus.completionData.answers ? 
                      Object.entries(questionnaireStatus.completionData.answers).map(([key, value]) => (
                        <div key={key} className="p-4 bg-gray-50 rounded-lg border">
                          <h4 className="font-medium text-gray-900 mb-2 capitalize">
                            {key.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, str => str.toUpperCase())}
                          </h4>
                          <div className="text-gray-700">
                            {Array.isArray(value) ? (
                              <ul className="list-disc list-inside space-y-1">
                                {value.map((item: string, index: number) => (
                                  <li key={index}>{item}</li>
                                ))}
                              </ul>
                            ) : (
                              <p>{String(value)}</p>
                            )}
                          </div>
                        </div>
                      )) :
                      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-yellow-800">No questionnaire responses found.</p>
                      </div>
                  ) :
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-yellow-800">No questionnaire data available.</p>
                  </div>
                }
              </div>

              {/* AI Analysis Results */}
              {questionnaireStatus.completionData.aiAnalysis && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-blue-600" />
                    AI Analysis Results
                  </h3>
                  
                  <div className="grid gap-4">
                    {/* Challenges Analysis */}
                    {questionnaireStatus.completionData.aiAnalysis.challengesAnalysis && (
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <h4 className="font-medium text-blue-900 mb-2">Marketing Challenges Solutions</h4>
                        <div className="text-sm text-blue-800">
                          <p><strong>Solutions Generated:</strong> {
                            questionnaireStatus.completionData.aiAnalysis.challengesAnalysis.solutions?.length || 0
                          } strategic solutions</p>
                          {questionnaireStatus.completionData.aiAnalysis.challengesAnalysis.solutions?.slice(0, 1).map((solution: any, index: number) => (
                            <div key={index} className="mt-2">
                              <p><strong>Challenge:</strong> {solution.forChallenge}</p>
                              <p><strong>Top Solution:</strong> {solution.strategicSolutions?.[0]?.solution}</p>
                              <p><strong>Budget:</strong> {solution.strategicSolutions?.[0]?.budget}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Competitor Intelligence */}
                    {questionnaireStatus.completionData.aiAnalysis.competitorIntelligence && (
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <h4 className="font-medium text-green-900 mb-2">Competitor Intelligence</h4>
                        <div className="text-sm text-green-800">
                          <p><strong>Validated Competitors:</strong> {
                            questionnaireStatus.completionData.aiAnalysis.competitorIntelligence.validatedCompetitors?.length || 0
                          } analyzed</p>
                          <p><strong>Market Analysis:</strong> Competitive landscape analysis completed</p>
                        </div>
                      </div>
                    )}

                    {/* Marketing Channels Analysis */}
                    {questionnaireStatus.completionData.aiAnalysis.channelAnalysis && (
                      <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                        <h4 className="font-medium text-purple-900 mb-2">Marketing Channels Analysis</h4>
                        <div className="text-sm text-purple-800">
                          <p>Recommended marketing channels analysis completed</p>
                        </div>
                      </div>
                    )}

                    {/* Additional Insights */}
                    {questionnaireStatus.completionData.aiAnalysis.processedNotes && (
                      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <h4 className="font-medium text-yellow-900 mb-2">Enhanced Business Insights</h4>
                        <div className="text-sm text-yellow-800">
                          <p>AI-processed additional insights from your business notes and goals</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 bg-gray-100 rounded-lg border text-center">
              <p className="text-gray-600">No questionnaire data available</p>
            </div>
          )}
          
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setShowQuestionnaireView(false)}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                setShowQuestionnaireView(false);
                setActiveTab('plans');
              }}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              <Zap className="w-4 h-4 mr-2" />
              Generate Marketing Plan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Color Palette Generator Modal - WORKING FEATURE */}
      <Dialog open={showColorPalette} onOpenChange={setShowColorPalette}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5" style={{ color: '#F5C72E' }} />
              Generated Color Palette
            </DialogTitle>
            <DialogDescription>
              Professional color scheme created for your brand identity
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              {generatedColors.map((color, index) => (
                <div key={index} className="text-center">
                  <div 
                    className="w-full h-20 rounded-lg border-2 border-gray-200 mb-2"
                    style={{ backgroundColor: color }}
                  ></div>
                  <p className="text-sm font-medium">{color}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-1 text-xs"
                    onClick={() => {
                      navigator.clipboard.writeText(color);
                      toast({ title: "Copied!", description: `${color} copied to clipboard` });
                    }}
                  >
                    Copy
                  </Button>
                </div>
              ))}
            </div>
            
            <div className="bg-yellow-50 p-4 rounded-lg border">
              <h4 className="font-medium mb-2">Brand Guidelines</h4>
              <p className="text-sm text-gray-600">
                Use the first two colors (Wasper Gold & Dark) as your primary brand colors. 
                The additional colors complement your brand for marketing materials, buttons, and accents.
              </p>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => setShowColorPalette(false)}>
              Close
            </Button>
            <Button style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              <Download className="w-4 h-4 mr-2" />
              Export Palette
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ROI Calculator Modal - WORKING FEATURE */}
      <Dialog open={showROICalculator} onOpenChange={setShowROICalculator}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5" style={{ color: '#F5C72E' }} />
              Marketing ROI Calculator
            </DialogTitle>
            <DialogDescription>
              Calculate your marketing return on investment
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Marketing Investment (€)</label>
              <input
                type="number"
                className="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="1000"
                value={roiData.investment}
                onChange={(e) => setROIData(prev => ({ ...prev, investment: e.target.value }))}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Revenue Generated (€)</label>
              <input
                type="number"
                className="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                placeholder="3000"
                value={roiData.revenue}
                onChange={(e) => setROIData(prev => ({ ...prev, revenue: e.target.value }))}
              />
            </div>
            
            <Button 
              onClick={calculateROI}
              className="w-full"
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              Calculate ROI
            </Button>
            
            {roiData.result !== null && (
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-medium text-green-800">Your Marketing ROI</h4>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {roiData.result.toFixed(2)}%
                </p>
                <p className="text-sm text-green-700 mt-2">
                  {roiData.result > 0 
                    ? `Great! You earned €${(parseFloat(roiData.revenue) - parseFloat(roiData.investment)).toFixed(2)} profit.`
                    : "Consider optimizing your marketing strategy for better returns."
                  }
                </p>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => setShowROICalculator(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI Questionnaire Modal */}
      <AIQuestionnaire 
        open={showAIQuestionnaire}
        onOpenChange={setShowAIQuestionnaire}
        onComplete={handleAIQuestionnaireComplete}
        prefill={{
          companyName: userProfile?.companyName || '',
          businessType: userProfile?.businessType || '',
          industry: userProfile?.industry || ''
        }}
      />

      {/* Collaborative Plan Editor */}
      <PlanEditor
        open={showPlanEditor}
        onOpenChange={setShowPlanEditor}
        planData={marketingPlan}
        onSave={handlePlanSave}
        editorType="impact_user"
        editorName="Impact User"
      />
    </div>
  );
};

export default ImpactDashboard;
