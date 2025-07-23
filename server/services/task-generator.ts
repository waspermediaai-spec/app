import OpenAI from "openai";
import type { User, WeeklyTasks, InsertWeeklyTasks } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: 'social' | 'content' | 'seo' | 'email' | 'analytics' | 'advertising' | 'strategy';
  estimatedTime: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  notes?: string;
}

export interface WeeklyTaskList {
  weekNumber: number;
  title: string;
  description: string;
  tasks: TaskItem[];
  businessContext: string;
}

/**
 * Calculate which week the user is in within their current 4-week subscription cycle
 * Each billing period (30 days) contains 4 weeks, then resets to Week 1
 */
export function calculateUserWeek(signupDate: Date): { weekNumber: number; cycleNumber: number } {
  const now = new Date();
  const msPerDay = 24 * 60 * 60 * 1000;
  const daysSinceSignup = Math.floor((now.getTime() - signupDate.getTime()) / msPerDay);
  
  // Each subscription cycle is 30 days (4 weeks + 2 days buffer)
  const cycleNumber = Math.floor(daysSinceSignup / 30) + 1;
  
  // Calculate which week within the current 30-day cycle (1-4)
  const daysInCurrentCycle = daysSinceSignup % 30;
  const weekInCycle = Math.floor(daysInCurrentCycle / 7) + 1;
  
  // Ensure week stays within 1-4 range
  const weekNumber = Math.min(4, Math.max(1, weekInCycle));
  
  return { weekNumber, cycleNumber };
}

/**
 * Get start and end dates for a specific week since user signup
 */
export function getWeekDates(signupDate: Date, weekNumber: number): { startDate: Date; endDate: Date } {
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const startDate = new Date(signupDate.getTime() + (weekNumber - 1) * msPerWeek);
  const endDate = new Date(startDate.getTime() + msPerWeek - 1);
  return { startDate, endDate };
}

/**
 * Generate AI-powered weekly tasks based on user profile and week progression
 */
export async function generateWeeklyTasks(
  user: User, 
  weekNumber: number, 
  previousWeekTasks?: TaskItem[]
): Promise<WeeklyTaskList> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }

  const businessContext = `
Business: ${user.businessName || 'User Business'}
Industry: ${user.businessType || 'General Business'}
Goals: ${user.goals ? JSON.stringify(user.goals) : 'Growth and customer acquisition'}
Subscription: ${user.subscriptionTier}
Week: ${weekNumber} since joining Wasper.ai
  `.trim();

  const previousTasksContext = previousWeekTasks && previousWeekTasks.length > 0 
    ? `Previous week's tasks and completion status:
${previousWeekTasks.map(task => `- ${task.title} (${task.completed ? 'COMPLETED' : 'NOT COMPLETED'})`).join('\n')}`
    : '';

  const prompt = `You are an expert marketing strategist creating a personalized weekly marketing checklist for a business.

${businessContext}

${previousTasksContext}

Create exactly 5 marketing tasks for Week ${weekNumber} that are:
1. Specific to their business type and goals
2. Achievable within one week
3. Progressive (building on previous weeks)
4. Focused on results and growth
5. Include mix of different marketing channels

For Week ${weekNumber}, focus on:
${getWeekFocus(weekNumber)}

Return ONLY a JSON object with this exact structure:
{
  "title": "Week ${weekNumber}: [Descriptive Title]",
  "description": "Brief description of this week's focus",
  "tasks": [
    {
      "id": "task_1",
      "title": "Task title (actionable and specific)",
      "description": "Detailed description with specific steps and expected outcomes",
      "category": "social|content|seo|email|analytics|advertising|strategy",
      "estimatedTime": "30", 
      "priority": "high|medium|low",
      "completed": false
    }
  ]
}

Use Euro (€) for any pricing mentions. Make tasks specific to ${user.businessName || 'their business'}.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a marketing expert creating personalized weekly task lists. Respond only with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      weekNumber,
      title: result.title || `Week ${weekNumber}: Marketing Focus`,
      description: result.description || 'Continue building your marketing presence',
      tasks: result.tasks || [],
      businessContext
    };

  } catch (error) {
    console.error('Error generating weekly tasks:', error);
    
    // Fallback to manually created tasks if AI fails
    return createFallbackTasks(user, weekNumber);
  }
}

/**
 * Get focus area for specific week numbers
 */
function getWeekFocus(weekNumber: number): string {
  const focuses = {
    1: "Foundation building - establish online presence and basic marketing assets",
    2: "Content creation and social media engagement",
    3: "SEO optimization and local search visibility", 
    4: "Email marketing and customer retention",
    5: "Analytics review and strategy refinement",
    6: "Paid advertising and conversion optimization",
    7: "Community building and partnerships",
    8: "Advanced content marketing and thought leadership"
  };
  
  const cycleWeek = ((weekNumber - 1) % 8) + 1;
  return focuses[cycleWeek as keyof typeof focuses] || "Comprehensive marketing review and planning";
}

/**
 * Create fallback tasks if AI generation fails
 */
function createFallbackTasks(user: User, weekNumber: number): WeeklyTaskList {
  const businessName = user.businessName || 'your business';
  
  return {
    weekNumber,
    title: `Week ${weekNumber}: Marketing Essentials`,
    description: `Essential marketing tasks for ${businessName}`,
    businessContext: `${businessName} - ${user.businessType || 'General Business'}`,
    tasks: [
      {
        id: 'fallback_1',
        title: `Update ${businessName} social media profiles`,
        description: 'Review and update your business profiles on key social platforms with current information, photos, and contact details.',
        category: 'social',
        estimatedTime: '45',
        priority: 'high',
        completed: false
      },
      {
        id: 'fallback_2',
        title: 'Create valuable content for your audience',
        description: 'Develop and publish one piece of valuable content (blog post, video, or guide) that helps your target customers.',
        category: 'content',
        estimatedTime: '90',
        priority: 'high',
        completed: false
      },
      {
        id: 'fallback_3', 
        title: 'Optimize online business listings',
        description: 'Review and update your Google My Business and other directory listings with accurate information.',
        category: 'seo',
        estimatedTime: '30',
        priority: 'medium',
        completed: false
      },
      {
        id: 'fallback_4',
        title: 'Engage with existing customers',
        description: 'Reach out to recent customers for feedback, reviews, or to inform them about new offerings.',
        category: 'email',
        estimatedTime: '60',
        priority: 'medium',
        completed: false
      },
      {
        id: 'fallback_5',
        title: 'Review marketing performance',
        description: 'Analyze your website traffic, social media engagement, and other marketing metrics from the past week.',
        category: 'analytics',
        estimatedTime: '25',
        priority: 'low',
        completed: false
      }
    ]
  };
}