import OpenAI from "openai";
import type { User } from "@shared/schema";
import type { CompetitorAnalysisResult } from "./competitor-analysis";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface MonthlyStrategyRequest {
  userId: number;
  includeCompetitorAnalysis?: boolean;
  competitorData?: CompetitorAnalysisResult;
}

export interface ContentCalendarItem {
  day: number;
  contentType: string;
  platform: string;
  topic: string;
  objective: string;
  notes?: string;
}

export interface MonthlyStrategy {
  id: string;
  businessName: string;
  month: string;
  year: number;
  overview: {
    objectives: string[];
    keyFocusAreas: string[];
    targetMetrics: string[];
  };
  weeklyBreakdown: {
    week: number;
    theme: string;
    priorities: string[];
    deliverables: string[];
  }[];
  contentCalendar: ContentCalendarItem[];
  recommendations: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  competitorInsights?: {
    keyGaps: string[];
    opportunitiesToExploit: string[];
  };
  generatedAt: Date;
}

/**
 * Generate comprehensive monthly marketing strategy
 */
export async function generateMonthlyStrategy(
  request: MonthlyStrategyRequest,
  user: User
): Promise<MonthlyStrategy> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }

  const currentDate = new Date();
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();

  let competitorContext = '';
  if (request.includeCompetitorAnalysis && request.competitorData) {
    competitorContext = `
    
COMPETITOR ANALYSIS INSIGHTS:
Market Overview: ${request.competitorData.marketOverview.marketSize}
Key Market Trends: ${request.competitorData.marketOverview.keyTrends.join(', ')}
Market Opportunities: ${request.competitorData.marketOverview.opportunities.join(', ')}

Competitor Strengths/Weaknesses:
${request.competitorData.competitors.map(comp => 
  `- ${comp.competitorName}: Strengths (${comp.strengths.join(', ')}) | Weaknesses (${comp.weaknesses.join(', ')})`
).join('\n')}

Key Gaps to Exploit: ${request.competitorData.recommendations.marketingGaps.join(', ')}
Priority Areas: ${request.competitorData.recommendations.priorityAreas.join(', ')}`;
  }

  const prompt = `You are a strategic marketing planner creating a comprehensive monthly marketing strategy.

BUSINESS CONTEXT:
- Business Name: ${user.businessName}
- Business Type: ${user.businessType}
- Location: Ireland
- Goals: ${user.goals ? JSON.stringify(user.goals) : 'General business growth'}
- Target Month: ${monthName} ${year}

${competitorContext}

Create a comprehensive monthly marketing strategy that includes:

1. STRATEGIC OVERVIEW
   - 3-4 key objectives for the month
   - Main focus areas based on business goals
   - Target metrics to track success

2. WEEKLY BREAKDOWN (4 weeks)
   - Each week should have a theme
   - 3-4 priorities per week
   - Specific deliverables

3. CONTENT CALENDAR (30 days)
   - Daily content suggestions
   - Mix of platforms (social media, blog, email, etc.)
   - Content types (educational, promotional, behind-the-scenes, etc.)
   - Aligned with weekly themes

4. ACTIONABLE RECOMMENDATIONS
   - Immediate actions (this week)
   - Short-term goals (this month)
   - Long-term strategic moves (3-6 months)

${request.includeCompetitorAnalysis ? `
5. COMPETITIVE ADVANTAGE OPPORTUNITIES
   - Key gaps in competitor strategies to exploit
   - Unique positioning opportunities based on analysis
` : ''}

Focus on:
- Practical, actionable strategies
- Irish market context
- Budget-conscious approaches for small/medium businesses
- Measurable outcomes
- Digital-first but include offline opportunities

Return ONLY a JSON object with this structure:
{
  "overview": {
    "objectives": ["objective1", "objective2", "objective3"],
    "keyFocusAreas": ["area1", "area2", "area3"],
    "targetMetrics": ["metric1", "metric2", "metric3"]
  },
  "weeklyBreakdown": [
    {
      "week": 1,
      "theme": "Week theme",
      "priorities": ["priority1", "priority2", "priority3"],
      "deliverables": ["deliverable1", "deliverable2"]
    }
  ],
  "contentCalendar": [
    {
      "day": 1,
      "contentType": "Educational Post",
      "platform": "LinkedIn",
      "topic": "Topic description",
      "objective": "Objective of this content",
      "notes": "Additional notes"
    }
  ],
  "recommendations": {
    "immediate": ["action1", "action2"],
    "shortTerm": ["goal1", "goal2"],
    "longTerm": ["strategy1", "strategy2"]
  }${request.includeCompetitorAnalysis ? `,
  "competitorInsights": {
    "keyGaps": ["gap1", "gap2"],
    "opportunitiesToExploit": ["opportunity1", "opportunity2"]
  }` : ''}
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a strategic marketing consultant specializing in monthly planning for Irish businesses. Create detailed, actionable strategies that businesses can realistically execute. Respond only with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const strategyData = JSON.parse(response.choices[0].message.content || '{}');
    
    const strategy: MonthlyStrategy = {
      id: `strategy_${Date.now()}`,
      businessName: user.businessName || 'Your Business',
      month: monthName,
      year: year,
      overview: strategyData.overview || {
        objectives: ['Increase brand awareness', 'Generate qualified leads', 'Improve customer engagement'],
        keyFocusAreas: ['Content marketing', 'Social media presence', 'Email marketing'],
        targetMetrics: ['Website traffic', 'Social media engagement', 'Lead generation']
      },
      weeklyBreakdown: strategyData.weeklyBreakdown || [],
      contentCalendar: strategyData.contentCalendar || [],
      recommendations: strategyData.recommendations || {
        immediate: ['Set up analytics tracking', 'Audit current content'],
        shortTerm: ['Launch social media campaign', 'Create lead magnets'],
        longTerm: ['Develop content series', 'Expand to new platforms']
      },
      competitorInsights: request.includeCompetitorAnalysis ? strategyData.competitorInsights : undefined,
      generatedAt: new Date()
    };

    return strategy;

  } catch (error) {
    console.error('Error generating monthly strategy:', error);
    throw new Error('Failed to generate monthly strategy');
  }
}

/**
 * Generate personalized content calendar
 */
interface ContentCalendarRequest {
  userId: number;
  businessName: string;
  businessType: string;
  location?: string;
  targetAudience?: string;
  contentGoals?: string;
  goals?: any;
  competitorAnalysis?: any;
}

export async function generateContentCalendar(request: ContentCalendarRequest): Promise<{
  calendar: ContentCalendarItem[];
  instructions: {
    contentTypes: { name: string; description: string; frequency: string }[];
    platformGuidelines: { platform: string; bestPractices: string[] }[];
    tips: string[];
  };
}> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }

  const locationContext = request.location ? `
Location: ${request.location}
- Incorporate local events, holidays, and cultural references
- Use location-specific hashtags and community mentions
- Consider local business partnerships and collaborations
- Reference regional landmarks, events, or traditions` : 'Ireland (default location)';

  const audienceContext = request.targetAudience ? `
Target Audience: ${request.targetAudience}
- Tailor content complexity and tone to this specific audience
- Use language and references they understand and relate to
- Focus on their unique challenges and interests
- Create content that resonates with their lifestyle and values` : '';

  const goalsContext = request.contentGoals ? `
Content Goals: ${request.contentGoals}
- Align all content to support these specific objectives
- Include strategic calls-to-action that drive toward these goals
- Measure success against these specific outcomes` : '';

  const competitorContext = request.competitorAnalysis ? `
Competitive Intelligence:
- Leverage insights from competitor analysis to create differentiated content
- Focus on content gaps in the competitive landscape
- Position uniquely against established competitors` : '';

  const prompt = `Create a highly personalized 30-day content calendar for ${request.businessName}, a ${request.businessType} business.

BUSINESS CONTEXT:
${locationContext}
${audienceContext}
${goalsContext}
${competitorContext}

Business Goals: ${JSON.stringify(request.goals)}

Generate:
1. 30 days of diverse, location-relevant content including:
   - Educational content establishing expertise in ${request.businessType}
   - Promotional content driving business in ${request.location || 'the local market'}
   - Behind-the-scenes content building trust and community
   - User-generated content opportunities
   - Platform-optimized content (LinkedIn, Instagram, Facebook, Twitter, Blog, Email)
   - Local community engagement content
   - Industry-specific insights for ${request.businessType}

2. Content guidelines tailored to:
   - ${request.location || 'Irish'} market preferences
   - ${request.targetAudience || 'Target audience'} expectations
   - ${request.businessType} industry standards

Focus on:
- Practical, actionable content realistic for ${request.businessType}
- Strong local relevance to ${request.location || 'Ireland'}
- Cultural appropriateness and community engagement
- Content that speaks directly to ${request.targetAudience || 'the intended audience'}

Return ONLY a JSON object with this structure:
{
  "calendar": [
    {
      "day": 1,
      "contentType": "Educational Post",
      "platform": "LinkedIn", 
      "topic": "Topic description with local relevance",
      "objective": "Build thought leadership in [location]",
      "notes": "Include local statistics, examples, or case studies"
    }
  ],
  "instructions": {
    "contentTypes": [
      {
        "name": "Educational Content",
        "description": "Share knowledge and expertise",
        "frequency": "3x per week"
      }
    ],
    "platformGuidelines": [
      {
        "platform": "LinkedIn", 
        "bestPractices": ["Professional tone", "Industry insights", "Engage with comments"]
      }
    ],
    "tips": ["Maintain consistent posting schedule", "Engage with your audience", "Track performance metrics"]
  }
}`;

  try {
    console.log(`Generating content calendar for ${request.businessName} in ${request.location || 'Ireland'}`);
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `You are a content marketing expert specializing in ${request.businessType} businesses in ${request.location || 'Ireland'}. Create highly targeted, locally relevant content strategies. Always respond with valid JSON only.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const calendarData = JSON.parse(response.choices[0].message.content || '{}');
    console.log(`✅ Generated content calendar with ${calendarData.calendar?.length || 0} days`);
    
    return calendarData;

  } catch (error) {
    console.error('Error generating content calendar:', error);
    throw new Error('Failed to generate content calendar');
  }
}