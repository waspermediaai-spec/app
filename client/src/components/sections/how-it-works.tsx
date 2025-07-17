import { Button } from "@/components/ui/button";
import { Settings, Zap, TrendingUp } from "lucide-react";
import { useState } from "react";
import BetaSignupForm from "@/components/forms/beta-signup-form";

export default function HowItWorks() {
  const [showBetaForm, setShowBetaForm] = useState(false);
  return (
    <section id="how-it-works" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-wasper-dark mb-4">How Wasper.ai Works</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            AI-powered intelligence with human execution for businesses. Get started in minutes, you don't have to wait months to get started.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-6">
              <Settings className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-wasper-dark mb-4">1. Quick Setup</h3>
            <p className="text-gray-600">
              Connect your business data and tell us about your goals. Our AI learns your brand voice and target audience in minutes.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-wasper-dark mb-4">2. AI Automation</h3>
            <p className="text-gray-600">
              Watch as Wasper AI creates content, manages campaigns, and nurtures leads automatically while you focus on running your business.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-wasper-dark mb-4">3. Track & Optimize</h3>
            <p className="text-gray-600">
              Get real-time insights and recommendations. Our AI continuously optimizes your marketing for better results.
            </p>
          </div>
        </div>
        
        <div className="text-center mt-12">
          <Button 
            onClick={() => setShowBetaForm(true)}
            className="bg-wasper-gold hover:bg-yellow-500 text-wasper-dark px-8 py-3 font-semibold"
          >
            Get Started - Free Beta Access
          </Button>
        </div>
      </div>
      
      <BetaSignupForm 
        isOpen={showBetaForm} 
        onClose={() => setShowBetaForm(false)} 
      />
    </section>
  );
}
