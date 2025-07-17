import { Edit, Bot, TrendingUp, Palette, Search, Users } from "lucide-react";

export default function Services() {
  const services = [
    {
      icon: Edit,
      title: "Content That Converts",
      description: "AI-powered content creation that turns visitors into customers. From social posts to email campaigns that actually work."
    },
    {
      icon: Bot,
      title: "Smart Automation", 
      description: "Automate repetitive tasks and save hours every week. From lead nurturing to customer follow-ups, we've got you covered."
    },
    {
      icon: TrendingUp,
      title: "Future-Proof Strategy",
      description: "Stay ahead of trends with AI-driven insights. We help small businesses compete with enterprise-level intelligence."
    },
    {
      icon: Palette,
      title: "Content Creation",
      description: "Professional content that matches your brand voice across social media, blogs, and ads."
    },
    {
      icon: Search,
      title: "Market Research",
      description: "Identify opportunities and market trend identification using advanced AI algorithms."
    },
    {
      icon: Users,
      title: "Audience Targeting",
      description: "Precision audience segmentation and personalized messaging for maximum engagement."
    }
  ];

  return (
    <section id="services" className="py-20 bg-wasper-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-wasper-dark mb-4">Your Plug-in Brain for Business Growth</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Where AI-powered intelligence meets human-powered emotion — so you create content that converts, while staying focused on what matters most.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div key={index} className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <div className="w-12 h-12 bg-wasper-gold rounded-lg flex items-center justify-center mb-6">
                  <Icon className="text-white w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-wasper-dark mb-4">{service.title}</h3>
                <p className="text-gray-600">{service.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
