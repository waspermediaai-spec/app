import { Star, Quote, TrendingUp, Users, Award } from "lucide-react";
import { useState, useEffect } from "react";

export default function Testimonials() {
  const [activeIndex, setActiveIndex] = useState(0);

  const testimonials = [
    {
      rating: 5,
      content: "The AI-powered insights helped us understand our customers better than ever before. Highly recommended!",
      author: "Linda",
      position: "CEO, Aero Services Int", 
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      gradient: "from-blue-500 to-purple-600",
      icon: <TrendingUp className="w-6 h-6 text-white" />
    },
    {
      rating: 5,
      content: "Professional, reliable, and incredibly effective. Wasper AI feels like having a marketing team in your pocket.",
      author: "Noel",
      position: "Media Director, The Irish Insider",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      gradient: "from-green-500 to-teal-600",
      icon: <Users className="w-6 h-6 text-white" />
    },
    {
      rating: 5,
      content: "Wasper.ai transformed our marketing approach. Our conversion rates increased by 34% in just 3 months.",
      author: "Adil",
      position: "Managing Director, Agup Restaurants",
      avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      gradient: "from-orange-500 to-red-600",
      icon: <Award className="w-6 h-6 text-white" />
    }
  ];

  // Auto-rotate testimonials every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <section className="pt-16 pb-24 bg-gradient-to-br from-gray-50 to-wasper-light relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-72 h-72 bg-wasper-gold rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-wasper-gold rounded-full mb-6 shadow-lg animate-bounce">
            <Quote className="w-8 h-8 text-wasper-dark" />
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-wasper-dark mb-6">
            What Our Clients Say
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Real results from Irish businesses transforming their marketing with AI
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 md:gap-10">
          {testimonials.map((testimonial, index) => (
            <div 
              key={index} 
              className={`relative bg-white p-8 md:p-10 rounded-2xl shadow-xl border-2 h-full flex flex-col transition-all duration-700 transform hover:scale-105 hover:shadow-2xl hover:rotate-1 ${
                activeIndex === index 
                  ? 'border-wasper-gold scale-105 shadow-2xl animate-pulse' 
                  : 'border-gray-100 hover:border-wasper-gold'
              }`}
              style={{
                animationDelay: `${index * 200}ms`,
                transform: activeIndex === index ? 'scale(1.05) rotate(1deg)' : undefined
              }}
            >
              {/* Gradient corner accent */}
              <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${testimonial.gradient} rounded-bl-3xl rounded-tr-2xl opacity-90`}>
                <div className="flex items-center justify-center w-full h-full">
                  {testimonial.icon}
                </div>
              </div>
              
              {/* Animated star rating */}
              <div className="flex mb-6 relative z-10">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-6 h-6 text-wasper-gold fill-current transform transition-all duration-300 hover:scale-125 ${
                      activeIndex === index ? 'animate-pulse' : ''
                    }`}
                    style={{ animationDelay: `${i * 100}ms` }}
                  />
                ))}
              </div>
              
              {/* Quote content */}
              <blockquote className="text-gray-700 mb-8 flex-grow text-lg leading-relaxed font-medium relative">
                <Quote className="absolute -top-2 -left-2 w-8 h-8 text-wasper-gold opacity-30" />
                <span className="relative z-10 italic">"{testimonial.content}"</span>
              </blockquote>
              
              {/* Author section with avatar */}
              <div className="flex items-center mt-auto">
                <div className="relative">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.author}
                    className="w-14 h-14 rounded-full object-cover border-3 border-wasper-gold shadow-lg"
                  />
                  <div className={`absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-r ${testimonial.gradient} rounded-full flex items-center justify-center`}>
                    <Star className="w-3 h-3 text-white fill-current" />
                  </div>
                </div>
                <div className="ml-4">
                  <h4 className="font-bold text-wasper-dark text-lg">{testimonial.author}</h4>
                  <p className="text-sm text-gray-600 font-medium">{testimonial.position}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Indicator dots */}
        <div className="flex justify-center mt-12 space-x-3">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`w-4 h-4 rounded-full transition-all duration-300 ${
                activeIndex === index 
                  ? 'bg-wasper-gold scale-125 shadow-lg' 
                  : 'bg-gray-300 hover:bg-wasper-gold hover:scale-110'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
