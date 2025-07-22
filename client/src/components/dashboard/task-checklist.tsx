import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Clock, CheckCircle2, Target } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  category: 'social' | 'content' | 'seo' | 'email' | 'analytics' | 'strategy';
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

const getCategoryColor = (category: string) => {
  const colors = {
    social: 'bg-blue-100 text-blue-800',
    content: 'bg-green-100 text-green-800',
    seo: 'bg-purple-100 text-purple-800',
    email: 'bg-orange-100 text-orange-800',
    analytics: 'bg-gray-100 text-gray-800',
    strategy: 'bg-pink-100 text-pink-800',
  };
  return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
};

const getPriorityColor = (priority: string) => {
  const colors = {
    high: 'text-red-600',
    medium: 'text-wasper-gold',
    low: 'text-green-600',
  };
  return colors[priority as keyof typeof colors] || 'text-gray-600';
};

export default function TaskChecklist({ 
  weekTitle, 
  weekDescription, 
  tasks, 
  onTaskComplete, 
  completionRate 
}: TaskChecklistProps) {
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [taskNotes, setTaskNotes] = useState<Record<string, string>>({});

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;

  const toggleTaskExpanded = (taskId: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
  };

  const handleTaskComplete = (taskId: string, completed: boolean) => {
    const notes = taskNotes[taskId] || '';
    onTaskComplete(taskId, completed, notes);
  };

  const handleNotesChange = (taskId: string, notes: string) => {
    setTaskNotes({ ...taskNotes, [taskId]: notes });
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Week Header */}
      <Card className="p-6 mb-6 bg-gradient-to-r from-wasper-gold/10 to-wasper-gold border-wasper-gold/20">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-wasper-dark mb-2">
              {weekTitle}
            </h1>
            <p className="text-gray-600 mb-4">
              {weekDescription}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 mb-1">Progress</div>
            <div className="text-2xl font-bold text-wasper-dark">
              {completedTasks}/{totalTasks}
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Completion Rate</span>
            <span className="font-semibold">{Math.round(completionRate)}%</span>
          </div>
          <Progress value={completionRate} className="h-2" />
        </div>

        <div className="flex items-center mt-4 text-sm text-gray-600">
          <CalendarDays className="w-4 h-4 mr-1" />
          <span>Week of {new Date().toLocaleDateString()}</span>
          <Clock className="w-4 h-4 ml-4 mr-1" />
          <span>Est. {tasks.reduce((acc, task) => acc + parseInt(task.estimatedTime), 0)} min total</span>
        </div>
      </Card>

      {/* Tasks List */}
      <div className="space-y-4">
        {tasks.map((task) => {
          const isExpanded = expandedTasks.has(task.id);
          
          return (
            <Card 
              key={task.id} 
              className={`p-4 transition-all duration-200 ${
                task.completed 
                  ? 'bg-green-50 border-green-200' 
                  : 'hover:shadow-md border-gray-200'
              }`}
            >
              <div className="flex items-start space-x-3">
                <Checkbox
                  id={task.id}
                  checked={task.completed}
                  onCheckedChange={(checked) => handleTaskComplete(task.id, !!checked)}
                  className="mt-1"
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className={`font-semibold ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                          {task.title}
                        </h3>
                        {task.completed && (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-3 mb-2">
                        <Badge className={getCategoryColor(task.category)}>
                          {task.category}
                        </Badge>
                        <span className={`text-xs font-medium ${getPriorityColor(task.priority)}`}>
                          {task.priority.toUpperCase()} PRIORITY
                        </span>
                        <span className="text-xs text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {task.estimatedTime} min
                        </span>
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleTaskExpanded(task.id)}
                      className="text-xs"
                    >
                      {isExpanded ? 'Less' : 'More'}
                    </Button>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 pl-0 border-t pt-3">
                      <p className="text-sm text-gray-700 mb-3">
                        {task.description}
                      </p>
                      
                      {!task.completed && (
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-gray-700">
                            Add notes (optional):
                          </label>
                          <textarea
                            value={taskNotes[task.id] || ''}
                            onChange={(e) => handleNotesChange(task.id, e.target.value)}
                            placeholder="Any notes or thoughts about this task..."
                            className="w-full text-xs p-2 border rounded-md resize-none"
                            rows={2}
                          />
                        </div>
                      )}
                      
                      {task.completed && task.notes && (
                        <div className="bg-green-50 p-2 rounded text-xs">
                          <div className="font-medium text-green-800 mb-1">Notes:</div>
                          <div className="text-green-700">{task.notes}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Completion Summary */}
      {completedTasks === totalTasks && totalTasks > 0 && (
        <Card className="mt-6 p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-center text-center">
            <Target className="w-6 h-6 text-green-600 mr-2" />
            <div>
              <h3 className="font-semibold text-green-800">Week Complete!</h3>
              <p className="text-sm text-green-600">
                Great job completing all your marketing tasks this week.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}