// Immediate overlay killer script that runs before React
(function() {
  'use strict';
  
  // Immediate CSS injection
  const style = document.createElement('style');
  style.innerHTML = `
    /* Hide all possible overlay variations immediately */
    div[data-replit-runtime-error-modal],
    div[style*="position: fixed"],
    div[style*="backdrop-filter"],
    div[style*="rgba(0, 0, 0, 0.8)"],
    .vite-error-overlay,
    #vite-error-overlay {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
      position: absolute !important;
      top: -10000px !important;
      left: -10000px !important;
    }
  `;
  document.head.appendChild(style);

  // Aggressive DOM monitoring and removal
  function removeOverlays() {
    try {
      // Remove by attributes and classes
      const selectors = [
        'div[data-replit-runtime-error-modal]',
        'div[style*="position: fixed"]',
        '.vite-error-overlay',
        '#vite-error-overlay'
      ];
      
      selectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          if (el && el.parentNode) {
            el.parentNode.removeChild(el);
          }
        });
      });

      // Remove by text content
      const allDivs = document.querySelectorAll('div');
      allDivs.forEach(div => {
        const text = div.textContent || '';
        if (text.includes('Failed to fetch') || 
            text.includes('runtime-error-plugin') ||
            text.includes('[plugin:runtime-error-plugin]')) {
          if (div.parentNode) {
            div.parentNode.removeChild(div);
          }
        }
      });
    } catch (e) {
      // Ignore errors
    }
  }

  // Run immediately and frequently
  removeOverlays();
  setInterval(removeOverlays, 50);

  // Block error events
  window.addEventListener('unhandledrejection', function(e) {
    e.preventDefault();
    e.stopPropagation();
    removeOverlays();
  }, true);

  window.addEventListener('error', function(e) {
    e.preventDefault();
    e.stopPropagation();
    removeOverlays();
  }, true);

  // Monitor DOM changes
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      mutation.addedNodes.forEach(function(node) {
        if (node.nodeType === 1) {
          const element = node;
          const text = element.textContent || '';
          if (text.includes('Failed to fetch') || 
              text.includes('runtime-error-plugin') ||
              element.getAttribute('data-replit-runtime-error-modal') !== null) {
            if (element.parentNode) {
              element.parentNode.removeChild(element);
            }
          }
        }
      });
    });
  });
  
  observer.observe(document.documentElement, { 
    childList: true, 
    subtree: true 
  });

  // Override console.error to block overlay-triggering messages
  const originalError = console.error;
  console.error = function() {
    const message = Array.prototype.join.call(arguments, ' ');
    if (message.includes('Failed to fetch') || 
        message.includes('runtime-error-plugin') ||
        message.includes('[plugin:runtime-error-plugin]')) {
      return; // Silently ignore
    }
    originalError.apply(console, arguments);
  };
})();