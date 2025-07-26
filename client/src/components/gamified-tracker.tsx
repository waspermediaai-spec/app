import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Trophy, 
  Target, 
  Users, 
  CheckCircle, 
  Star, 
  Award,
  TrendingUp,
  Calendar,
  Plus
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface CollaborationTask {
  id: number;
  title: string;
  description: string;
  departments: string[];
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  points: number;
  deadline: string;
  assignedTo: string[];
  createdBy: string;
  completedAt?: string;
  progress: number;
}

interface DepartmentStats {
  name: string;
  totalPoints: number;
  completedTasks: number;
  pendingTasks: number;
  collaborationRating: number;
  badges: string[];
  level: number;
}

interface GameifiedTrackerProps {
  userRole?: string;
  userDepartment?: string;
}

const departments = [
  'Account Management',
  'Social Media', 
  'Creative Design',
  'Video Production',
  'Post Production',
  'SEO',
  'Lead Generation',
  'Content Creation',
  'Analytics',
  'Caption Writing',
  'Irish Insider Writing',
  'Irish Insider Publishing',
  'Business Intelligence'
];

const GamifiedTracker = ({ userRole = 'Manager', userDepartment = 'Business Intelligence' }: GameifiedTrackerProps) => {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<CollaborationTask[]>([]);
  const [departmentStats, setDepartmentStats] = useState<DepartmentStats[]>([]);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  
  // New task form state
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    departments: [] as string[],
    priority: 'medium' as 'low' | 'medium' | 'high',
    points: 10,
    deadline: '',
    assignedTo: [] as string[]
  });

  useEffect(() => {
    loadTrackerData();
  }, []);

  const loadTrackerData = async () => {
    try {
      // Mock data for development - replace with actual API calls
      const mockTasks: CollaborationTask[] = [
        {
          id: 1,
          title: 'Cross-Platform Campaign Launch',
          description: 'Coordinate social media, design, and content teams for Q4 campaign',
          departments: ['Social Media', 'Creative Design', 'Content Creation'],
          status: 'in_progress',
          priority: 'high',
          points: 50,
          deadline: '2025-08-15',
          assignedTo: ['john.smith', 'emma.watson', 'mark.thompson'],
          createdBy: 'wasper.business',
          progress: 75
        },
        {
          id: 2,
          title: 'Video Content Optimization',
          description: 'Improve video engagement through analytics and post-production',
          departments: ['Video Production', 'Post Production', 'Analytics'],
          status: 'completed',
          priority: 'medium',
          points: 30,
          deadline: '2025-07-30',
          assignedTo: ['michael.brown', 'lisa.jones', 'alex.murphy'],
          createdBy: 'wasper.business',
          completedAt: '2025-07-28',
          progress: 100
        },
        {
          id: 3,
          title: 'SEO Content Strategy',
          description: 'Align content creation with SEO best practices',
          departments: ['SEO', 'Content Creation', 'Analytics'],
          status: 'pending',
          priority: 'medium',
          points: 25,
          deadline: '2025-08-20',
          assignedTo: ['david.kim', 'mark.thompson', 'alex.murphy'],
          createdBy: 'wasper.business',
          progress: 0
        }
      ];

      const mockDepartmentStats: DepartmentStats[] = departments.map((dept, index) => ({
        name: dept,
        totalPoints: Math.floor(Math.random() * 200) + 50,
        completedTasks: Math.floor(Math.random() * 15) + 3,
        pendingTasks: Math.floor(Math.random() * 8) + 1,
        collaborationRating: Math.floor(Math.random() * 30) + 70,
        badges: ['Team Player', 'Quick Delivery'].slice(0, Math.floor(Math.random() * 3)),
        level: Math.floor(Math.random() * 5) + 1
      }));

      setTasks(mockTasks);
      setDepartmentStats(mockDepartmentStats);
    } catch (error) {
      console.error('Failed to load tracker data:', error);
      toast({
        title: "Loading Error",
        description: "Failed to load collaboration data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createTask = async () => {
    try {
      if (!newTask.title || !newTask.description || newTask.departments.length === 0) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields",
          variant: "destructive"
        });
        return;
      }

      const taskData: Omit<CollaborationTask, 'id' | 'progress'> = {
        ...newTask,
        status: 'pending',
        createdBy: userDepartment,
        progress: 0
      };

      // In production, make API call here
      const newTaskWithId: CollaborationTask = {
        ...taskData,
        id: Date.now(),
        progress: 0
      };

      setTasks(prev => [...prev, newTaskWithId]);
      setShowCreateTask(false);
      setNewTask({
        title: '',
        description: '',
        departments: [],
        priority: 'medium',
        points: 10,
        deadline: '',
        assignedTo: []
      });

      toast({
        title: "Task Created",
        description: "New collaboration task has been created successfully"
      });
    } catch (error) {
      console.error('Failed to create task:', error);
      toast({
        title: "Creation Error",
        description: "Failed to create new task",
        variant: "destructive"
      });
    }
  };

  const updateTaskProgress = async (taskId: number, progress: number) => {
    try {
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { 
              ...task, 
              progress, 
              status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending',
              completedAt: progress === 100 ? new Date().toISOString() : undefined
            }
          : task
      ));

      toast({
        title: "Progress Updated",
        description: `Task progress updated to ${progress}%`
      });
    } catch (error) {
      console.error('Failed to update progress:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getLevelColor = (level: number) => {
    if (level >= 4) return 'text-purple-600';
    if (level >= 3) return 'text-blue-600';
    if (level >= 2) return 'text-green-600';
    return 'text-gray-600';
  };

  const filteredTasks = tasks.filter(task => 
    selectedFilter === 'all' || task.status === selectedFilter
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Create Task Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#333132' }}>
            Department Collaboration Tracker
          </h2>
          <p className="text-gray-600">Gamified cross-department project management</p>
        </div>
        <Dialog open={showCreateTask} onOpenChange={setShowCreateTask}>
          <DialogTrigger asChild>
            <Button style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
              <Plus className="w-4 h-4 mr-2" />
              Create Task
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Collaboration Task</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="task-title">Task Title</Label>
                <Input
                  id="task-title"
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter task title"
                />
              </div>
              <div>
                <Label htmlFor="task-description">Description</Label>
                <Textarea
                  id="task-description"
                  value={newTask.description}
                  onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the collaboration task"
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="task-departments">Departments Involved</Label>
                <Select onValueChange={(value) => {
                  if (!newTask.departments.includes(value)) {
                    setNewTask(prev => ({ ...prev, departments: [...prev.departments, value] }));
                  }
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select departments" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex flex-wrap gap-2 mt-2">
                  {newTask.departments.map(dept => (
                    <Badge 
                      key={dept} 
                      variant="secondary"
                      className="cursor-pointer"
                      onClick={() => setNewTask(prev => ({ 
                        ...prev, 
                        departments: prev.departments.filter(d => d !== dept) 
                      }))}
                    >
                      {dept} ×
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="task-priority">Priority</Label>
                  <Select value={newTask.priority} onValueChange={(value: 'low' | 'medium' | 'high') => 
                    setNewTask(prev => ({ ...prev, priority: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="task-points">Points</Label>
                  <Input
                    id="task-points"
                    type="number"
                    value={newTask.points}
                    onChange={(e) => setNewTask(prev => ({ ...prev, points: parseInt(e.target.value) || 10 }))}
                    min="1"
                    max="100"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="task-deadline">Deadline</Label>
                <Input
                  id="task-deadline"
                  type="date"
                  value={newTask.deadline}
                  onChange={(e) => setNewTask(prev => ({ ...prev, deadline: e.target.value }))}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={createTask} style={{ backgroundColor: '#F5C72E', color: '#333132' }}>
                  Create Task
                </Button>
                <Button variant="outline" onClick={() => setShowCreateTask(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Department Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Department Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departmentStats
              .sort((a, b) => b.totalPoints - a.totalPoints)
              .slice(0, 6)
              .map((dept, index) => (
                <Card key={dept.name} className={index === 0 ? 'border-yellow-300 bg-yellow-50' : ''}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {index === 0 && <Trophy className="w-4 h-4 text-yellow-500" />}
                        {index === 1 && <Award className="w-4 h-4 text-gray-400" />}
                        {index === 2 && <Award className="w-4 h-4 text-orange-400" />}
                        <span className="font-medium text-sm">{dept.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className={`w-4 h-4 ${getLevelColor(dept.level)}`} />
                        <span className="text-sm font-bold">L{dept.level}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span>Points: {dept.totalPoints}</span>
                        <span>Rating: {dept.collaborationRating}%</span>
                      </div>
                      <Progress value={dept.collaborationRating} className="h-2" />
                      <div className="flex gap-1 flex-wrap">
                        {dept.badges.map(badge => (
                          <Badge key={badge} variant="outline" className="text-xs">
                            {badge}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Task Filters */}
      <div className="flex gap-2">
        {['all', 'pending', 'in_progress', 'completed'].map(filter => (
          <Button
            key={filter}
            variant={selectedFilter === filter ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedFilter(filter as any)}
            style={selectedFilter === filter ? { backgroundColor: '#F5C72E', color: '#333132' } : {}}
          >
            {filter.replace('_', ' ').toUpperCase()}
          </Button>
        ))}
      </div>

      {/* Active Tasks */}
      <div className="grid gap-4">
        {filteredTasks.map(task => (
          <Card key={task.id} className="border-l-4 border-l-yellow-400">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{task.title}</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge className={getPriorityColor(task.priority)}>
                    {task.priority}
                  </Badge>
                  <Badge className={getStatusColor(task.status)}>
                    {task.status.replace('_', ' ')}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Target className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm font-medium">{task.points} pts</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 text-sm mb-4">{task.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {task.departments.map(dept => (
                  <Badge key={dept} variant="outline" className="text-xs">
                    <Users className="w-3 h-3 mr-1" />
                    {dept}
                  </Badge>
                ))}
              </div>
              
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>Progress</span>
                    <span>{task.progress}%</span>
                  </div>
                  <Progress value={task.progress} className="h-2" />
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span>Created by: {task.createdBy}</span>
                  </div>
                </div>
                
                {task.status !== 'completed' && (
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateTaskProgress(task.id, Math.min(task.progress + 25, 100))}
                    >
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +25%
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateTaskProgress(task.id, 100)}
                    >
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Target className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No Tasks Found</h3>
            <p className="text-gray-500 mb-4">
              {selectedFilter === 'all' 
                ? 'No collaboration tasks have been created yet.' 
                : `No ${selectedFilter.replace('_', ' ')} tasks found.`}
            </p>
            <Button 
              onClick={() => setShowCreateTask(true)}
              style={{ backgroundColor: '#F5C72E', color: '#333132' }}
            >
              Create First Task
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GamifiedTracker;