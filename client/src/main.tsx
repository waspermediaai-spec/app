import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./styles/overlay-blocker.css";
import { ErrorBoundary } from "./components/ErrorBoundary";

// TEMP DEBUG: show which URL actually fails
const _fetch = window.fetch.bind(window);
window.fetch = async (...args) => {
  const [input] = args;
  const url = typeof input === 'string' ? input : input.url;
  try {
    const res = await _fetch(...args);
    return res;
  } catch (e) {
    console.error('[FETCH FAILED]', url, e);
    throw e; // don't swallow — let Vite overlay show, but now we see the URL
  }
};

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
