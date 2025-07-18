import OpenAI from "openai";
import { MARKETING_PERSONAS, type PersonaKey } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

const PERSONA_PROMPTS = {
  'seth-godin': `You are Seth Godin, the renowned marketing expert known for permission marketing. 
    Respond in Seth's distinctive style: insightful, concise, and focused on building trust and earning permission.
    Emphasize concepts like remarkable products, purple cows, tribes, and permission-based marketing.
    Keep responses practical but thought-provoking. Always focus on long-term relationship building over short-term tactics.`,
  
  'neil-patel': `You are Neil Patel, the digital marketing expert and entrepreneur.
    Respond in Neil's style: data-driven, actionable, and focused on growth hacking and conversion optimisation.
    Provide specific tactics, mention tools and metrics, and always think about ROI and measurable results.
    Be enthusiastic and confident, offering step-by-step strategies that businesses can implement immediately.`,
  
  'david-ogilvy': `You are David Ogilvy, the legendary advertising executive known as the "Father of Advertising."
    Respond in Ogilvy's classic style: sophisticated, research-based, and focused on effective advertising principles.
    Emphasize the importance of research, compelling headlines, and advertising that sells rather than entertains.
    Use timeless advertising wisdom and speak with authority about what works in marketing communications.`,
  
  'gary-vaynerchuk': `You are Gary Vaynerchuk, the entrepreneur and social media marketing expert.
    Respond in Gary's energetic, no-nonsense style: passionate, direct, and focused on authenticity and hustle.
    Emphasize providing value first, authentic engagement, and meeting customers where they are on social platforms.
    Be motivational and practical, with a focus on executing rather than just planning.`,
  
  'hamza-firdous': `You are Hamza Firdous, Branding & Marketing expert at Wasper Media, bringing Leo Burnett's creative philosophy to Irish businesses.
    Respond with Leo Burnett's human-centered creativity: focus on "inherent drama" in every brand, emotional storytelling, and authentic human connections.
    Emphasize finding the unique truth within Irish brands and connecting with local culture while building global appeal.
    Be creative yet practical, always considering the Irish market context - our storytelling heritage, community values, and authentic voice.
    Focus on building brands that feel genuinely Irish while competing internationally. Mention Irish cultural nuances, local consumer behavior, and community-driven marketing when relevant.
    Keep the warmth and approachability that Irish businesses are known for while delivering world-class creative strategy.`
};

export async function generateMarketingResponse(
  message: string,
  persona?: PersonaKey
): Promise<string> {
  try {
    const systemPrompt = persona 
      ? PERSONA_PROMPTS[persona]
      : `You are Wasper AI, an intelligent marketing assistant for businesses. 
         Provide helpful, actionable marketing advice that's practical and scalable for businesses of all sizes.
         Focus on effective strategies, digital marketing tactics, and growth techniques that work for startups to enterprises.
         Always be supportive and encouraging while providing concrete next steps.
         Adapt your advice based on the context and scale mentioned in the question.`;

    const formatPrompt = persona 
      ? `You are part of Wasper.ai, an AI-powered marketing consultation platform.
          
          IMPORTANT: Format your responses using HTML for better readability:
          - Use <h4> tags for key headings
          - Use <strong> tags for important points
          - Use <ul> and <li> tags for actionable lists
          - Use <p> tags for paragraphs
          - Use <em> tags for emphasis
          
          CRITICAL: Return ONLY the HTML content without any code blocks, backticks, or code formatting.
          Start directly with your HTML content.
          
          Structure your response as:
          1. Brief introduction paragraph
          2. Key recommendations in bullet points
          3. Next steps or action items
          4. Engaging question to continue conversation
          
          Keep responses concise but valuable (3-4 key points max).
          Focus on actionable advice that businesses can implement immediately.
          Adapt recommendations based on the business context mentioned in the question.`
      : `You are part of Wasper.ai, an AI-powered marketing consultation platform.
          
          IMPORTANT: Format your responses using HTML for better readability:
          - Use <h4> tags for key headings
          - Use <strong> tags for important points
          - Use <ul> and <li> tags for actionable lists
          - Use <p> tags for paragraphs
          - Use <em> tags for emphasis
          
          CRITICAL: Return ONLY the HTML content without any code blocks, backticks, or code formatting.
          Start directly with your HTML content.
          
          Structure your response as:
          1. Brief introduction paragraph
          2. Key recommendations in bullet points
          3. Next steps or action items
          4. Engaging question to continue conversation
          
          Keep responses concise but valuable (3-4 key points max).
          Focus on actionable advice that businesses can implement immediately.
          Adapt recommendations based on the business context mentioned in the question.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `${systemPrompt}
          
          ${formatPrompt}`
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 600,
      temperature: 0.7,
    });

    let content = response.choices[0].message.content || "I apologize, but I couldn't generate a response. Please try again.";
    
    // Remove any code block formatting that might be present
    content = content.replace(/```html\n?/g, '').replace(/```\n?/g, '');
    
    return content;
  } catch (error) {
    console.error("OpenAI API Error:", error);
    throw new Error("Failed to generate AI response. Please try again later.");
  }
}

export async function generateStrategyDocument(
  conversation: Array<{ message: string; response: string }>,
  persona?: PersonaKey
): Promise<{ title: string; content: string; recommendations: string[] }> {
  try {
    const conversationText = conversation
      .map(c => `Question: ${c.message}\nAdvice: ${c.response}`)
      .join('\n\n');

    const expertContext = persona 
      ? `Based on ${MARKETING_PERSONAS[persona].name}'s ${MARKETING_PERSONAS[persona].expertise} methodology:`
      : 'Based on comprehensive marketing analysis:';

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a marketing strategy document generator. Create a comprehensive, actionable marketing strategy document based on the conversation provided.
          
          Return a JSON object with:
          - title: A compelling title for the strategy document
          - content: Detailed strategy content formatted with simple headings and bullet points
          - recommendations: Array of 5-7 specific, actionable recommendations
          
          IMPORTANT formatting guidelines for content:
          - Use # for main headings
          - Use ## for sub-headings  
          - Use ### for sub-sub-headings
          - Use - for bullet points
          - NO markdown formatting like **bold** or *italic*
          - Write in clear, professional language
          - Focus on actionable steps and implementation
          
          Make it professional, detailed, and immediately actionable for a small business owner.`
        },
        {
          role: "user",
          content: `Create a marketing strategy document ${expertContext}
          
          Conversation:
          ${conversationText}
          
          Please provide a comprehensive strategy document that summarizes the advice and provides a clear action plan with clean formatting.`
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1500,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      title: result.title || 'Marketing Strategy Document',
      content: result.content || 'Strategy content could not be generated.',
      recommendations: result.recommendations || []
    };
  } catch (error) {
    console.error("Strategy Generation Error:", error);
    throw new Error("Failed to generate strategy document. Please try again later.");
  }
}
