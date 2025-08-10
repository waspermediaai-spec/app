import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export interface BrandProfile {
  id: number;
  userId: number;
  tone: string | null;
  dos: string[] | null;
  donts: string[] | null;
  locales: string[];
  primaryOffer: string | null;
  niche: string | null;
  targetPersonas: any;
  brandVoiceNotes: string | null;
  competitivePosition: string | null;
  updatedAt: Date;
  createdAt: Date;
}

export interface BrandKit {
  id: number;
  userId: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string | null;
  fontFamily: string;
  secondaryFont: string | null;
  logoUrl: string | null;
  logoVariantUrls: any;
  watermarkUrl: string | null;
  ctaDefaults: any;
  templatePreferences: any;
  updatedAt: Date;
  createdAt: Date;
}

export interface BrandPreferences {
  id: number;
  userId: number;
  lessFormal: boolean;
  useEmoji: boolean;
  strongerCta: boolean;
  addLocality: boolean;
  includeTestimonials: boolean;
  emphasizeValue: boolean;
  useUrgency: boolean;
  preferVideoContent: boolean;
  focusOnBenefits: boolean;
  updatedAt: Date;
  createdAt: Date;
}

export interface BrandExample {
  id: number;
  userId: number;
  kind: string;
  label: string;
  content: string;
  tags: string[] | null;
  performance: any;
  isApproved: boolean;
  approvedBy: string | null;
  createdAt: Date;
}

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
 * Hook to fetch and manage brand brain data for a user
 */
export function useBrandBrain(userId: number) {
  const queryClient = useQueryClient();

  const {
    data: brain,
    isLoading,
    error,
    refetch
  } = useQuery<{ success: boolean; brain: BrandBrain }>({
    queryKey: ['brand-brain', userId],
    queryFn: async () => {
      const response = await fetch(`/api/brand/brain/${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch brand brain');
      }
      return response.json();
    },
    enabled: !!userId,
  });

  const updateProfile = useMutation({
    mutationFn: async (profileData: Partial<BrandProfile>) => {
      const response = await fetch(`/api/brand/profile/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      if (!response.ok) throw new Error('Failed to update profile');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-brain', userId] });
    },
  });

  const updateKit = useMutation({
    mutationFn: async (kitData: Partial<BrandKit>) => {
      const response = await fetch(`/api/brand/kit/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(kitData),
      });
      if (!response.ok) throw new Error('Failed to update kit');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-brain', userId] });
    },
  });

  const updatePreferences = useMutation({
    mutationFn: async (preferencesData: Partial<BrandPreferences>) => {
      const response = await fetch(`/api/brand/preferences/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(preferencesData),
      });
      if (!response.ok) throw new Error('Failed to update preferences');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-brain', userId] });
    },
  });

  const addExample = useMutation({
    mutationFn: async (exampleData: Partial<BrandExample>) => {
      const response = await fetch(`/api/brand/examples/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exampleData),
      });
      if (!response.ok) throw new Error('Failed to add example');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brand-brain', userId] });
    },
  });

  const recordOutput = useMutation({
    mutationFn: async (outputData: {
      kind: string;
      inputJson: any;
      draft: string;
      accepted?: boolean;
    }) => {
      const response = await fetch(`/api/brand/output/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(outputData),
      });
      if (!response.ok) throw new Error('Failed to record output');
      return response.json();
    },
  });

  return {
    brain: brain?.brain || null,
    isLoading,
    error,
    refetch,
    updateProfile,
    updateKit,
    updatePreferences,
    addExample,
    recordOutput,
  };
}

/**
 * Hook to get brand system prompt for AI interactions
 */
export function useBrandSystemPrompt(userId: number) {
  return useQuery<{ success: boolean; systemPrompt: BrandSystemPrompt }>({
    queryKey: ['brand-system-prompt', userId],
    queryFn: async () => {
      const response = await fetch(`/api/brand/system-prompt/${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch system prompt');
      }
      return response.json();
    },
    enabled: !!userId,
  });
}

/**
 * Utility function to build brand-aware AI prompts
 */
export function buildBrandPrompt(
  systemPrompt: BrandSystemPrompt,
  userMessage: string,
  context?: string
): Array<{ role: string; content: string }> {
  const messages = [
    { role: 'system', content: systemPrompt.system },
  ];

  // Add examples as few-shot learning
  systemPrompt.examples.forEach((example) => {
    messages.push({
      role: 'user',
      content: `Example ${example.kind}: Create content like this`,
    });
    messages.push({
      role: 'assistant',
      content: example.content,
    });
  });

  // Add context if provided
  if (context) {
    messages.push({
      role: 'user',
      content: `Context: ${context}`,
    });
  }

  // Add actual user message
  messages.push({
    role: 'user',
    content: userMessage,
  });

  return messages;
}