import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";

interface BetaSignupFormProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BetaSignupData {
  name: string;
  email: string;
  company: string;
  marketingGoals: string;
  emailConsent: boolean;
}

export default function BetaSignupForm({ isOpen, onClose }: BetaSignupFormProps) {
  const [formData, setFormData] = useState<BetaSignupData>({
    name: "",
    email: "",
    company: "",
    marketingGoals: "",
    emailConsent: false,
  });

  const { toast } = useToast();

  const betaSignupMutation = useMutation({
    mutationFn: (data: BetaSignupData) =>
      apiRequest("POST", "/api/beta-signup", data),
    onSuccess: () => {
      toast({
        title: "Welcome to Wasper.ai Beta!",
        description: "Thanks for signing up! We'll be in touch soon with your beta access.",
      });
      setFormData({ name: "", email: "", company: "", marketingGoals: "", emailConsent: false });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Signup Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.marketingGoals) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // Track beta signup event
    trackEvent('beta_signup', 'conversion', 'beta_form');
    
    betaSignupMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof BetaSignupData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-wasper-dark">
            Free AI + Human Review
          </DialogTitle>
        </DialogHeader>
        
        <div className="mt-4">
          <p className="text-gray-600 mb-6">
            Get your free AI-powered marketing analysis with human expert review. We'll provide personalized insights and recommendations for your business.
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                Name *
              </Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Your full name"
                className="mt-1"
                required
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email *
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="your@email.com"
                className="mt-1"
                required
              />
            </div>

            <div>
              <Label htmlFor="company" className="text-sm font-medium text-gray-700">
                Company
              </Label>
              <Input
                id="company"
                type="text"
                value={formData.company}
                onChange={(e) => handleInputChange("company", e.target.value)}
                placeholder="Your company name (optional)"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="marketingGoals" className="text-sm font-medium text-gray-700">
                Tell us about your marketing goals *
              </Label>
              <Textarea
                id="marketingGoals"
                value={formData.marketingGoals}
                onChange={(e) => handleInputChange("marketingGoals", e.target.value)}
                placeholder="What marketing challenges are you facing?"
                className="mt-1 h-24"
                required
              />
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="emailConsent"
                checked={formData.emailConsent}
                onCheckedChange={(checked) => handleInputChange("emailConsent", checked as boolean)}
                className="mt-1"
              />
              <Label 
                htmlFor="emailConsent" 
                className="text-sm text-gray-700 leading-5 cursor-pointer"
              >
                I would like to receive marketing tips, AI insights, and product updates from Wasper.ai via email. You can unsubscribe at any time.
              </Label>
            </div>

            <Button
              type="submit"
              className="w-full bg-wasper-gold hover:bg-wasper-gold text-wasper-dark font-semibold py-3"
              disabled={betaSignupMutation.isPending}
            >
              {betaSignupMutation.isPending ? "Submitting..." : "Get Free AI + Human Review"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}