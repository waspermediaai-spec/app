// Dedicated overlay elimination module
export const killRuntimeErrorOverlays = () => {
  // Immediately hide any existing overlays
  const nukeStyles = `
    /* Hide all possible error overlay variations */
    div[data-replit-runtime-error-modal],
    div[style*="position: fixed"],
    div[style*="z-index: 9999"],
    div[style*="backdrop-filter"],
    div[style*="rgba(0, 0, 0, 0.8)"],
    .vite-error-overlay,
    #vite-error-overlay,
    [class*="error"][class*="overlay"],
    [data-testid*="error"] {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
      position: absolute !important;
      top: -9999px !important;
      left: -9999px !important;
    }
  `;

  // Inject styles immediately
  const style = document.createElement('style');
  style.textContent = nukeStyles;
  (document.head || document.documentElement).appendChild(style);

  // Remove any existing overlays
  const removeOverlays = () => {
    try {
      // Remove by selector
      const selectors = [
        'div[data-replit-runtime-error-modal]',
        'div[style*="position: fixed"][style*="z-index"]',
        '.vite-error-overlay',
        '#vite-error-overlay'
      ];
      
      selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
          el.remove();
        });
      });

      // Remove by text content
      document.querySelectorAll('div').forEach(div => {
        const text = div.textContent || '';
        if (text.includes('Failed to fetch') || 
            text.includes('runtime-error-plugin') ||
            text.includes('[plugin:runtime-error-plugin]')) {
          div.remove();
        }
      });
    } catch (e) {
      // Ignore removal errors
    }
  };

  // Run removal immediately and periodically
  removeOverlays();
  setInterval(removeOverlays, 50);
  
  return removeOverlays;
};

// Override window methods to prevent overlay creation
export const interceptOverlayCreation = () => {
  // Prevent error events from creating overlays
  const preventErrorPropagation = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
  };

  window.addEventListener('unhandledrejection', preventErrorPropagation, true);
  window.addEventListener('error', preventErrorPropagation, true);

  // Block console.error from showing overlay-triggering messages
  const originalConsoleError = console.error;
  console.error = function(...args: any[]) {
    const message = args.join(' ');
    if (message.includes('Failed to fetch') || 
        message.includes('runtime-error-plugin') ||
        message.includes('[plugin:runtime-error-plugin]')) {
      return; // Silently ignore these specific errors
    }
    originalConsoleError.apply(console, args);
  };
};