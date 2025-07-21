import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-wasper-dark mb-4">About Wasper.ai</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Empowering Irish businesses with AI-driven marketing intelligence and task-based strategies
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="text-wasper-dark">Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                To democratize marketing intelligence by providing Irish businesses with AI-powered strategies, 
                weekly actionable tasks, and data-driven insights that drive real growth and success.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-wasper-dark">Our Vision</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Creating a future where every business, regardless of size, has access to world-class 
                marketing intelligence and personalized growth strategies powered by artificial intelligence.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-wasper-dark">Who We Are</CardTitle>
            <CardDescription>
              Details about our company and team will be added here
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              [Company details and team information to be provided by the client]
            </p>
            <p className="text-gray-600">
              We combine deep marketing expertise with cutting-edge AI technology to deliver 
              personalized, actionable marketing strategies that help businesses grow systematically 
              and measurably.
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