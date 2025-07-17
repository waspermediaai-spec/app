import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface BetaSignupFormProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BetaSignupData {
  name: string;
  email: string;
  company: string;
  marketingGoals: string;
}

export default function BetaSignupForm({ isOpen, onClose }: BetaSignupFormProps) {
  const [formData, setFormData] = useState<BetaSignupData>({
    name: "",
    email: "",
    company: "",
    marketingGoals: "",
  });

  const { toast } = useToast();

  const betaSignupMutation = useMutation({
    mutationFn: (data: BetaSignupData) =>
      apiRequest("/api/beta-signup", "POST", data),
    onSuccess: () => {
      toast({
        title: "Welcome to Wasper.ai Beta!",
        description: "Thanks for signing up! We'll be in touch soon with your beta access.",
      });
      setFormData({ name: "", email: "", company: "", marketingGoals: "" });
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

    betaSignupMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof BetaSignupData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-wasper-dark">
              Get Started with Wasper.ai Beta
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-6 w-6 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="mt-4">
          <p className="text-gray-600 mb-6">
            Join our beta program and be among the first to experience AI-powered marketing automation.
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

            <Button
              type="submit"
              className="w-full bg-wasper-gold hover:bg-yellow-500 text-wasper-dark font-semibold py-3"
              disabled={betaSignupMutation.isPending}
            >
              {betaSignupMutation.isPending ? "Joining Beta Program..." : "Join Beta Program"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}