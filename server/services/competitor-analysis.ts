import OpenAI from "openai";
import type { User } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface CompetitorAnalysisRequest {
  businessType: string;
  location: string;
  specificCompetitors?: string[];
  businessName: string;
}

export interface CompetitorInsight {
  competitorName: string;
  website?: string;
  strengths: string[];
  weaknesses: string[];
  marketingStrategies: string[];
  pricingApproach: string;
  onlinePresence: {
    socialMedia: string[];
    contentStrategy: string;
    seoFocus: string;
  };
}

export interface CompetitorAnalysisResult {
  analysisId: string;
  businessContext: {
    industry: string;
    location: string;
    businessName: string;
  };
  marketOverview: {
    marketSize: string;
    keyTrends: string[];
    opportunities: string[];
  };
  competitors: CompetitorInsight[];
  recommendations: {
    marketingGaps: string[];
    actionableInsights: string[];
    priorityAreas: string[];
  };
  generatedAt: Date;
}

/**
 * Generate AI-powered competitor analysis using OpenAI
 * Note: This uses AI knowledge and reasoning rather than real-time web scraping
 */
export async function generateCompetitorAnalysis(
  request: CompetitorAnalysisRequest,
  user: User
): Promise<CompetitorAnalysisResult> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }

  const prompt = `You are a marketing research expert analyzing competitors for a business. Provide a comprehensive competitive analysis.

Business Context:
- Business Name: ${request.businessName}
- Industry/Type: ${request.businessType}
- Location: ${request.location}
- User Goals: ${user.goals ? JSON.stringify(user.goals) : 'General business growth'}

${request.specificCompetitors && request.specificCompetitors.length > 0 
  ? `Specific Competitors to Research: ${request.specificCompetitors.join(', ')}`
  : 'Please identify 3-5 major competitors in this industry and location.'
}

Provide a detailed competitive analysis with:
1. Market overview for this industry in the specified location
2. 3-5 key competitors with detailed analysis
3. Marketing strategies each competitor uses
4. Pricing approaches and positioning
5. Online presence analysis (social media, SEO, content)
6. Gaps and opportunities for ${request.businessName}
7. Actionable recommendations

Focus on practical, actionable insights. Use Euro (€) for pricing mentions.

Return ONLY a JSON object with this structure:
{
  "marketOverview": {
    "marketSize": "Brief market size description",
    "keyTrends": ["trend1", "trend2", "trend3"],
    "opportunities": ["opportunity1", "opportunity2"]
  },
  "competitors": [
    {
      "competitorName": "Competitor Name",
      "website": "example.com",
      "strengths": ["strength1", "strength2"],
      "weaknesses": ["weakness1", "weakness2"],
      "marketingStrategies": ["strategy1", "strategy2"],
      "pricingApproach": "Pricing description",
      "onlinePresence": {
        "socialMedia": ["platform1", "platform2"],
        "contentStrategy": "Content approach description",
        "seoFocus": "SEO strategy description"
      }
    }
  ],
  "recommendations": {
    "marketingGaps": ["gap1", "gap2"],
    "actionableInsights": ["insight1", "insight2"],
    "priorityAreas": ["area1", "area2"]
  }
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a marketing research expert specializing in competitive analysis. Provide detailed, accurate market research based on your knowledge of industries and common competitive patterns. Respond only with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const analysisData = JSON.parse(response.choices[0].message.content || '{}');
    
    const result: CompetitorAnalysisResult = {
      analysisId: `analysis_${Date.now()}`,
      businessContext: {
        industry: request.businessType,
        location: request.location,
        businessName: request.businessName
      },
      marketOverview: analysisData.marketOverview || {
        marketSize: 'Market analysis not available',
        keyTrends: [],
        opportunities: []
      },
      competitors: analysisData.competitors || [],
      recommendations: analysisData.recommendations || {
        marketingGaps: [],
        actionableInsights: [],
        priorityAreas: []
      },
      generatedAt: new Date()
    };

    return result;

  } catch (error) {
    console.error('Error generating competitor analysis:', error);
    
    // Fallback analysis if AI fails
    return createFallbackAnalysis(request);
  }
}

/**
 * Create fallback analysis if AI generation fails
 */
function createFallbackAnalysis(request: CompetitorAnalysisRequest): CompetitorAnalysisResult {
  return {
    analysisId: `fallback_${Date.now()}`,
    businessContext: {
      industry: request.businessType,
      location: request.location,
      businessName: request.businessName
    },
    marketOverview: {
      marketSize: `The ${request.businessType} market in ${request.location} shows steady growth potential`,
      keyTrends: [
        'Digital transformation acceleration',
        'Increased focus on customer experience',
        'Sustainable business practices'
      ],
      opportunities: [
        'Underserved customer segments',
        'Digital marketing optimization',
        'Local market expansion'
      ]
    },
    competitors: [
      {
        competitorName: 'Market Leader A',
        website: 'competitor-a.com',
        strengths: ['Strong brand recognition', 'Established customer base'],
        weaknesses: ['Higher pricing', 'Limited digital presence'],
        marketingStrategies: ['Traditional advertising', 'Word-of-mouth'],
        pricingApproach: 'Premium pricing strategy',
        onlinePresence: {
          socialMedia: ['Facebook', 'LinkedIn'],
          contentStrategy: 'Limited content marketing',
          seoFocus: 'Basic local SEO'
        }
      }
    ],
    recommendations: {
      marketingGaps: [
        'Digital marketing underutilized by competitors',
        'Social media engagement opportunities'
      ],
      actionableInsights: [
        'Focus on digital-first marketing approach',
        'Emphasize customer service differentiation'
      ],
      priorityAreas: [
        'SEO optimization',
        'Social media presence',
        'Content marketing'
      ]
    },
    generatedAt: new Date()
  };
}

/**
 * Data gathering methodology explanation
 */
export const COMPETITOR_ANALYSIS_METHODOLOGY = {
  dataSource: "AI Knowledge Base",
  accuracy: "Based on training data and industry patterns",
  limitations: [
    "Not real-time web scraping",
    "Based on AI knowledge cutoff date",
    "General industry insights, not specific live data"
  ],
  methodology: [
    "AI analyzes business type and location context",
    "Identifies common competitors in the industry",
    "Applies marketing strategy patterns from training data",
    "Generates insights based on industry best practices",
    "Provides actionable recommendations"
  ],
  dataAccuracy: "Directional insights based on industry knowledge, not live competitive intelligence"
};