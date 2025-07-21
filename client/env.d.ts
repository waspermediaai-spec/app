/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GA_MEASUREMENT_ID: string;
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_STRIPE_PUBLISHABLE_KEY: string;
  readonly VITE_STRIPE_ESSENTIALS_PRICE_ID: string;
  readonly VITE_STRIPE_GROWTH_PRICE_ID: string;
  readonly VITE_STRIPE_IMPACT_PRICE_ID: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}