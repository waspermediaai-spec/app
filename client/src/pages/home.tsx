import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HeroChatSection from "@/components/sections/hero-chat";
import SubscriptionPlans from "@/components/pricing/subscription-plans";
import Testimonials from "@/components/sections/testimonials";
import AnalyticsDebugPanel from "@/components/debug/analytics-panel";
import { useLocation } from "wouter";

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
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-wasper-dark mb-4">
              Your AI Marketing Assistant
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Start with free AI chat, then upgrade to get personalized weekly task lists and strategy guidance
            </p>
          </div>
          <SubscriptionPlans
            onPlanSelect={handlePlanSelect}
          />
        </section>
        <Testimonials />
      </main>
      <Footer />
      <AnalyticsDebugPanel />
    </div>
  );
}
