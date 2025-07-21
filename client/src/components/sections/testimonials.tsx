import { Star, Quote } from "lucide-react";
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
      accent: "border-blue-200 hover:border-blue-400"
    },
    {
      rating: 5,
      content: "Professional, reliable, and incredibly effective. Wasper AI feels like having a marketing team in your pocket.",
      author: "Noel",
      position: "Media Director, The Irish Insider",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      accent: "border-green-200 hover:border-green-400"
    },
    {
      rating: 5,
      content: "Wasper.ai transformed our marketing approach. Our conversion rates increased by 34% in just 3 months.",
      author: "Adil",
      position: "Managing Director, Agup Restaurants",
      avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
      accent: "border-orange-200 hover:border-orange-400"
    }
  ];

  // Auto-highlight testimonials every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <section className="pt-4 pb-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-wasper-dark mb-4">
            What Our Clients Say
          </h2>
          <p className="text-xl text-gray-600">
            Real results from Irish businesses transforming their marketing with AI
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div 
              key={index} 
              className={`bg-white p-8 rounded-xl shadow-lg border-2 h-full flex flex-col transition-all duration-500 hover:shadow-xl hover:-translate-y-2 ${
                activeIndex === index 
                  ? 'border-wasper-gold shadow-xl scale-105' 
                  : `${testimonial.accent}`
              }`}
            >
              {/* Star rating */}
              <div className="flex mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star 
                    key={i} 
                    className="w-5 h-5 text-wasper-gold fill-current"
                  />
                ))}
              </div>
              
              {/* Quote content */}
              <blockquote className="text-gray-700 mb-8 flex-grow text-base leading-relaxed italic">
                "{testimonial.content}"
              </blockquote>
              
              {/* Author section with avatar */}
              <div className="flex items-center mt-auto">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.author}
                  className="w-12 h-12 rounded-full object-cover shadow-md"
                />
                <div className="ml-4">
                  <h4 className="font-semibold text-wasper-dark">{testimonial.author}</h4>
                  <p className="text-sm text-gray-600">{testimonial.position}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Simple indicator dots */}
        <div className="flex justify-center mt-10 space-x-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                activeIndex === index 
                  ? 'bg-wasper-gold' 
                  : 'bg-gray-300 hover:bg-wasper-gold'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
