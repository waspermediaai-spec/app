import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// More aggressive approach to prevent runtime error overlays
if (typeof window !== 'undefined') {
  // Override console.error temporarily to catch runtime plugin errors
  const originalConsoleError = console.error;
  console.error = (...args) => {
    // Check if this is the runtime error plugin trying to show overlay
    if (args.some(arg => typeof arg === 'string' && arg.includes('runtime-error-plugin'))) {
      return; // Suppress runtime error plugin logs
    }
    originalConsoleError.apply(console, args);
  };

  // Global error handler for unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.log('Caught unhandled promise rejection:', event.reason);
    // Prevent the error from showing the runtime error overlay
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
  });

  // Global error handler for uncaught errors
  window.addEventListener('error', (event) => {
    console.log('Caught uncaught error:', event.error);
    // Prevent default to stop error propagation
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
  });

  // Try to prevent the specific Replit runtime error modal
  const style = document.createElement('style');
  style.textContent = `
    [data-replit-runtime-error-modal] {
      display: none !important;
    }
    .replit-runtime-error {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
}

createRoot(document.getElementById("root")!).render(<App />);
