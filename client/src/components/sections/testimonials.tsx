import { Star } from "lucide-react";

export default function Testimonials() {
  const testimonials = [
    {
      rating: 5,
      content: "The AI-powered insights helped us understand our customers better than ever before. Highly recommended!",
      author: "Linda",
      position: "CEO, Aero Services Int", 
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
    },
    {
      rating: 5,
      content: "Professional, reliable, and incredibly effective. Wasper AI feels like having a marketing team in your pocket.",
      author: "Noel",
      position: "Media Director, The Irish Insider",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
    },
    {
      rating: 5,
      content: "Wasper.ai transformed our marketing approach. Our conversion rates increased by 34% in just 3 months.",
      author: "Adil",
      position: "Managing Director, Agup Restaurants",
      avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
    }
  ];

  return (
    <section className="pt-8 pb-20 bg-wasper-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-wasper-dark mb-4">Trusted by Growing Businesses</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-gray-200 h-full flex flex-col transition-all duration-200 sm:hover:shadow-lg sm:hover:-translate-y-1 active:shadow-md">
              <div className="flex mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-wasper-gold fill-current" />
                ))}
              </div>
              <p className="text-gray-600 mb-6 flex-grow">"{testimonial.content}"</p>
              <div className="mt-auto">
                <h4 className="font-semibold text-wasper-dark">{testimonial.author}</h4>
                <p className="text-sm text-gray-600">{testimonial.position}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
