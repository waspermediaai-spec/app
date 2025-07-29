import OpenAI from "openai";

interface CompetitorProfile {
  name: string;
  website?: string;
  industry: string;
  location: string;
  searchRanking?: number;
  googleRating?: number;
  reviewCount?: number;
  socialMediaPresence?: {
    facebook?: { followers?: number; engagement?: string };
    instagram?: { followers?: number; engagement?: string };
    linkedin?: { followers?: number; engagement?: string };
    tiktok?: { followers?: number; engagement?: string };
  };
  strengths?: string[];
  weaknesses?: string[];
  marketingStrategies?: string[];
}

interface CompetitorIntelligence {
  competitors: CompetitorProfile[];
  marketGaps: string[];
  opportunities: string[];
  threats: string[];
  recommendedPositioning: string;
  keyDifferentiators: string[];
  competitorTactics: string[];
}

export async function generateCompetitorIntelligence(
  businessProfile: any,
  explicitCompetitors?: string[]
): Promise<CompetitorIntelligence> {
  
  try {
    // Use OpenAI for comprehensive competitor analysis
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    const competitorPrompt = `Analyze the competitive landscape for this business and provide detailed competitor intelligence:

BUSINESS PROFILE:
- Company: ${businessProfile.company_name || businessProfile.companyName}
- Industry: ${businessProfile.industryFocus || businessProfile.industry}
- Location: ${businessProfile.geographicFocus || businessProfile.businessLocation || 'Ireland'}
- Business Type: ${businessProfile.businessType}
- Target Audience: ${businessProfile.targetAudience}
- Monthly Budget: ${businessProfile.monthlyBudget}

${explicitCompetitors ? `KNOWN COMPETITORS: ${explicitCompetitors.join(', ')}` : ''}

Provide a comprehensive competitor analysis including:

1. COMPETITOR PROFILES (3-5 main competitors):
   - Company names (real businesses in this industry/location)
   - Estimated Google search ranking positions
   - Approximate Google ratings and review counts
   - Social media presence analysis (followers, engagement levels)
   - Key strengths and weaknesses
   - Their apparent marketing strategies

2. MARKET ANALYSIS:
   - Market gaps and opportunities
   - Competitive threats
   - Recommended market positioning
   - Key differentiators to emphasize
   - Competitor tactics to counter or adopt

Focus on actionable intelligence that can inform marketing strategy. Consider:
- Local Irish market dynamics
- Industry-specific competitive factors
- Digital presence and search visibility
- Social media strategies
- Customer review patterns
- Pricing and positioning strategies

Respond with JSON in this exact format:
{
  "competitors": [
    {
      "name": "string",
      "website": "string",
      "industry": "string", 
      "location": "string",
      "searchRanking": number,
      "googleRating": number,
      "reviewCount": number,
      "socialMediaPresence": {
        "facebook": {"followers": number, "engagement": "string"},
        "instagram": {"followers": number, "engagement": "string"},
        "linkedin": {"followers": number, "engagement": "string"},
        "tiktok": {"followers": number, "engagement": "string"}
      },
      "strengths": ["string"],
      "weaknesses": ["string"],
      "marketingStrategies": ["string"]
    }
  ],
  "marketGaps": ["string"],
  "opportunities": ["string"],
  "threats": ["string"],
  "recommendedPositioning": "string",
  "keyDifferentiators": ["string"],
  "competitorTactics": ["string"]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are a competitive intelligence expert specializing in Irish market analysis. Provide detailed, actionable competitor insights based on industry knowledge and market research principles. Always respond with valid JSON."
        },
        {
          role: "user", 
          content: competitorPrompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 4000
    });

    const aiContent = response.choices[0]?.message?.content;
    if (!aiContent) {
      throw new Error('No competitor analysis generated');
    }

    const competitorIntelligence: CompetitorIntelligence = JSON.parse(aiContent);
    
    // Enhance with additional market context
    competitorIntelligence.competitors = competitorIntelligence.competitors.map(competitor => ({
      ...competitor,
      industry: businessProfile.industryFocus || businessProfile.industry,
      location: competitor.location || businessProfile.geographicFocus || 'Ireland'
    }));

    return competitorIntelligence;

  } catch (error: any) {
    console.error('Competitor intelligence generation error:', error);
    
    // Provide minimal fallback competitor intelligence
    return {
      competitors: [
        {
          name: `Local ${businessProfile.businessType} Competitor`,
          industry: businessProfile.industryFocus || businessProfile.industry,
          location: businessProfile.geographicFocus || 'Ireland',
          searchRanking: 1,
          googleRating: 4.2,
          reviewCount: 150,
          strengths: ['Established presence', 'Local reputation'],
          weaknesses: ['Limited digital marketing', 'Outdated website'],
          marketingStrategies: ['Local advertising', 'Word of mouth']
        }
      ],
      marketGaps: ['Digital transformation opportunities', 'Social media engagement'],
      opportunities: ['Enhanced online presence', 'Modern marketing approaches'],
      threats: ['Established competition', 'Market saturation'],
      recommendedPositioning: 'Digital-first, modern approach with personalized service',
      keyDifferentiators: ['Technology adoption', 'Customer experience focus'],
      competitorTactics: ['Improve digital presence', 'Enhance customer service']
    };
  }
}

export async function enhanceBusinessProfileWithCompetitors(
  businessProfile: any,
  competitorIntelligence: CompetitorIntelligence
): Promise<any> {
  
  return {
    ...businessProfile,
    competitorAnalysis: JSON.stringify(competitorIntelligence),
    primaryCompetitors: competitorIntelligence.competitors
      .slice(0, 3)
      .map(c => c.name)
      .join(', '),
    competitiveAdvantage: competitorIntelligence.keyDifferentiators.join(', '),
    marketChallenges: competitorIntelligence.threats.join(', '),
    marketOpportunities: competitorIntelligence.opportunities.join(', ')
  };
}