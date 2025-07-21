import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HeroChatSection from "@/components/sections/hero-chat";
import SubscriptionPlans from "@/components/pricing/subscription-plans";
import Testimonials from "@/components/sections/testimonials";
import AnalyticsDebugPanel from "@/components/debug/analytics-panel";
import { useLocation } from "wouter";
import { TrendingUp, Check } from "lucide-react";

export default function Home() {
  const [, navigate] = useLocation();

  const handlePlanSelect = (planId: string) => {
    if (planId === 'free') {
      // For free plan, user can start using chat immediately
      const chatSection = document.querySelector('[data-chat-section]');
      if (chatSection) {
        chatSection.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // For paid plans, redirect to onboarding
      navigate('/onboarding');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroChatSection />
        <section id="pricing" className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header Section */}
            <div className="text-center mb-16">
              <div className="inline-block p-4 bg-wasper-gold rounded-full mb-6 shadow-lg">
                <TrendingUp className="w-12 h-12 text-wasper-dark" />
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold text-wasper-dark mb-6">
                Your AI Marketing Assistant
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-12">
                Start with free AI chat, then upgrade to get personalized weekly task lists and strategy guidance
              </p>
              
              {/* Promotional Quote Banner - Acting as separator */}
              <div className="bg-gradient-to-r from-wasper-gold to-yellow-400 rounded-2xl p-8 max-w-5xl mx-auto shadow-2xl border border-yellow-300 mb-16">
                <h3 className="text-3xl font-bold text-wasper-dark mb-4">
                  "Choose Your Marketing Assistant Plan"
                </h3>
                <p className="text-xl text-wasper-dark font-semibold">
                  Start with free AI chat, then upgrade for weekly task management and human support
                </p>
              </div>
            </div>
            
            {/* Pricing Cards Section */}
            <SubscriptionPlans
              onPlanSelect={handlePlanSelect}
            />
            
            {/* Trust Badges - Moved directly under pricing plans */}
            <div className="mt-16 text-center">
              <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500">
                <div className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>No setup fees</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Cancel anytime</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>GDPR compliant</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Irish business focused</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Wasper AI Philosophy Strip - Moved to create break before FAQ */}
          <div className="bg-wasper-dark py-12 mt-20 mb-16">
            <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
              <blockquote className="text-xl sm:text-2xl font-medium text-white italic mb-6 leading-relaxed">
                "Use Wasper AI as your strategic partner — but apply it with your brand in mind"
              </blockquote>
              <div className="text-wasper-gold">
                <p className="font-semibold text-lg">Wasper AI Philosophy</p>
                <p className="text-sm opacity-90 mt-1">Dublin-based Marketing Intelligence Platform</p>
              </div>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* FAQ - Moved to after philosophy strip */}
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
        </section>
        <Testimonials />
      </main>
      <Footer />
      <AnalyticsDebugPanel />
    </div>
  );
}
