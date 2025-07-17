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
      <section className="py-20 bg-gradient-to-r from-wasper-gold to-yellow-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-wasper-dark mb-6">
            Ready to Plug in Your Business Brain?
          </h2>
          <p className="text-xl text-wasper-dark mb-8 max-w-3xl mx-auto">
            Join smart small business owners who are already using Wasper.ai to save time, increase conversions, and future-proof their growth.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={scrollToChat}
              className="bg-wasper-dark hover:bg-gray-800 text-white px-8 py-4 text-lg font-semibold"
            >
              Start Your Free Trial
            </Button>
            <Button 
              onClick={() => setShowContactForm(true)}
              variant="outline"
              className="border-2 border-wasper-dark text-wasper-dark hover:bg-wasper-dark hover:text-white px-8 py-4 text-lg font-semibold"
            >
              Schedule a Demo
            </Button>
          </div>
        </div>
      </section>

      {showContactForm && (
        <ContactForm 
          isOpen={showContactForm}
          onClose={() => setShowContactForm(false)}
          formType="demo"
        />
      )}
    </>
  );
}
