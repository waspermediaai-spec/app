import { Button } from "@/components/ui/button";
import { Check, MessageSquare, Sparkles, TrendingUp, Crown } from "lucide-react";

export default function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "Free",
      period: "",
      icon: MessageSquare,
      color: "from-green-400 to-emerald-500",
      bgColor: "bg-gradient-to-br from-green-50 to-emerald-50",
      borderColor: "border-green-200 hover:border-green-300",
      features: [
        "Chatbot access only",
        "Basic AI conversations",
        "Marketing persona selection"
      ],
      buttonText: "Choose Free",
      buttonColor: "bg-green-500 hover:bg-green-600 text-white",
      popular: false
    },
    {
      name: "Essentials",
      price: "€49",
      period: "/month",
      icon: Sparkles,
      color: "from-blue-400 to-indigo-500",
      bgColor: "bg-gradient-to-br from-blue-50 to-indigo-50",
      borderColor: "border-blue-200 hover:border-blue-300",
      features: [
        "Full AI plan builder",
        "Weekly task checklists",
        "Progress tracking dashboard",
        "Email support",
        "Task completion analytics",
        "Automated reminders"
      ],
      buttonText: "Choose Essentials",
      buttonColor: "bg-blue-500 hover:bg-blue-600 text-white",
      popular: false
    },
    {
      name: "Growth",
      price: "€399",
      period: "/month",
      icon: TrendingUp,
      color: "from-wasper-gold to-yellow-500",
      bgColor: "bg-gradient-to-br from-yellow-50 to-orange-50",
      borderColor: "border-wasper-gold hover:border-yellow-400",
      badge: "Most Popular",
      features: [
        "Everything in Essentials",
        "30-min strategy call/month",
        "2 social posts/week",
        "Priority support",
        "Custom strategy adjustments"
      ],
      buttonText: "Choose Growth",
      buttonColor: "bg-wasper-gold hover:bg-yellow-500 text-wasper-dark font-bold",
      popular: true
    },
    {
      name: "Impact",
      price: "€899",
      period: "/month+",
      icon: Crown,
      color: "from-purple-400 to-violet-500",
      bgColor: "bg-gradient-to-br from-purple-50 to-violet-50",
      borderColor: "border-purple-200 hover:border-purple-300",
      features: [
        "Everything in Growth",
        "Full human + AI service",
        "Content creation",
        "Dedicated account manager",
        "Video shoots",
        "Custom campaigns"
      ],
      buttonText: "Choose Impact",
      buttonColor: "bg-purple-500 hover:bg-purple-600 text-white",
      popular: false
    }
  ];

  return (
    <section id="pricing" className="py-24 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-20">
          <div className="inline-block p-2 bg-wasper-gold/10 rounded-full mb-6">
            <TrendingUp className="w-8 h-8 text-wasper-gold" />
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-wasper-dark mb-6">
            Your AI Marketing Assistant
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Start with free AI chat, then upgrade to get personalized weekly task lists and strategy guidance
          </p>
          
          {/* New Subtitle */}
          <div className="bg-white rounded-2xl p-6 max-w-4xl mx-auto shadow-sm border border-gray-100">
            <h3 className="text-2xl font-semibold text-wasper-dark mb-4">
              Choose Your Marketing Assistant Plan
            </h3>
            <p className="text-lg text-gray-600">
              Start with free AI chat, then upgrade for weekly task management and human support
            </p>
          </div>
        </div>
        
        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 max-w-7xl mx-auto">
          {plans.map((plan, index) => {
            const IconComponent = plan.icon;
            return (
              <div 
                key={index} 
                className={`${plan.bgColor} rounded-2xl p-8 relative border-2 ${plan.borderColor} hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 ${
                  plan.popular ? 'scale-105 lg:scale-110 shadow-lg' : ''
                } h-full flex flex-col`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-wasper-gold to-yellow-400 text-wasper-dark px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      ⭐ {plan.badge}
                    </span>
                  </div>
                )}
                
                {/* Icon & Header */}
                <div className="text-center mb-6">
                  <div className={`w-16 h-16 bg-gradient-to-r ${plan.color} rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-wasper-dark mb-2">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-wasper-dark">{plan.price}</span>
                    <span className="text-lg text-gray-600">{plan.period}</span>
                  </div>
                </div>
                
                {/* Features */}
                <ul className="space-y-4 mb-8 flex-grow">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start">
                      <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-gray-700 text-sm leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                {/* CTA Button */}
                <div className="mt-auto">
                  <Button 
                    className={`w-full py-4 font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 ${plan.buttonColor}`}
                  >
                    {plan.buttonText}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap justify-center items-center gap-8 mt-16 pt-12 border-t border-gray-200">
          <div className="flex items-center text-gray-600">
            <Check className="w-5 h-5 text-green-500 mr-2" />
            <span>No setup fees</span>
          </div>
          <div className="flex items-center text-gray-600">
            <Check className="w-5 h-5 text-green-500 mr-2" />
            <span>Cancel anytime</span>
          </div>
          <div className="flex items-center text-gray-600">
            <Check className="w-5 h-5 text-green-500 mr-2" />
            <span>GDPR compliant</span>
          </div>
          <div className="flex items-center text-gray-600">
            <Check className="w-5 h-5 text-green-500 mr-2" />
            <span>Irish business focused</span>
          </div>
        </div>
      </div>
    </section>
  );
}
