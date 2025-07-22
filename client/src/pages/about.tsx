import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Target, Lightbulb, Users, TrendingUp, Sparkles, MapPin } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-wasper-gold/10">
      <Header />
      
      {/* Hero Section with Background Pattern */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-wasper-gold/10 to-transparent"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(244,196,48,0.1),transparent_50%)]"></div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-wasper-gold/20 text-wasper-dark border-wasper-gold/30 hover:bg-wasper-gold/30">
              <MapPin className="w-3 h-3 mr-1" />
              Dublin, Ireland
            </Badge>
            <h1 className="text-5xl sm:text-6xl font-bold text-wasper-dark mb-6 leading-tight">
              Who We <span className="text-transparent bg-clip-text bg-gradient-to-r from-wasper-gold to-wasper-gold">Are</span>
            </h1>
            <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              The marketing intelligence platform transforming how Irish businesses grow through 
              <span className="text-wasper-dark font-semibold"> AI-powered strategies</span> and actionable insights
            </p>
          </div>
        </div>
      </div>

      {/* Mission & Vision Cards */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-16">
        <div className="grid gap-8 md:grid-cols-2">
          <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-l-4 border-l-wasper-gold">
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 rounded-lg bg-wasper-gold/20 group-hover:bg-wasper-gold/30 transition-colors">
                  <Target className="w-5 h-5 text-wasper-dark" />
                </div>
                <CardTitle className="text-wasper-dark text-xl">Our Mission</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 text-lg leading-relaxed">
                To equip Irish businesses with smart, AI-powered strategies and weekly marketing guidance — helping them stay competitive in a fast-changing world.
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-l-4 border-l-wasper-gold">
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-3 mb-2">
                <div className="p-2 rounded-lg bg-wasper-gold/20 group-hover:bg-wasper-gold/30 transition-colors">
                  <Lightbulb className="w-5 h-5 text-wasper-gold" />
                </div>
                <CardTitle className="text-wasper-dark text-xl">Our Vision</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 text-lg leading-relaxed">
                A future where every Irish business — no matter the size — has access to world-class marketing support, driven by AI and backed by real people.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Our Story Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <Card className="group hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-white to-gray-50 border-t-4 border-t-wasper-gold">
          <CardHeader className="text-center pb-6">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="p-3 rounded-full bg-wasper-gold/20 group-hover:bg-wasper-gold/30 transition-colors">
                <Sparkles className="w-6 h-6 text-wasper-dark" />
              </div>
              <CardTitle className="text-wasper-dark text-3xl">Our Story</CardTitle>
            </div>
            <CardDescription className="text-lg text-gray-600 max-w-2xl mx-auto">
              Born from the belief that every business deserves access to enterprise-level marketing intelligence
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-white p-6 rounded-lg border border-gray-100 hover:border-wasper-gold/30 transition-colors">
              <p className="text-gray-700 text-lg leading-relaxed">
                <span className="font-semibold text-wasper-dark">Wasper.ai emerged from a simple observation:</span> while large corporations have teams of marketing strategists, 
                data analysts, and AI specialists, smaller Irish businesses often struggle with limited resources and fragmented marketing efforts.
              </p>
            </div>
            
            <div className="bg-gradient-to-r from-wasper-gold/5 to-wasper-gold/10 p-6 rounded-lg border border-wasper-gold/20">
              <p className="text-gray-700 text-lg leading-relaxed">
                We've built <span className="font-semibold text-wasper-dark">Ireland's first AI-powered marketing intelligence platform</span> that combines proven marketing methodologies 
                with cutting-edge artificial intelligence. Our system analyzes your business context, generates personalized strategies, 
                and delivers weekly actionable tasks that drive measurable growth.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg border border-gray-100 hover:border-wasper-gold/30 transition-colors">
              <p className="text-gray-700 text-lg leading-relaxed">
                From our <span className="font-semibold text-wasper-dark">Dublin headquarters</span>, we're democratizing marketing intelligence for Irish businesses, 
                ensuring that innovation, strategy, and growth are accessible to every entrepreneur and business owner 
                who's ready to transform their marketing approach.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats & CTA Section */}
      <div className="bg-gradient-to-r from-wasper-dark to-gray-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <div className="flex items-center justify-center mb-3">
                <Users className="w-8 h-8 text-wasper-gold mr-3" />
                <span className="text-4xl font-bold text-wasper-gold">500+</span>
              </div>
              <p className="text-gray-300 text-lg">Irish Businesses Served</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-3">
                <TrendingUp className="w-8 h-8 text-wasper-gold mr-3" />
                <span className="text-4xl font-bold text-wasper-gold">95%</span>
              </div>
              <p className="text-gray-300 text-lg">Growth in Marketing ROI</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-3">
                <Sparkles className="w-8 h-8 text-wasper-gold mr-3" />
                <span className="text-4xl font-bold text-wasper-gold">10K+</span>
              </div>
              <p className="text-gray-300 text-lg">AI Strategies Generated</p>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Ready to Transform Your Marketing?
            </h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Join hundreds of Irish businesses already using Wasper.ai to scale their marketing efforts.
            </p>
            <a 
              href="/#pricing"
              className="inline-flex items-center bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark px-10 py-4 rounded-lg font-bold text-lg transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              <TrendingUp className="w-5 h-5 mr-2" />
              View Our Plans
            </a>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}