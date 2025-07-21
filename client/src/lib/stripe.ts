import { loadStripe } from '@stripe/stripe-js';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

// Only initialize Stripe if the key is provided (for development)
export const stripe = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

// Subscription plans matching the new pricing model
export const PLANS = {
  FREE: {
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
  ESSENTIALS: {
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
      'Automated reminders'
    ],
    stripePriceId: import.meta.env.VITE_STRIPE_ESSENTIALS_PRICE_ID,
  },
  GROWTH: {
    id: 'growth',
    name: 'Growth',
    price: 399,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Everything in Essentials',
      '30-min strategy call/month',
      '2 social posts/week',
      'Priority support',
      'Custom strategy adjustments'
    ],
    stripePriceId: import.meta.env.VITE_STRIPE_GROWTH_PRICE_ID,
  },
  IMPACT: {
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
      'Custom campaigns'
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