import { eq } from "drizzle-orm";
import { db } from "./storage";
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
    const [profile, kit, preferences, examples] = await Promise.all([
      db.select().from(brandProfiles).where(eq(brandProfiles.userId, userId)).limit(1),
      db.select().from(brandKits).where(eq(brandKits.userId, userId)).limit(1),
      db.select().from(brandPreferences).where(eq(brandPreferences.userId, userId)).limit(1),
      db.select().from(brandExamples)
        .where(eq(brandExamples.userId, userId))
        .orderBy(brandExamples.createdAt)
        .limit(5)
    ]);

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
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const onboarding = await db.select().from(clientOnboarding).where(eq(clientOnboarding.userId, userId)).limit(1);
    
    const userData = user[0];
    const onboardingData = onboarding[0];

    // Create default brand profile from existing data
    const [profileResult] = await db.insert(brandProfiles).values({
      userId,
      tone: onboardingData?.brandVoice || "professional",
      locales: ["Ireland"], // Default for Irish businesses
      primaryOffer: onboardingData?.competitiveAdvantage || userData?.businessName,
      niche: onboardingData?.industry || userData?.businessType,
      targetPersonas: onboardingData ? { primary: onboardingData.targetAudience } : null,
      brandVoiceNotes: onboardingData?.additionalContext,
      competitivePosition: onboardingData?.competitiveAdvantage,
    }).returning();

    // Create default brand kit
    const [kitResult] = await db.insert(brandKits).values({
      userId,
      primaryColor: "#F5C72E", // Wasper gold
      secondaryColor: "#333132", // Wasper dark
      fontFamily: "Inter",
      ctaDefaults: {
        primary: "Get Started",
        secondary: "Learn More",
        urgent: "Book Now"
      }
    }).returning();

    // Create default preferences 
    const [preferencesResult] = await db.insert(brandPreferences).values({
      userId,
      addLocality: true, // Irish businesses
      includeTestimonials: true,
      emphasizeValue: true,
      focusOnBenefits: true,
    }).returning();

    return {
      profile: profileResult,
      kit: kitResult,
      preferences: preferencesResult,
      examples: []
    };
  } catch (error) {
    console.error("Error initializing brand workspace:", error);
    throw error;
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