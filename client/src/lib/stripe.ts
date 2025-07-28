import { loadStripe } from '@stripe/stripe-js';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

// Only initialize Stripe if the key is provided (for development)
export const stripe = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

// Subscription plans matching the new pricing model
export const PLANS = {
  free: {
    id: 'free',
    name: 'Wasper AI',
    price: 0,
    currency: 'EUR',
    features: [
      'Chatbot access only',
      'Basic AI conversations',
      'Marketing persona selection'
    ],

    stripePriceId: null,
  },
  essentials: {
    id: 'essentials',
    name: 'Essentials',
    price: 49,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Full AI plan builder',
      'Weekly task checklists',
      'Progress tracking dashboard',
      'Email support',
      'Task completion analytics',
      'Automated reminders',
      '5GB Google Cloud Storage',
      'Platform integrations (+€79/mo)'
    ],

    stripePriceId: import.meta.env.VITE_STRIPE_ESSENTIALS_PRICE_ID,
  },
  growth: {
    id: 'growth',
    name: 'Growth',
    price: 399,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Everything in Essentials',
      '30-min strategy call/month',
      'Priority support',
      'Custom strategy adjustments',
      'All platform integrations included',
      'Advanced analytics and industry reports',
      'Paid ads campaigns management on Meta, Google, TikTok',
      '25GB Google Cloud Storage'
    ],

    stripePriceId: import.meta.env.VITE_STRIPE_GROWTH_PRICE_ID,
  },
  impact: {
    id: 'impact',
    name: 'Impact',
    price: 899,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Everything in Growth',
      'Full human + AI service',
      'Content creation',
      'Dedicated account manager',
      'Video shoots',
      'Custom campaigns',
      'WhatsApp Business integration',
      'Staff collaboration tools',
      '50GB Google Cloud Storage'
    ],

    stripePriceId: import.meta.env.VITE_STRIPE_IMPACT_PRICE_ID,
  },
} as const;

// Helper functions for subscription management
export const subscriptions = {
  // Create checkout session
  createCheckoutSession: async (priceId: string, customerId?: string) => {
    const response = await fetch('/api/stripe/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceId, customerId }),
    });
    return response.json();
  },
  
  // Create customer portal session
  createPortalSession: async (customerId: string) => {
    const response = await fetch('/api/stripe/create-portal-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId }),
    });
    return response.json();
  },
  
  // Get subscription status
  getSubscriptionStatus: async (subscriptionId: string) => {
    const response = await fetch(`/api/stripe/subscription/${subscriptionId}`);
    return response.json();
  },
};