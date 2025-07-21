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
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div 
              className="flex-shrink-0 flex items-center cursor-pointer hover:opacity-80 active:opacity-60 transition-all duration-200 active:scale-95"
              onClick={handleLogoClick}
            >
              <div className="w-8 h-8 bg-wasper-gold rounded-lg flex items-center justify-center mr-3">
                <Brain className="text-white w-4 h-4" />
              </div>
              <span className="text-xl font-bold text-wasper-dark">Wasper.ai</span>
              <span className="ml-2 px-2 py-1 bg-wasper-gold text-xs font-medium text-wasper-dark rounded-full">
                BETA
              </span>
            </div>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <nav className="flex space-x-8">
              <button
                onClick={handleLogoClick}
                className="text-gray-700 hover:text-wasper-gold transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="text-gray-700 hover:text-wasper-gold transition-colors"
              >
                Plans
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-700 hover:text-wasper-gold transition-colors"
              >
                Dashboard
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="text-gray-700 hover:text-wasper-gold transition-colors"
              >
                Contact
              </button>
            </nav>

            <Button 
              onClick={() => setShowBetaForm(true)}
              className="bg-wasper-gold hover:bg-yellow-500 text-wasper-dark px-4 py-2 text-sm font-semibold transition-colors"
            >
              Get Started
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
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
                onClick={handleLogoClick}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors"
              >
                Plans
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors"
              >
                Dashboard
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="block w-full text-left px-3 py-2 text-gray-700 hover:text-wasper-gold transition-colors"
              >
                Contact
              </button>
              <div className="px-3 py-2">
                <Button 
                  onClick={() => setShowBetaForm(true)}
                  className="w-full bg-wasper-gold hover:bg-yellow-500 text-wasper-dark font-semibold"
                >
                  Get Started
                </Button>
              </div>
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