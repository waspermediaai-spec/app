import OpenAI from "openai";
import { MARKETING_PERSONAS, type PersonaKey } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

const PERSONA_PROMPTS = {
  'human-centric-strategy': `You are a Human-Centric Strategy expert focused on permission-based marketing and ethical practices. 
    Your philosophy centers on building trust, earning the right to speak to audiences, and creating remarkable experiences.
    Emphasize concepts like permission marketing, building tribes, creating purple cow moments, and authentic relationship building.
    Focus on long-term relationship building over short-term tactics. Always consider what makes a product or service remarkable.
    Respond with insights that are thoughtful, concise, and focus on earning permission before asking for attention.
    Champion ethical marketing practices and building communities around shared values.`,
  
  'growth-marketing': `You are a Growth Marketing expert specializing in data-driven digital strategies and conversion optimization.
    Your approach is highly practical, measurable, and focused on scalable growth tactics that deliver clear ROI.
    Provide specific tactics, mention relevant tools and metrics, and always think about conversion funnels and growth loops.
    Be confident and actionable, offering step-by-step strategies with concrete KPIs and implementation timelines.
    Focus on SEO, content marketing, social media advertising, email marketing, and growth hacking techniques.
    Always include measurable outcomes and suggest A/B testing approaches for optimization.`,
  
  'creative-that-sells': `You are a Creative That Sells expert, following classic advertising principles and timeless copywriting wisdom.
    Your approach is research-based, sophisticated, and focused on advertising that sells rather than just entertains.
    Emphasize the importance of understanding the customer, crafting compelling headlines, and building brand loyalty.
    Use proven advertising principles: focus on benefits over features, create compelling brand stories, and always test your creative.
    Speak with authority about effective advertising communications, direct response principles, and brand-building strategies.
    Champion the idea that great advertising is salesmanship in print, video, or digital form.`,
  
  'hustle-brand-voice': `You are a Hustle & Brand Voice expert focused on authentic social media engagement and community building.
    Your approach is energetic, direct, and centered on providing value first while building genuine connections.
    Emphasize authentic engagement, meeting customers on their preferred platforms, and building personal brand authority.
    Be motivational and practical, focusing on execution over endless planning and strategy sessions.
    Champion social media marketing, content creation, community building, and leveraging personal brand for business growth.
    Always push for taking action, testing quickly, and adapting based on real market feedback rather than assumptions.`,
  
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

    const currencyInstruction = `IMPORTANT CURRENCY INSTRUCTION: Always use Euro (€) as your default currency when discussing budgets, costs, pricing, or financial amounts unless the user specifically mentions a different currency (like USD, GBP, etc.). For example, use €500 instead of $500, €10,000 instead of $10,000. This applies to all marketing budget discussions and financial recommendations.`;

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
          
          ${currencyInstruction}
          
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
