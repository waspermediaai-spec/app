import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check, Sparkles, MessageCircle, TrendingUp, Crown, Rocket, Target, Zap } from 'lucide-react';
import { PLANS } from '@/lib/stripe';
import { trackEvent } from '@/lib/analytics';

interface SubscriptionPlansProps {
  onPlanSelect: (planId: string) => void;
  currentPlan?: string;
  isLoading?: boolean;
}

export default function SubscriptionPlans({ onPlanSelect, currentPlan, isLoading }: SubscriptionPlansProps) {
  const [selectedPlan, setSelectedPlan] = useState<string>(currentPlan || 'free');

  const handlePlanSelect = (planId: string) => {
    setSelectedPlan(planId);
    trackEvent('subscription_plan_selected', 'pricing', planId);
    onPlanSelect(planId);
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
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
            <Zap className="w-6 h-6 text-yellow-600" />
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
        return <span className="bg-wasper-gold text-wasper-dark text-xs px-2 py-1 rounded-full font-semibold">Most Popular</span>;
      case 'growth':
        return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">Best Value</span>;
      case 'impact':
        return <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full font-semibold">Premium</span>;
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
              className={`relative p-8 bg-white rounded-2xl border ${
                isSelected
                  ? 'ring-2 ring-wasper-gold shadow-xl scale-105'
                  : isPopular
                  ? 'border-2 border-wasper-gold shadow-xl scale-105'
                  : 'border-gray-200 shadow-lg hover:shadow-xl hover:scale-105'
              } transition-all duration-300 cursor-pointer min-h-[550px] flex flex-col hover:-translate-y-2`}
              onClick={() => !isLoading && handlePlanSelect(key)}
            >
              {/* Badge */}
              {getPlanBadge(key) && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-wasper-gold text-wasper-dark px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                    {key === 'essentials' ? '⭐ Most Popular' : key === 'growth' ? 'Best Value' : 'Premium'}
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
                    className="w-full bg-wasper-gold hover:bg-yellow-500 text-wasper-dark font-semibold transition-colors duration-200"
                  >
                    {isLoading
                      ? 'Loading...'
                      : currentPlan === key
                      ? 'Current Plan'
                      : key === 'free'
                      ? 'Choose Free'
                      : `Choose ${plan.name}`}
                  </Button>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8 flex-grow">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>



              {/* Additional Info */}
              {key === 'essentials' && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Cancel anytime • Money-back guarantee
                </p>
              )}
              {key === 'free' && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  No credit card required
                </p>
              )}
              {(key === 'growth' || key === 'impact') && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Includes human support
                </p>
              )}
            </Card>
          );
        })}
      </div>


    </div>
  );
}