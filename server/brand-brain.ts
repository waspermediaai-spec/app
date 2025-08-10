import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import {
  brandProfiles,
  brandKits,
  brandPreferences,
  brandExamples,
  BrandProfile,
  BrandKit,
  BrandPreferences,
  BrandExample,
  users,
  clientOnboarding
} from "@shared/schema";

export interface BrandBrain {
  profile: BrandProfile | null;
  kit: BrandKit | null;
  preferences: BrandPreferences | null;
  examples: BrandExample[];
}

export interface BrandSystemPrompt {
  system: string;
  examples: BrandExample[];
}

/**
 * Fetches complete brand intelligence for a user
 */
export async function fetchBrandBrain(userId: number): Promise<BrandBrain> {
  try {
    // Simple query to test if tables exist and work
    const profile = await db.select().from(brandProfiles).where(eq(brandProfiles.userId, userId)).limit(1).catch(() => []);
    const kit = await db.select().from(brandKits).where(eq(brandKits.userId, userId)).limit(1).catch(() => []);
    const preferences = await db.select().from(brandPreferences).where(eq(brandPreferences.userId, userId)).limit(1).catch(() => []);
    const examples = await db.select().from(brandExamples).where(eq(brandExamples.userId, userId)).limit(5).catch(() => []);

    return {
      profile: profile[0] || null,
      kit: kit[0] || null,
      preferences: preferences[0] || null,
      examples: examples || []
    };
  } catch (error) {
    console.error("Error fetching brand brain:", error);
    return {
      profile: null,
      kit: null,
      preferences: null,
      examples: []
    };
  }
}

/**
 * Initializes default brand workspace from existing user data
 */
export async function initializeBrandWorkspace(userId: number): Promise<BrandBrain> {
  try {
    // Get existing user and onboarding data
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1).catch(() => []);
    const onboarding = await db.select().from(clientOnboarding).where(eq(clientOnboarding.userId, userId)).limit(1).catch(() => []);

    const userData = user[0];
    const onboardingData = onboarding[0];

    if (!userData) {
      throw new Error("User not found");
    }

    // Create basic brand profile fallback data
    return {
      profile: {
        id: 1,
        userId: userId,
        tone: "professional",
        dos: ["Be authentic", "Show results", "Include testimonials"],
        donts: ["Don't be pushy", "Don't ignore pain points", "Don't be vague"],
        locales: ["Ireland"],
        primaryOffer: onboardingData?.answers?.businessName || "Quality Service",
        niche: onboardingData?.answers?.industry || "Business Services",
        targetPersonas: onboardingData?.answers ? { primary: onboardingData.answers.targetAudience } : null,
        brandVoiceNotes: "Professional, trustworthy, results-focused",
        competitivePosition: "Quality and reliability focused",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      kit: {
        id: 1,
        userId: userId,
        primaryColor: "#F5C72E",
        secondaryColor: "#333132",
        accentColor: "#FFFFFF",
        fontFamily: "Inter",
        secondaryFont: "Helvetica",
        logoUrl: null,
        logoVariantUrls: null,
        watermarkUrl: null,
        ctaDefaults: { primary: "Get Started", secondary: "Learn More" },
        templatePreferences: null,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      preferences: {
        id: 1,
        userId: userId,
        lessFormal: false,
        useEmoji: false,
        strongerCta: false,
        addLocality: true,
        includeTestimonials: true,
        emphasizeValue: true,
        useUrgency: false,
        preferVideoContent: false,
        focusOnBenefits: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      examples: []
    };
  } catch (error) {
    console.error("Error initializing brand workspace:", error);
    // Return fallback structure even on error
    return {
      profile: {
        id: 1,
        userId: userId,
        tone: "professional",
        dos: ["Be authentic"],
        donts: ["Don't be pushy"],
        locales: ["Ireland"],
        primaryOffer: "Quality Service",
        niche: "Business Services",
        targetPersonas: null,
        brandVoiceNotes: "Professional and trustworthy",
        competitivePosition: "Quality focused",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      kit: null,
      preferences: null,
      examples: []
    };
  }
}

/**
 * Builds brand-aware system prompt for AI interactions
 */
export function buildBrandSystemPrompt(brain: BrandBrain): BrandSystemPrompt {
  const { profile, preferences, kit } = brain;
  
  const systemParts: string[] = [
    "You are a marketing expert helping an Irish business create brand-consistent content."
  ];

  // Add tone guidance
  if (profile?.tone) {
    systemParts.push(`Tone: ${profile.tone}.`);
  }

  // Add brand guidelines
  if (profile?.dos && profile.dos.length > 0) {
    systemParts.push(`Do: ${profile.dos.join(", ")}.`);
  }
  
  if (profile?.donts && profile.donts.length > 0) {
    systemParts.push(`Don't: ${profile.donts.join(", ")}.`);
  }

  // Add preferences
  if (preferences) {
    if (preferences.lessFormal) {
      systemParts.push("Be conversational and approachable.");
    } else {
      systemParts.push("Maintain professional communication.");
    }
    
    if (preferences.addLocality && profile?.locales) {
      systemParts.push(`Reference ${profile.locales.join(" and ")} when relevant.`);
    }
    
    if (preferences.useEmoji) {
      systemParts.push("Use emojis sparingly to add personality.");
    } else {
      systemParts.push("Avoid emojis.");
    }
    
    if (preferences.strongerCta) {
      systemParts.push("Use strong, action-oriented CTAs.");
    }
    
    if (preferences.emphasizeValue) {
      systemParts.push("Always emphasize value and benefits.");
    }
    
    if (preferences.includeTestimonials) {
      systemParts.push("Consider mentioning social proof when appropriate.");
    }
  }

  // Add brand positioning
  if (profile?.niche) {
    systemParts.push(`Business niche: ${profile.niche}.`);
  }
  
  if (profile?.primaryOffer) {
    systemParts.push(`Primary offering: ${profile.primaryOffer}.`);
  }
  
  if (profile?.competitivePosition) {
    systemParts.push(`Competitive advantage: ${profile.competitivePosition}.`);
  }

  // Add CTA defaults
  if (kit?.ctaDefaults) {
    const ctas = kit.ctaDefaults as any;
    systemParts.push(`Preferred CTAs: ${ctas.primary || "Get Started"}, ${ctas.secondary || "Learn More"}.`);
  }

  systemParts.push("Always include a clear call-to-action.");

  return {
    system: systemParts.join(" "),
    examples: brain.examples || []
  };
}

/**
 * Records AI output for future learning
 */
export async function recordBrandOutput(
  userId: number,
  kind: string,
  inputJson: any,
  draft: string,
  accepted: boolean = false
) {
  try {
    const { brandOutputs } = await import("@shared/schema");
    return await db.insert(brandOutputs).values({
      userId,
      kind,
      inputJson,
      draft,
      accepted
    }).returning();
  } catch (error) {
    console.error("Error recording brand output:", error);
    throw error;
  }
}