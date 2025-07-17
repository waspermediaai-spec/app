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
            AI-powered intelligence. Human-powered emotion.<br />
            Start in minutes — not months.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-6">
              <Settings className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-wasper-dark mb-4">1. AI Intelligence Briefing</h3>
            <p className="text-gray-600">
              Share your brand voice and content goals. Our AI analyses your audience and industry trends whilst our team understands your unique story.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-wasper-dark mb-4">2. Human-AI Content Creation</h3>
            <p className="text-gray-600">
              AI provides data-driven insights and optimisation. Our creative team adds emotional depth and authentic storytelling that connects with your audience.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-6">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-wasper-dark mb-4">3. Intelligent Optimisation</h3>
            <p className="text-gray-600">
              AI tracks performance and identifies opportunities. Human strategists adapt your content strategy based on real audience engagement and emotions.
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
