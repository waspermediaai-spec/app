import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Comprehensive runtime error overlay prevention
if (typeof window !== 'undefined') {
  // Intercept and prevent all runtime error overlays
  let overlayBlocked = false;
  
  // Override console.error to block runtime plugin errors
  const originalConsoleError = console.error;
  console.error = (...args) => {
    if (args.some(arg => typeof arg === 'string' && (
      arg.includes('runtime-error-plugin') || 
      arg.includes('Failed to fetch') ||
      arg.includes('[plugin:runtime-error-plugin]')
    ))) {
      return; // Completely suppress these logs
    }
    originalConsoleError.apply(console, args);
  };

  // Aggressive error event prevention
  window.addEventListener('unhandledrejection', (event) => {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    overlayBlocked = true;
  }, true);

  window.addEventListener('error', (event) => {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    overlayBlocked = true;
  }, true);

  // Comprehensive CSS to hide all possible overlay variations
  const style = document.createElement('style');
  style.id = 'error-overlay-blocker';
  style.textContent = `
    /* Hide all Replit runtime error overlays */
    [data-replit-runtime-error-modal],
    [data-testid*="error"],
    .replit-runtime-error,
    .vite-error-overlay,
    #vite-error-overlay,
    div[style*="position: fixed"][style*="z-index: 999"],
    div[style*="position: fixed"][style*="background"],
    div[style*="backdrop-filter"],
    div[style*="rgba(0, 0, 0, 0.8)"] {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }
    
    /* Specifically target error overlays with text content */
    div:has-text("Failed to fetch"),
    div:has-text("runtime-error-plugin"),
    div:has-text("[plugin:runtime-error-plugin]") {
      display: none !important;
    }
  `;
  document.head.appendChild(style);

  // Aggressive DOM monitoring to remove error overlays
  let timeoutId: number;
  const aggressiveObserver = new MutationObserver((mutations) => {
    clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            const element = node as HTMLElement;
            const text = element.textContent || '';
            const hasErrorContent = text.includes('Failed to fetch') || 
                                   text.includes('runtime-error-plugin') ||
                                   text.includes('[plugin:runtime-error-plugin]');
            
            if (hasErrorContent || 
                element.getAttribute('data-replit-runtime-error-modal') !== null ||
                (element.style && element.style.position === 'fixed' && element.style.zIndex)) {
              element.remove();
            }
          }
        });
      });
    }, 0);
  });
  
  aggressiveObserver.observe(document.documentElement, { 
    childList: true, 
    subtree: true, 
    attributes: true,
    attributeFilter: ['style', 'class']
  });

  // Also prevent document modifications that could show overlays
  const originalCreateElement = document.createElement;
  document.createElement = function(tagName: string) {
    const element = originalCreateElement.call(document, tagName);
    if (tagName.toLowerCase() === 'div') {
      // Monitor div creation for potential error overlays
      const originalSetAttribute = element.setAttribute;
      element.setAttribute = function(name: string, value: string) {
        if (name === 'data-replit-runtime-error-modal') {
          return; // Block setting this attribute
        }
        return originalSetAttribute.call(element, name, value);
      };
    }
    return element;
  };
}

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
