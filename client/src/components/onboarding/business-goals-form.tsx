import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const businessGoalsSchema = z.object({
  businessName: z.string().min(2, 'Business name must be at least 2 characters'),
  businessType: z.string().min(1, 'Please select your business type'),
  industry: z.string().min(1, 'Please select your industry'),
  currentChallenges: z.array(z.string()).min(1, 'Please select at least one challenge'),
  monthlyBudget: z.string().min(1, 'Please select your monthly budget'),
  primaryGoals: z.array(z.string()).min(1, 'Please select at least one goal'),
  targetAudience: z.string().min(10, 'Please describe your target audience (min 10 characters)'),
  currentMarketing: z.string().optional(),
});

type BusinessGoalsData = z.infer<typeof businessGoalsSchema>;

interface BusinessGoalsFormProps {
  onSubmit: (data: BusinessGoalsData) => void;
  isLoading?: boolean;
}

const BUSINESS_TYPES = [
  'Sole Trader',
  'Partnership',
  'Private Limited Company',
  'Public Limited Company',
  'Non-profit',
];

const INDUSTRIES = [
  'Retail & E-commerce',
  'Professional Services',
  'Food & Hospitality',
  'Health & Wellness',
  'Technology',
  'Construction & Trades',
  'Beauty & Personal Care',
  'Education & Training',
  'Financial Services',
  'Creative & Design',
  'Other',
];

const CHALLENGES = [
  'Limited online presence',
  'Low website traffic',
  'Poor social media engagement',
  'Difficulty generating leads',
  'Brand awareness issues',
  'Customer retention problems',
  'Competition from larger businesses',
  'Limited marketing budget',
  'Lack of marketing knowledge',
  'Time constraints',
];

const BUDGETS = [
  '€0-€500/month',
  '€500-€1,500/month',
  '€1,500-€5,000/month',
  '€5,000-€15,000/month',
  '€15,000+/month',
];

const GOALS = [
  'Increase brand awareness',
  'Generate more leads',
  'Improve online presence',
  'Boost sales revenue',
  'Build customer loyalty',
  'Expand to new markets',
  'Launch new products/services',
  'Improve customer engagement',
];

export default function BusinessGoalsForm({ onSubmit, isLoading }: BusinessGoalsFormProps) {
  const [selectedChallenges, setSelectedChallenges] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  const form = useForm<BusinessGoalsData>({
    resolver: zodResolver(businessGoalsSchema),
    defaultValues: {
      businessName: '',
      businessType: '',
      industry: '',
      currentChallenges: [],
      monthlyBudget: '',
      primaryGoals: [],
      targetAudience: '',
      currentMarketing: '',
    },
  });

  const handleChallengeToggle = (challenge: string) => {
    const updated = selectedChallenges.includes(challenge)
      ? selectedChallenges.filter(c => c !== challenge)
      : [...selectedChallenges, challenge];
    setSelectedChallenges(updated);
    form.setValue('currentChallenges', updated);
  };

  const handleGoalToggle = (goal: string) => {
    const updated = selectedGoals.includes(goal)
      ? selectedGoals.filter(g => g !== goal)
      : [...selectedGoals, goal];
    setSelectedGoals(updated);
    form.setValue('primaryGoals', updated);
  };

  return (
    <Card className="max-w-2xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-wasper-dark mb-2">
          Let's Build Your Marketing Strategy
        </h2>
        <p className="text-gray-600">
          Tell us about your business so we can create a personalized weekly action plan
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Business Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-wasper-dark">Business Information</h3>
            
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your Business Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="businessType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select business type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {BUSINESS_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Industry</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select industry" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {INDUSTRIES.map((industry) => (
                          <SelectItem key={industry} value={industry}>
                            {industry}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Current Challenges */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-wasper-dark">Current Marketing Challenges</h3>
            <p className="text-sm text-gray-600">Select all that apply to your business</p>
            
            <div className="grid md:grid-cols-2 gap-3">
              {CHALLENGES.map((challenge) => (
                <div key={challenge} className="flex items-center space-x-2">
                  <Checkbox
                    id={challenge}
                    checked={selectedChallenges.includes(challenge)}
                    onCheckedChange={() => handleChallengeToggle(challenge)}
                  />
                  <label htmlFor={challenge} className="text-sm">{challenge}</label>
                </div>
              ))}
            </div>
            {form.formState.errors.currentChallenges && (
              <p className="text-sm text-red-500">{form.formState.errors.currentChallenges.message}</p>
            )}
          </div>

          {/* Primary Goals */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-wasper-dark">Primary Marketing Goals</h3>
            <p className="text-sm text-gray-600">What do you want to achieve?</p>
            
            <div className="grid md:grid-cols-2 gap-3">
              {GOALS.map((goal) => (
                <div key={goal} className="flex items-center space-x-2">
                  <Checkbox
                    id={goal}
                    checked={selectedGoals.includes(goal)}
                    onCheckedChange={() => handleGoalToggle(goal)}
                  />
                  <label htmlFor={goal} className="text-sm">{goal}</label>
                </div>
              ))}
            </div>
            {form.formState.errors.primaryGoals && (
              <p className="text-sm text-red-500">{form.formState.errors.primaryGoals.message}</p>
            )}
          </div>

          {/* Budget & Audience */}
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="monthlyBudget"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Monthly Marketing Budget</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your budget range" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {BUDGETS.map((budget) => (
                        <SelectItem key={budget} value={budget}>
                          {budget}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="targetAudience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target Audience</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe your ideal customers (age, location, interests, etc.)"
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currentMarketing"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Marketing Efforts (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us about any marketing you're currently doing..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-wasper-gold hover:bg-wasper-gold text-wasper-dark font-semibold py-3"
            disabled={isLoading}
          >
            {isLoading ? 'Creating Your Strategy...' : 'Generate My Marketing Plan'}
          </Button>
        </form>
      </Form>
    </Card>
  );
}