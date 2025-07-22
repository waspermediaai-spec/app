import { Button } from "@/components/ui/button";
import ContactForm from "@/components/forms/contact-form";
import { useState } from "react";

export default function CTA() {
  const [showContactForm, setShowContactForm] = useState(false);

  const scrollToChat = () => {
    const chatSection = document.querySelector('[data-chat-section]');
    if (chatSection) {
      chatSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <section className="py-20 bg-gradient-to-r from-wasper-gold to-wasper-gold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-wasper-dark mb-6 px-4">
            Ready to Scale Your Business?
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-wasper-dark mb-8 max-w-3xl mx-auto px-4">
            Join smart business owners who are already using Smart AI + Human Emotion to drive growth, increase conversions, and build lasting success.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={scrollToChat}
              className="bg-wasper-dark hover:bg-wasper-dark text-white px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold w-full sm:w-auto"
            >
              Try Our FREE Wasper AI
            </Button>
            <Button 
              onClick={() => setShowContactForm(true)}
              variant="outline"
              className="border-2 border-wasper-dark text-wasper-dark hover:bg-wasper-dark hover:text-white px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold w-full sm:w-auto"
            >
              FREE AI + Human Review
            </Button>
          </div>
        </div>
      </section>

      {showContactForm && (
        <ContactForm 
          isOpen={showContactForm}
          onClose={() => setShowContactForm(false)}
          formType="strategy"
        />
      )}
    </>
  );
}
