import { Button } from "@/components/ui/button";
import { Infinity, Shield, CheckCircle, Users } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import BetaSignupForm from "@/components/forms/beta-signup-form";
import Typewriter from "@/components/ui/typewriter";

export default function Hero() {
  const [showBetaForm, setShowBetaForm] = useState(false);
  
  const { data: chatCount } = useQuery({
    queryKey: ["/api/chat/interactions-count"],
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
  });

  const scrollToChat = () => {
    const chatSection = document.querySelector('[data-chat-section]');
    if (chatSection) {
      chatSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="bg-gradient-to-br from-wasper-light to-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="flex items-center justify-center mb-6">
            <Infinity className="text-wasper-gold mr-3 w-6 h-6" />
            <span className="text-gray-600 font-medium">Infinite possibilities. One intelligent partner.</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-wasper-dark mb-6 leading-tight animate-fade-in-up">
            We're not just another<br className="hidden sm:block" />
            <span className="block sm:inline">
              <Typewriter 
                words={["AI tool", "chatbot", "automation", "assistant", "solution"]} 
                className="gradient-text"
                speed={150}
                deleteSpeed={100}
                delay={3000}
                mobileSpeed={120}
                mobileDeleteSpeed={80}
                mobileDelay={2000}
              />
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-600 mb-4 max-w-2xl mx-auto px-4 sm:px-0">
            We're the <span className="font-semibold text-wasper-dark">plug-in brain</span> for your business — from content that converts to automation that <span className="font-semibold text-wasper-dark">saves you hours</span>.
          </p>
          
          <p className="text-base sm:text-lg text-gray-500 mb-8 px-4 sm:px-0">
            Let's make your business future-proof.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-12 px-4 sm:px-0">
            <Button 
              onClick={() => setShowBetaForm(true)}
              className="bg-wasper-gold hover:bg-wasper-gold text-wasper-dark px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold"
            >
              Free AI + Human Review
            </Button>
            <Button 
              onClick={scrollToChat}
              variant="outline"
              className="border-2 border-green-500 hover:border-green-600 text-green-700 hover:text-green-800 px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold bg-green-50 hover:bg-green-100"
            >
              Try FREE Wasper AI
            </Button>
          </div>
          
          <div className="flex items-center justify-center space-x-4 sm:space-x-8 text-xs sm:text-sm text-gray-500 flex-wrap gap-2 sm:gap-4 px-4 sm:px-0">
            <div className="flex items-center">
              <Shield className="text-wasper-gold mr-2 w-4 h-4" />
              <span>Enterprise Security</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="text-green-500 mr-2 w-4 h-4" />
              <span>GDPR Compliant</span>
            </div>
            <div className="flex items-center">
              <Users className="text-wasper-gold mr-2 w-4 h-4" />
              <span>{chatCount?.count || 176} AI Interactions</span>
            </div>
          </div>
        </div>
      </div>
      
      <BetaSignupForm 
        isOpen={showBetaForm} 
        onClose={() => setShowBetaForm(false)} 
      />
    </section>
  );
}
