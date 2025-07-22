import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Check, Sparkles, MessageCircle, TrendingUp, Crown, Rocket, Target, Zap, Info } from 'lucide-react';
import { PLANS } from '@/lib/stripe';
import { trackEvent } from '@/lib/analytics';

interface SubscriptionPlansProps {
  onPlanSelect: (planId: string) => void;
  currentPlan?: string;
  isLoading?: boolean;
}

export default function SubscriptionPlans({ onPlanSelect, currentPlan, isLoading }: SubscriptionPlansProps) {
  const [selectedPlan, setSelectedPlan] = useState<string>(currentPlan || 'free');
  const [openModal, setOpenModal] = useState<string | null>(null);

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
    trackEvent('subscription_plan_selected', 'pricing', planId);
    onPlanSelect(planId);
  };

  const getPlanDetails = (planId: string) => {
    switch (planId) {
      case 'free':
        return {
          description: "Perfect for exploring our AI marketing capabilities.",
          details: [
            "Access to all marketing personas (Ethical Marketing, Digital Marketing, Advertising, Social Media)",
            "Unlimited AI conversations with 3-minute rate limiting",
            "Generate marketing strategies and PDF downloads",
            "No signup required - try immediately",
            "Real-time social proof counter",
            "Basic marketing consultation and advice"
          ],
          terms: [
            "✓ Forever free promise - no hidden costs",
            "✓ No credit card required",
            "✓ No data storage - conversations not saved",
            "✓ GDPR compliant"
          ]
        };
      case 'essentials':
        return {
          description: "Systematic marketing with AI-generated weekly task lists and progress tracking.",
          details: [
            "AI-powered personalized marketing plan builder based on your business goals",
            "Weekly task checklists with specific, actionable marketing activities", 
            "Progress tracking dashboard to monitor completion rates",
            "Email support for technical questions and guidance",
            "Task completion analytics with performance insights",
            "Automated email reminders for incomplete tasks",
            "Integration with popular marketing tools and platforms"
          ],
          terms: [
            "✓ 8-week money-back guarantee if you complete all tasks without seeing results",
            "✓ Cancel anytime via your dashboard - no cancellation fees",
            "✓ Monthly billing with immediate access to all features",
            "✓ All AI features from Free plan included",
            "⚠️ Cancellation requires 30-day notice to avoid next billing cycle"
          ]
        };
      case 'growth':
        return {
          description: "Advanced AI strategy plus human expertise with monthly consultation calls.",
          details: [
            "Everything included in Essentials plan",
            "30-minute monthly strategy call with marketing expert",
            "2 professionally designed social media posts per week",
            "Priority email and phone support with faster response times",
            "Custom strategy adjustments based on performance data",
            "Advanced analytics and ROI tracking",
            "Industry-specific marketing templates and frameworks",
            "Competitor analysis and market positioning insights",
            "Content calendar planning with optimal posting schedules"
          ],
          terms: [
            "✓ Custom pricing available for larger businesses or specific needs",
            "✓ Strategy calls can be scheduled flexibly within business hours",
            "✓ Social media posts designed for your brand and industry",
            "✓ Includes dedicated account manager for consistent support",
            "⚠️ Minimum 3-month commitment for custom onboarding"
          ]
        };
      case 'impact':
        return {
          description: "Full-service marketing with dedicated human team, content creation, and custom campaigns.",
          details: [
            "Everything included in Growth plan",
            "Full human + AI hybrid marketing service",
            "Professional content creation (blog posts, social media, email campaigns)",
            "Dedicated account manager as your primary point of contact",
            "Monthly video shoots and professional photography",
            "Custom marketing campaigns tailored to your business objectives",
            "Advanced reporting with detailed ROI analysis and recommendations",
            "Website optimization and conversion rate improvement",
            "Email marketing automation and nurture sequences",
            "Pay-per-click advertising management and optimization"
          ],
          terms: [
            "✓ Pricing starts at €899/month and scales based on scope of work",
            "✓ Custom packages available - speak to our team for quote",
            "✓ Includes monthly video content and professional photography",
            "✓ Direct line to dedicated marketing team",
            "✓ White-label services available for agencies",
            "⚠️ Requires initial strategy consultation to determine exact pricing"
          ]
        };
      default:
        return null;
    }
  };

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'free':
        return (
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-blue-600" />
          </div>
        );
      case 'essentials':
        return (
          <div className="w-12 h-12 bg-wasper-gold/20 rounded-full flex items-center justify-center">
            <Zap className="w-6 h-6 text-wasper-gold" />
          </div>
        );
      case 'growth':
        return (
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <Rocket className="w-6 h-6 text-green-600" />
          </div>
        );
      case 'impact':
        return (
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
            <Target className="w-6 h-6 text-purple-600" />
          </div>
        );
      default:
        return (
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-gray-600" />
          </div>
        );
    }
  };

  const getPlanBadge = (planId: string) => {
    switch (planId) {
      case 'essentials':
        return <span className="bg-wasper-gold text-wasper-dark text-xs px-2 py-1 rounded-full font-semibold">Best Value</span>;
      case 'growth':
        return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">Best Seller</span>;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
        {Object.entries(PLANS).map(([key, plan]) => {
          const isSelected = selectedPlan === key;
          const isPopular = key === 'essentials';
          
          return (
            <Card
              key={key}
              className="relative p-8 bg-white rounded-2xl border-2 border-gray-200 shadow-lg hover:border-wasper-gold hover:shadow-xl transition-all duration-300 cursor-pointer min-h-[600px] flex flex-col hover:-translate-y-2"
              onClick={() => !isLoading && handlePlanSelect(key)}
            >
              {/* Badge */}
              {(key === 'essentials' || key === 'growth') && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-wasper-gold text-wasper-dark px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                    {key === 'essentials' ? 'Best Value' : 'Best Seller'}
                  </span>
                </div>
              )}

              {/* Header */}
              <div className="text-center mb-6">
                <div className="flex justify-center mb-4">
                  {getPlanIcon(key)}
                </div>
                <h3 className="text-2xl font-bold text-wasper-dark mb-3">{plan.name}</h3>
                <div className="mb-6 h-24 flex flex-col justify-center">
                  {plan.price === 0 ? (
                    <div className="text-center">
                      <span className="text-4xl font-bold text-wasper-dark">€0</span>
                      <div className="text-sm text-gray-500 mt-1">month</div>
                    </div>
                  ) : (
                    <div className="text-center">
                      {(key === 'growth' || key === 'impact') && (
                        <div className="text-xs text-gray-500 mb-1">from</div>
                      )}
                      <div className="flex items-start justify-center gap-1 mb-1">
                        <span className="text-4xl font-bold text-wasper-dark">€{plan.price}</span>
                        <span className="text-xs text-gray-400 font-normal mt-1">+ VAT</span>
                      </div>
                      <div className="text-sm text-gray-500 mt-1">month</div>
                    </div>
                  )}
                </div>
                
                {/* Button moved here - directly under pricing */}
                <div className="mb-6">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isLoading) handlePlanSelect(key);
                    }}
                    disabled={isLoading}
                    className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark font-semibold transition-colors duration-200 px-4 py-2"
                  >
                    {isLoading
                      ? 'Loading...'
                      : currentPlan === key
                      ? 'Current Plan'
                      : key === 'free'
                      ? 'Try for Free'
                      : key === 'essentials'
                      ? 'Start My Plan'
                      : 'Get Started'}
                  </Button>
                </div>
              </div>

              {/* Features - flexible content */}
              <ul className="space-y-3 flex-grow">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Fixed bottom section - positioned at card bottom */}
              <div className="mt-auto pt-4 text-center">
                {/* Learn More Button - consistent position across all cards */}
                <div className="mb-3">
                  {(key === 'essentials' || key === 'growth' || key === 'impact') ? (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-gray-500 hover:text-wasper-dark hover:bg-wasper-gold/10 h-8 px-3"
                        >
                          <Info className="w-3 h-3 mr-1" />
                          Learn More
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="text-2xl font-bold text-wasper-dark mb-2">
                            {plan.name} Plan Details
                          </DialogTitle>
                        </DialogHeader>
                        
                        {(() => {
                          const details = getPlanDetails(key);
                          if (!details) return null;
                          
                          return (
                            <div className="space-y-6">
                              <p className="text-gray-700 text-lg leading-relaxed">
                                {details.description}
                              </p>
                              
                              <div>
                                <h3 className="font-semibold text-wasper-dark mb-3 text-lg">What's Included:</h3>
                                <ul className="space-y-2">
                                  {details.details.map((detail, index) => (
                                    <li key={index} className="flex items-start">
                                      <Check className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                                      <span className="text-gray-700">{detail}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              
                              <div>
                                <h3 className="font-semibold text-wasper-dark mb-3 text-lg">Terms & Conditions:</h3>
                                <ul className="space-y-2">
                                  {details.terms.map((term, index) => (
                                    <li key={index} className="text-gray-700 text-sm">
                                      {term}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              
                              <div className="pt-4 border-t">
                                <Button
                                  onClick={() => handlePlanSelect(key)}
                                  className="w-full bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark font-semibold"
                                >
                                  {key === 'essentials' ? 'Start My Plan' : 'Get Started'}
                                </Button>
                              </div>
                            </div>
                          );
                        })()}
                      </DialogContent>
                    </Dialog>
                  ) : (
                    // Consistent spacing for Free plan
                    <div className="h-8"></div>
                  )}
                </div>
                
                {/* Bottom text information - aligned across cards */}
                <div className="text-xs text-gray-500 min-h-[32px] flex flex-col justify-center">
                  {key === 'essentials' && (
                    <>
                      <p>Cancel anytime</p>
                      <p>Money-back guarantee**</p>
                    </>
                  )}
                  {key === 'free' && (
                    <p>Forever Free Promise</p>
                  )}
                  {(key === 'growth' || key === 'impact') && (
                    <>
                      <p>Cancel anytime</p>
                      <p>Includes human support</p>
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>


    </div>
  );
}