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
                <div className="mb-4">
                  {plan.price === 0 ? (
                    <span className="text-3xl font-bold text-green-600">Free</span>
                  ) : (
                    <div>
                      <span className="text-4xl font-bold text-wasper-dark">€{plan.price}</span>
                      <span className="text-lg text-gray-500">/{plan.interval}</span>
                    </div>
                  )}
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

              {/* CTA Button */}
              <div className="mt-auto">
                <Button
                  className={`w-full py-4 font-semibold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 ${
                    isSelected
                      ? 'bg-wasper-gold hover:bg-yellow-500 text-wasper-dark'
                      : key === 'free'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : isPopular
                      ? 'bg-wasper-gold hover:bg-yellow-500 text-wasper-dark'
                      : 'border-2 border-wasper-gold text-wasper-dark hover:bg-wasper-gold hover:text-wasper-dark'
                  }`}
                  variant={isSelected || key === 'free' || isPopular ? 'default' : 'outline'}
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

      {/* Wasper AI Ethos Strip */}
      <div className="mt-20 mb-16">
        <div className="bg-gradient-to-r from-wasper-gold to-yellow-400 rounded-2xl p-8 text-center shadow-2xl border border-yellow-300">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-wasper-dark mb-4">
              Wasper AI - Your Strategic Marketing Partner
            </h3>
            <p className="text-lg text-wasper-dark font-semibold mb-2">
              "Use Wasper AI as your strategic partner — but apply it with your brand in mind"
            </p>
            <p className="text-base text-wasper-dark opacity-90">
              Powered by advanced AI technology to deliver personalized marketing strategies for Irish businesses
            </p>
          </div>
        </div>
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