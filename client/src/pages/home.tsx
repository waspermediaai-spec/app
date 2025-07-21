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
        <section id="pricing" className="py-24 bg-gradient-to-b from-wasper-dark to-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header Section */}
            <div className="text-center mb-20">
              <div className="inline-block p-3 bg-wasper-gold rounded-full mb-6">
                <TrendingUp className="w-10 h-10 text-wasper-dark" />
              </div>
              <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6">
                Your AI Marketing Assistant
              </h2>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
                Start with free AI chat, then upgrade to get personalized weekly task lists and strategy guidance
              </p>
              
              {/* Promotional Banner */}
              <div className="bg-gradient-to-r from-wasper-gold to-yellow-400 rounded-2xl p-6 max-w-4xl mx-auto shadow-xl border-2 border-yellow-300">
                <h3 className="text-2xl font-bold text-wasper-dark mb-4">
                  Choose Your Marketing Assistant Plan
                </h3>
                <p className="text-lg text-wasper-dark font-medium">
                  Start with free AI chat, then upgrade for weekly task management and human support
                </p>
              </div>
            </div>
            
            <SubscriptionPlans
              onPlanSelect={handlePlanSelect}
            />
            
            {/* Trust Badges */}
            <div className="bg-wasper-gold rounded-3xl p-8 mt-20">
              <div className="flex flex-wrap justify-center items-center gap-12 text-wasper-dark">
                <div className="flex items-center font-bold text-lg">
                  <Check className="w-6 h-6 text-wasper-dark mr-3" />
                  <span>No setup fees</span>
                </div>
                <div className="flex items-center font-bold text-lg">
                  <Check className="w-6 h-6 text-wasper-dark mr-3" />
                  <span>Cancel anytime</span>
                </div>
                <div className="flex items-center font-bold text-lg">
                  <Check className="w-6 h-6 text-wasper-dark mr-3" />
                  <span>GDPR compliant</span>
                </div>
                <div className="flex items-center font-bold text-lg">
                  <Check className="w-6 h-6 text-wasper-dark mr-3" />
                  <span>Irish business focused</span>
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
