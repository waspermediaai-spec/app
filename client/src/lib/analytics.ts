// Define the gtag function globally
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

// Initialize Google Analytics
export const initGA = () => {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;

  if (!measurementId) {
    console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    return;
  }

  console.log('Initializing Google Analytics with ID:', measurementId);

  // Add Google Analytics script to the head
  const script1 = document.createElement('script');
  script1.async = true;
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script1);

  // Initialize gtag
  const script2 = document.createElement('script');
  script2.textContent = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${measurementId}', {
      debug_mode: true,
      send_page_view: true
    });
    console.log('Google Analytics configured for ${measurementId}');
  `;
  document.head.appendChild(script2);

  // Test event after a short delay to ensure gtag is loaded
  setTimeout(() => {
    if (window.gtag) {
      console.log('Sending test event to GA');
      window.gtag('event', 'page_view', {
        page_title: 'Wasper.ai Test',
        page_location: window.location.href
      });
    }
  }, 2000);
};

// Track page views - useful for single-page applications
export const trackPageView = (url: string) => {
  if (typeof window === 'undefined' || !window.gtag) return;
  
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId) return;
  
  window.gtag('config', measurementId, {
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
  
  console.log('Tracking event:', action, 'category:', category);
  
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};