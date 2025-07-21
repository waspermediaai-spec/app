import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HeroChatSection from "@/components/sections/hero-chat";
import Services from "@/components/sections/services";
import Pricing from "@/components/sections/pricing";
import Testimonials from "@/components/sections/testimonials";
import AnalyticsDebugPanel from "@/components/debug/analytics-panel";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroChatSection />
        <Services />
        <Pricing />
        <Testimonials />
      </main>
      <Footer />
      <AnalyticsDebugPanel />
    </div>
  );
}
