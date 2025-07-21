import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Brain, Menu, X } from "lucide-react";
import { useLocation } from "wouter";
import BetaSignupForm from "@/components/forms/beta-signup-form";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showBetaForm, setShowBetaForm] = useState(false);
  const [location, navigate] = useLocation();

  const scrollToSection = (sectionId: string) => {
    // If we're not on the home page, navigate there first
    if (location !== "/") {
      navigate("/");
      // Wait for navigation, then scroll
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsMenuOpen(false);
  };

  const handleLogoClick = () => {
    navigate("/");
    // Scroll to top after navigation
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          {/* Logo on the left */}
          <div className="flex items-center">
            <div 
              className="flex-shrink-0 flex items-center cursor-pointer hover:opacity-80 active:opacity-60 transition-all duration-200 active:scale-95"
              onClick={handleLogoClick}
            >
              <div className="w-8 h-8 bg-wasper-gold rounded-lg flex items-center justify-center mr-3">
                <Brain className="text-white w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-wasper-dark">Wasper.ai</span>
                <span className="text-[10px] text-gray-500 font-light -mt-1">A Wasper Media Company</span>
              </div>
            </div>
          </div>
          
          {/* Centered Desktop Navigation */}
          <div className="hidden md:flex flex-1 justify-center">
            <nav className="flex space-x-2">
              <button
                onClick={() => scrollToSection('pricing')}
                className="text-gray-700 hover:text-wasper-gold hover:bg-wasper-gold/10 transition-all font-bold px-4 py-2 rounded-lg"
              >
                Pricing
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-700 hover:text-wasper-gold hover:bg-wasper-gold/10 transition-all font-bold px-4 py-2 rounded-lg"
              >
                Launch Wasper
              </button>
              <button
                onClick={() => navigate('/about')}
                className="text-gray-700 hover:text-wasper-gold hover:bg-wasper-gold/10 transition-all font-bold px-4 py-2 rounded-lg"
              >
                About Us
              </button>
              <button
                onClick={() => {
                  // Scroll to video section if on home page, otherwise navigate
                  if (location === "/") {
                    const videoSection = document.querySelector('[data-video-section]');
                    if (videoSection) {
                      videoSection.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      navigate('/how-it-works');
                    }
                  } else {
                    navigate('/how-it-works');
                  }
                }}
                className="text-gray-700 hover:text-wasper-gold hover:bg-wasper-gold/10 transition-all font-bold px-4 py-2 rounded-lg"
              >
                How Wasper Works
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="text-gray-700 hover:text-wasper-gold hover:bg-wasper-gold/10 transition-all font-bold px-4 py-2 rounded-lg"
              >
                Get in Touch
              </button>
            </nav>
          </div>

          {/* Mobile menu button on the right */}
          <div className="md:hidden ml-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
              <button
                onClick={() => scrollToSection('pricing')}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors font-bold"
              >
                Pricing
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors font-bold"
              >
                Launch Wasper
              </button>
              <button
                onClick={() => navigate('/about')}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors font-bold"
              >
                About Us
              </button>
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  // Scroll to video section if on home page, otherwise navigate
                  if (location === "/") {
                    const videoSection = document.querySelector('[data-video-section]');
                    if (videoSection) {
                      videoSection.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      navigate('/how-it-works');
                    }
                  } else {
                    navigate('/how-it-works');
                  }
                }}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors font-bold"
              >
                How Wasper Works
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors font-bold"
              >
                Get in Touch
              </button>
            </div>
          </div>
        )}

      </div>
      
      <BetaSignupForm 
        isOpen={showBetaForm} 
        onClose={() => setShowBetaForm(false)} 
      />
    </nav>
  );
}