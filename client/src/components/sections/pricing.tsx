import { Button } from "@/components/ui/button";
import { Check, X, MessageSquare, Sparkles, TrendingUp, Crown } from "lucide-react";
import { useLocation } from "wouter";

export default function Pricing() {
  const [, navigate] = useLocation();

  const handlePlanSelection = (planName: string) => {
    const planKey = planName.toLowerCase();
    
    console.log('Plan selected:', planName, 'Navigating to:', planKey);
    
    if (planName === 'Free') {
      // Scroll to chat section
      const chatSection = document.getElementById('chat');
      if (chatSection) {
        chatSection.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (planName === 'Essentials') {
      // Direct to checkout for immediate payment - UPDATED FLOW
      console.log('Redirecting to checkout with direct=true');
      navigate(`/checkout?plan=${planKey}&direct=true`);
    } else if (planName === 'Growth') {
      // Growth plan users go to calendar booking instead of payment
      console.log('Redirecting to calendar booking for Growth plan');
      navigate('/calendar-booking');
    } else if (planName === 'Impact') {
      // Impact plan users go to specialized calendar booking with discovery questions
      console.log('Redirecting to Impact plan calendar booking');
      navigate('/calendar-booking-impact');
    } else {
      // Other plans go through login/signup first
      navigate(`/login?plan=${planKey}`);
    }
  };

  const getExcludedFeatures = (planName: string) => {
    switch (planName) {
      case 'Free':
        return [
          'Full AI plan builder',
          'Weekly task checklists', 
          'Progress tracking dashboard',
          'Email support',
          'Task completion analytics',
          'Automated reminders',
          'Google Cloud Storage',
          'Platform integrations (Facebook, Google, TikTok, Analytics, Search Console, Mailchimp)',
          'Human support calls',
          'Paid ads management',
          'Dedicated account manager',
          'Video shoots',
          'Custom campaigns'
        ];
      case 'Essentials':
        return [
          '30-min strategy calls',
          'Human support calls',
          'All platform integrations (available as +€79/mo add-on)',
          'Advanced analytics and industry reports',
          'Paid ads campaigns management on Meta, Google, TikTok',
          'Dedicated account manager',
          'Video shoots',
          'Custom campaigns',
          'WhatsApp Business integration',
          'Staff collaboration tools'
        ];
      case 'Growth':
        return [
          'Full human + AI service',
          'Content creation',
          'Dedicated account manager',
          'Video shoots',
          'WhatsApp Business integration',
          'Staff collaboration tools'
        ];
      case 'Impact':
        return []; // Impact has everything
      default:
        return [];
    }
  };

  const plans = [
    {
      name: "Free",
      price: "Free",
      period: "",
      icon: MessageSquare,
      color: "from-wasper-gold to-wasper-gold",
      borderColor: "border-wasper-gold hover:border-wasper-gold",
      features: [
        "Chatbot access only",
        "Basic AI conversations",
        "Marketing persona selection"
      ],
      buttonText: "Choose Free",
      buttonColor: "bg-wasper-gold hover:bg-wasper-gold text-wasper-dark border-wasper-gold",
      popular: false
    },
    {
      name: "Essentials",
      price: "€49",
      period: "/month",
      icon: Sparkles,
      color: "from-wasper-gold to-orange-500",
      borderColor: "border-orange-300 hover:border-orange-400",
      features: [
        "Full AI plan builder",
        "Weekly task checklists",
        "Progress tracking dashboard",
        "Email support",
        "Task completion analytics",
        "Automated reminders",
        "5GB Google Cloud Storage"
      ],
      buttonText: "Start My Plan",
      buttonColor: "bg-gradient-to-r from-wasper-gold to-orange-500 hover:from-wasper-gold hover:to-orange-600 text-white border-orange-400",
      popular: false
    },
    {
      name: "Growth",
      price: "€399",
      period: "/month",
      icon: TrendingUp,
      color: "from-orange-500 to-red-500",
      borderColor: "border-wasper-gold hover:border-wasper-gold",
      badge: "Most Popular",
      features: [
        "Everything in Essentials",
        "30-min strategy call/month",
        "Paid ads campaigns management on Meta, Google, TikTok",
        "Priority support",
        "Custom strategy adjustments",
        "25GB Google Cloud Storage"
      ],
      buttonText: "Book Consultation",
      buttonColor: "bg-gradient-to-r from-wasper-gold to-wasper-gold hover:from-wasper-gold hover:to-orange-400 text-wasper-dark border-wasper-gold",
      popular: true
    },
    {
      name: "Impact",
      price: "€899",
      period: "/month",
      icon: Crown,
      color: "from-wasper-gold to-wasper-gold",
      borderColor: "border-wasper-gold hover:border-wasper-gold",
      features: [
        "Everything in Growth",
        "Full human + AI service",
        "Content creation",
        "Dedicated account manager",
        "Video shoots",
        "Custom campaigns",
        "50GB Google Cloud Storage"
      ],
      buttonText: "Book Discovery Call",
      buttonColor: "bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark border-wasper-gold",
      popular: false
    }
  ];

  return (
    <section id="pricing" className="py-24 bg-gradient-to-b from-wasper-dark to-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-20">
          <div className="inline-block p-3 bg-wasper-gold rounded-full mb-6">
            <TrendingUp className="w-10 h-10 text-wasper-dark" />
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6">
            Your AI Marketing Assistant
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
            Start with free AI chat, then upgrade to get personalized weekly task lists and strategy guidance
          </p>
          
          {/* Promotional Banner */}
          <div className="bg-gradient-to-r from-wasper-gold to-wasper-gold rounded-2xl p-6 max-w-4xl mx-auto shadow-xl border-2 border-wasper-gold">
            <h3 className="text-2xl font-bold text-wasper-dark mb-4">
              Choose Your Marketing Assistant Plan
            </h3>
            <p className="text-lg text-wasper-dark font-medium">
              Start with free AI chat, then upgrade for weekly task management and human support
            </p>
          </div>
        </div>
        
        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 max-w-7xl mx-auto">
          {plans.map((plan, index) => {
            const IconComponent = plan.icon;
            return (
              <div 
                key={index} 
                className={`bg-white rounded-3xl p-8 relative border-2 ${plan.borderColor} hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-3 hover:scale-105 ${
                  plan.popular ? 'scale-110 shadow-2xl border-wasper-gold' : 'border-gray-200'
                } h-full flex flex-col min-h-[600px]`}
              >
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-wasper-gold via-yellow-400 to-wasper-gold text-wasper-dark px-8 py-3 rounded-full text-base font-black shadow-2xl border-2 border-wasper-gold">
                      ⭐ {plan.badge}
                    </span>
                  </div>
                )}
                
                {/* Human+AI badge for Impact plan */}
                {plan.name === 'Impact' && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-full text-base font-black shadow-2xl border-2 border-purple-600">
                      Human+AI
                    </span>
                  </div>
                )}
                
                {/* Icon & Header */}
                <div className="text-center mb-8">
                  <div className={`w-20 h-20 bg-gradient-to-br ${plan.color} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl transform rotate-3 hover:rotate-0 transition-transform duration-300`}>
                    <IconComponent className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-3xl font-black text-wasper-dark mb-4">{plan.name}</h3>
                  <div className="mb-6">
                    <span className="text-5xl font-black text-wasper-dark">{plan.price}</span>
                    <span className="text-xl text-gray-500 font-semibold">{plan.period}</span>
                  </div>
                </div>
                
                {/* Features */}
                <div className="bg-gray-50 rounded-2xl p-6 mb-8 flex-grow">
                  {/* Included Features */}
                  <ul className="space-y-4 mb-4">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start">
                        <div className="w-6 h-6 bg-wasper-gold rounded-full flex items-center justify-center mr-4 mt-0.5 flex-shrink-0">
                          <Check className="w-4 h-4 text-wasper-dark font-bold" />
                        </div>
                        <span className="text-gray-800 font-medium leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {/* Excluded Features with X marks */}
                  {getExcludedFeatures(plan.name).length > 0 && (
                    <ul className="space-y-3 opacity-75 border-t border-gray-200 pt-4">
                      {getExcludedFeatures(plan.name).map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start">
                          <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mr-4 mt-0.5 flex-shrink-0">
                            <X className="w-4 h-4 text-red-500 font-bold" />
                          </div>
                          <span className="text-gray-500 font-medium leading-relaxed">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                
                {/* CTA Button */}
                <div className="mt-auto">
                  <Button 
                    onClick={() => handlePlanSelection(plan.name)}
                    className={`w-full py-6 font-black text-xl rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 ${plan.buttonColor} border-2`}
                  >
                    {plan.buttonText}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust Badges */}
        <div className="bg-wasper-gold rounded-3xl p-8 mt-20">
          <div className="flex flex-wrap justify-center items-center gap-12 text-wasper-dark">
            <div className="flex items-center font-bold text-lg">
              <Check className="w-6 h-6 text-wasper-dark mr-3" />
              <span>No setup fees</span>
            </div>
            <div className="flex items-center font-bold text-lg">
              <Check className="w-6 h-6 text-wasper-dark mr-3" />
              <span>Cancel anytime</span>
            </div>
            <div className="flex items-center font-bold text-lg">
              <Check className="w-6 h-6 text-wasper-dark mr-3" />
              <span>GDPR compliant</span>
            </div>
            <div className="flex items-center font-bold text-lg">
              <Check className="w-6 h-6 text-wasper-dark mr-3" />
              <span>Irish business focused</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
