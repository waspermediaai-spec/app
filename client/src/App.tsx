import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import CookieConsent from "@/components/ui/cookie-consent";
import Home from "@/pages/home";
import Analytics from "@/pages/analytics";
import LoginPage from "@/pages/login";
import OnboardingPage from "@/pages/onboarding";
import CheckoutPage from "@/pages/checkout";
import PaymentSuccessPage from "@/pages/payment-success";
import SetupPasswordPage from "@/pages/setup-password";
import DashboardPage from "@/pages/dashboard";
import GrowthDashboard from "@/pages/dashboard-growth";
import ImpactDashboard from "@/pages/dashboard-impact";
import CalendarBooking from "@/pages/calendar-booking";
import CalendarBookingImpact from "@/pages/calendar-booking-impact";
import AdminEmailTest from "@/pages/admin-email-test";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard-simplified";
import CollaborationTracker from "@/pages/collaboration-tracker";
import StaffLogin from "@/pages/staff-login";
import VideoProductionDashboard from "@/pages/video-production-dashboard";
import WasperAIBusinessDashboard from "@/pages/wasper-ai-business-dashboard";

// Department Dashboards
import SocialMediaDashboard from "@/pages/departments/social-media-dashboard";
import AccountManagementDashboard from "@/pages/departments/account-management-dashboard";
import AccountManagerDashboard from "@/pages/departments/account-manager-dashboard";
import ClientDetails from "@/pages/client-details";
import AnalyticsDashboard from "@/pages/departments/analytics-dashboard";
import BusinessIntelligenceDashboard from "@/pages/departments/business-intelligence-dashboard";
import CaptionWritingDashboard from "@/pages/departments/caption-writing-dashboard";
import ContentCreationDashboard from "@/pages/departments/content-creation-dashboard";
import CreativeDesignDashboard from "@/pages/departments/creative-design-dashboard";
import IrishInsiderPublishingDashboard from "@/pages/departments/irish-insider-publishing-dashboard";
import IrishInsiderWritingDashboard from "@/pages/departments/irish-insider-writing-dashboard";
import LeadGenerationDashboard from "@/pages/departments/lead-generation-dashboard";
import PostProductionDashboard from "@/pages/departments/post-production-dashboard";
import SEODashboard from "@/pages/departments/seo-dashboard";

import AboutPage from "@/pages/about";
import HowItWorksPage from "@/pages/how-it-works";
import ContactPage from "@/pages/contact";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { initGA } from "./lib/analytics";
import { useAnalytics } from "./hooks/use-analytics";

function Router() {
  // Track page views when routes change
  useAnalytics();
  
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={LoginPage} />
      <Route path="/onboarding" component={OnboardingPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/payment-success" component={PaymentSuccessPage} />
      <Route path="/setup-password" component={SetupPasswordPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/dashboard-growth" component={GrowthDashboard} />
      <Route path="/dashboard-impact" component={ImpactDashboard} />
      <Route path="/calendar-booking" component={CalendarBooking} />
      <Route path="/calendar-booking-impact" component={CalendarBookingImpact} />
      <Route path="/admin-email-test" component={AdminEmailTest} />
      <Route path="/admin-login" component={AdminLogin} />
      <Route path="/admin-dashboard" component={AdminDashboard} />
      <Route path="/collaboration-tracker" component={CollaborationTracker} />
      <Route path="/wasper-ai-business" component={WasperAIBusinessDashboard} />
      <Route path="/staff-login" component={StaffLogin} />
      <Route path="/staff-dashboard" component={SocialMediaDashboard} />
      <Route path="/video-production-dashboard" component={VideoProductionDashboard} />
      <Route path="/creative-design-dashboard" component={CreativeDesignDashboard} />
      
      {/* Department Dashboards */}
      <Route path="/social-media-dashboard" component={SocialMediaDashboard} />
      <Route path="/account-management-dashboard" component={AccountManagementDashboard} />
      <Route path="/account-manager-dashboard" component={AccountManagerDashboard} />
      <Route path="/departments/account-manager-dashboard" component={AccountManagerDashboard} />
      <Route path="/departments/social-media-dashboard" component={SocialMediaDashboard} />
      <Route path="/client-details/:id" component={ClientDetails} />
      <Route path="/analytics-dashboard" component={AnalyticsDashboard} />
      <Route path="/business-intelligence-dashboard" component={BusinessIntelligenceDashboard} />
      <Route path="/caption-writing-dashboard" component={CaptionWritingDashboard} />
      <Route path="/content-creation-dashboard" component={ContentCreationDashboard} />
      <Route path="/creative-design-dashboard" component={CreativeDesignDashboard} />
      <Route path="/irish-insider-publishing-dashboard" component={IrishInsiderPublishingDashboard} />
      <Route path="/irish-insider-writing-dashboard" component={IrishInsiderWritingDashboard} />
      <Route path="/lead-generation-dashboard" component={LeadGenerationDashboard} />
      <Route path="/post-production-dashboard" component={PostProductionDashboard} />
      <Route path="/seo-dashboard" component={SEODashboard} />

      <Route path="/about" component={AboutPage} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/analytics" component={Analytics} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Initialize Google Analytics when app loads
  useEffect(() => {
    // Verify required environment variable is present
    if (!import.meta.env.VITE_GA_MEASUREMENT_ID) {
      console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    } else {
      initGA();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <CookieConsent />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
