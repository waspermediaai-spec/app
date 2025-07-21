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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-wasper-dark mb-4">
          Choose Your Marketing Assistant Plan
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Start with free AI chat, then upgrade for weekly task management and human support
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(PLANS).map(([key, plan]) => {
          const isSelected = selectedPlan === key;
          const isPopular = key === 'essentials';
          
          return (
            <Card
              key={key}
              className={`relative p-6 ${
                isSelected
                  ? 'ring-2 ring-wasper-gold shadow-lg scale-105'
                  : isPopular
                  ? 'border-2 border-wasper-gold shadow-md'
                  : 'border shadow-sm hover:shadow-md'
              } transition-all duration-200 cursor-pointer`}
              onClick={() => !isLoading && handlePlanSelect(key)}
            >
              {/* Badge */}
              {getPlanBadge(key) && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  {getPlanBadge(key)}
                </div>
              )}

              {/* Header */}
              <div className="text-center mb-4">
                <div className="flex justify-center mb-2">
                  {getPlanIcon(key)}
                </div>
                <h3 className="text-xl font-bold text-wasper-dark">{plan.name}</h3>
                <div className="mt-2">
                  {plan.price === 0 ? (
                    <span className="text-2xl font-bold text-green-600">Free</span>
                  ) : (
                    <div>
                      <span className="text-3xl font-bold text-wasper-dark">€{plan.price}</span>
                      <span className="text-gray-500">/{plan.interval}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Button
                className={`w-full font-semibold ${
                  isSelected
                    ? 'bg-wasper-gold hover:bg-yellow-500 text-wasper-dark'
                    : key === 'free'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'border-2 border-wasper-gold text-wasper-dark hover:bg-wasper-gold hover:text-wasper-dark'
                } transition-colors duration-200`}
                variant={isSelected ? 'default' : 'outline'}
                disabled={isLoading}
              >
                {isLoading && selectedPlan === key
                  ? 'Processing...'
                  : currentPlan === key
                  ? 'Current Plan'
                  : key === 'free'
                  ? 'Start Free'
                  : `Choose ${plan.name}`}
              </Button>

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

      {/* Trust Indicators */}
      <div className="mt-12 text-center">
        <div className="flex justify-center items-center space-x-8 text-sm text-gray-500">
          <div className="flex items-center">
            <Check className="w-4 h-4 text-green-500 mr-1" />
            <span>No setup fees</span>
          </div>
          <div className="flex items-center">
            <Check className="w-4 h-4 text-green-500 mr-1" />
            <span>Cancel anytime</span>
          </div>
          <div className="flex items-center">
            <Check className="w-4 h-4 text-green-500 mr-1" />
            <span>GDPR compliant</span>
          </div>
          <div className="flex items-center">
            <Check className="w-4 h-4 text-green-500 mr-1" />
            <span>Irish business focused</span>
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