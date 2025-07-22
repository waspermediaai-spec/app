import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CheckCircle, Brain, Target, TrendingUp, Calendar, BarChart, Video, Edit3, BarChart3, Phone, X, Check, Info } from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { useLocation } from "wouter";

export default function HowItWorksPage() {
  const [, navigate] = useLocation();
  const [isEssentialsModalOpen, setIsEssentialsModalOpen] = useState(false);

  const essentialsFeatures = [
    { name: "AI Chat Messages", value: "Unlimited" },
    { name: "AI Strategy Documents Download", value: "Unlimited" },
    { name: "Weekly Task Lists", value: "4/month" },
    { name: "AI Content Video Credits (Image to Video)", value: "10/month" },
    { name: "Social Media Management", value: false },
    { name: "Wasper Video Production & Post-Production", value: false },
    { name: "Brand Strategy Calls", value: false },
    { name: "Email Campaign Management", value: false },
    { name: "Competitor Analysis Reports", value: "1/month" },
    { name: "Paid Ads Management", value: false },
    { name: "Priority Support", value: "4 working days" },
    { name: "Brand Asset Storage", value: false },
    { name: "Wasper Graphic Design", value: false }
  ];

  const workflowSteps = [
    {
      icon: <Target className="w-8 h-8 text-wasper-gold" />,
      title: "Set Weekly Goals",
      description: "Define your focus areas with simple prompts tailored to your business needs."
    },
    {
      icon: <Brain className="w-8 h-8 text-wasper-gold" />,
      title: "Access Your Personalised Strategy Plan",
      description: "Get a downloadable roadmap that guides your marketing for the week."
    },
    {
      icon: <Calendar className="w-8 h-8 text-wasper-gold" />,
      title: "Follow Your Weekly Action List",
      description: "Receive ready-to-go tasks designed to help you move faster and smarter."
    },
    {
      icon: <BarChart className="w-8 h-8 text-wasper-gold" />,
      title: "Track Progress in Your Dashboard",
      description: "See your wins, add notes, and monitor what's working over time."
    }
  ];

  const tools = [
    {
      icon: <Video className="w-8 h-8 text-blue-600" />,
      title: "Turn Images into Videos",
      description: "Upload photos or write prompts to create short-form videos for your campaigns."
    },
    {
      icon: <Edit3 className="w-8 h-8 text-green-600" />,
      title: "Smart Caption & Hashtag Help",
      description: "Get help drafting captions and hashtags that align with your goals."
    },
    {
      icon: <BarChart3 className="w-8 h-8 text-purple-600" />,
      title: "Competitor Snapshots",
      description: "Get a quick view of how you're performing against others in your space."
    },
    {
      icon: <Phone className="w-8 h-8 text-orange-600" />,
      title: "Monthly Strategy Support",
      description: "Schedule time with a strategist to go deeper into your business challenges."
    }
  ];

  const features = [
    { name: "AI Chat Messages", free: "Unlimited", essentials: "Unlimited", growth: "Unlimited", impact: "Unlimited" },
    { name: "AI Strategy Documents Download", free: false, essentials: "Unlimited", growth: "Unlimited", impact: "Unlimited" },
    { name: "Weekly Task Lists", free: false, essentials: "4/month", growth: "4/month", impact: "Custom-created weekly plans with human-led execution" },
    { name: "AI Content Video Credits (Image to Video)", free: false, essentials: "10/month", growth: "50/month", impact: "100/month" },
    { name: "Social Media Management", free: false, essentials: false, growth: "Available - scope tailored to your needs", impact: "Fully managed by our expert team" },
    { name: "Wasper Video Production & Post-Production", free: false, essentials: false, growth: false, impact: "2 videos/month (more produced as needed)" },
    { name: "Brand Strategy Calls", free: false, essentials: false, growth: "20 min/month", impact: "120 min/month" },
    { name: "Email Campaign Management", free: false, essentials: false, growth: false, impact: "4/month" },
    { name: "Competitor Analysis Reports", free: false, essentials: "1/month", growth: "1/month", impact: "Handled by our team" },
    { name: "Paid Ads Management", free: false, essentials: false, growth: "Included (campaigns vary by business needs)", impact: "Managed by our paid ads specialists" },
    { name: "Priority Support", free: false, essentials: "4 working days", growth: "2 working days", impact: "Same day" },
    { name: "Brand Asset Storage", free: false, essentials: false, growth: "1GB", impact: "10GB" },
    { name: "Wasper Graphic Design", free: false, essentials: false, growth: false, impact: "Included" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-wasper-dark mb-6">How Wasper.ai Works</h1>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            Smart, guided marketing built to deliver results — fast.
          </p>
          <p className="text-lg text-gray-600 max-w-4xl mx-auto mt-4">
            We've simplified marketing growth into one smart, guided workflow — powered by AI, backed by strategy, and designed to fit the way modern businesses work. Here's how it all comes together.
          </p>
        </div>

        {/* What You'll Get Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-wasper-dark text-center mb-12">What You'll Get with Wasper.ai</h2>
          <h3 className="text-xl font-semibold text-gray-700 text-center mb-8">Weekly Workflow</h3>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-12">
            {workflowSteps.map((step, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow border-2 hover:border-wasper-gold">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    {step.icon}
                  </div>
                  <CardTitle className="text-wasper-dark text-lg">{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Tools Section */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-wasper-dark text-center mb-4">⚡ Tools to Power Your Progress</h3>
          <p className="text-center text-gray-600 mb-8">Depending on your plan, you'll unlock access to the tools below.</p>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 mb-8">
            {tools.map((tool, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    {tool.icon}
                  </div>
                  <CardTitle className="text-gray-800 text-lg">{tool.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm">{tool.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="bg-wasper-gold/20 p-4 rounded-lg text-center">
            <p className="text-wasper-dark font-medium">
              🟡 Note: Tools unlock based on your plan. 
              <button 
                onClick={() => navigate('/#pricing')}
                className="text-wasper-dark font-bold hover:underline ml-2"
              >
                See full plan comparison →
              </button>
            </p>
          </div>
        </div>

        {/* Feature Comparison - Cards Layout */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-wasper-dark text-center mb-8">What's Included in Each Plan</h2>
          <p className="text-center text-gray-600 mb-12">Choose the plan that fits your business needs</p>
          
          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6">
            {/* Free Plan */}
            <Card className="border-2 border-gray-200">
              <CardHeader className="bg-gray-50 text-center">
                <CardTitle className="text-gray-800">Free</CardTitle>
                <p className="text-2xl font-bold text-gray-800">€0</p>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="space-y-3">
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Unlimited AI Chat</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <X className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />
                    <span className="text-gray-400">Strategy Documents</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <X className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />
                    <span className="text-gray-400">Weekly Task Lists</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <X className="w-4 h-4 text-red-500 mr-2 flex-shrink-0" />
                    <span className="text-gray-400">Video Generation</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Essentials Plan */}
            <Card className="border-2 border-wasper-gold shadow-lg">
              <CardHeader className="bg-wasper-gold text-center">
                <CardTitle className="text-wasper-dark">Essentials</CardTitle>
                <p className="text-2xl font-bold text-wasper-dark">€49</p>
                <span className="text-xs text-wasper-dark font-medium">Most Popular</span>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Full AI plan builder</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Weekly task checklists</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Progress tracking dashboard</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Email support</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Task completion analytics</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Automated reminders</span>
                  </li>
                </ul>
                
                <Dialog open={isEssentialsModalOpen} onOpenChange={setIsEssentialsModalOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className="w-full text-gray-600 hover:text-wasper-dark text-sm flex items-center justify-center gap-2"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsEssentialsModalOpen(true);
                      }}
                    >
                      <Info className="w-4 h-4" />
                      Learn More
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg border-2 border-wasper-gold">
                    <DialogHeader>
                      <DialogTitle className="text-center">
                        <div className="flex items-center justify-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-wasper-gold rounded-full flex items-center justify-center">
                            <span className="text-wasper-dark font-bold text-sm">E</span>
                          </div>
                          <span className="text-wasper-dark">Essentials Plan</span>
                        </div>
                        <div className="text-center">
                          <span className="text-3xl font-bold text-wasper-dark">€49</span>
                          <span className="text-sm text-gray-600 ml-1">+ VAT/month</span>
                        </div>
                      </DialogTitle>
                    </DialogHeader>
                    
                    <div className="mt-6">
                      <h4 className="font-semibold text-wasper-dark mb-4">Complete Feature List</h4>
                      <div className="space-y-3 max-h-80 overflow-y-auto">
                        {essentialsFeatures.map((feature, index) => (
                          <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                            <span className="text-sm text-gray-700 flex-1">{feature.name}</span>
                            <div className="flex items-center ml-4">
                              {feature.value === false ? (
                                <X className="w-4 h-4 text-red-500" />
                              ) : (
                                <span className="text-sm font-medium text-green-600">{feature.value}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6 p-4 bg-wasper-gold/10 rounded-lg border border-wasper-gold/30">
                        <p className="text-sm text-wasper-dark text-center font-medium">
                          Cancel anytime<br/>
                          <span className="text-xs">Money-back guarantee**</span>
                        </p>
                      </div>
                      
                      <Button 
                        onClick={() => {
                          setIsEssentialsModalOpen(false);
                          navigate('/onboarding');
                        }}
                        className="w-full mt-4 bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark font-semibold"
                      >
                        Start My Plan
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            {/* Growth Plan */}
            <Card className="border-2 border-blue-200">
              <CardHeader className="bg-blue-50 text-center">
                <CardTitle className="text-blue-800">Growth</CardTitle>
                <p className="text-2xl font-bold text-blue-800">€399</p>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="space-y-3">
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Everything in Essentials</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>50 Video Credits/month</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>20min Strategy Calls</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Paid Ads Management</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Priority Support</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Impact Plan */}
            <Card className="border-2 border-purple-200">
              <CardHeader className="bg-purple-50 text-center">
                <CardTitle className="text-purple-800">Impact</CardTitle>
                <p className="text-2xl font-bold text-purple-800">€899+</p>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="space-y-3">
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Everything in Growth</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>100 Video Credits/month</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Full Human + AI Service</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Video Production</span>
                  </li>
                  <li className="flex items-center text-sm">
                    <Check className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                    <span>Dedicated Manager</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
          
          <div className="text-center mt-8">
            <Button 
              onClick={() => navigate('/#pricing')}
              className="bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark px-6 py-2"
            >
              See Full Comparison →
            </Button>
          </div>
        </div>





        {/* Growth & Impact Plans Note - Redesigned */}
        <div className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-wasper-dark mb-4">Beyond AI: Meet Our Human Team</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Growth and Impact plans include real human experts from Wasper Media, one of Ireland's leading creative marketing agencies.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Growth Plan */}
            <Card className="border-2 border-blue-200 hover:border-blue-300 transition-colors">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 text-center">
                <CardTitle className="text-2xl text-blue-800 flex items-center justify-center gap-2">
                  <span className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">G</span>
                  Growth Plan
                </CardTitle>
                <p className="text-blue-700 font-medium">Starting at €399 + VAT/month</p>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-gray-700 mb-4 font-medium">Everything in Essentials plus:</p>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Hands-on ad management by our team</span>
                  </div>
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Custom pricing based on your business needs</span>
                  </div>
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Platform-specific campaign optimization</span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    Final pricing discussed after we understand your business goals and scale.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Impact Plan */}
            <Card className="border-2 border-purple-200 hover:border-purple-300 transition-colors">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100 text-center">
                <CardTitle className="text-2xl text-purple-800 flex items-center justify-center gap-2">
                  <span className="bg-purple-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">I</span>
                  Impact Plan
                </CardTitle>
                <p className="text-purple-700 font-medium">Starting at €899+ VAT/month</p>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-gray-700 mb-4 font-medium">Full-service marketing team:</p>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Full access to Wasper Media's creative team</span>
                  </div>
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Multi-platform ad management (Meta, Google, TikTok, LinkedIn)</span>
                  </div>
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Done-for-you social media management</span>
                  </div>
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Professional video production (2+ videos/month)</span>
                  </div>
                  <div className="flex items-start">
                    <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Complete campaign strategy & execution</span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-700">
                    Pricing varies based on business size, content volume, and ad spend.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FAQ Section - Accordion Style */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-wasper-dark text-center mb-8">Frequently Asked Questions</h2>
          <div className="max-w-4xl mx-auto space-y-4">
            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  What if I don't see results with the Essentials Plan?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  If you complete all weekly tasks in your first month and feel no measurable progress has been made, you're eligible for a full refund — no questions asked. After the first month, you may cancel anytime, but refunds will not be issued for past billing cycles.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  When can I cancel my plan?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  <strong>Essentials:</strong> Cancel anytime with no penalties.<br/>
                  <strong>Growth & Impact:</strong> No penalties but we would require a 7-day notice to ensure a smooth transition — we'll transfer any campaign data, content, or access back to you before the next billing cycle.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  Can I upgrade or downgrade my plan?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  Yes! Upgrades are activated instantly. Downgrades take effect at the start of your next billing cycle.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  How are weekly tasks created?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  Tasks are generated by AI based on your business category, goals, and activity. They're designed to give you momentum with minimal input — and evolve as your business grows.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  How do credits work?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  Each plan includes monthly credits for tools like AI chats, image-to-video, and more. Credits reset when your billing cycle renews.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  Do credits reset every month?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  Yes — all credits reset every month on your billing renewal date. This keeps usage clean and ensures fair value for everyone.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  Can I get extra credits if needed?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  Need more? Extra credits are available at flexible pay-per-use rates listed in your dashboard.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  Do credits carry over?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  No — credits reset each month. This keeps usage clean and ensures fair value for everyone.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  Can I invite others to join my account?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  Yes — you can share access with team members to collaborate more efficiently. Growth and Impact plans support multiple users.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  What happens if I run out of credits?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  You'll be notified when you're close to your monthly limit. If you need more, you can either upgrade to a higher plan or purchase extra credits at a pay-per-use rate listed in your dashboard.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  What if I face an issue with the AI or platform?
                </h4>
                <p className="text-gray-600 text-sm ml-9">
                  We're here for you. If something doesn't feel right, or you need clarity on results, content, or how something was generated — just reach out. We're building this to support your business, not complicate it.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-200 hover:border-wasper-gold transition-colors">
              <CardContent className="p-6">
                <h4 className="font-semibold text-wasper-dark mb-3 flex items-center">
                  <span className="bg-wasper-gold text-wasper-dark w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3">?</span>
                  Is the content and strategy from AI fully tailored to my brand?
                </h4>
                <div className="text-gray-600 text-sm ml-9">
                  <p className="mb-2">
                    <strong>Essentials Plan:</strong> The AI provides smart recommendations based on your business type and goals, but these are general frameworks. You'll still need to review, adapt, and align them with your brand voice, tone, and vision. If you have questions, you're welcome to reach out via email support— we'll try our best to help. However, full brand curation isn't guaranteed at this level.
                  </p>
                  <p>
                    <strong>Growth & Impact Plans:</strong> These include human involvement from our strategy team. We'll speak with you directly and shape your campaigns, content, and ads to suit your brand identity and goals.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Final CTA */}
        <Card className="text-center bg-gradient-to-r from-wasper-gold/20 to-wasper-gold/10 border-wasper-gold">
          <CardContent className="p-12">
            <h2 className="text-3xl font-bold text-wasper-dark mb-4">Let's Make Marketing Easier</h2>
            <p className="text-xl text-gray-700 mb-8">
              No fluff. No chaos. Just clarity, consistency, and creative tools that help you move forward.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => navigate('/#pricing')}
                className="bg-wasper-gold hover:bg-wasper-gold/90 text-wasper-dark px-8 py-3 text-lg font-semibold"
              >
                View Plans
              </Button>
              <Button 
                onClick={() => navigate('/contact')}
                variant="outline"
                className="border-2 border-wasper-dark text-wasper-dark hover:bg-wasper-dark hover:text-white px-8 py-3 text-lg font-semibold"
              >
                Get in Touch
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}