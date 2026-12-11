import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Register the service worker inside Vite's configured base path.
// Also remove an old root-scoped worker left by earlier GitHub Pages builds.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', async () => {
    const basePath = import.meta.env.BASE_URL || '/';
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      if (basePath !== '/') {
        await Promise.all(registrations
          .filter(registration =>
            registration.scope === `${window.location.origin}/` &&
            registration.active?.scriptURL.endsWith('/sw.js')
          )
          .map(registration => registration.unregister()));
      }

      await navigator.serviceWorker.register(`${basePath}sw.js`, {
        scope: basePath,
        updateViaCache: 'none'
      });
    } catch (error) {
      console.warn('ALI HUB offline support could not be registered:', error);
    }
  });
}
