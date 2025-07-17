import { Button } from "@/components/ui/button";
import { Infinity, Shield, CheckCircle, Users } from "lucide-react";

export default function Hero() {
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
          
          <h1 className="text-5xl md:text-6xl font-bold text-wasper-dark mb-6 leading-tight">
            We're not just another<br />
            <span className="gradient-text">AI tool</span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-4 max-w-2xl mx-auto">
            We're the <span className="font-semibold text-wasper-dark">plug-in brain</span> for your business — from content that converts to automation that <span className="font-semibold text-wasper-dark">saves you hours</span>.
          </p>
          
          <p className="text-lg text-gray-500 mb-8">
            Let's make your email business future-proof.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              onClick={scrollToChat}
              className="bg-wasper-gold hover:bg-yellow-500 text-wasper-dark px-8 py-4 text-lg font-semibold"
            >
              Start Free Trial
            </Button>
            <Button 
              variant="outline"
              className="border-2 border-gray-300 hover:border-wasper-gold text-gray-700 hover:text-wasper-dark px-8 py-4 text-lg font-semibold"
            >
              Watch Demo
            </Button>
          </div>
          
          <div className="flex items-center justify-center space-x-8 text-sm text-gray-500 flex-wrap gap-4">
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
              <span>27 Beta Users</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
