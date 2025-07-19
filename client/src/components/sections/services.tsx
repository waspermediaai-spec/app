import { Edit, Bot, TrendingUp, Palette, Search, Users, MessageSquare, Calendar, Mic, Map, PenTool, Video, Target } from "lucide-react";

export default function Services() {
  const services = [
    {
      icon: Search,
      title: "Market Research",
      description: "AI scans market trends and competitor insights whilst our strategists transform data into actionable content opportunities that drive real business growth."
    },
    {
      icon: Mic,
      title: "Brand Voice",
      description: "AI analyses your audience preferences whilst our team crafts messaging that truly represents your unique brand personality."
    },
    {
      icon: Map,
      title: "Strategy & Planning",
      description: "Smart content roadmaps made to perform. AI identifies optimal timing and channels whilst we design campaigns that align with your business goals and audience behaviour."
    },
    {
      icon: Video,
      title: "Content Creation",
      description: "Your brand's voice, told with data + story. We craft authentic storytelling that connects emotionally with your audience and captures the heart of what makes your brand unique."
    },
    {
      icon: Target,
      title: "Paid Advertising",
      description: "Targeted paid campaigns that reach the right audience whilst bringing down lead costs and maximising efficiency. We run Google Ads, Meta, TikTok, and LinkedIn campaigns that deliver measurable results."
    },
    {
      icon: TrendingUp,
      title: "Performance Optimisation",
      description: "We review everything to ensure you get the best returns from all marketing efforts. The final piece of the puzzle that brings together data insights and strategic adjustments to maximise your investment and deliver sustainable growth."
    }
  ];

  return (
    <section id="services" className="py-20 bg-wasper-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-wasper-dark mb-4">Behind Every Great AI Conversation</h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-4">
            The free Wasper AI you just experienced? It's powered by the same methodology we use to help Irish businesses grow. 
          </p>
          <p className="text-base md:text-lg text-gray-500 max-w-2xl mx-auto">
            Here's the proven AI + Human process that turns marketing strategy into real results.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div key={index} className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
                <div className="w-12 h-12 bg-wasper-gold rounded-lg flex items-center justify-center mb-6">
                  <Icon className="text-white w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-wasper-dark mb-4">{service.title}</h3>
                <p className="text-gray-600 flex-grow">{service.description}</p>
              </div>
            );
          })}
        </div>
        
        <div className="text-center mt-12">
          <p className="text-gray-600 mb-6">Want to see this process in action for your business?</p>
          <div className="inline-flex items-center bg-wasper-gold text-wasper-dark px-6 py-3 rounded-lg font-semibold">
            From free AI insights to full marketing transformation
          </div>
        </div>
      </div>
    </section>
  );
}
