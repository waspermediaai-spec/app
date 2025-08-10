import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/overlay-blocker.css";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Remove debug wrapper - CSP issue should be fixed

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
