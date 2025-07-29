import OpenAI from "openai";

// Initialize Grok AI client with xAI's API
const grokAI = new OpenAI({ 
  baseURL: "https://api.x.ai/v1", 
  apiKey: process.env.XAI_API_KEY 
});

export interface BusinessProfile {
  company_name: string;
  businessType: string;
  industryFocus: string;
  subIndustry: string;
  businessModel: string;
  teamSize: string;
  currentChallenges: string[];
  primaryGoals: string[];
  marketingExperience: string;
  monthlyBudget: string;
  budgetAllocation: {
    paidAds: string;
    contentCreation: string;
    organicGrowth: string;
    toolsAndSoftware: string;
    teamAndAgency: string;
  };
  priorityChannels: string[];
  successMetrics: string[];
  timeline: string;
  currentRevenue: string;
  targetRevenue: string;
  geographicFocus: string;
  competitorAnalysis: string;
  existingMarketingChannels: string[];
  currentPerformance: string;
  teamMarketingExpertise: string;
  additionalInfo: string;
  // Impact plan specific fields
  currentKPIs?: string;
  primaryCompetitors?: string;
  competitiveAdvantage?: string;
  marketChallenges?: string;
  previousMarketing?: string;
  brandVoice?: string;
  contentTypes?: string[];
  additionalContext?: string;
}

export interface MarketingPlan {
  id: string;
  businessProfile: BusinessProfile;
  executiveSummary: string;
  strategicObjectives: string[];
  targetAudienceAnalysis: any;
  competitiveInsights: any;
  marketingMix: any;
  channelStrategy: any;
  contentStrategy: any;
  campaignTimeline: any;
  kpiMetrics: any;
  budgetAllocation: any;
  riskAssessment: any;
  implementationRoadmap: any;
  expectedROI: any;
  actionableWeeklyTasks: any;
  status: 'draft' | 'pending_review' | 'approved' | 'in_progress';
  createdAt: string;
  reviewedBy?: string;
  approvedAt?: string;
  sentToAccountManager?: boolean;
  sentToSocialMedia?: boolean;
}

/**
 * Generate comprehensive AI marketing plan using Grok AI with current trends and human emotional approach
 */
export async function generateAIMarketingPlan(businessProfile: BusinessProfile): Promise<MarketingPlan> {
  try {
    if (!process.env.XAI_API_KEY) {
      throw new Error('XAI_API_KEY not configured. Please provide the Grok AI API key.');
    }

    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.toLocaleString('default', { month: 'long' });

    const prompt = `As a senior marketing strategist with expertise in current AI trends and human emotional marketing approaches, create a comprehensive marketing plan for ${businessProfile.company_name}.

BUSINESS INTELLIGENCE:
- Company: ${businessProfile.company_name}
- Business Type: ${businessProfile.businessType}
- Industry: ${businessProfile.industryFocus} (${businessProfile.subIndustry})
- Business Model: ${businessProfile.businessModel}
- Team Size: ${businessProfile.teamSize}
- Geographic Focus: ${businessProfile.geographicFocus}
- Current Revenue: ${businessProfile.currentRevenue}
- Target Revenue: ${businessProfile.targetRevenue}
- Marketing Budget: ${businessProfile.monthlyBudget}
- Marketing Experience: ${businessProfile.marketingExperience}
- Timeline: ${businessProfile.timeline}

BUDGET ALLOCATION PREFERENCES:
- Paid Ads: ${businessProfile.budgetAllocation.paidAds}
- Content Creation: ${businessProfile.budgetAllocation.contentCreation}
- Organic Growth: ${businessProfile.budgetAllocation.organicGrowth}
- Tools & Software: ${businessProfile.budgetAllocation.toolsAndSoftware}
- Team & Agency: ${businessProfile.budgetAllocation.teamAndAgency}

CURRENT CHALLENGES: ${businessProfile.currentChallenges.join(', ')}
PRIMARY GOALS: ${businessProfile.primaryGoals.join(', ')}
PRIORITY CHANNELS: ${businessProfile.priorityChannels.join(', ')}
SUCCESS METRICS: ${businessProfile.successMetrics.join(', ')}

IMPACT PLAN INTELLIGENCE:
- Current KPIs: ${businessProfile.currentKPIs || 'Not specified'}
- Primary Competitors: ${businessProfile.primaryCompetitors || 'Not specified'}
- Competitive Advantage: ${businessProfile.competitiveAdvantage || 'Not specified'}
- Market Challenges: ${businessProfile.marketChallenges || 'Not specified'}
- Previous Marketing: ${businessProfile.previousMarketing || 'Not specified'}
- Brand Voice: ${businessProfile.brandVoice || 'Not specified'}
- Content Types: ${businessProfile.contentTypes?.join(', ') || 'Not specified'}
- Additional Context: ${businessProfile.additionalContext || 'Not specified'}

REQUIREMENTS:
1. Incorporate current AI marketing trends and technologies (${currentMonth} ${currentYear})
2. Focus on human emotional connection and authentic engagement
3. Consider Irish market specifics and EU regulations (GDPR)
4. Include competitor analysis based on provided intelligence
5. Create location-specific strategies for ${businessProfile.geographicFocus}
6. Provide industry-specific insights for ${businessProfile.industryFocus}

Create a comprehensive JSON response with:
{
  "executiveSummary": "Brief overview of strategic direction and expected outcomes",
  "strategicObjectives": ["3-5 key objectives aligned with business goals"],
  "targetAudienceAnalysis": {
    "primaryPersona": "Detailed primary customer persona",
    "secondaryPersona": "Secondary customer segment",
    "emotionalTriggers": ["Key emotional drivers for this audience"],
    "painPoints": ["Main challenges this audience faces"],
    "communicationStyle": "How to communicate with this audience"
  },
  "competitiveInsights": {
    "competitiveAdvantages": ["Your unique positioning points"],
    "marketGaps": ["Opportunities in the market"],
    "differentiationStrategy": "How to stand out from competitors"
  },
  "marketingMix": {
    "product": "Product positioning and value proposition",
    "price": "Pricing strategy and value communication",
    "place": "Distribution and market approach",
    "promotion": "Promotional strategy and channels"
  },
  "channelStrategy": {
    "primaryChannels": ["Top recommended marketing channels"],
    "budgetAllocation": {"channel": "percentage"},
    "integrationApproach": "How channels work together"
  },
  "contentStrategy": {
    "contentPillars": ["3-4 main content themes"],
    "contentTypes": ["Recommended content formats"],
    "emotionalApproach": "How to create emotional connection",
    "aiTools": ["Current AI tools to leverage"]
  },
  "campaignTimeline": {
    "month1": "Initial campaign focus",
    "month2": "Second month priorities",
    "month3": "Third month objectives",
    "ongoing": "Continuous activities"
  },
  "kpiMetrics": {
    "primaryKPIs": ["Main success metrics"],
    "secondaryKPIs": ["Supporting metrics"],
    "targetBenchmarks": {"metric": "target value"}
  },
  "budgetAllocation": {
    "breakdown": {"category": "amount in euros"},
    "prioritization": "How to allocate budget efficiently"
  },
  "riskAssessment": {
    "risks": ["Potential challenges"],
    "mitigationStrategies": ["How to address each risk"]
  },
  "implementationRoadmap": {
    "week1-2": "Immediate actions",
    "week3-4": "Follow-up activities",
    "month2": "Second month priorities",
    "month3": "Third month focus"
  },
  "expectedROI": {
    "shortTerm": "3-month projections",
    "longTerm": "6-12 month projections",
    "keyDrivers": ["Main factors driving ROI"]
  },
  "actionableWeeklyTasks": {
    "weeks": [
      {
        "weekNumber": 1,
        "focus": "Week focus area",
        "tasks": [
          {
            "task": "Specific task description",
            "priority": "high/medium/low",
            "estimatedTime": "time in hours",
            "deadline": "specific deadline",
            "category": "content/social/ads/analytics",
            "tools": ["required tools"],
            "instructions": "Step-by-step instructions"
          }
        ]
      }
    ]
  }
}`;

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212", // Using latest Grok model for comprehensive text processing
      messages: [
        {
          role: "system",
          content: "You are an expert marketing strategist specializing in AI-powered marketing solutions and human emotional engagement. Focus on current trends, authentic connections, and measurable results. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 4000
    });

    const aiContent = response.choices[0].message.content;
    if (!aiContent) {
      throw new Error('No content received from Grok AI');
    }

    const planData = JSON.parse(aiContent);
    
    // Create the complete marketing plan object
    const marketingPlan: MarketingPlan = {
      id: `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      businessProfile,
      executiveSummary: planData.executiveSummary,
      strategicObjectives: planData.strategicObjectives,
      targetAudienceAnalysis: planData.targetAudienceAnalysis,
      competitiveInsights: planData.competitiveInsights,
      marketingMix: planData.marketingMix,
      channelStrategy: planData.channelStrategy,
      contentStrategy: planData.contentStrategy,
      campaignTimeline: planData.campaignTimeline,
      kpiMetrics: planData.kpiMetrics,
      budgetAllocation: planData.budgetAllocation,
      riskAssessment: planData.riskAssessment,
      implementationRoadmap: planData.implementationRoadmap,
      expectedROI: planData.expectedROI,
      actionableWeeklyTasks: planData.actionableWeeklyTasks,
      status: 'pending_review',
      createdAt: new Date().toISOString()
    };

    return marketingPlan;

  } catch (error: any) {
    console.error('Error generating Grok AI marketing plan:', error);
    throw new Error(`Failed to generate marketing plan: ${error.message}`);
  }
}

/**
 * Generate competitor analysis using Grok AI for current market insights
 */
export async function generateCompetitorAnalysisWithGrok(competitors: string[], industry: string, location: string): Promise<any> {
  try {
    if (!process.env.XAI_API_KEY) {
      throw new Error('XAI_API_KEY not configured. Please provide the Grok AI API key.');
    }

    const prompt = `Analyze the competitive landscape for the ${industry} industry in ${location} focusing on these competitors: ${competitors.join(', ')}.

Provide current market intelligence including:
1. Competitor positioning and strengths/weaknesses
2. Market share and performance indicators
3. Marketing strategies and tactics being used
4. Pricing strategies and value propositions
5. Digital presence and social media approach
6. Recent trends and market movements
7. Opportunities for differentiation
8. Threat assessment and market gaps

Focus on actionable insights that can be used for strategic planning. Include current data and trends for ${new Date().getFullYear()}.

Respond with detailed JSON analysis.`;

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212",
      messages: [
        {
          role: "system",
          content: "You are a competitive intelligence analyst with access to current market data and trends. Provide comprehensive, actionable competitive analysis."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 2000
    });

    const aiContent = response.choices[0].message.content;
    if (!aiContent) {
      throw new Error('No content received from Grok AI');
    }

    return JSON.parse(aiContent);

  } catch (error: any) {
    console.error('Error generating competitor analysis with Grok:', error);
    throw new Error(`Failed to generate competitor analysis: ${error.message}`);
  }
}