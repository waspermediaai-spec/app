import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Brain, Target, TrendingUp, Calendar, BarChart } from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function HowItWorksPage() {
  const steps = [
    {
      icon: <Target className="w-8 h-8 text-wasper-gold" />,
      title: "1. Define Your Goals",
      description: "Tell us about your business, target audience, and marketing objectives through our comprehensive onboarding process."
    },
    {
      icon: <Brain className="w-8 h-8 text-wasper-gold" />,
      title: "2. AI Strategy Generation",
      description: "Our AI analyzes your business data and creates a personalized marketing strategy with weekly actionable tasks."
    },
    {
      icon: <Calendar className="w-8 h-8 text-wasper-gold" />,
      title: "3. Weekly Task Lists",
      description: "Receive curated weekly checklists with specific, measurable tasks designed to advance your marketing goals."
    },
    {
      icon: <CheckCircle className="w-8 h-8 text-wasper-gold" />,
      title: "4. Track Progress",
      description: "Complete tasks, add notes, and track your progress through our intuitive dashboard interface."
    },
    {
      icon: <BarChart className="w-8 h-8 text-wasper-gold" />,
      title: "5. Measure Results",
      description: "Monitor your marketing performance with detailed analytics and AI-powered insights."
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-wasper-gold" />,
      title: "6. Continuous Optimization",
      description: "Our AI continuously refines your strategy based on performance data and market trends."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-wasper-dark mb-4">How Wasper Works</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A systematic approach to AI-powered marketing that delivers measurable results through structured, weekly action plans
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 mb-12">
          {steps.map((step, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-center mb-4">
                  {step.icon}
                </div>
                <CardTitle className="text-wasper-dark">{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mb-12 bg-wasper-gold/10 border-wasper-gold">
          <CardHeader>
            <CardTitle className="text-wasper-dark text-center">Why This Approach Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <h3 className="font-semibold text-wasper-dark mb-2">Systematic</h3>
                <p className="text-gray-600 text-sm">
                  Break down complex marketing strategies into manageable weekly tasks
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-wasper-dark mb-2">Personalized</h3>
                <p className="text-gray-600 text-sm">
                  AI tailors every recommendation to your specific business and industry
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-wasper-dark mb-2">Measurable</h3>
                <p className="text-gray-600 text-sm">
                  Track progress and results with clear metrics and performance indicators
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ Section */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-center text-wasper-dark">Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-wasper-dark mb-2">
                  What happens if I don't see results with the Essentials plan?
                </h4>
                <p className="text-gray-600">
                  We track your task completion internally. If you complete all assigned tasks for 8 weeks 
                  and don't see measurable improvements, we'll offer a full refund.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-wasper-dark mb-2">
                  How are weekly tasks generated?
                </h4>
                <p className="text-gray-600">
                  Our AI analyzes your business goals, industry, and current challenges to create 
                  personalized weekly action plans focused on high-impact marketing activities.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-wasper-dark mb-2">
                  Can I upgrade or downgrade my plan?
                </h4>
                <p className="text-gray-600">
                  Yes, you can change your plan at any time. Upgrades take effect immediately, 
                  and downgrades take effect at the next billing cycle.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-wasper-dark mb-4">Ready to Get Started?</h2>
          <p className="text-gray-600 mb-6">
            Join the systematic approach to marketing that's helping businesses across Ireland achieve consistent growth.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="/#pricing"
              className="inline-block bg-wasper-gold hover:bg-wasper-gold/80 text-wasper-dark px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              View Pricing Plans
            </a>
            <a 
              href="/contact"
              className="inline-block border-2 border-wasper-gold text-wasper-dark hover:bg-wasper-gold hover:text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              Get in Touch
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}