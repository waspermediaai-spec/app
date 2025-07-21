import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, Users, CheckCircle, MessageSquare } from "lucide-react";
import ChatInterface from "@/components/chat/chat-interface";

import VideoExplainer from "@/components/ui/video-explainer";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Typewriter from "@/components/ui/typewriter";
import { trackEvent } from "@/lib/analytics";

export default function HeroChatSection() {
  const [, navigate] = useLocation();
  
  const { data: chatCount } = useQuery<{ count: number }>({
    queryKey: ['/api/chat/interactions-count'],
  });

  return (
    <>
      <section className="bg-gradient-to-br from-wasper-light to-white min-h-screen flex flex-col justify-center">
        {/* Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <Sparkles className="text-wasper-gold mr-3 w-6 h-6" />
              <span className="text-gray-600 font-medium">AI + Human Marketing Intelligence</span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-wasper-dark mb-6 leading-tight">
              Meet Wasper AI
              <br />
              <span className="block">
                <Typewriter 
                  words={["Marketing Intelligence", "Creative Strategy", "Growth Optimization", "Brand Building"]} 
                  className="gradient-text"
                  speed={150}
                  deleteSpeed={100}
                  delay={3000}
                  mobileSpeed={120}
                  mobileDeleteSpeed={80}
                  mobileDelay={2000}
                />
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto px-4 sm:px-0">
              Your intelligent marketing partner, combining AI precision with human creativity — proudly built for Irish businesses.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-6 px-4 sm:px-0">
              <Button 
                onClick={() => {
                  trackEvent('explore_plans_button', 'engagement', 'hero_section');
                  const pricingSection = document.getElementById('pricing');
                  if (pricingSection) {
                    pricingSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="bg-wasper-gold hover:bg-yellow-500 active:bg-yellow-600 text-wasper-dark px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold transition-all duration-200 hover:shadow-lg sm:hover:scale-105 active:scale-95"
              >
                Explore Plans
              </Button>
              <Button 
                variant="outline"
                className="border-2 border-green-500 hover:border-green-600 active:border-green-700 text-green-700 hover:text-green-800 active:text-green-900 px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold bg-green-50 hover:bg-green-100 active:bg-green-200 transition-all duration-200 hover:shadow-lg sm:hover:scale-105 active:scale-95"
                onClick={() => {
                  trackEvent('free_ai_chat_button', 'engagement', 'hero_section');
                  const chatSection = document.querySelector('[data-chat-section]');
                  if (chatSection) {
                    chatSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                <MessageSquare className="mr-2 w-5 h-5" />
                Try the AI Chat — Free Forever
              </Button>
            </div>
            
            <div className="flex items-center justify-center space-x-4 sm:space-x-8 text-xs sm:text-sm text-gray-500 flex-wrap gap-2 sm:gap-4 px-4 sm:px-0 mb-4">
              <div className="flex items-center">
                <CheckCircle className="text-green-500 mr-2 w-4 h-4" />
                <span>Use Free Chat — No Signup</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="text-green-500 mr-2 w-4 h-4" />
                <span>GDPR Compliant</span>
              </div>
              <div className="flex items-center">
                <Users className="text-wasper-gold mr-2 w-4 h-4" />
                <span>{chatCount?.count || 274} AI Conversations</span>
              </div>
            </div>

            <p className="text-[10px] sm:text-xs text-gray-400 max-w-3xl mx-auto mb-4 px-4 sm:px-0 text-center leading-relaxed">
              🔒 <strong>Privacy Notice:</strong> Chats aren't stored • OpenAI powered • GDPR compliant
            </p>
          </div>
        </div>
      </section>

      {/* Separate Chat Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-wasper-dark mb-4">
              Try Wasper AI — Free Forever
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get instant marketing insights and strategic advice powered by AI
            </p>
          </div>
          <div data-chat-section className="bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 sm:hover:shadow-2xl">
            <ChatInterface />
          </div>
        </div>
      </section>

      {/* Video Explainer Section */}
      <section className="bg-white py-12">
        <VideoExplainer 
          onWatch={() => navigate('/how-it-works')} 
        />
      </section>

      {/* Hamza's Quote Section */}
      <section className="bg-wasper-dark text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <blockquote className="text-xl sm:text-2xl font-medium mb-6 italic">
            "The next revolution in marketing is AI + Human intelligence working together. 
            We're not replacing creativity—we're amplifying it."
          </blockquote>
          <cite className="text-wasper-gold font-semibold">
            — Hamza Firdous, Head of Marketing, Wasper Media
          </cite>
          <p className="text-gray-400 mt-2 text-sm">Dublin-based Marketing Intelligence Platform</p>
        </div>
      </section>
    </>
  );
}