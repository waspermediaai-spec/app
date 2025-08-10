import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/overlay-blocker.css";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { killRuntimeErrorOverlays, interceptOverlayCreation } from "./lib/overlay-killer";

// Initialize comprehensive overlay elimination
if (typeof window !== 'undefined') {
  // Start overlay killer immediately
  killRuntimeErrorOverlays();
  interceptOverlayCreation();
}

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
