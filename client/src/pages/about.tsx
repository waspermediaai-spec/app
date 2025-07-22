import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-wasper-dark mb-4">Who We Are</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            The marketing intelligence platform transforming how Irish businesses grow through AI-powered strategies and actionable insights
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="text-wasper-dark">Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                To democratize marketing intelligence by empowering every Irish business with AI-powered strategies, 
                weekly actionable tasks, and data-driven insights that transform potential into measurable growth.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-wasper-dark">Our Vision</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Building Ireland's most trusted marketing intelligence platform where every business, 
                from startups to enterprises, gains access to world-class AI-driven strategies, 
                personalized growth plans, and the tools needed to compete at the highest level.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-wasper-dark">Our Story</CardTitle>
            <CardDescription>
              Born from the belief that every business deserves access to enterprise-level marketing intelligence
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Wasper.ai emerged from a simple observation: while large corporations have teams of marketing strategists, 
              data analysts, and AI specialists, smaller Irish businesses often struggle with limited resources and fragmented marketing efforts.
            </p>
            <p className="text-gray-600 mb-4">
              We've built Ireland's first AI-powered marketing intelligence platform that combines proven marketing methodologies 
              with cutting-edge artificial intelligence. Our system analyzes your business context, generates personalized strategies, 
              and delivers weekly actionable tasks that drive measurable growth.
            </p>
            <p className="text-gray-600">
              From our Dublin headquarters, we're democratizing marketing intelligence for Irish businesses, 
              ensuring that innovation, strategy, and growth are accessible to every entrepreneur and business owner 
              who's ready to transform their marketing approach.
            </p>
          </CardContent>
        </Card>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-wasper-dark mb-4">Ready to Transform Your Marketing?</h2>
          <p className="text-gray-600 mb-6">
            Join hundreds of Irish businesses already using Wasper.ai to scale their marketing efforts.
          </p>
          <a 
            href="/#pricing"
            className="inline-block bg-wasper-gold hover:bg-yellow-500 text-wasper-dark px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            View Our Plans
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}