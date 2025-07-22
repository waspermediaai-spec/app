import { Edit, Bot, TrendingUp, Palette, Search, Users, MessageSquare, Calendar, Mic, Map, PenTool, Video, Target } from "lucide-react";
import { useState } from "react";
import ContactForm from "@/components/forms/contact-form";

export default function Services() {
  const [showContactForm, setShowContactForm] = useState(false);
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
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-wasper-dark mb-4">Behind Every Great <span className="text-wasper-gold">AI Conversation</span></h2>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-4">
            The Free Wasper AI you just experienced? It's powered by the same methodology we use to help Irish businesses grow. 
          </p>
          <p className="text-base md:text-lg text-gray-500 max-w-2xl mx-auto mb-6">
            Here's the proven <span className="font-bold text-wasper-dark">AI + Human process</span> that turns marketing strategy into real results.
          </p>
          
          <button 
            onClick={() => setShowContactForm(true)}
            className="bg-wasper-gold hover:bg-wasper-gold active:bg-wasper-gold text-wasper-dark px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:shadow-lg sm:hover:scale-105 active:scale-95"
          >
            AI + Human Review
          </button>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <div key={index} className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-200 h-full flex flex-col transition-all duration-200 sm:hover:shadow-lg sm:hover:-translate-y-1 active:shadow-md">
                <div className="w-12 h-12 bg-wasper-gold rounded-lg flex items-center justify-center mb-6 transition-all duration-200">
                  <Icon className="text-white w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-wasper-dark mb-4">{service.title}</h3>
                <p className="text-gray-600 flex-grow">{service.description}</p>
              </div>
            );
          })}
        </div>
        
        {/* Quote Section */}
        <div className="mt-12 mb-2 text-center">
          <div className="max-w-4xl mx-auto bg-wasper-dark rounded-lg sm:rounded-xl p-6 sm:p-8 md:p-12">
            <div className="text-wasper-gold text-6xl md:text-7xl mb-4 font-serif">"</div>
            <blockquote className="text-xl md:text-2xl text-white font-light leading-relaxed mb-6">
              In Ireland, storytelling is part of who we are. At Wasper Media, we blend this creative spirit with AI to craft marketing that inspires action.
            </blockquote>
            <div className="text-wasper-gold font-semibold text-lg">
              — The Wasper Media Philosophy
            </div>
          </div>
        </div>

      </div>

      {showContactForm && (
        <ContactForm 
          isOpen={showContactForm}
          onClose={() => setShowContactForm(false)}
          formType="strategy"
        />
      )}
    </section>
  );
}
