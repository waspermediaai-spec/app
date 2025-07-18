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
        <section className="py-20 bg-white" data-chat-section>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <div className="inline-flex items-center bg-green-100 text-green-800 text-sm font-medium px-4 py-2 rounded-full mb-4">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                100% FREE
              </div>
              <h2 className="text-4xl font-bold text-wasper-dark mb-4">Try FREE Wasper AI Now</h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-4">
                Experience our FREE AI assistant and get real marketing advice for your business.
              </p>
              <p className="text-sm text-gray-500 max-w-xl mx-auto">
                🔒 <strong>Privacy First:</strong> Your conversations with AI assistants are not saved on our servers. The language model is powered by OpenAI, and we are 100% GDPR compliant.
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
