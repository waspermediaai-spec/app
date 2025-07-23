import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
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
  BarChart3
} from 'lucide-react';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [currentWeekTasks, setCurrentWeekTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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

  const completedCount = mockTasks.filter(task => task.completed).length;
  const completionRate = (completedCount / mockTasks.length) * 100;

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const { data: { user } } = await auth.getUser();
      setUser(user);

      // Mock user profile data for demonstration
      const mockProfile = {
        business_name: user?.user_metadata?.name || 'Your Business',
        plan: 'essentials',
        email: user?.email || 'demo@wasper.ai'
      };
      setUserProfile(mockProfile);
      setCurrentWeekTasks(mockTasks);

    } catch (error) {
      console.error('Error loading user data:', error);
      // Use demo data even if authentication fails
      setUserProfile({
        business_name: 'Demo Business',
        plan: 'essentials',
        email: 'demo@wasper.ai'
      });
      setCurrentWeekTasks(mockTasks);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskComplete = async (taskId: string, completed: boolean, notes?: string) => {
    try {
      // Update local state immediately for better UX
      setCurrentWeekTasks(prev => 
        prev.map((task: any) => 
          task.id === taskId 
            ? { ...task, completed, notes }
            : task
        )
      );

      // In a real app, this would update the database
      // await db.updateTaskProgress(taskId, completed, notes);

      toast({
        title: completed ? 'Task Completed!' : 'Task Marked Incomplete',
        description: completed 
          ? 'Great progress! Keep up the excellent work.'
          : 'Task marked as incomplete. You can always come back to it.',
      });
    } catch (error) {
      console.error('Error updating task:', error);
      toast({
        title: 'Error',
        description: 'Failed to update task status.',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-wasper-gold"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-wasper-dark">
                Marketing Dashboard
              </h1>
              <p className="text-gray-600">
                {userProfile?.business_name || 'Your Business'} • Essentials Plan
              </p>
            </div>
            <Badge className="bg-wasper-gold text-wasper-dark">
              Week {Math.ceil((Date.now() - new Date('2025-01-01').getTime()) / (7 * 24 * 60 * 60 * 1000))}
            </Badge>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-4">
            <div className="flex items-center">
              <CheckCircle2 className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <div className="text-2xl font-bold text-gray-900">{completedCount}</div>
                <div className="text-sm text-gray-600">Tasks Completed</div>
              </div>
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center">
              <Target className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <div className="text-2xl font-bold text-gray-900">{Math.round(completionRate)}%</div>
                <div className="text-sm text-gray-600">Week Progress</div>
              </div>
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-wasper-gold mr-3" />
              <div>
                <div className="text-2xl font-bold text-gray-900">+12%</div>
                <div className="text-sm text-gray-600">Growth This Month</div>
              </div>
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center">
              <Zap className="w-8 h-8 text-purple-600 mr-3" />
              <div>
                <div className="text-2xl font-bold text-gray-900">3.2h</div>
                <div className="text-sm text-gray-600">Time This Week</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Task Checklist - Takes 2 columns */}
          <div className="lg:col-span-2">
            <TaskChecklist
              weekTitle="Week 29: Digital Presence & Customer Engagement"
              weekDescription="Focus on strengthening your online presence and building deeper connections with your customers through targeted content and strategic outreach."
              tasks={mockTasks}
              onTaskComplete={handleTaskComplete}
              completionRate={completionRate}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button className="w-full justify-start bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark">
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Strategy Call
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Chat with AI Assistant
                </Button>
              </div>
            </Card>

            {/* Weekly Progress */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4">This Week's Progress</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Overall Completion</span>
                    <span className="font-medium">{Math.round(completionRate)}%</span>
                  </div>
                  <Progress value={completionRate} className="h-2" />
                </div>
                
                <div className="text-xs text-gray-600">
                  <div className="flex items-center mb-1">
                    <Clock className="w-3 h-3 mr-1" />
                    <span>Est. {mockTasks.reduce((acc, task) => acc + parseInt(task.estimatedTime), 0)} min total</span>
                  </div>
                  <div>
                    Remaining: {mockTasks.filter(t => !t.completed).reduce((acc, task) => acc + parseInt(task.estimatedTime), 0)} min
                  </div>
                </div>
              </div>
            </Card>

            {/* Tips & Insights */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3">💡 This Week's Tip</h3>
              <p className="text-sm text-gray-600 mb-3">
                Consistency beats perfection in marketing. It's better to post regularly with good content than to post perfect content sporadically.
              </p>
              <Button size="sm" variant="outline" className="w-full">
                More Tips
              </Button>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}