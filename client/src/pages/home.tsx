import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import Hero from "@/components/sections/hero";
import HowItWorks from "@/components/sections/how-it-works";
import Services from "@/components/sections/services";
import ChatInterface from "@/components/chat/chat-interface";
import Testimonials from "@/components/sections/testimonials";
import Pricing from "@/components/sections/pricing";
import CTA from "@/components/sections/cta";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <Services />
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-wasper-dark mb-4">Try Wasper.ai Now</h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Experience our AI assistant and get real marketing advice for your business.
              </p>
            </div>
            <ChatInterface />
          </div>
        </section>
        <Testimonials />
        <Pricing />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
