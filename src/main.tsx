import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Intercept relative API requests to route to external Render backend if configured
const originalFetch = window.fetch;
const API_BASE = (import.meta as any).env.VITE_API_URL || "";

window.fetch = function (input, init) {
  if (typeof input === "string" && input.startsWith("/api/")) {
    return originalFetch(API_BASE + input, init);
  }
  return originalFetch(input, init);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
