import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import TaskChecklist from '@/components/dashboard/task-checklist';
import { auth, supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import Footer from '@/components/layout/footer';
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
  BookOpen
} from 'lucide-react';

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [currentWeekTasks, setCurrentWeekTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState('checklist');
  const [notes, setNotes] = useState('');
  const [emailHistory, setEmailHistory] = useState<any[]>([]);
  const { toast } = useToast();

  // Mock data for demonstration
  const mockTasks = [
    {
      id: '1',
      title: 'Create 3 Instagram posts for this week',
      description: 'Design and schedule 3 engaging Instagram posts that showcase your products/services. Focus on high-quality visuals and compelling captions that encourage engagement.',
      category: 'social' as const,
      estimatedTime: '45',
      priority: 'high' as const,
      completed: false,
    },
    {
      id: '2', 
      title: 'Write blog post about your industry expertise',
      description: 'Create a 800-1000 word blog post that positions you as an expert in your field. Share valuable insights that your customers would find useful.',
      category: 'content' as const,
      estimatedTime: '90',
      priority: 'medium' as const,
      completed: false,
    },
    {
      id: '3',
      title: 'Optimize Google My Business listing',
      description: 'Update your Google My Business profile with recent photos, accurate hours, and encourage satisfied customers to leave reviews.',
      category: 'seo' as const,
      estimatedTime: '30',
      priority: 'high' as const,
      completed: true,
    },
    {
      id: '4',
      title: 'Send follow-up emails to recent customers',
      description: 'Create and send personalized follow-up emails to customers who made purchases in the last 30 days. Ask for feedback and suggest complementary products.',
      category: 'email' as const,
      estimatedTime: '60',
      priority: 'medium' as const,
      completed: false,
    },
    {
      id: '5',
      title: 'Analyze last month\'s website traffic',
      description: 'Review Google Analytics data from last month. Identify your top-performing pages and content, and note areas for improvement.',
      category: 'analytics' as const,
      estimatedTime: '25',
      priority: 'low' as const,
      completed: false,
    }
  ];

  useEffect(() => {
    checkUserStatus();
  }, []);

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
        setHasCompletedOnboarding(true);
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
        navigate('/onboarding');
        return;
      }

      setHasCompletedOnboarding(true);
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

    // Load tasks
    setCurrentWeekTasks(mockTasks);

    // Load notes
    const savedNotes = localStorage.getItem('user_notes');
    if (savedNotes) {
      setNotes(savedNotes);
    }

    // Mock email history
    setEmailHistory([
      {
        id: 1,
        subject: 'Welcome to Wasper.ai!',
        date: new Date().toLocaleDateString(),
        type: 'welcome'
      },
      {
        id: 2,
        subject: 'Your weekly marketing tasks are ready',
        date: new Date().toLocaleDateString(),
        type: 'tasks'
      }
    ]);
  };

  const saveNotes = () => {
    localStorage.setItem('user_notes', notes);
    toast({
      title: 'Notes Saved',
      description: 'Your notes have been saved successfully.',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-wasper-gold border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!hasCompletedOnboarding) {
    return null; // Will redirect to onboarding
  }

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
                Marketing Dashboard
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
              <Badge variant="outline" style={{ borderColor: '#F5C72E', color: '#333132' }}>
                Essential Plan
              </Badge>
              <Button variant="outline" size="sm">
                <Users className="w-4 h-4 mr-2" />
                Get Support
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

          <Card className="p-6">
            <div className="flex items-center">
              <Calendar className="w-8 h-8" style={{ color: '#F5C72E' }} />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-2xl font-bold text-gray-900">Week 1</p>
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
                <p className="text-sm font-medium text-gray-600">Est. Time Left</p>
                <p className="text-2xl font-bold text-gray-900">3.5h</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="checklist" className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Checklist
            </TabsTrigger>
            <TabsTrigger value="plans" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Plans
            </TabsTrigger>
            <TabsTrigger value="competitor" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Competitor
            </TabsTrigger>
            <TabsTrigger value="notes" className="flex items-center gap-2">
              <StickyNote className="w-4 h-4" />
              Notes
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="references" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              References
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              AI Chat
            </TabsTrigger>
            <TabsTrigger value="emails" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Emails
            </TabsTrigger>
          </TabsList>

          {/* Checklist Tab */}
          <TabsContent value="checklist" className="space-y-6 mt-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
                Your Weekly Marketing Checklist
              </h2>
              <Badge style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                Week of {new Date().toLocaleDateString()}
              </Badge>
            </div>
            
            {/* Progress Bar */}
            <Card className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Weekly Progress</h3>
                <span className="text-sm text-gray-600">{completedTasks} of {totalTasks} completed</span>
              </div>
              <Progress value={completionPercentage} className="w-full" />
            </Card>

            <TaskChecklist 
              tasks={currentWeekTasks}
              onTaskUpdate={(taskId, completed) => {
                setCurrentWeekTasks(prev => 
                  prev.map(task => 
                    task.id === taskId ? { ...task, completed } : task
                  )
                );
              }}
            />
          </TabsContent>

          {/* Strategy Plans Tab */}
          <TabsContent value="plans" className="space-y-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Strategy Plans & Downloads
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">Weekly Marketing Strategy</h3>
                      <p className="text-sm text-gray-600">Generated for {userProfile?.company_name || 'your business'}</p>
                    </div>
                    <Button size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">Content Calendar Template</h3>
                      <p className="text-sm text-gray-600">30-day content planning guide</p>
                    </div>
                    <Button size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Competitor Analysis Tab */}
          <TabsContent value="competitor" className="space-y-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Competitor Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Analyze your competitors' marketing strategies and find opportunities for {userProfile?.company_name || 'your business'}.
                </p>
                <Button>
                  <Target className="w-4 h-4 mr-2" />
                  Start Analysis
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notes Tab */}
          <TabsContent value="notes" className="space-y-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <StickyNote className="w-5 h-5" />
                  Your Marketing Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Keep track of your marketing ideas, insights, and reminders..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[300px] mb-4"
                />
                <Button onClick={saveNotes}>
                  Save Notes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Marketing Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Track your marketing performance and ROI for {userProfile?.company_name || 'your business'}.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg text-center">
                    <h3 className="font-medium">Website Traffic</h3>
                    <p className="text-2xl font-bold" style={{ color: '#F5C72E' }}>1,247</p>
                    <p className="text-sm text-gray-600">This month</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <h3 className="font-medium">Leads Generated</h3>
                    <p className="text-2xl font-bold text-green-600">47</p>
                    <p className="text-sm text-gray-600">This month</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <h3 className="font-medium">Conversion Rate</h3>
                    <p className="text-2xl font-bold text-blue-600">3.8%</p>
                    <p className="text-sm text-gray-600">This month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* References Tab */}
          <TabsContent value="references" className="space-y-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Marketing Resources & References
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Video Tutorials</h3>
                    <p className="text-sm text-gray-600 mb-2">Learn marketing strategies step by step</p>
                    <Button size="sm" variant="outline">
                      Watch Videos
                    </Button>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Industry Reports</h3>
                    <p className="text-sm text-gray-600 mb-2">Latest marketing trends and insights</p>
                    <Button size="sm" variant="outline">
                      View Reports
                    </Button>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Templates & Tools</h3>
                    <p className="text-sm text-gray-600 mb-2">Ready-to-use marketing templates</p>
                    <Button size="sm" variant="outline">
                      Access Tools
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Chat Tab */}
          <TabsContent value="chat" className="space-y-6 mt-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  AI Marketing Assistant
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Chat with your AI marketing assistant for personalized advice for {userProfile?.company_name || 'your business'}.
                </p>
                <div className="bg-gray-50 p-4 rounded-lg min-h-[400px] mb-4">
                  <p className="text-center text-gray-500">AI Chat interface will be embedded here</p>
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Ask your marketing question..."
                    className="flex-1 p-2 border rounded-lg"
                  />
                  <Button>Send</Button>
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
              <Button variant="outline">
                <Mail className="w-4 h-4 mr-2" />
                Contact Support
              </Button>
              <Button variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" />
                Request Refund
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
}