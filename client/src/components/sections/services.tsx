import { Edit, Bot, TrendingUp, Palette, Search, Users, MessageSquare, Calendar } from "lucide-react";

export default function Services() {
  const services = [
    {
      icon: Edit,
      title: "Content That Converts",
      description: "AI analyzes what works, humans craft stories that connect. From social posts to email campaigns that drive real results."
    },
    {
      icon: Palette,
      title: "Content Creation",
      description: "Professional content that matches your brand voice. AI provides data insights, our creative team adds authentic storytelling."
    },
    {
      icon: Search,
      title: "Market Research",
      description: "AI identifies trends and opportunities, human strategists translate insights into actionable content strategies."
    },
    {
      icon: MessageSquare,
      title: "Brand Voice Development",
      description: "AI analyzes your audience preferences while our team crafts messaging that truly represents your unique brand personality."
    },
    {
      icon: Calendar,
      title: "Content Strategy & Planning",
      description: "Strategic content roadmaps where AI intelligence meets human creativity to plan campaigns that resonate and convert."
    },
    {
      icon: TrendingUp,
      title: "Performance Optimization",
      description: "AI tracks metrics and identifies patterns, human experts adapt your creative approach for maximum engagement and growth."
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
