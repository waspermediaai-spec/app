import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";

const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  company: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
  subscribeToMarketing: z.boolean().default(false),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

interface ContactFormProps {
  isOpen: boolean;
  onClose: () => void;
  formType: 'contact' | 'demo' | 'sales' | 'strategy';
}

export default function ContactForm({ isOpen, onClose, formType }: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      message: "",
      subscribeToMarketing: false,
    },
  });

  const getFormTitle = () => {
    switch (formType) {
      case 'demo':
        return 'Schedule a Demo';
      case 'sales':
        return 'Contact Sales';
      case 'strategy':
        return 'Free 20 min Call';
      default:
        return 'Contact Us';
    }
  };

  const getDefaultMessage = () => {
    switch (formType) {
      case 'demo':
        return 'I would like to schedule a demo of Wasper.ai to see how it can help my business.';
      case 'sales':
        return 'I am interested in the Business plan and would like to discuss custom solutions for my company.';
      case 'strategy':
        return 'I would like to book a free 20-minute strategy call to discuss how Wasper.ai can help grow my business.';
      default:
        return '';
    }
  };

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    
    try {
      // Track contact form submission
      trackEvent('contact_form_submit', 'conversion', formType);
      
      await apiRequest("POST", "/api/contact", {
        ...data,
        formType,
        message: data.message || getDefaultMessage(),
      });

      toast({
        title: "Message Sent",
        description: "Thank you for your message. We'll get back to you within 24 hours!",
      });
      
      form.reset();
      onClose();
    } catch (error) {
      console.error("Contact form error:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Set default message when form opens
  useState(() => {
    if (isOpen && formType !== 'contact') {
      form.setValue('message', getDefaultMessage());
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-wasper-dark">
            {getFormTitle()}
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="John Doe" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address *</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" placeholder="john@company.com" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="company"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Your Company Ltd" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message *</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      placeholder="Tell us about your marketing challenges and goals..."
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="subscribeToMarketing"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-sm font-normal text-gray-700">
                      I would like to receive marketing tips, AI insights, and product updates from Wasper.ai via email. You can unsubscribe at any time.
                    </FormLabel>
                  </div>
                </FormItem>
              )}
            />
            
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-wasper-gold hover:bg-wasper-gold text-wasper-dark"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </div>
          </form>
        </Form>
        
        <div className="text-center text-sm text-gray-600 border-t pt-4">
          <p>We'll respond within 24 hours to <strong>ai@waspermedia.ie</strong></p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
