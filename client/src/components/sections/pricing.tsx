import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import ContactForm from "@/components/forms/contact-form";
import { useState } from "react";

export default function Pricing() {
  const [showContactForm, setShowContactForm] = useState(false);

  const plans = [
    {
      name: "Starter",
      description: "Perfect for small businesses",
      price: "€99",
      period: "/month",
      features: [
        "AI Brand Strategy",
        "Basic Campaign Management", 
        "Monthly Reports"
      ],
      buttonText: "Start Free Trial",
      buttonVariant: "outline" as const,
      popular: false
    },
    {
      name: "Professional",
      description: "For growing businesses",
      price: "€299", 
      period: "/month",
      features: [
        "Everything in Starter",
        "Advanced Analytics",
        "Content Creation",
        "Priority Support"
      ],
      buttonText: "Start Free Trial",
      buttonVariant: "default" as const,
      popular: true
    },
    {
      name: "Business",
      description: "AI + Human expertise combined",
      price: "From €999",
      period: "",
      features: [
        "Everything in Professional",
        "Custom AI Training",
        "Dedicated Account Manager", 
        "Onsite Video & Content Filming"
      ],
      buttonText: "Contact Sales",
      buttonVariant: "outline" as const,
      popular: false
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
            <h2 className="text-4xl font-bold text-wasper-dark mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Affordable AI solutions designed specifically for small businesses.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            {plans.map((plan, index) => (
              <div 
                key={index} 
                className={`bg-white rounded-xl p-8 relative ${
                  plan.popular ? 'border-2 border-wasper-gold' : 'border border-gray-200'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-wasper-gold text-wasper-dark px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <h3 className="text-2xl font-bold text-wasper-dark mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-6">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-wasper-dark">{plan.price}</span>
                  <span className="text-gray-600">{plan.period}</span>
                </div>
                
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <Button 
                  variant={plan.buttonVariant}
                  className={`w-full py-3 font-semibold ${
                    plan.buttonVariant === 'default' 
                      ? 'bg-wasper-gold hover:bg-yellow-500 text-wasper-dark' 
                      : 'border-2 border-gray-300 hover:border-wasper-gold text-gray-700 hover:text-wasper-dark'
                  }`}
                  onClick={plan.buttonText === "Contact Sales" ? handleContactSales : undefined}
                >
                  {plan.buttonText}
                </Button>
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
