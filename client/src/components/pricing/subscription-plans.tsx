import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check, Sparkles, MessageCircle, TrendingUp, Crown } from 'lucide-react';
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
        return <MessageCircle className="w-6 h-6 text-blue-500" />;
      case 'essentials':
        return <Sparkles className="w-6 h-6 text-wasper-gold" />;
      case 'growth':
        return <TrendingUp className="w-6 h-6 text-green-500" />;
      case 'impact':
        return <Crown className="w-6 h-6 text-purple-500" />;
      default:
        return <MessageCircle className="w-6 h-6" />;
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
              className={`relative p-8 bg-white rounded-3xl border-2 ${
                isSelected
                  ? 'ring-2 ring-wasper-gold shadow-2xl scale-105'
                  : isPopular
                  ? 'border-wasper-gold shadow-2xl scale-110'
                  : 'border-gray-200 shadow-lg hover:shadow-2xl hover:scale-105'
              } transition-all duration-500 cursor-pointer min-h-[600px] flex flex-col hover:-translate-y-3`}
              onClick={() => !isLoading && handlePlanSelect(key)}
            >
              {/* Badge */}
              {getPlanBadge(key) && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-gradient-to-r from-wasper-gold via-yellow-400 to-yellow-500 text-wasper-dark px-8 py-3 rounded-full text-base font-black shadow-2xl border-2 border-yellow-300">
                    ⭐ {key === 'essentials' ? 'Most Popular' : key === 'growth' ? 'Best Value' : 'Premium'}
                  </span>
                </div>
              )}

              {/* Header */}
              <div className="text-center mb-8">
                <div className={`w-20 h-20 bg-gradient-to-br ${
                  key === 'free' ? 'from-wasper-gold to-yellow-500' :
                  key === 'essentials' ? 'from-yellow-400 to-orange-500' :
                  key === 'growth' ? 'from-orange-500 to-red-500' :
                  'from-yellow-600 to-amber-600'
                } rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl transform rotate-3 hover:rotate-0 transition-transform duration-300`}>
                  {getPlanIcon(key)}
                </div>
                <h3 className="text-3xl font-black text-wasper-dark mb-4">{plan.name}</h3>
                <div className="mb-6">
                  {plan.price === 0 ? (
                    <span className="text-5xl font-black text-wasper-dark">Free</span>
                  ) : (
                    <div>
                      <span className="text-5xl font-black text-wasper-dark">€{plan.price}</span>
                      <span className="text-xl text-gray-500 font-semibold">/{plan.interval}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Features */}
              <div className="bg-gray-50 rounded-2xl p-6 mb-8 flex-grow">
                <ul className="space-y-4">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <div className="w-6 h-6 bg-wasper-gold rounded-full flex items-center justify-center mr-4 mt-0.5 flex-shrink-0">
                        <Check className="w-4 h-4 text-wasper-dark font-bold" />
                      </div>
                      <span className="text-gray-800 font-medium leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Button */}
              <div className="mt-auto">
                <Button
                  className={`w-full py-6 font-black text-xl rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 border-2 ${
                    key === 'free' ? 'bg-wasper-gold hover:bg-yellow-500 text-wasper-dark border-yellow-400' :
                    key === 'essentials' ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white border-orange-400' :
                    key === 'growth' ? 'bg-gradient-to-r from-wasper-gold to-yellow-400 hover:from-yellow-500 hover:to-orange-400 text-wasper-dark border-yellow-500' :
                    'bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white border-amber-500'
                  }`}
                  disabled={isLoading}
                >
                  {isLoading && selectedPlan === key
                    ? 'Processing...'
                    : currentPlan === key
                    ? 'Current Plan'
                    : key === 'free'
                    ? 'Choose Free'
                    : `Choose ${plan.name}`}
                </Button>
              </div>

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

      {/* FAQ */}
      <div className="mt-16 max-w-3xl mx-auto">
        <h3 className="text-xl font-bold text-center text-wasper-dark mb-8">
          Frequently Asked Questions
        </h3>
        <div className="space-y-6 text-sm">
          <div>
            <h4 className="font-semibold text-wasper-dark mb-2">
              What happens if I don't see results with the Essentials plan?
            </h4>
            <p className="text-gray-600">
              We track your task completion internally. If you complete all assigned tasks for 8 weeks 
              and don't see measurable improvements, we'll offer a full refund.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-wasper-dark mb-2">
              How are weekly tasks generated?
            </h4>
            <p className="text-gray-600">
              Our AI analyzes your business goals, industry, and current challenges to create 
              personalized weekly action plans focused on high-impact marketing activities.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-wasper-dark mb-2">
              Can I upgrade or downgrade my plan?
            </h4>
            <p className="text-gray-600">
              Yes, you can change your plan at any time. Upgrades take effect immediately, 
              and downgrades take effect at the next billing cycle.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}