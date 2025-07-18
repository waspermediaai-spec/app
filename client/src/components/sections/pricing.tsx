import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import ContactForm from "@/components/forms/contact-form";
import { useState } from "react";

export default function Pricing() {
  const [showContactForm, setShowContactForm] = useState(false);

  const plans = [
    {
      name: "Launch Plan",
      description: "Perfect for small businesses ready to make a smart start",
      price: "€299",
      period: "/month",
      features: [
        "AI Competitor & Market Research",
        "AI-Powered Strategy Creation",
        "Meta Paid Ads Campaign Setup",
        "Monthly Insights Report",
        "Basic AI content creation"
      ],
      buttonText: "Free AI + Human Review",
      buttonVariant: "default" as const,
      popular: false
    },
    {
      name: "Growth Plan",
      description: "For businesses ready to scale up with content + ads",
      price: "€699", 
      period: "/month",
      features: [
        "Everything in the Launch Plan",
        "Meta & Google Ads Management",
        "AI content creation", 
        "Brand Guide Development",
        "Priority Customer Support"
      ],
      buttonText: "Free AI + Human Review",
      buttonVariant: "default" as const,
      popular: false,
      badge: "Best Value"
    },
    {
      name: "Impact Plan",
      description: "Human + AI expertise. Custom strategy, content & scale",
      price: "From €999",
      period: "/month",
      features: [
        "Everything in Growth Plan",
        "Dedicated Account Manager",
        "Social Media Management",
        "Monthly Strategy Calls",
        "On-site Video & Content Creation",
        "Full-Funnel Campaign Strategy",
        "Human-Crafted + AI-Optimised Content"
      ],
      buttonText: "Free AI + Human Review",
      buttonVariant: "default" as const,
      popular: false,
      badge: "Bestseller",
      subtitle: "Pricing may vary based on business size, goals, and scope.",
      description2: "Our most popular plan — combining AI precision with human creativity to deliver strategy, content, and growth that truly makes an impact."
    }
  ];

  const handleContactSales = () => {
    setShowContactForm(true);
  };

  return (
    <>
      <section id="pricing" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-wasper-dark mb-4 px-4">Full-Service Marketing, Powered by AI + Humans</h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto mb-2 px-4">
              Let us handle your marketing with the perfect blend of AI and human creativity.
            </p>
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto mb-4 px-4">
              Choose from tailored service packages that deliver real results.
            </p>
            <p className="text-sm text-gray-500 max-w-2xl mx-auto mb-4 px-4">
              <strong>Note:</strong> The <strong>Wasper AI chat is FREE to use</strong>. These packages are for our full, done-for-you services.
            </p>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
              Smart AI. Human Emotion. Designed for Irish businesses.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <div 
                key={index} 
                className={`bg-white rounded-xl p-6 md:p-8 relative ${
                  plan.popular ? 'border-2 border-wasper-gold' : 'border border-gray-200'
                } h-full flex flex-col`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-wasper-gold text-wasper-dark px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-wasper-gold text-wasper-dark px-4 py-1 rounded-full text-sm font-medium">
                      {plan.badge}
                    </span>
                  </div>
                )}
                
                <h3 className="text-2xl font-bold text-wasper-dark mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-6">{plan.description}</p>
                {plan.subtitle && (
                  <p className="text-sm text-gray-500 mb-4 italic">{plan.subtitle}</p>
                )}
                <div className="mb-6">
                  <span className="text-4xl font-bold text-wasper-dark">{plan.price}</span>
                  <span className="text-gray-600">{plan.period}</span>
                </div>
                
                <ul className="space-y-3 mb-8 flex-grow">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {plan.description2 && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">{plan.description2}</p>
                  </div>
                )}
                
                <div className="mt-auto">
                  <Button 
                    variant={plan.buttonVariant}
                    className={`w-full py-3 font-semibold ${
                      plan.buttonVariant === 'default' 
                        ? 'bg-wasper-gold hover:bg-yellow-500 text-wasper-dark' 
                        : 'border-2 border-gray-300 hover:border-wasper-gold text-gray-700 hover:text-wasper-dark'
                    }`}
                    onClick={handleContactSales}
                  >
                    {plan.buttonText}
                  </Button>
                  
                  <p className="text-xs text-gray-500 mt-3 text-center">T&C apply</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {showContactForm && (
        <ContactForm 
          isOpen={showContactForm}
          onClose={() => setShowContactForm(false)}
          formType="sales"
        />
      )}
    </>
  );
}
