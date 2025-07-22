import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Check, Clock, AlertCircle, Star, ChevronDown, ChevronRight, MessageSquare } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  category: 'social' | 'content' | 'seo' | 'email' | 'analytics';
  estimatedTime: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  notes?: string;
}

interface TaskChecklistProps {
  weekTitle: string;
  weekDescription: string;
  tasks: Task[];
  onTaskComplete: (taskId: string, completed: boolean, notes?: string) => void;
  completionRate: number;
}

const categoryColors = {
  social: 'bg-blue-100 text-blue-800 border-blue-200',
  content: 'bg-green-100 text-green-800 border-green-200',
  seo: 'bg-purple-100 text-purple-800 border-purple-200',
  email: 'bg-orange-100 text-orange-800 border-orange-200',
  analytics: 'bg-pink-100 text-pink-800 border-pink-200',
};

const priorityColors = {
  high: 'text-red-600',
  medium: 'text-yellow-600',
  low: 'text-green-600',
};

export default function TaskChecklist({
  weekTitle,
  weekDescription,
  tasks,
  onTaskComplete,
  completionRate,
}: TaskChecklistProps) {
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [taskNotes, setTaskNotes] = useState<{ [key: string]: string }>({});

  const handleTaskToggle = (task: Task) => {
    const newCompleted = !task.completed;
    const notes = taskNotes[task.id] || task.notes || '';
    
    onTaskComplete(task.id, newCompleted, notes);
    
    // Clear notes from local state if task is being marked complete
    if (newCompleted) {
      setTaskNotes(prev => ({ ...prev, [task.id]: '' }));
    }
  };

  const handleNotesChange = (taskId: string, notes: string) => {
    setTaskNotes(prev => ({ ...prev, [taskId]: notes }));
  };

  const toggleTaskExpansion = (taskId: string) => {
    setExpandedTask(expandedTask === taskId ? null : taskId);
  };

  const completedTasks = tasks.filter(task => task.completed).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold text-wasper-dark mb-2">
              {weekTitle}
            </CardTitle>
            <CardDescription className="text-gray-600">
              {weekDescription}
            </CardDescription>
          </div>
          <Badge className="bg-wasper-gold text-wasper-dark">
            {completedTasks}/{tasks.length} Complete
          </Badge>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Weekly Progress</span>
            <span className="font-bold">{Math.round(completionRate)}%</span>
          </div>
          <Progress value={completionRate} className="h-3" />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`border rounded-lg p-4 transition-all duration-200 ${
              task.completed 
                ? 'bg-green-50 border-green-200 opacity-75'
                : 'bg-white border-gray-200 hover:border-wasper-gold'
            }`}
          >
            {/* Task Header */}
            <div className="flex items-start space-x-3">
              <Checkbox
                checked={task.completed}
                onCheckedChange={() => handleTaskToggle(task)}
                className="mt-1"
              />
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h4 className={`font-semibold ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                    {task.title}
                  </h4>
                  
                  <div className="flex items-center space-x-2">
                    <Badge className={categoryColors[task.category]}>
                      {task.category}
                    </Badge>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleTaskExpansion(task.id)}
                      className="h-6 w-6 p-0"
                    >
                      {expandedTask === task.id ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
                
                {/* Task Meta */}
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    <span>{task.estimatedTime} min</span>
                  </div>
                  
                  <div className="flex items-center">
                    <AlertCircle className={`w-4 h-4 mr-1 ${priorityColors[task.priority]}`} />
                    <span className={priorityColors[task.priority]}>
                      {task.priority} priority
                    </span>
                  </div>
                  
                  {task.completed && (
                    <div className="flex items-center text-green-600">
                      <Check className="w-4 h-4 mr-1" />
                      <span>Completed</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Expanded Task Details */}
            {expandedTask === task.id && (
              <div className="mt-4 pl-8 space-y-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <h5 className="font-medium text-gray-900 mb-2">Task Details</h5>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    {task.description}
                  </p>
                </div>

                {/* Task Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes & Progress
                  </label>
                  <Textarea
                    value={taskNotes[task.id] || task.notes || ''}
                    onChange={(e) => handleNotesChange(task.id, e.target.value)}
                    placeholder="Add notes about your progress, challenges, or results..."
                    className="min-h-[80px] text-sm"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  {!task.completed && (
                    <Button
                      onClick={() => handleTaskToggle(task)}
                      className="bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark"
                      size="sm"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Mark Complete
                    </Button>
                  )}
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Get AI Help
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>AI Marketing Assistant</DialogTitle>
                        <DialogDescription>
                          Need help with this task? Our AI assistant can provide specific guidance.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <p className="text-sm text-gray-600">
                          <strong>Task:</strong> {task.title}
                        </p>
                        <Button 
                          onClick={() => {
                            // Navigate to chat with pre-filled context
                            const chatSection = document.getElementById('chat');
                            if (chatSection) {
                              chatSection.scrollIntoView({ behavior: 'smooth' });
                            }
                          }}
                          className="w-full bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark"
                        >
                          Chat with AI Assistant
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Weekly Summary */}
        {completionRate === 100 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-6">
            <div className="flex items-center mb-2">
              <Star className="w-5 h-5 text-green-600 mr-2" />
              <h4 className="font-bold text-green-800">Week Complete! 🎉</h4>
            </div>
            <p className="text-green-700 text-sm">
              Excellent work! You've completed all your marketing tasks for this week. 
              Your new tasks for next week will be generated automatically.
            </p>
          </div>
        )}

        {/* Progress Encouragement */}
        {completionRate > 0 && completionRate < 100 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            <div className="flex items-center mb-2">
              <Clock className="w-5 h-5 text-blue-600 mr-2" />
              <h4 className="font-semibold text-blue-800">Keep Going!</h4>
            </div>
            <p className="text-blue-700 text-sm">
              You're {Math.round(completionRate)}% through this week's tasks. 
              Each completed task brings you closer to your marketing goals.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}