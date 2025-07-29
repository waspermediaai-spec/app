import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Bot, Brain, Lightbulb, Target, Users, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface AIQuestion {
  id: string;
  question: string;
  type: 'text' | 'textarea' | 'select' | 'multi-select';
  options?: string[];
  required: boolean;
  aiContext?: string;
  followUpTrigger?: string;
  disableAISuggestions?: boolean;
  dynamicOptions?: boolean;
  conditional?: {
    dependsOn: string;
    showIf: string;
  };
}

interface AIQuestionnaireProps {
  onComplete: (profile: any) => void;
  onClose: () => void;
}

export const AIQuestionnaire = ({ onComplete, onClose }: AIQuestionnaireProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [questions, setQuestions] = useState<AIQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiSuggestions, setAISuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const [industryValidation, setIndustryValidation] = useState<{
    isValid: boolean;
    suggestions?: string[];
    clarificationMessage?: string;
    standardizedIndustry?: string;
  } | null>(null);
  const [showIndustryValidation, setShowIndustryValidation] = useState(false);
  const [locationValidation, setLocationValidation] = useState<{
    isValid: boolean;
    suggestions?: string[];
    clarificationMessage?: string;
    standardizedLocation?: string;
  } | null>(null);
  const [showLocationValidation, setShowLocationValidation] = useState(false);
  const { toast } = useToast();

  // Function to validate industry input
  const validateIndustry = async (industryInput: string) => {
    try {
      const response = await fetch('/api/ai/validate-industry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industryInput })
      });

      const validation = await response.json();
      setIndustryValidation(validation);
      
      if (!validation.isValid && validation.suggestions) {
        setShowIndustryValidation(true);
      } else if (validation.isValid && validation.standardizedIndustry) {
        // Auto-update the answer with standardized industry
        setAnswers(prev => ({ ...prev, industry: validation.standardizedIndustry }));
        setShowIndustryValidation(false);
        // Update dynamic options since industry is now validated
        updateDynamicOptions(validation.standardizedIndustry);
      }
      
      return validation;
    } catch (error) {
      console.error('Error validating industry:', error);
      return { isValid: true }; // Graceful fallback
    }
  };

  // Function to validate location input - CRITICAL for geographic marketing accuracy
  const validateLocation = async (locationInput: string) => {
    try {
      const response = await fetch('/api/ai/validate-location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locationInput })
      });

      const validation = await response.json();
      setLocationValidation(validation);
      
      if (!validation.isValid && validation.suggestions) {
        setShowLocationValidation(true);
      } else if (validation.isValid && validation.standardizedLocation) {
        // Auto-update the answer with standardized location
        setAnswers(prev => ({ ...prev, businessLocation: validation.standardizedLocation }));
        setShowLocationValidation(false);
      }
      
      return validation;
    } catch (error) {
      console.error('Error validating location:', error);
      return { isValid: true }; // Graceful fallback
    }
  };

  // AI-powered function to generate dynamic target audience options
  const generateDynamicTargetAudience = async (industry: string): Promise<string[]> => {
    try {
      const response = await fetch('/api/ai/generate-target-audience', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industry })
      });

      if (!response.ok) {
        throw new Error('Failed to generate target audience options');
      }

      const data = await response.json();
      
      if (data.success && data.targetAudience && Array.isArray(data.targetAudience)) {
        return data.targetAudience;
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Error generating dynamic target audience:', error);
      
      // Fallback to generic options if AI fails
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
  };

  // Initial base questions that every business needs
  const baseQuestions: AIQuestion[] = [
    {
      id: 'businessName',
      question: "What's the name of your business?",
      type: 'text',
      required: true,
      aiContext: 'business_identification'
    },
    {
      id: 'industry',
      question: "What industry are you in?",
      type: 'text',
      required: true,
      aiContext: 'industry_classification',
      followUpTrigger: 'industry_specific_questions'
    },
    {
      id: 'businessStage',
      question: "What stage is your business currently in?",
      type: 'select',
      options: ['Just starting (idea stage)', 'Early startup (0-1 years)', 'Growing business (1-5 years)', 'Established business (5+ years)', 'Large enterprise'],
      required: true,
      aiContext: 'business_maturity',
      followUpTrigger: 'stage_specific_questions'
    }
  ];

  useEffect(() => {
    // Complete professional questionnaire with all 25 meaningful questions
    const comprehensiveQuestions: AIQuestion[] = [
      {
        id: 'primaryGoal',
        question: 'What are your main business goals for the next 12 months? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Increase revenue and sales',
          'Build brand awareness',
          'Improve customer retention',
          'Expand to new markets',
          'Launch new products/services',
          'Improve online presence',
          'Generate more leads',
          'Reduce customer acquisition costs',
          'Build customer loyalty',
          'Increase market share'
        ],
        required: true,
        aiContext: 'business_objectives'
      },
      {
        id: 'targetAudience',
        question: 'Who is your primary target audience? (Select all that apply)',
        type: 'multi-select',
        options: [
          // Default generic options - will be replaced with industry-specific options when industry is selected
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
        ],
        required: true,
        aiContext: 'customer_profiling',
        dynamicOptions: true
      },
      {
        id: 'uniqueValue',
        question: 'What makes your business unique compared to competitors? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Lower prices/better value',
          'Higher quality products/services',
          'Exceptional customer service',
          'Innovative technology or features',
          'Local/community focus',
          'Faster delivery or response times',
          'More personalized service',
          'Expertise and specialization',
          'Sustainable/eco-friendly practices',
          'Established reputation and trust',
          'Wider product/service selection',
          'Better customer experience'
        ],
        required: true,
        aiContext: 'competitive_advantage'
      },
      {
        id: 'currentMarketing',
        question: 'What marketing channels are you currently using? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Social media (Facebook, Instagram, LinkedIn)',
          'Google Ads (Search, Display)',
          'Email marketing',
          'Content marketing (Blog, SEO)',
          'Referral programs',
          'Traditional advertising (Radio, Print)',
          'Events and networking',
          'Direct sales outreach',
          'Partnerships and collaborations',
          'Influencer marketing',
          'Video marketing (YouTube, TikTok)',
          'None currently'
        ],
        required: true,
        aiContext: 'marketing_channels'
      },
      {
        id: 'paidAdsSpend',
        question: 'What is your approximate monthly paid ads spend?',
        type: 'select',
        options: ['No paid ads currently', 'Under €500', '€500 - €2,000', '€2,000 - €5,000', '€5,000 - €10,000', '€10,000 - €25,000', 'Over €25,000', 'I want to specify exact amount'],
        required: true,
        aiContext: 'paid_ads_budget_planning'
      },
      {
        id: 'customPaidAdsSpend',
        question: 'Please enter your exact monthly paid ads spend',
        type: 'text',
        required: true,
        aiContext: 'custom_paid_ads_budget',
        conditional: { dependsOn: 'paidAdsSpend', showIf: 'I want to specify exact amount' }
      },
      {
        id: 'biggestChallenge',
        question: 'What are your biggest marketing challenges right now? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Limited marketing budget',
          'Not enough time for marketing',
          'Difficulty generating leads',
          'Low conversion rates',
          'Building brand awareness',
          'Understanding target audience',
          'Creating engaging content',
          'Measuring marketing ROI',
          'Competing with larger businesses',
          'Keeping up with digital trends',
          'Managing multiple marketing channels',
          'Finding the right marketing team'
        ],
        required: true,
        aiContext: 'pain_points'
      },
      {
        id: 'salesProcess',
        question: 'How do customers typically find and purchase from you? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Online search (Google)',
          'Social media discovery',
          'Word of mouth referrals',
          'Direct website visits',
          'Email marketing campaigns',
          'Online marketplace (Amazon, eBay)',
          'Physical store visits',
          'Trade shows and events',
          'Cold outreach (calls, emails)',
          'Partner referrals',
          'Online reviews and directories',
          'Traditional advertising'
        ],
        required: true,
        aiContext: 'sales_funnel'
      },
      {
        id: 'businessLocation',
        question: 'Where is your business located? (City, country)',
        type: 'text',
        required: true,
        aiContext: 'geographic_targeting'
      },
      {
        id: 'teamSize',
        question: 'How many people work in your business?',
        type: 'select',
        options: ['Just me (solopreneur)', '2-5 employees', '6-25 employees', '26-100 employees', 'Over 100 employees'],
        required: true,
        aiContext: 'business_scale'
      },
      {
        id: 'currentRevenue',
        question: 'What is your approximate annual revenue?',
        type: 'select',
        options: ['Under €50k', '€50k - €250k', '€250k - €1M', '€1M - €5M', 'Over €5M'],
        required: true,
        aiContext: 'revenue_scale'
      },
      {
        id: 'preferredMarketingChannels',
        question: 'Which marketing channels would you like to explore or improve? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Social media marketing',
          'Search engine optimization (SEO)',
          'Pay-per-click advertising (Google Ads)',
          'Email marketing automation',
          'Content marketing and blogging',
          'Video marketing',
          'Influencer partnerships',
          'Podcast advertising',
          'Local community marketing',
          'Trade shows and events',
          'Direct mail campaigns',
          'Affiliate marketing'
        ],
        required: true,
        aiContext: 'future_marketing_preferences'
      },
      {
        id: 'contentTypes',
        question: 'What types of content does your audience engage with most? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Educational blog posts',
          'How-to videos and tutorials',
          'Behind-the-scenes content',
          'Customer success stories',
          'Industry news and trends',
          'Product demonstrations',
          'Live streams and webinars',
          'Infographics and visual content',
          'Podcasts and audio content',
          'User-generated content',
          'Interactive polls and quizzes',
          'Case studies and research'
        ],
        required: true,
        aiContext: 'content_strategy'
      },
      {
        id: 'competitorAdvantages',
        question: 'What advantages do your main competitors have? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Larger marketing budget',
          'Better brand recognition',
          'More established customer base',
          'Lower prices',
          'Better location or distribution',
          'More advanced technology',
          'Stronger online presence',
          'Better customer service',
          'More product variety',
          'Faster delivery/service',
          'Better partnerships',
          'More experienced team'
        ],
        required: true,
        aiContext: 'competitive_analysis'
      },
      {
        id: 'customerAcquisitionChannels',
        question: 'How do customers typically find your business? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Google search (organic)',
          'Social media discovery',
          'Word of mouth referrals',
          'Paid advertising (Google, Facebook)',
          'Direct website visits',
          'Email marketing',
          'Local directories',
          'Industry partnerships',
          'Trade shows or events',
          'Content marketing (blogs, videos)',
          'Influencer recommendations',
          'Traditional advertising (radio, print)'
        ],
        required: true,
        aiContext: 'customer_acquisition'
      },
      {
        id: 'brandVoice',
        question: 'How would you describe your brand personality? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Professional and authoritative',
          'Friendly and approachable',
          'Innovation-focused and cutting-edge',
          'Trustworthy and reliable',
          'Fun and energetic',
          'Premium and luxurious',
          'Down-to-earth and authentic',
          'Expert and knowledgeable',
          'Community-focused and caring',
          'Bold and disruptive',
          'Traditional and established',
          'Creative and artistic'
        ],
        required: true,
        aiContext: 'brand_positioning'
      },
      {
        id: 'customerPainPoints',
        question: 'What problems does your business solve for customers? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Save time and increase efficiency',
          'Reduce costs and expenses',
          'Improve quality of life',
          'Provide expert knowledge/guidance',
          'Solve technical problems',
          'Increase convenience',
          'Enhance safety and security',
          'Build better relationships',
          'Achieve personal/business goals',
          'Access specialized services',
          'Simplify complex processes',
          'Provide peace of mind'
        ],
        required: true,
        aiContext: 'value_proposition'
      },
      {
        id: 'keyPerformanceIndicators',
        question: 'What marketing metrics are most important to you? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Website traffic growth',
          'Lead generation volume',
          'Conversion rate improvement',
          'Return on ad spend (ROAS)',
          'Brand awareness metrics',
          'Social media engagement',
          'Email open and click rates',
          'Customer lifetime value',
          'Cost per acquisition',
          'Revenue attribution',
          'Market share growth',
          'Customer satisfaction scores'
        ],
        required: true,
        aiContext: 'success_metrics'
      },
      {
        id: 'competitorNames',
        question: 'Who are your top 3 main competitors? (Optional - helps create better strategies)',
        type: 'textarea',
        required: false,
        aiContext: 'competitor_identification',
        disableAISuggestions: true // This question needs specific business knowledge, not AI guessing
      },
      {
        id: 'businessSeasonality',
        question: 'Does your business have seasonal patterns? (Select all that apply)',
        type: 'multi-select',
        options: [
          'Strong during holidays (Christmas, Easter)',
          'Summer seasonal business',
          'Back-to-school season important',
          'Tax season relevant',
          'Wedding season focused',
          'Tourist season dependent',
          'Weather-dependent business',
          'Academic year aligned',
          'Quarterly business cycles',
          'End-of-year buying patterns',
          'No significant seasonality',
          'Year-round consistent demand'
        ],
        required: true,
        aiContext: 'seasonal_planning'
      },
      {
        id: 'digitalMaturity',
        question: 'How would you rate your current digital marketing maturity?',
        type: 'select',
        options: [
          'Beginner - Just getting started with digital',
          'Basic - Have website and social media',
          'Intermediate - Running some digital campaigns',
          'Advanced - Sophisticated digital strategy',
          'Expert - Leading digital innovation'
        ],
        required: true,
        aiContext: 'digital_readiness'
      },
      {
        id: 'priorityTimeframe',
        question: 'What is your priority timeframe for seeing marketing results?',
        type: 'select',
        options: [
          'Immediate results (1-3 months)',
          'Short-term growth (3-6 months)',
          'Medium-term building (6-12 months)',
          'Long-term brand building (1-2 years)',
          'Sustainable long-term strategy (2+ years)'
        ],
        required: true,
        aiContext: 'timeline_expectations'
      },
      {
        id: 'additionalNotes',
        question: 'Additional Notes - Is there anything else about your business or marketing goals that would help us create a better plan for you?',
        type: 'textarea',
        required: false,
        aiContext: 'additional_insights',
        disableAISuggestions: true // Let users provide their own thoughts without AI interference
      }
    ];

    // Combine all questions and set initial state
    const allQuestions = [...baseQuestions, ...comprehensiveQuestions];
    setQuestions(allQuestions);
  }, []);

  // Generate AI-powered suggestions based on current context
  const generateAISuggestions = async (questionId: string, currentAnswer: string, allAnswers: Record<string, any>) => {
    if (!currentAnswer || currentAnswer.length < 3) return;
    
    // Check if AI suggestions are disabled for this question
    const currentQuestion = questions.find(q => q.id === questionId);
    if (currentQuestion?.disableAISuggestions) {
      return; // Skip AI suggestions for questions that need specific business knowledge
    }
    
    setLoadingSuggestions(true);
    try {
      const response = await fetch('/api/ai/intelligent-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId,
          currentAnswer,
          businessContext: allAnswers,
          questionType: questions[currentQuestionIndex]?.type
        })
      });

      if (response.ok) {
        const data = await response.json();
        setAISuggestions(data.suggestions || []);
      }
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  // Generate follow-up questions based on previous answers
  const generateFollowUpQuestions = async (trigger: string, answers: Record<string, any>) => {
    setLoading(true);
    try {
      const response = await fetch('/api/ai/generate-follow-up-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trigger,
          answers,
          currentQuestions: questions.map(q => q.id)
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.questions && data.questions.length > 0) {
          // Validate AI-generated questions before adding them
          const validQuestions = data.questions.filter((q: any) => 
            q && q.id && q.question && q.type && 
            typeof q.question === 'string' && q.question.trim().length > 0
          );
          
          if (validQuestions.length > 0) {
            console.log('Adding valid AI questions:', validQuestions.length);
            setQuestions(prev => [...prev, ...validQuestions]);
          } else {
            console.warn('No valid AI questions to add');
          }
        }
      }
    } catch (error) {
      console.error('Error generating follow-up questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (value: any) => {
    const questionId = visibleQuestions[currentQuestionIndex]?.id;
    if (!questionId) return;

    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    // Special handling for industry field - validate and update dynamic options
    if (questionId === 'industry' && typeof value === 'string' && value.length > 2) {
      // Clear any existing validation when user starts typing again
      setShowIndustryValidation(false);
      setIndustryValidation(null);
      
      // Debounced industry validation
      setTimeout(async () => {
        if (answers[questionId] === value) { // Only validate if value hasn't changed
          const validation = await validateIndustry(value);
          if (validation.isValid && validation.standardizedIndustry) {
            // Industry is validated - update dynamic options for dependent questions
            updateDynamicOptions(validation.standardizedIndustry);
          }
        }
      }, 1500); // Wait 1.5 seconds after user stops typing
    }

    // Special handling for location field - validate as user types
    if (questionId === 'businessLocation' && typeof value === 'string' && value.length > 2) {
      // Clear any existing validation when user starts typing again
      setShowLocationValidation(false);
      setLocationValidation(null);
      
      // Debounced location validation
      setTimeout(() => {
        if (answers[questionId] === value) { // Only validate if value hasn't changed
          validateLocation(value);
        }
      }, 1500); // Wait 1.5 seconds after user stops typing
    }

    // Don't generate AI suggestions for obvious personal/business identification questions, numeric inputs, or multi-select
    const noSuggestionsFields = ['businessName', 'businessLocation', 'industry', 'customPaidAdsSpend'];
    const shouldGenerateSuggestions = !noSuggestionsFields.includes(questionId) && 
                                     visibleQuestions[currentQuestionIndex]?.type !== 'multi-select' &&
                                     visibleQuestions[currentQuestionIndex]?.type !== 'select';

    // Generate AI suggestions for text inputs (except for obvious identification fields)
    if (shouldGenerateSuggestions && (visibleQuestions[currentQuestionIndex]?.type === 'text' || visibleQuestions[currentQuestionIndex]?.type === 'textarea')) {
      generateAISuggestions(questionId, value, newAnswers);
    } else {
      // Clear any existing suggestions for identification fields or select fields
      setAISuggestions([]);
    }
  };

  // Update dynamic options based on industry selection - now handled by AI generation
  const updateDynamicOptions = async (industry: string) => {
    if (industry) {
      setIsGeneratingAudience(true);
      try {
        const dynamicOptions = await generateDynamicTargetAudience(industry);
        setAiGeneratedAudience(dynamicOptions);
      } catch (error) {
        console.error('Failed to generate AI target audience in updateDynamicOptions:', error);
      } finally {
        setIsGeneratingAudience(false);
      }
    }
  };

  const handleNext = async () => {
    const currentQuestion = visibleQuestions[currentQuestionIndex];
    const currentAnswer = answers[currentQuestion?.id];

    // Validate required fields - handle different answer types
    const isAnswerEmpty = () => {
      if (!currentAnswer) return true;
      if (Array.isArray(currentAnswer)) return currentAnswer.length === 0;
      if (typeof currentAnswer === 'string') return currentAnswer.trim() === '';
      return false;
    };

    if (currentQuestion?.required && isAnswerEmpty()) {
      toast({
        title: 'Answer Required',
        description: 'Please provide an answer before continuing.',
        variant: 'destructive'
      });
      return;
    }

    // CRITICAL: Industry validation before proceeding
    if (currentQuestion?.id === 'industry' && currentAnswer) {
      const validation = await validateIndustry(currentAnswer);
      
      if (!validation.isValid) {
        // Show industry clarification options - don't proceed to next question
        toast({
          title: 'Industry Clarification Needed',
          description: 'Please select the correct industry from the suggestions below.',
          variant: 'destructive'
        });
        return; // Stop here until industry is clarified
      }
    }

    // CRITICAL: Location validation before proceeding - prevents strategy misdirection
    if (currentQuestion?.id === 'businessLocation' && currentAnswer) {
      const validation = await validateLocation(currentAnswer);
      
      if (!validation.isValid) {
        // Show location clarification options - don't proceed to next question
        toast({
          title: 'Location Clarification Needed',
          description: 'Please select the correct location from the suggestions below to ensure accurate marketing strategy.',
          variant: 'destructive'
        });
        return; // Stop here until location is clarified
      }
    }

    // All questions are now pre-defined and meaningful - no dynamic generation needed

    // Generate follow-up questions if this question has a trigger
    if (currentQuestion?.followUpTrigger && currentAnswer) {
      await generateFollowUpQuestions(currentQuestion.followUpTrigger, answers);
    }

    // Move to next question or complete
    if (currentQuestionIndex < visibleQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setAISuggestions([]); // Clear suggestions for new question
    } else {
      completeQuestionnaire();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setAISuggestions([]);
    }
  };

  const completeQuestionnaire = async () => {
    try {
      setLoading(true);
      
      // Create comprehensive business profile from answers
      const businessProfile = {
        businessName: answers.businessName,
        industry: answers.industry,
        businessStage: answers.businessStage,
        primaryGoal: answers.primaryGoal,
        targetAudience: answers.targetAudience,
        uniqueValue: answers.uniqueValue,
        currentMarketing: answers.currentMarketing,
        marketingBudget: answers.marketingBudget,
        biggestChallenge: answers.biggestChallenge,
        salesProcess: answers.salesProcess,
        businessLocation: answers.businessLocation,
        teamSize: answers.teamSize,
        currentRevenue: answers.currentRevenue,
        completedAt: new Date().toISOString(),
        aiGenerated: true,
        fullAnswers: answers
      };

      // Save questionnaire completion to database
      const userId = 1; // For demo purposes, use user ID 1
      const questionnaireData = {
        answers,
        completedAt: new Date().toISOString(),
        totalQuestions: visibleQuestions.length,
        visibleQuestions: visibleQuestions.map(q => ({
          id: q.id,
          question: q.question,
          answer: answers[q.id]
        })),
        businessProfile
      };

      const response = await fetch('/api/questionnaire/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          questionnaireData
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save questionnaire');
      }

      const result = await response.json();
      console.log('Questionnaire completion saved:', result);

      // Close the modal immediately after successful completion
      onClose();
      
      onComplete(businessProfile);
      
      // Show different success message based on whether marketing plan was auto-generated
      if (result.marketingPlanGenerated) {
        toast({
          title: 'AI Discovery Complete!',
          description: `Your marketing plan has been automatically generated and is ready for review! Plan ID: ${result.marketingPlanId}`,
        });
      } else {
        toast({
          title: 'AI Discovery Complete!',
          description: 'Your intelligent business profile has been saved. Generating your personalized marketing strategy...',
        });
      }
    } catch (error) {
      console.error('Error completing questionnaire:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save questionnaire completion. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  // State for storing AI-generated target audience options
  const [aiGeneratedAudience, setAiGeneratedAudience] = useState<string[]>([]);
  const [isGeneratingAudience, setIsGeneratingAudience] = useState(false);

  // Generate AI-powered target audience options when industry is confirmed
  useEffect(() => {
    const generateAudienceOptions = async () => {
      if (answers.industry && !isGeneratingAudience) {
        setIsGeneratingAudience(true);
        try {
          const dynamicOptions = await generateDynamicTargetAudience(answers.industry);
          setAiGeneratedAudience(dynamicOptions);
        } catch (error) {
          console.error('Failed to generate AI target audience:', error);
        } finally {
          setIsGeneratingAudience(false);
        }
      }
    };

    generateAudienceOptions();
  }, [answers.industry]);

  // Filter questions based on conditional logic and apply dynamic options
  const getVisibleQuestions = () => {
    return questions.filter(question => {
      if (!question.conditional) return true;
      
      const { dependsOn, showIf } = question.conditional;
      const dependentAnswer = answers[dependsOn];
      
      return dependentAnswer === showIf;
    }).map(question => {
      // Apply AI-generated industry-specific target audience options
      if (question.id === 'targetAudience' && question.dynamicOptions && aiGeneratedAudience.length > 0) {
        return {
          ...question,
          options: aiGeneratedAudience
        };
      }
      return question;
    });
  };

  const visibleQuestions = getVisibleQuestions();
  const currentQuestion = visibleQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / Math.max(visibleQuestions.length, 1)) * 100;

  // Debug logging for empty questions
  useEffect(() => {
    if (currentQuestion) {
      console.log(`Question ${currentQuestionIndex + 1}:`, {
        id: currentQuestion.id,
        question: currentQuestion.question,
        type: currentQuestion.type,
        hasOptions: currentQuestion.options ? currentQuestion.options.length > 0 : false,
        optionsLength: currentQuestion.options ? currentQuestion.options.length : 0
      });
      
      // Check if question has invalid structure
      if (!currentQuestion.question || currentQuestion.question.trim() === '') {
        console.error('EMPTY QUESTION DETECTED:', currentQuestion);
      }
    }
  }, [currentQuestionIndex, currentQuestion]);



  if (!currentQuestion) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-current border-t-transparent rounded-full mx-auto mb-4" />
          <p>Preparing your intelligent questionnaire...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Progress Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F5C72E' }}>
                <Brain className="w-5 h-5" style={{ color: '#333132' }} />
              </div>
              <div>
                <CardTitle className="text-lg">AI-Powered Business Discovery</CardTitle>
                <p className="text-sm text-gray-600">
                  Question {currentQuestionIndex + 1} of {visibleQuestions.length}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <Bot className="w-3 h-3 mr-1" />
              AI Enhanced
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="w-full h-2" />
          </div>
        </CardHeader>
      </Card>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-gray-900">
            {currentQuestion.question}
          </CardTitle>
          {currentQuestion.aiContext && !['businessName', 'businessLocation', 'industry', 'customPaidAdsSpend'].includes(currentQuestion.id) && (
            <div className="flex items-center gap-2 text-blue-600">
              <Lightbulb className="w-4 h-4" />
              <span className="text-sm">AI is analyzing your answer to provide intelligent suggestions</span>
            </div>
          )}
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Answer Input */}
          {currentQuestion.type === 'text' && (
            <div className="relative">
              {currentQuestion.id === 'customPaidAdsSpend' ? (
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">€</span>
                  <Input
                    placeholder="Enter amount (e.g., 1500)"
                    value={answers[currentQuestion.id] || ''}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    className="w-full text-lg pl-8"
                    type="number"
                    min="0"
                    step="50"
                  />
                </div>
              ) : (
                <Input
                  placeholder="Type your answer..."
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  className="w-full text-lg"
                />
              )}
            </div>
          )}

          {currentQuestion.type === 'textarea' && (
            <Textarea
              placeholder="Provide detailed information..."
              value={answers[currentQuestion.id] || ''}
              onChange={(e) => handleAnswerChange(e.target.value)}
              className="w-full min-h-[100px] text-lg"
            />
          )}

          {currentQuestion.type === 'select' && (
            <div className="grid gap-2">
              {currentQuestion.options?.map((option, index) => (
                <Button
                  key={index}
                  variant={answers[currentQuestion.id] === option ? "default" : "outline"}
                  onClick={() => handleAnswerChange(option)}
                  className="w-full text-left justify-start h-auto p-4"
                  style={answers[currentQuestion.id] === option ? { backgroundColor: '#F5C72E', color: '#333132' } : {}}
                >
                  <div className="flex items-center gap-3">
                    {answers[currentQuestion.id] === option && <CheckCircle2 className="w-4 h-4" />}
                    <span>{option}</span>
                  </div>
                </Button>
              ))}
            </div>
          )}

          {currentQuestion.type === 'multi-select' && (
            <div className="grid gap-2">
              {(currentQuestion.id === 'targetAudience' && isGeneratingAudience) || currentQuestion.options?.length === 0 ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                  <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
                  <p className="text-blue-700 font-medium">
                    {currentQuestion.id === 'targetAudience' 
                      ? `🤖 Grok AI is analyzing "${answers.industry}" industry...` 
                      : 'Generating intelligent options based on your industry...'
                    }
                  </p>
                  <p className="text-blue-600 text-sm mt-1">Creating personalized target audience options</p>
                </div>
              ) : (
                currentQuestion.options?.map((option, index) => {
                  const currentAnswers = answers[currentQuestion.id] || [];
                  const isSelected = currentAnswers.includes(option);
                  
                  return (
                    <Button
                      key={index}
                      variant={isSelected ? "default" : "outline"}
                      onClick={() => {
                        const current = answers[currentQuestion.id] || [];
                        const updated = isSelected 
                          ? current.filter((item: string) => item !== option)
                          : [...current, option];
                        handleAnswerChange(updated);
                      }}
                      className="w-full text-left justify-start h-auto p-4"
                      style={isSelected ? { backgroundColor: '#F5C72E', color: '#333132' } : {}}
                    >
                      <div className="flex items-center gap-3">
                        {isSelected && <CheckCircle2 className="w-4 h-4" />}
                        <span>{option}</span>
                      </div>
                    </Button>
                  );
                })
              )}
              {(currentQuestion.options?.length || 0) > 0 && (
                <div className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                  <Target className="w-3 h-3" />
                  Select multiple options to create a comprehensive marketing strategy
                </div>
              )}
            </div>
          )}

          {/* AI Suggestions */}
          {aiSuggestions.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Bot className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">AI Suggestions</span>
              </div>
              <div className="grid gap-2">
                {aiSuggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAnswerChange(suggestion)}
                    className="text-left justify-start text-blue-700 hover:bg-blue-100"
                  >
                    <Target className="w-3 h-3 mr-2" />
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {loadingSuggestions && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                <span className="text-sm text-blue-700">AI is analyzing your answer...</span>
              </div>
            </div>
          )}



          {/* Industry Clarification UI */}
          {showIndustryValidation && industryValidation && !industryValidation.isValid && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-red-600 text-sm font-bold">!</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-red-800 font-medium mb-2">Industry Clarification Required</h4>
                  <p className="text-red-700 text-sm mb-3">
                    {industryValidation.clarificationMessage || "We need to clarify your industry to provide accurate marketing strategies."}
                  </p>
                  <div className="grid gap-2">
                    {industryValidation.suggestions?.map((suggestion, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        onClick={() => {
                          setAnswers(prev => ({ ...prev, industry: suggestion }));
                          setShowIndustryValidation(false);
                          setIndustryValidation(null);
                          // Update dynamic options when user selects from suggestions
                          updateDynamicOptions(suggestion);
                          toast({
                            title: 'Industry Confirmed',
                            description: `Selected: ${suggestion}`,
                          });
                        }}
                        className="w-full text-left justify-start p-3 border-red-200 hover:border-red-300 hover:bg-red-50"
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                  <div className="mt-3 pt-2 border-t border-red-200">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowIndustryValidation(false);
                        setIndustryValidation(null);
                      }}
                      className="text-red-600 hover:text-red-700"
                    >
                      Let me retype the industry
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Location Validation UI - CRITICAL for geographic marketing accuracy */}
          {showLocationValidation && locationValidation && !locationValidation.isValid && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mt-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 text-sm font-bold">📍</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-orange-800 font-medium mb-2">Location Clarification Required</h4>
                  <p className="text-orange-700 text-sm mb-3">
                    {locationValidation.clarificationMessage || "We need to clarify your business location to provide accurate geographic marketing strategies."}
                  </p>
                  <div className="grid gap-2">
                    {locationValidation.suggestions?.map((suggestion, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        onClick={() => {
                          setAnswers(prev => ({ ...prev, businessLocation: suggestion }));
                          setShowLocationValidation(false);
                          setLocationValidation(null);
                          toast({
                            title: 'Location Confirmed',
                            description: `Selected: ${suggestion}`,
                          });
                        }}
                        className="w-full text-left justify-start p-3 border-orange-200 hover:border-orange-300 hover:bg-orange-50"
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                  <div className="mt-3 pt-2 border-t border-orange-200">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowLocationValidation(false);
                        setLocationValidation(null);
                      }}
                      className="text-orange-600 hover:text-orange-700"
                    >
                      Let me retype the location
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation - Always visible with proper spacing */}
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-2 min-w-[100px]"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </Button>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                className="min-w-[80px]"
              >
                Cancel
              </Button>
              
              <Button
                onClick={handleNext}
                disabled={loading}
                style={{ backgroundColor: '#F5C72E', color: '#333132' }}
                className="flex items-center gap-2 min-w-[120px] hover:opacity-90"
              >
                {loading ? (
                  <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                ) : currentQuestionIndex === visibleQuestions.length - 1 ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Finish
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIQuestionnaire;