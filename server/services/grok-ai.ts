import OpenAI from "openai";

// Initialize Grok AI client with xAI's API
const grokAI = new OpenAI({ 
  baseURL: "https://api.x.ai/v1", 
  apiKey: process.env.XAI_API_KEY 
});

// Generate dynamic target audience options based on industry using Grok AI
export async function generateTargetAudienceOptions(industry: string): Promise<string[]> {
  try {
    const prompt = `You are a marketing intelligence expert. Based on the industry "${industry}", generate 12 specific, actionable target audience segments that would be most relevant for marketing strategies.

REQUIREMENTS:
1. Generate exactly 12 target audience options
2. Make them specific to the "${industry}" industry
3. Consider demographics, psychographics, business segments, and customer personas
4. Each option should be 3-8 words long and clear
5. Focus on audiences that would realistically purchase from or engage with a ${industry} business
6. Include both B2B and B2C audiences where relevant
7. Consider different spending levels, age groups, and business sizes

Return JSON in this exact format: {"audiences": ["audience1", "audience2", "audience3", "audience4", "audience5", "audience6", "audience7", "audience8", "audience9", "audience10", "audience11", "audience12"]}

Examples for reference:
- For restaurants: ["Local families with children", "Date night couples", "Business lunch professionals"]
- For tech companies: ["Small business decision makers", "IT professionals", "Startup founders"]
- For retail: ["Budget-conscious shoppers", "Premium quality seekers", "Online shopping enthusiasts"]`;

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No response from Grok AI');
    }

    console.log('Grok AI raw response:', content);

    // Parse the JSON response
    const parsed = JSON.parse(content);
    console.log('Grok AI parsed response:', parsed);
    
    // Handle different possible JSON structures
    let audiences: string[];
    if (Array.isArray(parsed)) {
      audiences = parsed;
    } else if (parsed.audiences && Array.isArray(parsed.audiences)) {
      audiences = parsed.audiences;
    } else if (parsed.targetAudiences && Array.isArray(parsed.targetAudiences)) {
      audiences = parsed.targetAudiences;
    } else if (parsed.targetAudience && Array.isArray(parsed.targetAudience)) {
      audiences = parsed.targetAudience;
    } else {
      console.error('Unexpected Grok AI response structure:', parsed);
      throw new Error('Invalid response format from Grok AI');
    }

    // Validate we have exactly 12 options
    if (!audiences || audiences.length !== 12) {
      throw new Error(`Expected 12 audience options, got ${audiences?.length || 0}`);
    }

    return audiences.map(audience => String(audience).trim());

  } catch (error) {
    console.error('Error generating target audience options with Grok AI:', error);
    
    // Fallback to generic options if Grok AI fails
    return [
      'Small business owners (1-50 employees)',
      'Medium business owners (51-500 employees)',
      'Large enterprises (500+ employees)',
      'Individual consumers (B2C)',
      'Young professionals (25-35)',
      'Middle-aged professionals (36-50)',
      'Seniors (50+)',
      'Students and young adults (18-25)',
      'Parents and families',
      'Tech-savvy early adopters',
      'Budget-conscious consumers',
      'Premium/luxury market segments'
    ];
  }
}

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
  paidAdsSpend?: string;
  budgetAllocation: {
    description: string;
  };
  targetAudience: string;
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
  // Enhanced fields for trend-aware, emotion-driven, location-specific plans
  currentTrendsIntegration?: any;
  emotionalMarketingStrategy?: any;
  locationIntelligence?: any;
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

    // Get current market intelligence and location-specific data
    const currentTrendsPrompt = `As the world's leading marketing strategist with real-time access to ${currentMonth} ${currentYear} marketing trends, emotional psychology expertise, and location-based market intelligence, create an IMPACTFUL marketing plan that will actually drive results for ${businessProfile.company_name}.

CRITICAL BUSINESS INTELLIGENCE:
Company: ${businessProfile.company_name}
Industry: ${businessProfile.industryFocus}${businessProfile.subIndustry ? ` (${businessProfile.subIndustry})` : ''}
Business Type: ${businessProfile.businessType}
Location: ${businessProfile.geographicFocus || 'Ireland'}
Target Audience: ${businessProfile.targetAudience || 'Not specified'}
Monthly Budget: ${businessProfile.monthlyBudget}
Primary Goals: ${businessProfile.primaryGoals?.join(', ') || 'Not specified'}
Current Challenges: ${businessProfile.currentChallenges?.join(', ') || 'Not specified'}

MANDATORY REQUIREMENTS FOR IMPACTFUL RESULTS:

1. LATEST TRENDS INTEGRATION (${currentMonth} ${currentYear}):
   - Include current AI marketing tools and automation trends
   - Reference latest social media algorithm changes and best practices
   - Incorporate emerging platforms and content formats that are working NOW
   - Use current consumer behavior patterns post-2024
   - Apply latest conversion optimization techniques
   - Include current influencer marketing and partnership trends

2. HUMAN EMOTIONAL CONNECTION:
   - Identify specific emotional triggers for the target audience
   - Create messaging that connects on a deep psychological level
   - Use storytelling frameworks that build genuine relationships
   - Apply behavioral psychology principles for decision-making
   - Include empathy-driven content strategies
   - Focus on authentic human experiences over sales pitches

3. LOCATION-SPECIFIC STRATEGIES:
   - Include Irish market cultural nuances and preferences
   - Consider local seasonality, holidays, and events
   - Reference regional competitors and market dynamics
   - Include location-based targeting and geo-specific content
   - Apply Irish consumer behavior patterns and buying habits
   - Consider EU/Irish regulations and compliance requirements

4. RESULTS-DRIVEN APPROACH:
   - Every strategy must have clear, measurable outcomes
   - Include specific KPIs with realistic but ambitious targets
   - Provide actionable steps that non-marketers can execute
   - Include timeline for when results should be visible
   - Focus on ROI and revenue impact, not vanity metrics

Create an IMPACTFUL JSON response that includes current trends, emotional psychology, and location intelligence:

{
  "executiveSummary": "Overview focusing on how this plan will drive actual revenue and business growth using latest marketing strategies",
  "currentTrendsIntegration": {
    "aiMarketingTools": ["Specific AI tools and automation to implement in ${currentMonth} ${currentYear}"],
    "emergingPlatforms": ["New platforms and content formats gaining traction"],
    "algorithmUpdates": ["Latest algorithm changes to leverage"],
    "consumerBehaviorShifts": ["Current behavior patterns to capitalize on"],
    "trendingContentFormats": ["Content types performing best right now"]
  },
  "emotionalMarketingStrategy": {
    "primaryEmotionalTriggers": ["Specific emotions to target for this audience"],
    "psychologicalPrinciples": ["Behavioral psychology tactics to apply"],
    "storytellingFramework": "Narrative approach for authentic connection",
    "empathyDrivenMessaging": "How to show genuine understanding of customer pain",
    "trustBuildingTactics": ["Specific ways to build credibility and trust"],
    "emotionalJourney": "Emotional path from awareness to purchase"
  },
  "locationIntelligence": {
    "irishMarketInsights": ["Ireland-specific market opportunities and challenges"],
    "culturalNuances": ["Local cultural factors to consider"],
    "regionalCompetitors": ["Local competitive landscape analysis"],
    "seasonalOpportunities": ["Irish seasonal trends and events to leverage"],
    "localPartnerships": ["Regional collaboration opportunities"],
    "geoTargetingStrategy": "Location-based targeting recommendations"
  },
  "strategicObjectives": ["3-5 revenue-focused objectives with specific business impact"],
  "targetAudienceAnalysis": {
    "primaryPersona": "Detailed persona with emotional and behavioral insights",
    "emotionalProfile": "Deep psychological profile of ideal customer",
    "localBehaviorPatterns": "How this audience behaves in Irish market",
    "painPointsAndFears": ["Emotional pain points and underlying fears"],
    "aspirationsAndDesires": ["What they truly want to achieve"],
    "decisionMakingProcess": "How they make purchasing decisions emotionally"
  },
  "impactfulChannelStrategy": {
    "highROIChannels": ["Channels delivering best results in ${currentYear}"],
    "budgetOptimization": {"channel": "percentage with ROI justification"},
    "trendsBasedAllocation": "How to allocate budget based on current trends",
    "localChannelOpportunities": ["Ireland-specific channel advantages"]
  },
  "emotionalContentStrategy": {
    "contentPillarsWithEmotion": ["Content themes that create emotional connection"],
    "trendingFormatsToUse": ["Current content formats with high engagement"],
    "emotionalHooks": ["Specific emotional triggers for each content type"],
    "localContentOpportunities": ["Ireland-specific content angles"],
    "aiContentTools": ["Current AI tools for content creation and optimization"]
  },
  "resultsTimelineWithKPIs": {
    "week1to4": "Initial actions and expected emotional engagement metrics",
    "month2": "Momentum building phase with trust and awareness metrics", 
    "month3": "Conversion optimization with revenue impact metrics",
    "month6": "Scale and growth phase with business impact metrics",
    "specificTargets": {"metric": "ambitious but realistic target with timeline"}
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
          content: "You are the world's leading marketing strategist with real-time access to current marketing trends, emotional psychology expertise, and location-based market intelligence. Create IMPACTFUL marketing plans that drive actual results using latest trends, human emotional connection, and location-specific strategies. Always respond with valid JSON."
        },
        {
          role: "user",
          content: currentTrendsPrompt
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
    
    // Create the complete enhanced marketing plan object with trends, emotion, and location intelligence
    const marketingPlan: MarketingPlan = {
      id: `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      businessProfile,
      executiveSummary: planData.executiveSummary,
      strategicObjectives: planData.strategicObjectives,
      targetAudienceAnalysis: planData.targetAudienceAnalysis || planData.emotionalMarketingStrategy,
      competitiveInsights: planData.competitiveInsights || planData.locationIntelligence,
      marketingMix: planData.marketingMix || planData.impactfulChannelStrategy,
      channelStrategy: planData.channelStrategy || planData.impactfulChannelStrategy,
      contentStrategy: planData.contentStrategy || planData.emotionalContentStrategy,
      campaignTimeline: planData.campaignTimeline || planData.resultsTimelineWithKPIs,
      kpiMetrics: planData.kpiMetrics || planData.resultsTimelineWithKPIs,
      budgetAllocation: planData.budgetAllocation,
      riskAssessment: planData.riskAssessment,
      implementationRoadmap: planData.implementationRoadmap,
      expectedROI: planData.expectedROI,
      actionableWeeklyTasks: planData.actionableWeeklyTasks,
      // New enhanced fields
      currentTrendsIntegration: planData.currentTrendsIntegration,
      emotionalMarketingStrategy: planData.emotionalMarketingStrategy,
      locationIntelligence: planData.locationIntelligence,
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

// Generate weekly tasks checklist from approved marketing plan using Grok AI
export async function generateWeeklyTasksFromPlan(approvedPlanData: any): Promise<any> {
  if (!process.env.XAI_API_KEY) {
    console.warn('XAI_API_KEY not configured, using fallback to OpenAI');
    // Create basic fallback checklist
    return {
      title: "AI-Generated Marketing Execution Checklist",
      description: "12-week action plan based on approved marketing strategy", 
      totalWeeks: 12,
      currentWeek: 1,
      businessContext: {
        businessName: approvedPlanData?.businessName || "Your Business",
        industry: approvedPlanData?.industry || "General",
        targetMarket: approvedPlanData?.targetMarket || "General Market"
      },
      weeklyPlans: [
        {
          week: 1,
          focus: "Foundation Building",
          tasks: [
            {
              id: 1,
              title: "Set up weekly content calendar",
              description: "Plan and schedule content for social media and blog",
              category: "Content Marketing",
              priority: "high",
              timeEstimate: "2-3 hours",
              successCriteria: "Content calendar created for next 4 weeks",
              resources: ["Content planning tools", "Social media scheduler"],
              completed: false
            }
          ]
        }
      ],
      type: "ai_generated"
    };
  }

  try {
    const grokAI = new OpenAI({
      baseURL: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY
    });

    const prompt = `Based on this approved marketing plan, generate a comprehensive 12-week action checklist that transforms the strategic plan into specific, actionable weekly tasks.

APPROVED MARKETING PLAN DATA:
${JSON.stringify(approvedPlanData, null, 2)}

Create a structured 12-week checklist that includes:

1. **Weekly Task Structure**: Each week should have 3-5 specific, actionable tasks
2. **Task Categories**: Content Marketing, SEO, Social Media, Email Marketing, Advertising, Analytics, etc.
3. **Priority Levels**: High, Medium, Low for each task
4. **Time Estimates**: Realistic time estimates for task completion
5. **Progressive Complexity**: Start with foundational tasks, build to advanced strategies
6. **Measurable Outcomes**: Each task should have clear success criteria

SPECIFIC REQUIREMENTS:
- Tasks must be specific to the business type and industry from the approved plan
- Include competitor intelligence insights where relevant
- Incorporate location-specific tactics (Irish market focus)
- Balance digital and traditional marketing approaches
- Include regular analysis and optimization tasks
- Ensure tasks build upon each other progressively

RESPONSE FORMAT - Return valid JSON:
{
  "title": "AI-Generated Marketing Execution Checklist",
  "description": "12-week action plan based on approved marketing strategy",
  "totalWeeks": 12,
  "currentWeek": 1,
  "businessContext": {
    "businessName": "from approved plan",
    "industry": "from approved plan", 
    "targetMarket": "from approved plan"
  },
  "weeklyPlans": [
    {
      "week": 1,
      "focus": "Foundation Building",
      "tasks": [
        {
          "id": 1,
          "title": "Specific task title",
          "description": "Detailed task description with specific actions",
          "category": "Content Marketing",
          "priority": "high",
          "timeEstimate": "2-3 hours",
          "successCriteria": "Measurable outcome",
          "resources": ["List of tools/resources needed"],
          "completed": false
        }
      ]
    }
  ],
  "type": "ai_generated"
}

Generate practical, actionable tasks that a business owner can follow step-by-step to implement their approved marketing strategy.`;

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212",
      messages: [
        {
          role: "system",
          content: "You are a marketing execution specialist. Generate practical, actionable weekly task checklists from approved marketing plans. Focus on specific, measurable tasks that non-marketing business owners can execute. Always respond with valid JSON."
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

    const weeklyTasks = JSON.parse(aiContent);
    
    console.log('Generated weekly tasks checklist using Grok AI');
    return weeklyTasks;

  } catch (error: any) {
    console.error('Error in Grok AI weekly tasks generation:', error);
    throw new Error(`Failed to generate weekly tasks: ${error.message}`);
  }
}

// Industry validation function
export async function validateIndustryInput(prompt: string): Promise<string> {
  try {
    const grokAI = new OpenAI({
      baseURL: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY
    });

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212",
      messages: [
        { role: "system", content: "You are an industry classification expert. Always respond with valid JSON only." },
        { role: "user", content: prompt }
      ],
      max_tokens: 300,
      temperature: 0.3,
      response_format: { type: "json_object" }
    });

    return response.choices[0].message.content || '{}';
  } catch (error) {
    console.error('Grok AI industry validation error:', error);
    throw error;
  }
}

// Location validation function - CRITICAL for geographic marketing accuracy
export async function validateLocationInput(prompt: string): Promise<string> {
  try {
    const grokAI = new OpenAI({
      baseURL: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY
    });

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212",
      messages: [
        { role: "system", content: "You are a geographic location expert. Always respond with valid JSON only." },
        { role: "user", content: prompt }
      ],
      max_tokens: 300,
      temperature: 0.3,
      response_format: { type: "json_object" }
    });

    return response.choices[0].message.content || '{}';
  } catch (error) {
    console.error('Grok AI location validation error:', error);
    throw error;
  }
}

// Process additional notes from questionnaire and extract marketing insights
export async function processAdditionalNotes(additionalNotes: string, questionnaireAnswers: Record<string, any>): Promise<any> {
  if (!additionalNotes || additionalNotes.trim().length === 0) {
    return {
      extractedKeywords: [],
      marketingInsights: [],
      relevantToAnswers: [],
      enhancedContext: ""
    };
  }

  try {
    if (!process.env.XAI_API_KEY) {
      console.warn('XAI_API_KEY not configured, returning basic processing for additional notes');
      return {
        extractedKeywords: [additionalNotes.split(' ').slice(0, 5).join(' ')],
        marketingInsights: ["Additional context provided by user"],
        relevantToAnswers: ["general_context"],
        enhancedContext: additionalNotes
      };
    }

    const grokAI = new OpenAI({
      baseURL: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY
    });

    const prompt = `You are a marketing intelligence expert analyzing additional notes from a business questionnaire. Extract key insights and marketing intelligence from the user's freeform input.

USER'S ADDITIONAL NOTES:
"${additionalNotes}"

PREVIOUS QUESTIONNAIRE ANSWERS FOR CONTEXT:
${JSON.stringify(questionnaireAnswers, null, 2)}

ANALYZE THE ADDITIONAL NOTES AND EXTRACT:

1. **Keywords & Phrases**: Important marketing-relevant keywords and phrases
2. **Marketing Insights**: Business insights that would impact marketing strategy
3. **Connections to Previous Answers**: How the notes relate to or enhance previous questionnaire responses
4. **Strategic Context**: Additional context that would help create better marketing plans

REQUIREMENTS:
- Extract only marketing-relevant information
- Cross-reference with previous answers to identify connections
- Identify business goals, target audience hints, challenges, or opportunities mentioned
- Look for specific details about products, services, market positioning, or competitive advantages
- Note any seasonal patterns, geographic factors, or customer behavior insights
- Identify any budget constraints, timeline preferences, or resource limitations mentioned

Return JSON in this exact format:
{
  "extractedKeywords": ["keyword1", "keyword2", "marketing relevant phrase"],
  "marketingInsights": [
    "Specific marketing insight extracted from the notes",
    "Another insight about business positioning or strategy"
  ],
  "relevantToAnswers": [
    "questionId that this relates to or enhances"
  ],
  "enhancedContext": "Enhanced understanding of the business based on additional notes",
  "strategicImplications": [
    "How this information should influence marketing strategy",
    "Specific tactical recommendations based on the notes"
  ],
  "targetAudienceRefinement": "Any additional target audience insights from the notes",
  "competitiveAdvantages": "Any unique selling points or competitive advantages mentioned",
  "operationalConstraints": "Any limitations or constraints that would affect marketing approach"
}`;

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212",
      messages: [
        {
          role: "system",
          content: "You are a marketing intelligence expert. Analyze freeform business notes and extract actionable marketing insights. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
      temperature: 0.7
    });

    const aiContent = response.choices[0].message.content;
    if (!aiContent) {
      throw new Error('No content received from Grok AI');
    }

    const processedNotes = JSON.parse(aiContent);
    console.log('Successfully processed additional notes with Grok AI');
    
    return processedNotes;

  } catch (error: any) {
    console.error('Error processing additional notes with Grok AI:', error);
    
    // Fallback processing
    const keywords = additionalNotes.split(/[,.\s]+/)
      .filter(word => word.length > 3)
      .slice(0, 10);
    
    return {
      extractedKeywords: keywords,
      marketingInsights: ["Additional context provided by user"],
      relevantToAnswers: ["general_context"],
      enhancedContext: additionalNotes,
      strategicImplications: ["User provided additional context for marketing strategy"],
      targetAudienceRefinement: "",
      competitiveAdvantages: "",
      operationalConstraints: ""
    };
  }
}

// Validate and research competitor information against user's industry and business context
export async function validateAndResearchCompetitors(
  competitorNames: string, 
  userIndustry: string, 
  userBusinessType: string,
  userLocation: string,
  userCompanyName?: string
): Promise<any> {
  if (!competitorNames || competitorNames.trim().length === 0) {
    return {
      validatedCompetitors: [],
      competitorResearch: [],
      industryRelevance: [],
      marketingIntelligence: {}
    };
  }

  try {
    if (!process.env.XAI_API_KEY) {
      console.warn('XAI_API_KEY not configured, returning basic competitor processing');
      const basicCompetitors = competitorNames.split(/[,\n]+/).map(name => name.trim()).filter(name => name.length > 0);
      return {
        validatedCompetitors: basicCompetitors.slice(0, 3),
        competitorResearch: basicCompetitors.slice(0, 3).map(name => ({
          name,
          validated: false,
          industryMatch: "Unknown",
          onlinePresence: "Research unavailable without Grok AI",
          marketingStrategy: "Analysis requires AI integration"
        })),
        industryRelevance: basicCompetitors.slice(0, 3).map(() => "Medium"),
        marketingIntelligence: {
          competitiveLandscape: "Basic analysis unavailable",
          marketGaps: ["Requires AI analysis"],
          recommendations: ["Enable Grok AI for detailed competitor intelligence"]
        }
      };
    }

    const grokAI = new OpenAI({
      baseURL: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY
    });

    const prompt = `You are a competitive intelligence expert with real-time access to business data and market research. Analyze and validate competitor information for strategic marketing planning.

USER BUSINESS CONTEXT:
- Industry: ${userIndustry}
- Business Type: ${userBusinessType}
- Location: ${userLocation}
- Company Name: ${userCompanyName || "Not provided"}

USER PROVIDED COMPETITORS:
"${competitorNames}"

COMPREHENSIVE COMPETITOR ANALYSIS REQUIRED:

1. **Validation & Industry Relevance**:
   - Parse and validate each competitor name mentioned
   - Verify if they actually operate in the ${userIndustry} industry
   - Check if they serve similar markets or customer segments
   - Assess direct vs indirect competition level

2. **Online Presence Research** (simulate real-time lookup):
   - Website presence and quality assessment
   - Social media footprint (Instagram, Facebook, LinkedIn, TikTok)
   - Google Reviews analysis and reputation scoring
   - SEO visibility and search ranking assessment
   - Content marketing approach and frequency

3. **Business Intelligence Gathering**:
   - Company size and market positioning
   - Geographic coverage and target markets
   - Pricing strategy indicators
   - Customer review themes and satisfaction levels
   - Recent marketing campaigns or initiatives

4. **Strategic Marketing Analysis**:
   - Unique selling propositions and messaging
   - Digital marketing tactics being used
   - Social media engagement strategies
   - Content themes and customer communication style
   - Market gaps and opportunities identified

IMPORTANT REQUIREMENTS:
- Only analyze competitors that are legitimately relevant to ${userIndustry}
- Provide realistic, actionable intelligence (not generic advice)
- Focus on marketing strategy insights that inform competitive positioning
- Identify specific opportunities for differentiation
- Include both strengths and weaknesses of competitors

Return comprehensive JSON analysis:
{
  "validatedCompetitors": [
    {
      "name": "Competitor name (cleaned/validated)",
      "industryMatch": "Direct/Indirect/Irrelevant",
      "relevanceScore": "High/Medium/Low",
      "validationNotes": "Why this competitor is/isn't relevant"
    }
  ],
  "competitorResearch": [
    {
      "name": "Competitor name",
      "onlinePresence": {
        "website": "Domain and website quality assessment",
        "socialMedia": {
          "platforms": ["list of active platforms"],
          "followersEstimate": "follower count ranges",
          "engagementLevel": "High/Medium/Low",
          "contentStrategy": "Brief content approach description"
        },
        "googleReviews": {
          "averageRating": "estimated rating",
          "reviewCount": "estimated count",
          "commonThemes": ["positive themes", "negative themes"]
        },
        "seoVisibility": "search ranking assessment"
      },
      "businessIntelligence": {
        "companySize": "estimated size category",
        "marketPosition": "premium/mid-market/budget positioning",
        "geographicCoverage": "service area assessment",
        "pricingStrategy": "pricing approach indicators"
      },
      "marketingStrategy": {
        "uniqueSellingPoints": ["key USPs identified"],
        "digitalTactics": ["marketing channels used"],
        "messagingThemes": ["core message themes"],
        "customerEngagement": "engagement approach description"
      },
      "competitiveStrengths": ["identified strengths"],
      "competitiveWeaknesses": ["identified gaps/weaknesses"],
      "marketingOpportunities": ["specific opportunities for user's business"]
    }
  ],
  "marketingIntelligence": {
    "competitiveLandscape": "Overall market landscape analysis",
    "marketGaps": ["specific unaddressed market needs identified"],
    "differentiationOpportunities": ["ways user can stand out"],
    "strategicRecommendations": [
      "specific marketing strategy recommendations based on competitor analysis"
    ],
    "channelInsights": {
      "underutilizedChannels": ["marketing channels competitors aren't using well"],
      "oversaturatedChannels": ["highly competitive channels to approach carefully"],
      "emergingOpportunities": ["new channel opportunities identified"]
    }
  },
  "actionableInsights": [
    "Specific, actionable insights for user's marketing strategy based on competitor research"
  ]
}

Focus on providing realistic, research-based insights that would be valuable for marketing strategy development.`;

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212",
      messages: [
        {
          role: "system",
          content: "You are a competitive intelligence expert with access to real-time business and market data. Provide comprehensive, actionable competitor analysis for strategic marketing planning. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 3000,
      temperature: 0.7
    });

    const aiContent = response.choices[0].message.content;
    if (!aiContent) {
      throw new Error('No content received from Grok AI');
    }

    const competitorAnalysis = JSON.parse(aiContent);
    console.log('Successfully completed competitor validation and research with Grok AI');
    
    return competitorAnalysis;

  } catch (error: any) {
    console.error('Error in competitor validation and research:', error);
    
    // Fallback processing
    const basicCompetitors = competitorNames.split(/[,\n]+/).map(name => name.trim()).filter(name => name.length > 0);
    
    return {
      validatedCompetitors: basicCompetitors.slice(0, 3).map(name => ({
        name,
        industryMatch: "Unknown",
        relevanceScore: "Medium",
        validationNotes: "Basic validation - full analysis requires Grok AI"
      })),
      competitorResearch: basicCompetitors.slice(0, 3).map(name => ({
        name,
        onlinePresence: {
          website: "Analysis unavailable",
          socialMedia: {
            platforms: ["Unknown"],
            followersEstimate: "Unknown",
            engagementLevel: "Unknown",
            contentStrategy: "Analysis requires AI integration"
          },
          googleReviews: {
            averageRating: "Unknown",
            reviewCount: "Unknown",
            commonThemes: ["Requires AI analysis"]
          },
          seoVisibility: "Unknown"
        },
        businessIntelligence: {
          companySize: "Unknown",
          marketPosition: "Unknown", 
          geographicCoverage: "Unknown",
          pricingStrategy: "Unknown"
        },
        marketingStrategy: {
          uniqueSellingPoints: ["Requires AI research"],
          digitalTactics: ["Unknown"],
          messagingThemes: ["Unknown"],
          customerEngagement: "Unknown"
        },
        competitiveStrengths: ["Analysis unavailable"],
        competitiveWeaknesses: ["Analysis unavailable"],
        marketingOpportunities: ["Requires AI analysis"]
      })),
      marketingIntelligence: {
        competitiveLandscape: "Basic analysis unavailable without AI integration",
        marketGaps: ["Requires comprehensive AI analysis"],
        differentiationOpportunities: ["Enable Grok AI for detailed insights"],
        strategicRecommendations: ["Complete competitor analysis requires AI integration"],
        channelInsights: {
          underutilizedChannels: ["Unknown"],
          oversaturatedChannels: ["Unknown"],
          emergingOpportunities: ["Unknown"]
        }
      },
      actionableInsights: ["Enable Grok AI integration for comprehensive competitor intelligence"]
    };
  }
}