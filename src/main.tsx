import { Component, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-[#141414] flex flex-col items-center justify-center p-6 text-center">
          <img
            src={`${import.meta.env.BASE_URL}assets/aistudio/image_f5db220a_8a5e5301.jpg`}
            alt="LIKE Music"
            className="w-20 h-20 rounded-2xl mb-4 object-cover"
          />
          <h1 className="font-display text-xl font-bold mb-2">LIKE Music</h1>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 px-5 py-2.5 rounded-xl bg-[#141414] text-white text-sm font-semibold"
          >
            Yenile / Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // ignore service worker registration errors in restricted environments
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
