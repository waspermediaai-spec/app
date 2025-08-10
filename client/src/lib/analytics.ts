// Define the gtag function globally
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Initialize Google Analytics with EU Consent Mode v2
export const initGA = () => {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;

  if (!measurementId) {
    console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    return;
  }

  console.log('Initializing Google Analytics with ID:', measurementId);

  // Initialize dataLayer before any scripts
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer.push(arguments);
  };

  // EU Consent Mode v2 - Start with all denied (required for GDPR compliance)
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  });

  // Configure with current timestamp
  window.gtag('js', new Date());
  
  // Add Google Analytics script to the head
  const script1 = document.createElement('script');
  script1.async = true;
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  script1.onload = () => {
    console.log('Google Analytics script loaded successfully');
    // Configure GA after script loads (GDPR compliant with IP anonymization)
    window.gtag('config', measurementId, {
      page_title: document.title,
      page_location: window.location.href,
      send_page_view: true,
      cookie_flags: 'SameSite=None;Secure',
      anonymize_ip: true
    });
    console.log('Google Analytics configured for', measurementId);
    
    // Send initial page view
    setTimeout(() => {
      window.gtag('event', 'page_view', {
        page_title: 'Wasper.ai - Home',
        page_location: window.location.href,
        page_path: window.location.pathname
      });
      console.log('Initial page view sent to GA');
    }, 500);
  };
  script1.onerror = () => {
    console.error('Failed to load Google Analytics script');
  };
  document.head.appendChild(script1);
};

// Track page views - useful for single-page applications
export const trackPageView = (url: string) => {
  if (typeof window === 'undefined' || !window.gtag) {
    console.warn('gtag not available for page view tracking');
    return;
  }
  
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId) return;
  
  console.log('Tracking page view for:', url);
  
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: url
  });
};

// Track events
export const trackEvent = (
  action: string, 
  category?: string, 
  label?: string, 
  value?: number
) => {
  if (typeof window === 'undefined' || !window.gtag) {
    console.warn('gtag not available for tracking event:', action);
    return;
  }
  
  console.log('Tracking event:', action, 'category:', category, 'label:', label);
  
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Debug function to verify Google Analytics setup
export const debugGA = () => {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  
  console.group('🔍 Google Analytics Debug Report');
  console.log('Measurement ID:', measurementId || 'MISSING');
  console.log('DataLayer exists:', !!window.dataLayer);
  console.log('DataLayer length:', window.dataLayer?.length || 0);
  console.log('gtag function exists:', typeof window.gtag === 'function');
  console.log('Current URL:', window.location.href);
  console.log('Page title:', document.title);
  
  if (window.dataLayer && window.dataLayer.length > 0) {
    console.log('Recent dataLayer events:', window.dataLayer.slice(-5));
  }
  
  // Test a debug event
  if (window.gtag) {
    window.gtag('event', 'debug_test', {
      event_category: 'debug',
      event_label: 'manual_test',
      debug_mode: true
    });
    console.log('✅ Test event sent successfully');
  } else {
    console.error('❌ gtag function not available');
  }
  
  console.groupEnd();
};

// EU Consent Management Functions for GDPR Compliance
export const consentManager = {
  // Accept all cookies and tracking
  acceptAll: () => {
    if (typeof window === 'undefined' || !window.gtag) return;
    
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted'
    });
    
    // Store consent choice
    localStorage.setItem('ga_consent', JSON.stringify({
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      timestamp: Date.now()
    }));
    
    console.log('All tracking consent granted');
  },
  
  // Reject all tracking
  rejectAll: () => {
    if (typeof window === 'undefined' || !window.gtag) return;
    
    window.gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    
    // Store consent choice
    localStorage.setItem('ga_consent', JSON.stringify({
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      timestamp: Date.now()
    }));
    
    console.log('All tracking consent denied');
  },
  
  // Accept only analytics (no ads/personalization)
  acceptAnalyticsOnly: () => {
    if (typeof window === 'undefined' || !window.gtag) return;
    
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    
    // Store consent choice
    localStorage.setItem('ga_consent', JSON.stringify({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      timestamp: Date.now()
    }));
    
    console.log('Analytics-only consent granted');
  },
  
  // Load saved consent on page load
  loadSavedConsent: () => {
    if (typeof window === 'undefined' || !window.gtag) return false;
    
    try {
      const saved = localStorage.getItem('ga_consent');
      if (saved) {
        const consent = JSON.parse(saved);
        
        // Apply saved consent (if not older than 13 months)
        const isExpired = Date.now() - consent.timestamp > (13 * 30 * 24 * 60 * 60 * 1000);
        if (!isExpired) {
          window.gtag('consent', 'update', {
            analytics_storage: consent.analytics_storage,
            ad_storage: consent.ad_storage,
            ad_user_data: consent.ad_user_data,
            ad_personalization: consent.ad_personalization
          });
          
          console.log('Saved consent loaded:', consent);
          return true;
        }
      }
    } catch (e) {
      console.warn('Failed to load saved consent:', e);
    }
    
    return false;
  },
  
  // Get current consent status
  getConsentStatus: (callback: (status: any) => void) => {
    if (typeof window === 'undefined' || !window.gtag) {
      callback(null);
      return;
    }
    
    const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (!measurementId) {
      callback(null);
      return;
    }
    
    window.gtag('get', measurementId, 'analytics_storage', (value) => {
      callback({ analytics_storage: value });
    });
  }
};

// Auto-debug in development
if (import.meta.env.DEV) {
  setTimeout(() => {
    debugGA();
  }, 3000);
}