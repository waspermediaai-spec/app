import OpenAI from 'openai';

interface CompetitorResearchResult {
  methodology: string;
  dataSource: string;
  limitations: string[];
  competitors: {
    name: string;
    analysisType: 'AI_SIMULATED' | 'REAL_DATA' | 'PUBLIC_RESEARCH';
    confidence: 'LOW' | 'MEDIUM' | 'HIGH';
    insights: {
      onlinePresence: string;
      marketPosition: string;
      differentiationOpportunities: string[];
    };
    disclaimers: string[];
  }[];
  marketIntelligence: {
    industryTrends: string[];
    competitiveGaps: string[];
    strategicRecommendations: string[];
  };
}

export async function conductTransparentCompetitorResearch(
  businessName: string,
  industry: string,
  businessType: string,
  location: string,
  providedCompetitors: string[]
): Promise<CompetitorResearchResult> {
  
  console.log(`🔍 Starting transparent competitor research for ${businessName}`);
  console.log(`📊 Industry: ${industry}, Location: ${location}`);
  console.log(`🏢 Analyzing competitors: ${providedCompetitors.join(', ')}`);

  try {
    const grokAI = new OpenAI({
      baseURL: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY
    });

    const transparentPrompt = `You are a marketing intelligence analyst providing TRANSPARENT competitive research for business strategy.

IMPORTANT: Be completely honest about your limitations and methodology.

TARGET BUSINESS:
- Name: ${businessName}
- Industry: ${industry}
- Type: ${businessType}
- Location: ${location}

PROVIDED COMPETITORS TO ANALYZE:
${providedCompetitors.map(comp => `- ${comp}`).join('\n')}

METHODOLOGY REQUIREMENTS:
1. CLEARLY STATE your analysis is AI-simulated industry intelligence, NOT real-time data scraping
2. Base insights on industry knowledge patterns and market research principles
3. Provide realistic but TRANSPARENT assessments
4. Include confidence levels and limitations for each insight
5. Focus on strategic marketing implications rather than specific claims

For each competitor, analyze:
- Industry relevance and positioning assessment
- Likely online presence patterns for ${industry} businesses
- Potential market positioning based on industry standards
- Strategic differentiation opportunities for ${businessName}

Return comprehensive JSON:
{
  "methodology": "Clear explanation of how this analysis was conducted",
  "dataSource": "Specify AI knowledge patterns vs real-time data",
  "limitations": ["List key limitations of this analysis"],
  "competitors": [
    {
      "name": "Competitor name",
      "analysisType": "AI_SIMULATED",
      "confidence": "MEDIUM",
      "insights": {
        "onlinePresence": "Assessment based on industry patterns",
        "marketPosition": "Likely positioning based on industry knowledge",
        "differentiationOpportunities": ["Specific opportunities for ${businessName}"]
      },
      "disclaimers": ["Limitations specific to this competitor analysis"]
    }
  ],
  "marketIntelligence": {
    "industryTrends": ["Current ${industry} market trends"],
    "competitiveGaps": ["Potential market gaps for ${businessName}"],
    "strategicRecommendations": ["Actionable marketing strategies"]
  }
}`;

    const response = await grokAI.chat.completions.create({
      model: "grok-2-1212",
      messages: [
        {
          role: "system",
          content: "You are a transparent marketing intelligence analyst. Always be honest about your limitations and provide clear disclaimers about AI-simulated vs real-time data. Focus on strategic insights based on industry knowledge patterns."
        },
        {
          role: "user",
          content: transparentPrompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 3000
    });

    const aiResult = response.choices[0]?.message?.content;
    if (!aiResult) {
      throw new Error('No competitor analysis generated');
    }

    const competitorResearch: CompetitorResearchResult = JSON.parse(aiResult);
    
    // Add transparency headers
    competitorResearch.methodology = competitorResearch.methodology || "AI-simulated competitive intelligence based on industry knowledge patterns and market research principles";
    competitorResearch.dataSource = competitorResearch.dataSource || "Grok AI analysis using industry knowledge - NOT real-time website/social media scraping";
    
    if (!competitorResearch.limitations) {
      competitorResearch.limitations = [
        "Analysis based on AI industry knowledge, not real-time data",
        "Competitor insights are strategic assessments, not verified facts",
        "Market intelligence derived from general industry patterns",
        "Recommendations require validation with actual market research"
      ];
    }

    console.log(`✅ Transparent competitor research completed for ${businessName}`);
    console.log(`📈 Generated insights for ${competitorResearch.competitors.length} competitors`);

    return competitorResearch;

  } catch (error: any) {
    console.error('Error in transparent competitor research:', error);
    
    // Return transparent fallback
    return {
      methodology: "Fallback analysis due to AI service unavailability",
      dataSource: "Basic industry assessment without AI enhancement",
      limitations: [
        "AI service unavailable - limited analysis capability",
        "Competitor insights based on industry assumptions only",
        "Requires AI integration for comprehensive intelligence"
      ],
      competitors: providedCompetitors.map(name => ({
        name,
        analysisType: 'AI_SIMULATED' as const,
        confidence: 'LOW' as const,
        insights: {
          onlinePresence: "Analysis unavailable without AI service",
          marketPosition: "Assessment requires AI integration",
          differentiationOpportunities: ["Enable AI services for strategic recommendations"]
        },
        disclaimers: ["Analysis unavailable due to service limitations"]
      })),
      marketIntelligence: {
        industryTrends: [`General ${industry} trends require AI analysis`],
        competitiveGaps: ["Competitive analysis requires AI integration"],
        strategicRecommendations: ["Enable AI services for strategic insights"]
      }
    };
  }
}

export function formatCompetitorResearchForDashboard(research: CompetitorResearchResult): string {
  return `
🔍 **COMPETITIVE RESEARCH METHODOLOGY**
${research.methodology}

📊 **DATA SOURCE**
${research.dataSource}

⚠️ **ANALYSIS LIMITATIONS**
${research.limitations.map(limit => `• ${limit}`).join('\n')}

🏢 **COMPETITOR ANALYSIS**
${research.competitors.map(comp => `
**${comp.name}** (${comp.analysisType} - ${comp.confidence} confidence)
• Market Position: ${comp.insights.marketPosition}
• Online Presence: ${comp.insights.onlinePresence}
• Opportunities: ${comp.insights.differentiationOpportunities.join(', ')}
• Disclaimers: ${comp.disclaimers.join(', ')}
`).join('\n')}

📈 **MARKET INTELLIGENCE**
• Industry Trends: ${research.marketIntelligence.industryTrends.join(', ')}
• Competitive Gaps: ${research.marketIntelligence.competitiveGaps.join(', ')}
• Strategic Recommendations: ${research.marketIntelligence.strategicRecommendations.join(', ')}
`;
}