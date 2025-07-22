import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { MapPin, Target, Users, TrendingUp } from "lucide-react";
import { Link } from "wouter";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section - Clean and Simple */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-wasper-dark mb-8">
            Who We Are
          </h1>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We're a Dublin-based marketing intelligence platform that helps Irish businesses grow through AI-powered strategies and actionable insights.
          </p>
        </div>
      </section>

      {/* Mission Section - Compact Cards */}
      <section className="py-8 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-wasper-gold rounded-lg flex items-center justify-center mr-4">
                  <Target className="w-6 h-6 text-wasper-dark" />
                </div>
                <h2 className="text-xl font-bold text-wasper-dark">Our Mission</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">
                To equip Irish businesses with smart, AI-powered marketing strategies and weekly guidance that keeps them competitive in a fast-changing world.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-wasper-gold rounded-lg flex items-center justify-center mr-4">
                  <Users className="w-6 h-6 text-wasper-dark" />
                </div>
                <h2 className="text-xl font-bold text-wasper-dark">Our Vision</h2>
              </div>
              <p className="text-gray-700 leading-relaxed">
                A future where every Irish business has access to world-class marketing intelligence, powered by AI and backed by real expertise.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story - Clean Layout */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="inline-block bg-wasper-gold px-8 py-3 rounded-lg">
              <h2 className="text-4xl font-bold text-wasper-dark mb-0">Our Story</h2>
            </div>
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

      {/* Philosophy Quote */}
      <section className="py-20 bg-wasper-dark">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <blockquote className="text-2xl md:text-3xl font-medium text-white leading-relaxed mb-8">
            "The best marketing doesn't feel like marketing. It feels like a conversation between friends who understand each other's needs."
          </blockquote>
          <div className="text-wasper-gold text-lg font-semibold">
            — Wasper Media Philosophy
          </div>
        </div>
      </section>

      {/* CTA Section - Minimal */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-wasper-dark mb-6">
            Marketing doesn't have to be guesswork.
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Start your journey with Ireland's first AI-powered marketing platform — built for businesses like yours.
          </p>
          <button 
            onClick={() => {
              // Navigate to homepage first
              window.location.href = '/';
              // Wait for navigation and then scroll to pricing
              setTimeout(() => {
                const pricingSection = document.getElementById('pricing');
                if (pricingSection) {
                  pricingSection.scrollIntoView({ behavior: 'smooth' });
                }
              }, 100);
            }}
            className="inline-flex items-center gap-2 bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark px-8 py-4 rounded-lg font-semibold text-lg transition-colors"
          >
            <TrendingUp className="w-5 h-5" />
            View Our Plans
          </button>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}