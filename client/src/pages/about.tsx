import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { MapPin, Target, Users, TrendingUp } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section - Clean and Simple */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-wasper-dark mb-8">
            Who We Are
          </h1>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We're a Dublin-based marketing intelligence platform that helps Irish businesses grow through AI-powered strategies and actionable insights.
          </p>
        </div>
      </section>

      {/* Mission Section - Minimal Cards */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 md:grid-cols-2">
            <div className="text-center">
              <div className="w-16 h-16 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="w-8 h-8 text-wasper-dark" />
              </div>
              <h2 className="text-2xl font-bold text-wasper-dark mb-4">Our Mission</h2>
              <p className="text-gray-700 text-lg leading-relaxed">
                To equip Irish businesses with smart, AI-powered marketing strategies and weekly guidance that keeps them competitive in a fast-changing world.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-wasper-gold rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-wasper-dark" />
              </div>
              <h2 className="text-2xl font-bold text-wasper-dark mb-4">Our Vision</h2>
              <p className="text-gray-700 text-lg leading-relaxed">
                A future where every Irish business has access to world-class marketing intelligence, powered by AI and backed by real expertise.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story - Clean Layout */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-wasper-dark mb-6">Our Story</h2>
            <p className="text-lg text-gray-600">
              Born from the belief that every business deserves access to enterprise-level marketing intelligence
            </p>
          </div>
          
          <div className="prose prose-lg mx-auto text-gray-700">
            <p className="text-lg leading-relaxed mb-8">
              <strong className="text-wasper-dark">Wasper.ai is built by the team behind WasperMedia.ie</strong> — a Dublin-based marketing agency trusted by Irish businesses for over six years.
            </p>
            
            <p className="text-lg leading-relaxed mb-8">
              At Wasper Media, we've spent years helping brands across Ireland tell their stories, grow their customer base, and navigate the evolving digital landscape. From running full-scale marketing campaigns and brand launches to scaling local businesses with strategic insights, our work has always been guided by one principle: real growth comes from real understanding.
            </p>
            
            <p className="text-lg leading-relaxed mb-8">
              <strong className="text-wasper-dark">But as the industry evolved, so did we.</strong>
            </p>
            
            <p className="text-lg leading-relaxed mb-8">
              Recognising that many SMEs struggled to access the same level of marketing expertise due to time, cost, or complexity — we built Wasper.ai: an AI-powered platform designed to make expert marketing support simple, actionable, and affordable for Irish businesses.
            </p>
            
            <p className="text-lg leading-relaxed mb-8">
              Backed by our deep agency knowledge and powered by advanced AI, Wasper.ai combines the best of both worlds — automated intelligence and human-led strategy. Whether you're just starting or ready to scale, we give you the tools, guidance, and accountability you need to grow your brand with confidence.
            </p>
            
            <p className="text-lg leading-relaxed">
              <strong className="text-wasper-dark">This isn't just software. It's years of hands-on experience, distilled into a platform made for your business.</strong>
            </p>
          </div>
        </div>
      </section>

      {/* Stats - Simple and Clean */}
      <section className="py-16 bg-wasper-dark">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div>
              <div className="text-4xl font-bold text-wasper-gold mb-2">500+</div>
              <p className="text-gray-300">Irish Businesses Served</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-wasper-gold mb-2">95%</div>
              <p className="text-gray-300">Average Marketing ROI Improvement</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-wasper-gold mb-2">10K+</div>
              <p className="text-gray-300">AI Strategies Generated</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Minimal */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-wasper-dark mb-6">
            Ready to Transform Your Marketing?
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join hundreds of Irish businesses already using Wasper.ai to scale their marketing efforts.
          </p>
          <a 
            href="/#pricing"
            className="inline-flex items-center gap-2 bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
          >
            <TrendingUp className="w-5 h-5" />
            View Our Plans
          </a>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}