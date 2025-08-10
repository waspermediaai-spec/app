import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/layout/header';
import { auth } from '@/lib/supabase';
import { Target, Users, TrendingUp, Zap, ArrowRight, CheckCircle, Lightbulb, Sparkles, Globe, Rocket } from 'lucide-react';

export default function OnboardingPage() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const { toast } = useToast();

  // Get plan from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('plan') || 'essentials';

  const [formData, setFormData] = useState({
    company_name: '',
    businessType: '',
    industryFocus: '',
    subIndustry: '',
    businessModel: '',
    teamSize: '',
    targetAudience: '',
    currentChallenges: [] as string[],
    primaryGoals: [] as string[],
    marketingExperience: '',
    monthlyBudget: '',
    budgetAllocation: {
      description: ''
    },
    priorityChannels: [] as string[],
    successMetrics: [] as string[],
    timeline: '',
    currentRevenue: '',
    targetRevenue: '',
    geographicFocus: '',
    competitorAnalysis: '',
    existingMarketingChannels: [] as string[],
    currentPerformance: '',
    teamMarketingExpertise: '',
    additionalInfo: '',
    aiSuggestions: {} as Record<string, string[]>,
    // Impact plan specific fields
    currentKPIs: '',
    primaryCompetitors: '',
    competitiveAdvantage: '',
    marketChallenges: '',
    previousMarketing: '',
    brandVoice: '',
    contentTypes: [] as string[],
    additionalContext: ''
  });

  const totalSteps = plan === 'impact' ? 7 : 4;
  const progress = (currentStep / totalSteps) * 100;

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const { data: { user } } = await auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }
      setUser(user);
    } catch (error) {
      console.error('Error loading user:', error);
      navigate('/login');
    }
  };

  const handleCheckboxChange = (field: keyof typeof formData, value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked 
        ? [...(prev[field] as string[]), value]
        : (prev[field] as string[]).filter(item => item !== value)
    }));
  };

  const getAISuggestions = async (field: string) => {
    if (!formData.businessType || !formData.industryFocus) {
      toast({
        title: 'Information Needed',
        description: 'Please fill in business type and industry first for AI suggestions.',
        variant: 'destructive'
      });
      return;
    }

    setLoadingSuggestions(true);
    try {
      const response = await fetch('/api/ai/impact-onboarding-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          field,
          businessType: formData.businessType,
          industryFocus: formData.industryFocus,
          subIndustry: formData.subIndustry,
          businessModel: formData.businessModel,
          currentFormData: formData
        })
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({
          ...prev,
          aiSuggestions: {
            ...prev.aiSuggestions,
            [field]: data.suggestions
          }
        }));
      }
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      toast({
        title: 'Error',
        description: 'Failed to get AI suggestions. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const applySuggestion = (field: string, suggestion: string) => {
    if (Array.isArray(formData[field as keyof typeof formData])) {
      const currentArray = formData[field as keyof typeof formData] as string[];
      if (!currentArray.includes(suggestion)) {
        setFormData(prev => ({
          ...prev,
          [field]: [...currentArray, suggestion]
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: suggestion
      }));
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // Save onboarding data to user profile
      const onboardingData = {
        ...formData,
        completed_at: new Date().toISOString(),
        plan: plan
      };

      // Save to localStorage
      localStorage.setItem('user_profile', JSON.stringify(onboardingData));
      localStorage.setItem('onboarding_completed', 'true');

      // For Impact plans, generate preliminary AI marketing plan
      if (plan === 'impact') {
        toast({
          title: 'Generating Your AI Marketing Plan',
          description: 'Creating your personalized strategy with current AI trends and competitor analysis...',
        });

        try {
          const response = await fetch('/api/ai/generate-impact-marketing-plan', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              businessProfile: onboardingData,
              userId: user?.id
            }),
          });

          if (response.ok) {
            const planData = await response.json();
            
            // Store the preliminary plan
            localStorage.setItem('preliminary_marketing_plan', JSON.stringify(planData));
            
            toast({
              title: 'Marketing Plan Generated!',
              description: 'Your preliminary AI marketing plan has been created and sent for review.',
            });
          } else {
            throw new Error('Failed to generate marketing plan');
          }
        } catch (planError) {
          console.error('Error generating marketing plan:', planError);
          toast({
            title: 'Plan Generation Warning',
            description: 'Profile saved successfully, but marketing plan generation failed. You can generate it later from your dashboard.',
            variant: 'destructive',
          });
        }
      }

      toast({
        title: 'Profile Complete!',
        description: 'Your marketing profile has been created successfully.',
      });

      // Navigate to appropriate dashboard
      const dashboardPath = plan === 'impact' ? '/dashboard-impact' : 
                           plan === 'growth' ? '/dashboard-growth' : '/dashboard';
      navigate(dashboardPath);
      
    } catch (error: any) {
      console.error('Error completing onboarding:', error);
      toast({
        title: 'Error',
        description: 'Failed to save your profile. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Target className="w-12 h-12 text-wasper-gold mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-wasper-dark mb-2">Tell Us About Your Business</h2>
              <p className="text-gray-600">Help us understand your business so we can create the perfect marketing strategy</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="company_name">Company Name *</Label>
                <Input
                  id="company_name"
                  value={formData.company_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                  placeholder="Enter your company name"
                  className="mt-1"
                  required
                />
              </div>

              <div>
                <Label htmlFor="businessType">What type of business do you run?</Label>
                <Input
                  id="businessType"
                  value={formData.businessType}
                  onChange={(e) => setFormData(prev => ({ ...prev, businessType: e.target.value }))}
                  placeholder="e.g., Restaurant, E-commerce, Consulting"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="industryFocus">Industry/Market Focus</Label>
                <Input
                  id="industryFocus"
                  value={formData.industryFocus}
                  onChange={(e) => setFormData(prev => ({ ...prev, industryFocus: e.target.value }))}
                  placeholder="e.g., Health & Wellness, Technology, Local Services"
                  className="mt-1"
                />
              </div>

              {plan === 'impact' && (
                <>
                  <div>
                    <Label htmlFor="subIndustry">Specific Sub-Industry/Niche</Label>
                    <Input
                      id="subIndustry"
                      value={formData.subIndustry}
                      onChange={(e) => setFormData(prev => ({ ...prev, subIndustry: e.target.value }))}
                      placeholder="e.g., SaaS B2B, Organic Food Retail, Corporate Legal Services"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="businessModel">Business Model</Label>
                    <Input
                      id="businessModel"
                      value={formData.businessModel}
                      onChange={(e) => setFormData(prev => ({ ...prev, businessModel: e.target.value }))}
                      placeholder="e.g., B2B SaaS, B2C E-commerce, B2B2C Marketplace"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="currentRevenue">Current Annual Revenue Range</Label>
                    <RadioGroup
                      value={formData.currentRevenue}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, currentRevenue: value }))}
                      className="mt-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="under-500k" id="under-500k" />
                        <Label htmlFor="under-500k">Under €500K</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="500k-2m" id="500k-2m" />
                        <Label htmlFor="500k-2m">€500K - €2M</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="2m-10m" id="2m-10m" />
                        <Label htmlFor="2m-10m">€2M - €10M</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="10m-50m" id="10m-50m" />
                        <Label htmlFor="10m-50m">€10M - €50M</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="over-50m" id="over-50m" />
                        <Label htmlFor="over-50m">Over €50M</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </>
              )}

              <div>
                <Label>Team Size</Label>
                <RadioGroup
                  value={formData.teamSize}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, teamSize: value }))}
                  className="mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="solo" id="solo" />
                    <Label htmlFor="solo">Just me (Solo entrepreneur)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="small" id="small" />
                    <Label htmlFor="small">2-10 people</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="medium" id="medium" />
                    <Label htmlFor="medium">11-50 people</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="large" id="large" />
                    <Label htmlFor="large">50+ people</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <TrendingUp className="w-12 h-12 text-wasper-gold mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-wasper-dark mb-2">Your Marketing Goals</h2>
              <p className="text-gray-600">What are you hoping to achieve with your marketing efforts?</p>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <Label>What are your biggest marketing challenges? (Select all that apply)</Label>
                  {plan === 'impact' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => getAISuggestions('currentChallenges')}
                      disabled={loadingSuggestions}
                      className="text-blue-600 border-blue-200 hover:bg-blue-50"
                    >
                      <Lightbulb className="w-4 h-4 mr-1" />
                      AI Suggest
                    </Button>
                  )}
                </div>
                <div className="mt-2 space-y-2">
                  {(plan === 'impact' ? [
                    'Market saturation and high competition',
                    'Customer acquisition costs (CAC) too high',
                    'Difficulty scaling marketing operations',
                    'Poor marketing attribution and ROI measurement',
                    'Inconsistent brand messaging across channels',
                    'Limited marketing technology integration',
                    'Talent acquisition and team scaling challenges',
                    'International market expansion complexity'
                  ] : [
                    'Not enough time for marketing',
                    'Unsure what content to create',
                    'Low engagement on social media',
                    'Not generating enough leads',
                    'Difficulty measuring results',
                    'Limited marketing budget',
                    'No clear marketing strategy',
                  ]).map((challenge) => (
                    <div key={challenge} className="flex items-center space-x-2">
                      <Checkbox
                        id={challenge}
                        checked={formData.currentChallenges.includes(challenge)}
                        onCheckedChange={(checked) => 
                          handleCheckboxChange('currentChallenges', challenge, checked as boolean)
                        }
                      />
                      <Label htmlFor={challenge}>{challenge}</Label>
                    </div>
                  ))}
                </div>
                
                {plan === 'impact' && formData.aiSuggestions.currentChallenges && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-900 mb-2">AI Suggestions:</h4>
                    <div className="space-y-1">
                      {formData.aiSuggestions.currentChallenges.map((suggestion, index) => (
                        <Button
                          key={index}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => applySuggestion('currentChallenges', suggestion)}
                          className="h-auto p-2 text-left text-blue-700 hover:bg-blue-100 justify-start text-wrap"
                        >
                          <Sparkles className="w-3 h-3 mr-1 flex-shrink-0" />
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label>Primary business goals for the next {plan === 'impact' ? '12 months' : '6 months'} (Select all that apply)</Label>
                  {plan === 'impact' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => getAISuggestions('primaryGoals')}
                      disabled={loadingSuggestions}
                      className="text-green-600 border-green-200 hover:bg-green-50"
                    >
                      <Lightbulb className="w-4 h-4 mr-1" />
                      AI Suggest
                    </Button>
                  )}
                </div>
                <div className="mt-2 space-y-2">
                  {(plan === 'impact' ? [
                    'Scale revenue to next growth milestone',
                    'Establish market leadership position',
                    'Expand into new geographic markets',
                    'Launch strategic product lines',
                    'Build enterprise-level brand authority',
                    'Optimize customer lifetime value',
                    'Drive operational marketing efficiency',
                    'Develop competitive moats'
                  ] : [
                    'Increase brand awareness',
                    'Generate more leads',
                    'Boost sales/revenue',
                    'Improve customer retention',
                    'Expand to new markets',
                    'Launch new products/services',
                    'Build stronger online presence',
                  ]).map((goal) => (
                    <div key={goal} className="flex items-center space-x-2">
                      <Checkbox
                        id={goal}
                        checked={formData.primaryGoals.includes(goal)}
                        onCheckedChange={(checked) => 
                          handleCheckboxChange('primaryGoals', goal, checked as boolean)
                        }
                      />
                      <Label htmlFor={goal}>{goal}</Label>
                    </div>
                  ))}
                </div>
                
                {plan === 'impact' && formData.aiSuggestions.primaryGoals && (
                  <div className="mt-3 p-3 bg-green-50 rounded-lg">
                    <h4 className="text-sm font-medium text-green-900 mb-2">AI Suggestions:</h4>
                    <div className="space-y-1">
                      {formData.aiSuggestions.primaryGoals.map((suggestion, index) => (
                        <Button
                          key={index}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => applySuggestion('primaryGoals', suggestion)}
                          className="h-auto p-2 text-left text-green-700 hover:bg-green-100 justify-start text-wrap"
                        >
                          <Sparkles className="w-3 h-3 mr-1 flex-shrink-0" />
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Users className="w-12 h-12 text-wasper-gold mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-wasper-dark mb-2">Budget & Resource Planning</h2>
              <p className="text-gray-600">Help us understand your marketing investment and resource allocation</p>
            </div>

            <div className="space-y-4">
              {/* AI-Powered Budget Discovery */}
              <div>
                <div className="flex items-center justify-between">
                  <Label>Target Audience Discovery</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => getAISuggestions('targetAudience')}
                    disabled={loadingSuggestions}
                    className="text-purple-600 border-purple-200 hover:bg-purple-50"
                  >
                    <Lightbulb className="w-4 h-4 mr-1" />
                    AI Help Me Discover
                  </Button>
                </div>
                <Textarea
                  placeholder="Describe your ideal customers (age, income, pain points, where they spend time online, etc.)"
                  value={formData.targetAudience || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, targetAudience: e.target.value }))}
                  className="mt-2 min-h-[100px]"
                />
                
                {formData.aiSuggestions.targetAudience && (
                  <div className="mt-3 p-3 bg-purple-50 rounded-lg">
                    <h4 className="text-sm font-medium text-purple-900 mb-2">AI Questions to Help You:</h4>
                    <div className="space-y-1">
                      {formData.aiSuggestions.targetAudience.map((suggestion, index) => (
                        <div key={index} className="text-sm text-purple-700 p-2 bg-white rounded border border-purple-200">
                          <Sparkles className="w-3 h-3 inline mr-1" />
                          {suggestion}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AI-Powered Budget Selection */}
              <div>
                <div className="flex items-center justify-between">
                  <Label>Monthly Marketing Budget (Be Specific)</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => getAISuggestions('monthlyBudget')}
                    disabled={loadingSuggestions}
                    className="text-orange-600 border-orange-200 hover:bg-orange-50"
                  >
                    <Lightbulb className="w-4 h-4 mr-1" />
                    Show Budget Impact
                  </Button>
                </div>
                <Input
                  type="number"
                  placeholder="Enter exact monthly budget (e.g., 1200)"
                  value={formData.monthlyBudget?.replace(/[€,]/g, '') || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData(prev => ({ ...prev, monthlyBudget: value ? `€${value}` : '' }));
                  }}
                  className="mt-2"
                />
                
                {formData.aiSuggestions.monthlyBudget && (
                  <div className="mt-3 p-3 bg-orange-50 rounded-lg">
                    <h4 className="text-sm font-medium text-orange-900 mb-2">AI Budget Analysis:</h4>
                    <div className="space-y-2">
                      {formData.aiSuggestions.monthlyBudget.map((suggestion, index) => (
                        <div key={index} className="text-sm text-orange-700 p-3 bg-white rounded border border-orange-200">
                          <strong className="block">{suggestion.split(':')[0]}</strong>
                          <span>{suggestion.split(':').slice(1).join(':')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AI-Powered Budget Allocation */}
              {formData.monthlyBudget && (
                <div>
                  <div className="flex items-center justify-between">
                    <Label>Budget Allocation Strategy</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => getAISuggestions('budgetAllocation')}
                      disabled={loadingSuggestions}
                      className="text-green-600 border-green-200 hover:bg-green-50"
                    >
                      <Lightbulb className="w-4 h-4 mr-1" />
                      AI Optimize My Budget
                    </Button>
                  </div>
                  <Textarea
                    placeholder="Describe your budget allocation preferences or let AI suggest optimal allocation based on your budget and goals"
                    value={formData.budgetAllocation?.description || ''}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      budgetAllocation: { ...prev.budgetAllocation, description: e.target.value }
                    }))}
                    className="mt-2 min-h-[80px]"
                  />
                  
                  {formData.aiSuggestions.budgetAllocation && (
                    <div className="mt-3 p-3 bg-green-50 rounded-lg">
                      <h4 className="text-sm font-medium text-green-900 mb-2">AI Budget Allocation Recommendations:</h4>
                      <div className="space-y-2">
                        {formData.aiSuggestions.budgetAllocation.map((suggestion, index) => (
                          <div key={index} className="text-sm text-green-700 p-3 bg-white rounded border border-green-200">
                            <Sparkles className="w-3 h-3 inline mr-1" />
                            {suggestion}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <Label>Marketing experience level</Label>
                <RadioGroup
                  value={formData.marketingExperience}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, marketingExperience: value }))}
                  className="mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="beginner" id="beginner" />
                    <Label htmlFor="beginner">Beginner - New to marketing</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="intermediate" id="intermediate" />
                    <Label htmlFor="intermediate">Intermediate - Some experience</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="advanced" id="advanced" />
                    <Label htmlFor="advanced">Advanced - Very experienced</Label>
                  </div>
                  {plan === 'impact' && (
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="expert" id="expert" />
                      <Label htmlFor="expert">Expert - Extensive enterprise marketing experience</Label>
                    </div>
                  )}
                </RadioGroup>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Users className="w-12 h-12 text-wasper-gold mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-wasper-dark mb-2">Marketing Experience & Budget</h2>
              <p className="text-gray-600">Tell us about your current marketing setup</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Marketing experience level</Label>
                <RadioGroup
                  value={formData.marketingExperience}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, marketingExperience: value }))}
                  className="mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="beginner" id="beginner" />
                    <Label htmlFor="beginner">Beginner - I'm just getting started</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="intermediate" id="intermediate" />
                    <Label htmlFor="intermediate">Intermediate - I have some experience</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="advanced" id="advanced" />
                    <Label htmlFor="advanced">Advanced - I'm experienced with marketing</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label>Current monthly marketing budget</Label>
                <RadioGroup
                  value={formData.monthlyBudget}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, monthlyBudget: value }))}
                  className="mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="0-500" id="budget-0-500" />
                    <Label htmlFor="budget-0-500">€0 - €500</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="500-1500" id="budget-500-1500" />
                    <Label htmlFor="budget-500-1500">€500 - €1,500</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="1500-5000" id="budget-1500-5000" />
                    <Label htmlFor="budget-1500-5000">€1,500 - €5,000</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="5000+" id="budget-5000" />
                    <Label htmlFor="budget-5000">€5,000+</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label>Priority marketing channels (Select all that apply)</Label>
                  {plan === 'impact' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => getAISuggestions('priorityChannels')}
                      disabled={loadingSuggestions}
                      className="text-purple-600 border-purple-200 hover:bg-purple-50"
                    >
                      <Lightbulb className="w-4 h-4 mr-1" />
                      AI Suggest
                    </Button>
                  )}
                </div>
                <div className="mt-2 space-y-2">
                  {(plan === 'impact' ? [
                    'Search Engine Marketing (Google Ads, Bing)',
                    'LinkedIn Advertising & Thought Leadership',
                    'Account-Based Marketing (ABM)',
                    'Strategic Content Marketing',
                    'Programmatic Display Advertising',
                    'Marketing Automation & Email Sequences',
                    'Conversion Rate Optimization (CRO)',
                    'Influencer & Partnership Marketing',
                    'Video Marketing & Webinars',
                    'Retargeting & Remarketing Campaigns'
                  ] : [
                    'Social Media (Instagram, Facebook, LinkedIn)',
                    'Email Marketing',
                    'Content Marketing/Blogging',
                    'Google Ads',
                    'SEO',
                    'Video Marketing',
                    'Influencer Partnerships',
                    'Local Marketing',
                  ]).map((channel) => (
                    <div key={channel} className="flex items-center space-x-2">
                      <Checkbox
                        id={channel}
                        checked={formData.priorityChannels.includes(channel)}
                        onCheckedChange={(checked) => 
                          handleCheckboxChange('priorityChannels', channel, checked as boolean)
                        }
                      />
                      <Label htmlFor={channel}>{channel}</Label>
                    </div>
                  ))}
                </div>
                
                {plan === 'impact' && formData.aiSuggestions.priorityChannels && (
                  <div className="mt-3 p-3 bg-purple-50 rounded-lg">
                    <h4 className="text-sm font-medium text-purple-900 mb-2">AI Suggestions:</h4>
                    <div className="space-y-1">
                      {formData.aiSuggestions.priorityChannels.map((suggestion, index) => (
                        <Button
                          key={index}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => applySuggestion('priorityChannels', suggestion)}
                          className="h-auto p-2 text-left text-purple-700 hover:bg-purple-100 justify-start text-wrap"
                        >
                          <Sparkles className="w-3 h-3 mr-1 flex-shrink-0" />
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 5:
        if (plan === 'impact') {
          return (
            <div className="space-y-6">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 text-wasper-gold mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-wasper-dark mb-2">Success Metrics & KPIs</h2>
                <p className="text-gray-600">Define how you measure marketing success and ROI</p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <Label>How do you measure marketing success? (Select all that apply)</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => getAISuggestions('successMetrics')}
                      disabled={loadingSuggestions}
                      className="text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                    >
                      <Lightbulb className="w-4 h-4 mr-1" />
                      AI Suggest
                    </Button>
                  </div>
                  <div className="mt-2 space-y-2">
                    {[
                      'Monthly Recurring Revenue (MRR) growth',
                      'Customer Acquisition Cost (CAC) optimization',
                      'Customer Lifetime Value (CLV) increase',
                      'Marketing Qualified Leads (MQL) generation',
                      'Sales Qualified Leads (SQL) conversion',
                      'Return on Ad Spend (ROAS)',
                      'Brand awareness and reach metrics',
                      'Market share expansion',
                      'Pipeline velocity improvement',
                      'Customer retention and churn rates'
                    ].map((metric) => (
                      <div key={metric} className="flex items-center space-x-2">
                        <Checkbox
                          id={metric}
                          checked={formData.successMetrics.includes(metric)}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange('successMetrics', metric, checked as boolean)
                          }
                        />
                        <Label htmlFor={metric}>{metric}</Label>
                      </div>
                    ))}
                  </div>
                  
                  {formData.aiSuggestions.successMetrics && (
                    <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
                      <h4 className="text-sm font-medium text-indigo-900 mb-2">AI Suggestions:</h4>
                      <div className="space-y-1">
                        {formData.aiSuggestions.successMetrics.map((suggestion, index) => (
                          <Button
                            key={index}
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => applySuggestion('successMetrics', suggestion)}
                            className="h-auto p-2 text-left text-indigo-700 hover:bg-indigo-100 justify-start text-wrap"
                          >
                            <Sparkles className="w-3 h-3 mr-1 flex-shrink-0" />
                            {suggestion}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="currentKPIs">What KPIs are you currently tracking? (Optional)</Label>
                  <Textarea
                    id="currentKPIs"
                    value={formData.currentKPIs}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentKPIs: e.target.value }))}
                    placeholder="e.g., Monthly website traffic: 50K, Email open rate: 25%, Social media engagement rate: 3.5%"
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Expected timeline for meaningful results</Label>
                  <RadioGroup
                    value={formData.timeline}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, timeline: value }))}
                    className="mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="3months" id="3months" />
                      <Label htmlFor="3months">3 months - Quick wins and foundation</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="6months" id="6months" />
                      <Label htmlFor="6months">6 months - Sustainable growth</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="12months" id="12months" />
                      <Label htmlFor="12months">12+ months - Market leadership</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </div>
          );
        } else {
          return (
            <div className="space-y-6">
              <div className="text-center">
                <Zap className="w-12 h-12 text-wasper-gold mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-wasper-dark mb-2">Final Setup</h2>
                <p className="text-gray-600">Just a few more details to personalize your experience</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>How do you measure marketing success? (Select all that apply)</Label>
                  <div className="mt-2 space-y-2">
                    {[
                      'Website traffic',
                      'Social media followers/engagement',
                      'Lead generation',
                      'Sales/revenue',
                      'Email subscribers',
                      'Brand awareness',
                      'Customer retention',
                    ].map((metric) => (
                      <div key={metric} className="flex items-center space-x-2">
                        <Checkbox
                          id={metric}
                          checked={formData.successMetrics.includes(metric)}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange('successMetrics', metric, checked as boolean)
                          }
                        />
                        <Label htmlFor={metric}>{metric}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>When do you want to see results?</Label>
                  <RadioGroup
                    value={formData.timeline}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, timeline: value }))}
                    className="mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="asap" id="asap" />
                      <Label htmlFor="asap">ASAP - I need results quickly</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="3months" id="3months" />
                      <Label htmlFor="3months">3-6 months - Steady growth</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="longterm" id="longterm" />
                      <Label htmlFor="longterm">6+ months - Long-term strategy</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="additionalInfo">Anything else we should know about your business?</Label>
                  <Textarea
                    id="additionalInfo"
                    value={formData.additionalInfo}
                    onChange={(e) => setFormData(prev => ({ ...prev, additionalInfo: e.target.value }))}
                    placeholder="Special considerations, unique challenges, or additional context..."
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          );
        }

      case 6:
        if (plan === 'impact') {
          return (
            <div className="space-y-6">
              <div className="text-center">
                <Globe className="w-12 h-12 text-wasper-gold mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-wasper-dark mb-2">Market & Competitive Intelligence</h2>
                <p className="text-gray-600">Help us understand your competitive landscape and market position</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="primaryCompetitors">Who are your main competitors? (List 3-5)</Label>
                  <Textarea
                    id="primaryCompetitors"
                    value={formData.primaryCompetitors}
                    onChange={(e) => setFormData(prev => ({ ...prev, primaryCompetitors: e.target.value }))}
                    placeholder="e.g., Company A (direct competitor), Company B (indirect), Company C (industry leader)..."
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="competitiveAdvantage">What's your unique competitive advantage?</Label>
                  <Textarea
                    id="competitiveAdvantage"
                    value={formData.competitiveAdvantage}
                    onChange={(e) => setFormData(prev => ({ ...prev, competitiveAdvantage: e.target.value }))}
                    placeholder="What makes you different from competitors? Why should customers choose you?"
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div>
                  <Label>Geographic market focus</Label>
                  <RadioGroup
                    value={formData.geographicFocus}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, geographicFocus: value }))}
                    className="mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="local" id="local" />
                      <Label htmlFor="local">Local/Regional (specific cities/counties)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="national" id="national" />
                      <Label htmlFor="national">National (Ireland)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="european" id="european" />
                      <Label htmlFor="european">European Union</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="global" id="global" />
                      <Label htmlFor="global">Global/International</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="marketChallenges">What are the biggest challenges in your market?</Label>
                  <Textarea
                    id="marketChallenges"
                    value={formData.marketChallenges}
                    onChange={(e) => setFormData(prev => ({ ...prev, marketChallenges: e.target.value }))}
                    placeholder="Market saturation, regulatory changes, economic factors, technology disruption..."
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          );
        }
        return null;

      case 7:
        if (plan === 'impact') {
          return (
            <div className="space-y-6">
              <div className="text-center">
                <Rocket className="w-12 h-12 text-wasper-gold mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-wasper-dark mb-2">Strategic Context & Implementation</h2>
                <p className="text-gray-600">Final details to create your personalized marketing strategy</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="previousMarketing">What marketing initiatives have you tried before?</Label>
                  <Textarea
                    id="previousMarketing"
                    value={formData.previousMarketing}
                    onChange={(e) => setFormData(prev => ({ ...prev, previousMarketing: e.target.value }))}
                    placeholder="Describe previous marketing efforts, what worked, what didn't, and lessons learned..."
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="brandVoice">How would you describe your brand voice/personality?</Label>
                  <Textarea
                    id="brandVoice"
                    value={formData.brandVoice}
                    onChange={(e) => setFormData(prev => ({ ...prev, brandVoice: e.target.value }))}
                    placeholder="Professional, friendly, innovative, trustworthy, cutting-edge, approachable..."
                    className="mt-1"
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="contentTypes">What types of content does your audience prefer?</Label>
                  <div className="mt-2 space-y-2">
                    {[
                      'Educational blog posts and articles',
                      'Video tutorials and demonstrations',
                      'Case studies and success stories',
                      'Industry reports and whitepapers',
                      'Interactive webinars and workshops',
                      'Social media posts and stories',
                      'Email newsletters and campaigns',
                      'Podcasts and audio content'
                    ].map((type) => (
                      <div key={type} className="flex items-center space-x-2">
                        <Checkbox
                          id={type}
                          checked={formData.contentTypes.includes(type)}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange('contentTypes', type, checked as boolean)
                          }
                        />
                        <Label htmlFor={type}>{type}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="additionalContext">Any additional context that would help us create your strategy?</Label>
                  <Textarea
                    id="additionalContext"
                    value={formData.additionalContext}
                    onChange={(e) => setFormData(prev => ({ ...prev, additionalContext: e.target.value }))}
                    placeholder="Upcoming product launches, seasonal factors, industry events, partnerships, regulatory considerations..."
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          );
        }
        return null;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium text-gray-700">
              Step {currentStep} of {totalSteps}
            </div>
            <div className="text-sm text-gray-500">
              {plan.charAt(0).toUpperCase() + plan.slice(1)} Plan Setup
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Main Content */}
        <Card>
          <CardContent className="p-8">
            {renderStep()}
          </CardContent>

          {/* Navigation */}
          <div className="border-t px-8 py-6">
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
                disabled={currentStep === 1}
              >
                Previous
              </Button>

              {currentStep < totalSteps ? (
                <Button
                  onClick={() => setCurrentStep(prev => prev + 1)}
                  className="bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark"
                >
                  Next Step
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleComplete}
                  disabled={isLoading}
                  className="bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark"
                >
                  {isLoading ? 'Setting up...' : (
                    <>
                      Complete Setup
                      <CheckCircle className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}