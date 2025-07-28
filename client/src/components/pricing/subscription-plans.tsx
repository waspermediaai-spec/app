import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Check, X, Sparkles, MessageCircle, TrendingUp, Crown, Rocket, Target, Zap, Info } from 'lucide-react';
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

  const getExcludedFeatures = (planId: string) => {
    switch (planId) {
      case 'free':
        return [
          'Full AI plan builder',
          'Weekly task checklists', 
          'Progress tracking dashboard',
          'Email support',
          'Task completion analytics',
          'Automated reminders',
          'Google Cloud Storage',
          'Platform integrations (Facebook, Google, TikTok, Analytics, Search Console, Mailchimp)',
          'Human support calls',
          'Paid ads management',
          'Dedicated account manager',
          'Video shoots',
          'Custom campaigns'
        ];
      case 'essentials':
        return [
          '30-min strategy calls',
          'Human support calls',
          'All platform integrations (available as +€79/mo add-on)',
          'Advanced analytics and industry reports',
          'Paid ads management on Meta, Google, TikTok',
          'Dedicated account manager',
          'Video shoots',
          'Custom campaigns',
          'WhatsApp Business integration',
          'Staff collaboration tools'
        ];
      case 'growth':
        return [
          'Full human + AI service',
          'Content creation',
          'Dedicated account manager',
          'Video shoots',
          'WhatsApp Business integration',
          'Staff collaboration tools'
        ];
      case 'impact':
        return []; // Impact has everything
      default:
        return [];
    }
  };

  const getPlanComparison = (planId: string) => {
    const allFeatures = [
      { name: "AI Chat Messages", free: "Unlimited", essentials: "Unlimited", growth: "Unlimited", impact: "Unlimited" },
      { name: "AI Strategy Documents Download", free: false, essentials: "Unlimited", growth: "Unlimited", impact: "Unlimited" },
      { name: "Weekly Task Lists", free: false, essentials: "4/month", growth: "4/month", impact: "Custom-created weekly plans with human-led execution" },
      { name: "AI Content Video Credits (Image to Video)", free: false, essentials: "10/month", growth: "50/month", impact: "100/month" },
      { name: "Social Media Management", free: false, essentials: false, growth: "Available — scope tailored to your needs", impact: "Fully managed by our expert team" },
      { name: "Wasper Video Production & Post-Production", free: false, essentials: false, growth: false, impact: "2 videos/month (more produced as needed)" },
      { name: "Brand Strategy Calls", free: false, essentials: false, growth: "20 min/month", impact: "120 min/month" },
      { name: "Email Campaign Management", free: false, essentials: false, growth: false, impact: "4/month" },
      { name: "Competitor Analysis Reports", free: false, essentials: "1/month", growth: "1/month", impact: "Handled by our team" },
      { name: "Paid Ads Management", free: false, essentials: false, growth: "Meta, Google, TikTok campaigns management", impact: "Managed by our paid ads specialists" },
      { name: "Priority Support", free: false, essentials: "4 working days", growth: "2 working days", impact: "Same day" },
      { name: "Google Cloud Storage", free: "No storage", essentials: "5GB", growth: "25GB", impact: "50GB" },
      { name: "Wasper Graphic Design", free: false, essentials: false, growth: false, impact: "Included" }
    ];

    return allFeatures;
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
              className="relative p-8 bg-white rounded-2xl border-2 border-gray-200 shadow-lg hover:border-wasper-gold hover:shadow-xl transition-all duration-300 min-h-[600px] flex flex-col hover:-translate-y-2"
            >
              {/* Badge */}
              {(key === 'essentials' || key === 'growth') && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-wasper-gold text-wasper-dark px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                    {key === 'essentials' ? 'Best Value' : 'Best Seller'}
                  </span>
                </div>
              )}
              
              {/* Human+AI badge for Impact plan */}
              {key === 'impact' && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                    Human+AI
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
              <div className="flex-grow">
                {/* Included Features */}
                <ul className="space-y-3 mb-4">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start text-sm">
                      <Check className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {/* Excluded Features with X marks */}
                {getExcludedFeatures && getExcludedFeatures(key).length > 0 && (
                  <ul className="space-y-2 opacity-75">
                    {getExcludedFeatures && getExcludedFeatures(key).map((feature, index) => (
                      <li key={index} className="flex items-start text-sm">
                        <X className="w-4 h-4 text-red-400 mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-500">{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Fixed bottom section - positioned at card bottom */}
              <div className="mt-auto pt-4 text-center">
                {/* Learn More Button - consistent position across all cards */}
                <div className="mb-3">
                  {(key === 'essentials' || key === 'growth' || key === 'impact') ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-gray-500 hover:text-wasper-dark hover:bg-wasper-gold/10 h-8 px-3"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOpenModal(key);
                      }}
                    >
                      <Info className="w-3 h-3 mr-1" />
                      Learn More
                    </Button>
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

      {/* Modal for Learn More */}
      {openModal && (
        <Dialog open={!!openModal} onOpenChange={() => setOpenModal(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-wasper-dark mb-2">
                {PLANS[openModal]?.name} Plan Details
              </DialogTitle>
            </DialogHeader>
            
            {(() => {
              const features = getPlanComparison(openModal);
              const plan = PLANS[openModal];
              
              return (
                <div className="space-y-6">
                  <div className="bg-wasper-gold/10 p-4 rounded-lg border border-wasper-gold/30">
                    <h3 className="font-bold text-wasper-dark text-lg mb-2">
                      {plan?.name} Plan — Complete Feature Breakdown
                    </h3>
                    <p className="text-sm text-wasper-dark">
                      See exactly what's included in your {plan?.name} plan
                    </p>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse border border-gray-300">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-wasper-dark">Feature</th>
                          <th className="border border-gray-300 px-3 py-2 text-center font-semibold text-wasper-dark">{plan?.name} (€{plan?.price === 0 ? '0' : plan?.price})</th>
                        </tr>
                      </thead>
                      <tbody>
                        {features.map((feature, index) => {
                          const currentPlanValue = feature[openModal as keyof typeof feature];
                          return (
                            <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              <td className="border border-gray-300 px-3 py-2 text-gray-700">{feature.name}</td>
                              <td className="border border-gray-300 px-3 py-2 text-center">
                                {currentPlanValue === false ? (
                                  <span className="text-red-500 font-bold">✕</span>
                                ) : (
                                  <span className="text-green-600 font-medium">{currentPlanValue}</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  
                  <div className="pt-4 border-t text-center">
                    <p className="text-sm text-gray-600 mb-4">
                      Ready to get started? Use the main "{openModal === 'essentials' ? 'Start My Plan' : 'Get Started'}" button on the pricing card.
                    </p>
                  </div>
                </div>
              );
            })()}
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
}