import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/overlay-blocker.css";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { initGA, consentManager } from "./lib/analytics";

// Remove debug wrapper - CSP issue should be fixed

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

// Initialize analytics with consent mode
initGA();

// Load saved consent after GA initialization
setTimeout(() => {
  consentManager.loadSavedConsent();
}, 1000);
