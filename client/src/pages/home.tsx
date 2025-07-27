import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HeroChatSection from "@/components/sections/hero-chat";
import SubscriptionPlans from "@/components/pricing/subscription-plans";
import Testimonials from "@/components/sections/testimonials";
import AnalyticsDebugPanel from "@/components/debug/analytics-panel";
import { useLocation } from "wouter";
import { TrendingUp, Check, Shield } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [, navigate] = useLocation();

  // Ensure page starts at top without auto-scroll
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handlePlanSelect = (planId: string) => {
    console.log('Home page - Plan selected:', planId);
    
    if (planId === 'free') {
      // For free plan, user can start using chat immediately
      const chatSection = document.querySelector('[data-chat-section]');
      if (chatSection) {
        chatSection.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (planId === 'essentials') {
      // Direct checkout for Essentials plan
      console.log('Redirecting to checkout for essentials with direct=true');
      navigate('/checkout?plan=essentials&direct=true');
    } else if (planId === 'growth') {
      // Growth plan users go to calendar booking for consultation
      console.log('Redirecting to calendar booking for Growth plan');
      navigate('/calendar-booking');
    } else if (planId === 'impact') {
      // Impact plan users go to specialized calendar booking with discovery questions
      console.log('Redirecting to Impact plan calendar booking');
      navigate('/calendar-booking-impact');
    } else {
      // Fallback for any other plans
      navigate('/onboarding');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Temporary Admin Navigation Button */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={() => navigate('/admin-login')}
          className="bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark font-medium shadow-lg"
          size="sm"
        >
          <Shield className="w-4 h-4 mr-2" />
          Admin Access
        </Button>
      </div>
      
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
                The Smartest Way to Build Your Brand
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-12">
                Strategic marketing plans powered by AI — guided by real experts, for Irish businesses.
              </p>
              
              {/* Promotional Quote Banner - Acting as separator */}
              <div className="bg-gradient-to-r from-wasper-gold to-wasper-gold rounded-xl p-4 max-w-3xl mx-auto shadow-lg border border-wasper-gold mb-12">
                <h3 className="text-xl font-bold text-wasper-dark mb-2">
                  "Pick Your Plan, Power Your Brand"
                </h3>
                <p className="text-base text-wasper-dark font-medium">
                  Try the free plan or unlock advanced tools and expert support when you're ready.
                </p>
              </div>
            </div>
            
            {/* Pricing Cards Section */}
            <SubscriptionPlans
              onPlanSelect={handlePlanSelect}
            />
            
            {/* Trust Badges - Moved directly under pricing plans */}
            <div className="mt-8 text-center">
              <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-500">
                <div className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>No setup fees</span>
                </div>
                <div className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span>Cancel anytime**</span>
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
          
          {/* Wasper AI Philosophy Strip */}
          <div className="bg-wasper-dark py-12 mt-12">
            <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
              <p className="text-lg sm:text-xl text-white/95 italic leading-relaxed mb-4">
                "We're not just marketers — we're storytellers with a purpose. At Wasper Media, we use strategy and tech to help real businesses tell better stories and reach the people that matter."
              </p>
              <div className="text-wasper-gold">
                <p className="font-semibold text-base">Wasper AI Philosophy</p>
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
