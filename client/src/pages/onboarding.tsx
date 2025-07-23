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
import { auth, db } from '@/lib/supabase';
import { Target, Users, TrendingUp, Zap, ArrowRight, CheckCircle } from 'lucide-react';

export default function OnboardingPage() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { toast } = useToast();

  // Get plan from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('plan') || 'essentials';

  const [formData, setFormData] = useState({
    company_name: '',
    businessType: '',
    industryFocus: '',
    teamSize: '',
    currentChallenges: [] as string[],
    primaryGoals: [] as string[],
    marketingExperience: '',
    monthlyBudget: '',
    priorityChannels: [] as string[],
    successMetrics: [] as string[],
    timeline: '',
    additionalInfo: '',
  });

  const totalSteps = 4;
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

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // Save onboarding data to user profile
      const onboardingData = {
        ...formData,
        completed_at: new Date().toISOString(),
        plan: plan
      };

      // Save to localStorage for now
      localStorage.setItem('user_profile', JSON.stringify(onboardingData));
      localStorage.setItem('onboarding_completed', 'true');

      toast({
        title: 'Profile Complete!',
        description: 'Your marketing profile has been created successfully.',
      });

      // Navigate to dashboard
      navigate('/dashboard');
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
                <Label>What are your biggest marketing challenges? (Select all that apply)</Label>
                <div className="mt-2 space-y-2">
                  {[
                    'Not enough time for marketing',
                    'Unsure what content to create',
                    'Low engagement on social media',
                    'Not generating enough leads',
                    'Difficulty measuring results',
                    'Limited marketing budget',
                    'No clear marketing strategy',
                  ].map((challenge) => (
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
              </div>

              <div>
                <Label>Primary business goals for the next 6 months (Select all that apply)</Label>
                <div className="mt-2 space-y-2">
                  {[
                    'Increase brand awareness',
                    'Generate more leads',
                    'Boost sales/revenue',
                    'Improve customer retention',
                    'Expand to new markets',
                    'Launch new products/services',
                    'Build stronger online presence',
                  ].map((goal) => (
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
              </div>
            </div>
          </div>
        );

      case 3:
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
                <Label>Priority marketing channels (Select all that apply)</Label>
                <div className="mt-2 space-y-2">
                  {[
                    'Social Media (Instagram, Facebook, LinkedIn)',
                    'Email Marketing',
                    'Content Marketing/Blogging',
                    'Google Ads',
                    'SEO',
                    'Video Marketing',
                    'Influencer Partnerships',
                    'Local Marketing',
                  ].map((channel) => (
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
              </div>
            </div>
          </div>
        );

      case 4:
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