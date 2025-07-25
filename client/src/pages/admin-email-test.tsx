import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Mail, Send, UserCheck, Zap } from "lucide-react";

export default function AdminEmailTest() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  // Marketing email state
  const [marketingForm, setMarketingForm] = useState({
    subject: "",
    content: "",
    tier: "all"
  });

  // Password reset state
  const [resetEmail, setResetEmail] = useState("");

  // Welcome email state
  const [welcomeForm, setWelcomeForm] = useState({
    email: "",
    userName: "",
    planName: "Essential"
  });

  const handleMarketingEmail = async () => {
    if (!marketingForm.subject || !marketingForm.content) {
      toast({
        title: "Missing Information",
        description: "Please fill in both subject and content",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const response = await apiRequest("POST", "/api/admin/send-marketing-email", marketingForm);
      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Marketing Email Sent",
          description: result.message,
        });
        setMarketingForm({ subject: "", content: "", tier: "all" });
      } else {
        throw new Error(result.error || "Failed to send email");
      }
    } catch (error: any) {
      toast({
        title: "Email Send Failed",
        description: error.message || "Unable to send marketing email",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      toast({
        title: "Missing Email",
        description: "Please enter an email address",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/forgot-password", { email: resetEmail });
      const result = await response.json();
      
      toast({
        title: result.success ? "Password Reset Sent" : "Request Processed",
        description: result.message,
        variant: result.success ? "default" : "destructive"
      });
      setResetEmail("");
    } catch (error: any) {
      toast({
        title: "Password Reset Failed",
        description: error.message || "Unable to process password reset",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWelcomeEmail = async () => {
    if (!welcomeForm.email || !welcomeForm.userName) {
      toast({
        title: "Missing Information",
        description: "Please fill in email and user name",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/send-welcome", welcomeForm);
      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Welcome Email Sent",
          description: result.message,
        });
        setWelcomeForm({ email: "", userName: "", planName: "Essential" });
      } else {
        throw new Error(result.error || "Failed to send welcome email");
      }
    } catch (error: any) {
      toast({
        title: "Welcome Email Failed",
        description: error.message || "Unable to send welcome email",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Wasper.ai Email System Test Center
          </h1>
          <p className="text-gray-600">
            Test SendGrid integration for marketing emails and system notifications
          </p>
        </div>

        <Tabs defaultValue="marketing" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="marketing" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Marketing Emails
            </TabsTrigger>
            <TabsTrigger value="password" className="flex items-center gap-2">
              <UserCheck className="w-4 h-4" />
              Password Reset
            </TabsTrigger>
            <TabsTrigger value="welcome" className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Welcome Emails
            </TabsTrigger>
          </TabsList>

          <TabsContent value="marketing" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-[#F5C72E]" />
                  Send Marketing Email
                </CardTitle>
                <CardDescription>
                  Send company-wide marketing emails to all users or specific subscription tiers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Subject</label>
                  <Input
                    placeholder="Weekly Marketing Tips from Wasper.ai"
                    value={marketingForm.subject}
                    onChange={(e) => setMarketingForm(prev => ({ ...prev, subject: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Target Audience</label>
                  <Select 
                    value={marketingForm.tier} 
                    onValueChange={(value) => setMarketingForm(prev => ({ ...prev, tier: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="Essential">Essential Plan</SelectItem>
                      <SelectItem value="Growth">Growth Plan</SelectItem>
                      <SelectItem value="Impact">Impact Plan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Content</label>
                  <Textarea
                    placeholder="Share your weekly marketing insights, tips, and strategies..."
                    value={marketingForm.content}
                    onChange={(e) => setMarketingForm(prev => ({ ...prev, content: e.target.value }))}
                    rows={6}
                  />
                </div>

                <Button 
                  onClick={handleMarketingEmail} 
                  disabled={loading}
                  className="w-full bg-[#F5C72E] hover:bg-[#E5B71E] text-[#333132]"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {loading ? "Sending..." : "Send Marketing Email"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="password" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#F5C72E]" />
                  Test Password Reset
                </CardTitle>
                <CardDescription>
                  Send password reset emails to test the system email functionality
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">User Email Address</label>
                  <Input
                    type="email"
                    placeholder="user@example.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </div>

                <Button 
                  onClick={handlePasswordReset} 
                  disabled={loading}
                  className="w-full bg-[#F5C72E] hover:bg-[#E5B71E] text-[#333132]"
                >
                  <UserCheck className="w-4 h-4 mr-2" />
                  {loading ? "Sending..." : "Send Password Reset"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="welcome" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#F5C72E]" />
                  Test Welcome Email
                </CardTitle>
                <CardDescription>
                  Send welcome emails to new users after successful payment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">User Email</label>
                  <Input
                    type="email"
                    placeholder="newuser@example.com"
                    value={welcomeForm.email}
                    onChange={(e) => setWelcomeForm(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">User Name</label>
                  <Input
                    placeholder="John Smith"
                    value={welcomeForm.userName}
                    onChange={(e) => setWelcomeForm(prev => ({ ...prev, userName: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Subscription Plan</label>
                  <Select 
                    value={welcomeForm.planName} 
                    onValueChange={(value) => setWelcomeForm(prev => ({ ...prev, planName: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Essential">Essential Plan</SelectItem>
                      <SelectItem value="Growth">Growth Plan</SelectItem>
                      <SelectItem value="Impact">Impact Plan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={handleWelcomeEmail} 
                  disabled={loading}
                  className="w-full bg-[#F5C72E] hover:bg-[#E5B71E] text-[#333132]"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  {loading ? "Sending..." : "Send Welcome Email"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-medium text-yellow-800 mb-2">⚠️ SendGrid Configuration Required</h3>
          <p className="text-yellow-700 text-sm">
            To test the actual email delivery, make sure SENDGRID_API_KEY is configured in your environment. 
            Without it, the system will log the email attempts but won't send actual emails.
          </p>
        </div>
      </div>
    </div>
  );
}