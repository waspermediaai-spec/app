import { Button } from "@/components/ui/button";
import { Check, MessageSquare, Sparkles, TrendingUp, Crown } from "lucide-react";
import { useLocation } from "wouter";

export default function Pricing() {
  const [, navigate] = useLocation();

  // Use stable internal IDs mapped to your existing flows
  const handlePlanSelection = (planId: string) => {
    console.log("Plan selected:", planId);

    if (planId === "free") {
      // Scroll to chat section for Free
      const chatSection = document.getElementById("chat");
      if (chatSection) {
        chatSection.scrollIntoView({ behavior: "smooth" });
      }
    } else if (planId === "essentials") {
      // Growth (mid-tier SaaS) – direct checkout using your existing "essentials" plan
      console.log("Redirecting to checkout for Growth plan");
      navigate("/checkout?plan=essentials&direct=true");
    } else if (planId === "growth") {
      // Pro (top-tier SaaS) – direct checkout using your existing "growth" plan
      console.log("Redirecting to checkout for Pro plan");
      navigate("/checkout?plan=growth&direct=true");
    } else if (planId === "impact") {
      // Enterprise – book a demo / discovery call
      console.log("Redirecting to Enterprise demo booking");
      navigate("/calendar-booking-impact");
    } else {
      // Fallback – go through login flow
      navigate(`/login?plan=${planId}`);
    }
  };

  const plans = [
    {
      id: "free",
      name: "Free",
      subtitle: "Try Wasper AI with no commitment",
      price: "Free",
      period: "",
      icon: MessageSquare,
      color: "from-wasper-gold to-wasper-gold",
      borderColor: "border-wasper-gold hover:border-wasper-gold",
      features: [
        "1 brand/project",
        "10 AI chats or tasks per month",
        "Basic marketing planner",
        "Single user only",
      ],
      buttonText: "Try for free",
      buttonColor: "bg-wasper-gold hover:bg-wasper-gold text-wasper-dark border-wasper-gold",
      popular: false,
    },
    {
      id: "essentials", // maps to your existing "essentials" Stripe plan
      name: "Growth",
      subtitle: "For small teams starting to get organised",
      price: "€15",
      period: "/month",
      icon: Sparkles,
      color: "from-wasper-gold to-orange-500",
      borderColor: "border-orange-300 hover:border-orange-400",
      badge: "Best for solo founders",
      features: [
        "Up to 3 brands/projects",
        "Unlimited AI chat & content",
        "AI marketing plan builder & questionnaire",
        "AI-powered ideas & caption generation",
        "Content calendar & task lists",
        "Basic analytics overview",
        "1–2 team seats",
        "Zapier & basic integrations",
        "Email support",
      ],
      buttonText: "Start Growth",
      buttonColor:
        "bg-gradient-to-r from-wasper-gold to-orange-500 hover:from-orange-500 hover:to-wasper-gold text-wasper-dark border-orange-300",
      popular: true,
    },
    {
      id: "growth", // maps to your existing "growth" Stripe plan
      name: "Pro",
      subtitle: "For in-house teams who want one marketing hub",
      price: "€39",
      period: "/month",
      icon: TrendingUp,
      color: "from-orange-500 to-red-500",
      borderColor: "border-wasper-gold hover:border-wasper-gold",
      badge: "Best seller",
      features: [
        "Up to 10 brands/projects",
        "Everything in Growth",
        "Advanced AI planning suite (campaigns & strategy)",
        "Full Meeting AI – upload recordings for auto notes",
        "Multi-seat team workspace",
        "Google & Meta ads overview",
        "WhatsApp & calendar integration (as available)",
        "Advanced AI story & content tools",
        "Priority support",
      ],
      buttonText: "Start Pro",
      buttonColor: "bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark border-wasper-gold",
      popular: true,
    },
    {
      id: "impact", // maps to your existing "impact" / enterprise flows
      name: "Enterprise",
      subtitle: "For agencies & larger teams who need custom setup",
      price: "Custom",
      period: "per month",
      icon: Crown,
      color: "from-slate-900 to-slate-700",
      borderColor: "border-slate-400 hover:border-slate-300",
      features: [
        "Everything in Pro",
        "Unlimited brands & seats (contract-based)",
        "Custom integrations & workflows",
        "Dedicated onboarding & success manager",
        "SLA & priority response",
        "Option to connect directly with Wasper Media services",
      ],
      buttonText: "Talk to us",
      buttonColor: "bg-transparent hover:bg-slate-900/80 text-white border border-slate-500",
      popular: false,
    },
  ];

  return (
    <section
      id="pricing"
      className="py-24 bg-gradient-to-b from-wasper-cream via-white to-wasper-cream/60 border-t border-wasper-gold/20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-wasper-gold/10 border border-wasper-gold/30 text-xs font-medium text-wasper-dark mb-4">
            <Sparkles className="w-4 h-4 mr-2 text-wasper-gold" />
            Pricing for SMEs, not Silicon Valley
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-wasper-dark mb-4">
            One hub for all your marketing workflows
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            Start free, then move up only when you need more seats, more brands, and deeper automations.
          </p>
        </div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white border ${plan.borderColor} rounded-3xl p-6 flex flex-col shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
            >
              {/* Popular badge */}
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-wasper-gold text-wasper-dark px-4 py-1 rounded-full text-xs font-semibold shadow-md">
                    {plan.badge}
                  </span>
                </div>
              )}

              {/* Icon */}
              <div className="flex justify-center mb-4">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${plan.color} flex items-center justify-center shadow-md`}
                >
                  <plan.icon className="w-6 h-6 text-wasper-dark" />
                </div>
              </div>

              {/* Title & price */}
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-wasper-dark mb-1">{plan.name}</h3>
                {plan.subtitle && <p className="text-xs text-gray-500 mb-3">{plan.subtitle}</p>}

                {plan.price === "Free" ? (
                  <div className="text-center">
                    <span className="text-3xl font-bold text-wasper-dark">€0</span>
                    <div className="text-xs text-gray-500 mt-1">no card needed</div>
                  </div>
                ) : plan.price === "Custom" ? (
                  <div className="text-center">
                    <span className="text-xl font-bold text-wasper-dark">Custom pricing</span>
                    <div className="text-xs text-gray-500 mt-1">based on seats & setup</div>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="flex items-start justify-center gap-1 mb-1">
                      <span className="text-3xl font-bold text-wasper-dark">{plan.price}</span>
                      <span className="text-xs text-gray-400 font-normal mt-1">+ VAT</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{plan.period}</div>
                  </div>
                )}
              </div>

              {/* CTA button */}
              <div className="mb-6">
                <Button
                  onClick={() => handlePlanSelection(plan.id)}
                  className={`w-full text-sm font-semibold rounded-full border ${plan.buttonColor}`}
                >
                  {plan.buttonText}
                </Button>
              </div>

              {/* Features */}
              <ul className="space-y-2 text-sm text-gray-700 flex-1">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <Check className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Note about Meeting AI in v1 */}
              {plan.id === "growth" && (
                <p className="mt-4 text-[11px] text-gray-400 text-center">
                  Meeting AI features start with upload-based recordings in v1 (live call joining planned in a later
                  version).
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Disclaimer / extra note */}
        <p className="mt-8 text-xs text-gray-400 text-center max-w-2xl mx-auto">
          Wasper Media retainer clients may receive additional features such as shoot requests and account manager access.
          Those are managed separately from your public Wasper AI subscription.
        </p>
      </div>
    </section>
  );
}
